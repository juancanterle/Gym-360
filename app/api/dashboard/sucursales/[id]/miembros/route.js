const { executeQuery } = require("../../../../../../lib/database")

export async function GET(request, { params }) {
  try {
    const sucursalId = params.id
    const { searchParams } = new URL(request.url)
    const filtro = searchParams.get("filtro") || "todos" // todos, morosos, riesgo

    let whereCondition = ""
    let orderBy = "p.apellido, p.nombre"

    switch (filtro) {
      case "morosos":
        // Filtrar miembros que tienen pagos vencidos
        whereCondition = `AND EXISTS (
          SELECT 1 FROM pagos pay2
          JOIN membresias mem2 ON pay2.membresia_id = mem2.id
          WHERE mem2.miembro_id = m.id AND pay2.estado = 'vencido'
        )`
        orderBy = "dias_mora DESC, deuda_total DESC"
        break
      case "riesgo":
        // Riesgo: membresia por vencer o pagos por vencer en 7 dias
        whereCondition = `AND (
          mem.fecha_fin <= CURDATE() + INTERVAL 30 DAY OR
          EXISTS (
            SELECT 1 FROM pagos pay3
            JOIN membresias mem3 ON pay3.membresia_id = mem3.id
            WHERE mem3.miembro_id = m.id AND pay3.estado = 'pendiente' AND pay3.fecha_vencimiento <= CURDATE() + INTERVAL 7 DAY
          )
        )`
        orderBy = "riesgo_score DESC"
        break
    }

        const query = `
       SELECT 
         m.id,
         m.numero_miembro,
         per.id as persona_id,
         per.nombre,
         per.apellido,
         per.email,
         per.telefono,
         m.fecha_registro,
        
         -- Información de membresía
         mem.estado as estado_membresia,
         mem.fecha_inicio,
         mem.fecha_fin,
         pm.nombre as plan_nombre,
         mem.precio_pagado,
        
         -- Información de pagos y deuda (agregados sobre pagos alias 'pay')
         COALESCE(SUM(CASE WHEN pay.estado = 'vencido' THEN pay.monto ELSE 0 END), 0) as deuda_total,
         COUNT(CASE WHEN pay.estado = 'vencido' THEN 1 END) as pagos_vencidos,
        
         -- Días de mora (del pago más antiguo vencido)
         COALESCE(MAX(CASE WHEN pay.estado = 'vencido' 
             THEN DATEDIFF(CURDATE(), pay.fecha_vencimiento) 
             ELSE 0 END), 0) as dias_mora,
        
         -- Último pago
         MAX(CASE WHEN pay.estado = 'pagado' THEN pay.fecha_pago END) as ultimo_pago,
        
         -- Asistencias del mes
         COUNT(DISTINCT CASE WHEN a.fecha_entrada >= CURDATE() - INTERVAL 30 DAY 
               THEN a.id END) as asistencias_mes,
        
         -- Score de riesgo (combinación de factores)
         (
        CASE WHEN mem.fecha_fin <= CURDATE() THEN 100
          WHEN mem.fecha_fin <= CURDATE() + INTERVAL 7 DAY THEN 80
          WHEN mem.fecha_fin <= CURDATE() + INTERVAL 30 DAY THEN 60
          ELSE 0 END +
        CASE WHEN COALESCE(MAX(CASE WHEN pay.estado = 'vencido' THEN DATEDIFF(CURDATE(), pay.fecha_vencimiento) ELSE NULL END), 0) > 0 THEN 
            LEAST(COALESCE(MAX(CASE WHEN pay.estado = 'vencido' THEN DATEDIFF(CURDATE(), pay.fecha_vencimiento) ELSE 0 END),0) * 2, 50)
          ELSE 0 END +
        CASE WHEN COUNT(DISTINCT CASE WHEN a.fecha_entrada >= CURDATE() - INTERVAL 30 DAY 
                  THEN a.id END) = 0 THEN 30
          WHEN COUNT(DISTINCT CASE WHEN a.fecha_entrada >= CURDATE() - INTERVAL 30 DAY 
                  THEN a.id END) < 5 THEN 15
          ELSE 0 END
         ) as riesgo_score
        
       FROM miembros m
       LEFT JOIN personas per ON m.persona_id = per.id
       LEFT JOIN membresias mem ON m.id = mem.miembro_id AND mem.estado IN ('activa', 'vencida')
       LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
       LEFT JOIN pagos pay ON mem.id = pay.membresia_id
       LEFT JOIN asistencias a ON m.id = a.miembro_id
       WHERE m.sucursal_id = ? AND m.activo = TRUE ${whereCondition}
       GROUP BY m.id, m.numero_miembro, per.id, per.nombre, per.apellido, per.email, per.telefono, 
         m.fecha_registro, mem.estado, mem.fecha_inicio, mem.fecha_fin, 
         pm.nombre, mem.precio_pagado
       ORDER BY ${orderBy}
       LIMIT 50
        `

    const miembros = await executeQuery(query, [sucursalId])

    // Obtener información de la sucursal
    const sucursalQuery = `SELECT nombre FROM sucursales WHERE id = ?`
    const sucursalInfo = await executeQuery(sucursalQuery, [sucursalId])

    // Dedupe de filas por miembro.id -> elegir la fila con mayor riesgo_score
    const miembrosMap = new Map()
    for (const row of miembros) {
      const id = row.id
      // Normalizar riesgo_score numérico
      const rowScore = Number(row.riesgo_score || 0)
      const existing = miembrosMap.get(id)
      if (!existing) {
        miembrosMap.set(id, { ...row, riesgo_score: rowScore })
        continue
      }

      const existingScore = Number(existing.riesgo_score || 0)
      if (rowScore > existingScore) {
        miembrosMap.set(id, { ...row, riesgo_score: rowScore })
        continue
      }

      // si empate en score, elegir la membresia con fecha_fin más lejana (más reciente)
      try {
        const rowFechaFin = row.fecha_fin ? new Date(row.fecha_fin) : null
        const existFechaFin = existing.fecha_fin ? new Date(existing.fecha_fin) : null
        if (rowFechaFin && existFechaFin) {
          if (rowFechaFin > existFechaFin) {
            miembrosMap.set(id, { ...row, riesgo_score: rowScore })
          }
        } else if (rowFechaFin && !existFechaFin) {
          miembrosMap.set(id, { ...row, riesgo_score: rowScore })
        }
      } catch (e) {
        // en caso de error al parsear fechas, dejar el existente
      }
    }

    const miembrosDedup = Array.from(miembrosMap.values())

    // Calcular estados para cada miembro
    const miembrosConEstado = miembrosDedup.map((miembro) => {
      let estadoGeneral = "success"
      let estadoMorosidad = "success"
      let estadoMembresia = "success"

      // Estado de morosidad
      if (miembro.dias_mora > 30) {
        estadoMorosidad = "destructive"
        estadoGeneral = "destructive"
      } else if (miembro.dias_mora > 7) {
        estadoMorosidad = "warning"
        if (estadoGeneral === "success") estadoGeneral = "warning"
      }

      // Estado de membresía
      const diasParaVencer = Math.ceil((new Date(miembro.fecha_fin) - new Date()) / (1000 * 60 * 60 * 24))
      if (diasParaVencer < 0) {
        estadoMembresia = "destructive"
        estadoGeneral = "destructive"
      } else if (diasParaVencer <= 7) {
        estadoMembresia = "warning"
        if (estadoGeneral === "success") estadoGeneral = "warning"
      }

      return {
        ...miembro,
        deuda_total: Number.parseFloat(miembro.deuda_total),
        dias_para_vencer: diasParaVencer,
        estados: {
          general: estadoGeneral,
          morosidad: estadoMorosidad,
          membresia: estadoMembresia,
        },
      }
    })

    return Response.json({
      success: true,
      sucursal: sucursalInfo[0]?.nombre || "Sucursal no encontrada",
      filtro: filtro,
      data: miembrosConEstado,
    })
  } catch (error) {
    console.error("Error obteniendo miembros de sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
