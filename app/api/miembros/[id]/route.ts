import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const miembroId = params.id

    // Información del miembro (persona, membresía activa y sucursal)
    const miembroResult: any = await query(
      `SELECT
        m.id,
        m.numero_miembro,
        m.fecha_registro,
        m.activo,
        m.sucursal_id,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        p.telefono,
        p.fecha_nacimiento,
        s.nombre as sucursal_nombre,
        mem.id as membresia_id,
        mem.plan_id,
        mem.fecha_inicio,
        mem.fecha_fin,
        pm.nombre as plan_nombre,
        pm.precio_mensual as precio_plan,
        DATEDIFF(mem.fecha_fin, NOW()) as dias_restantes
       FROM miembros m
       LEFT JOIN personas p ON m.persona_id = p.id
       LEFT JOIN sucursales s ON m.sucursal_id = s.id
       LEFT JOIN membresias mem ON mem.miembro_id = m.id AND mem.estado = 'activa'
       LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
       WHERE m.id = ?`,
      [miembroId],
    )

    if (!miembroResult || miembroResult.length === 0) {
      return NextResponse.json({ success: false, error: "Miembro no encontrado" }, { status: 404 })
    }

    const miembro = miembroResult[0]

    // Historial de pagos asociados a las membresías del miembro
    const pagos: any = await query(
      `SELECT p.*
       FROM pagos p
       JOIN membresias mem ON p.membresia_id = mem.id
       WHERE mem.miembro_id = ?
       ORDER BY p.fecha_pago DESC
       LIMIT 12`,
      [miembroId],
    )

    // Inscripciones / reservas a clases
    const reservas: any = await query(
      `SELECT
        ic.id as inscripcion_id,
        c.id as clase_id,
        tc.nombre as tipo_clase,
        CONCAT(pe.nombre, ' ', pe.apellido) as entrenador,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        ic.asistio,
        ic.fecha_inscripcion
       FROM inscripciones_clases ic
       JOIN clases c ON ic.clase_id = c.id
       JOIN tipos_clases tc ON c.tipo_clase_id = tc.id
       LEFT JOIN entrenadores e ON c.entrenador_id = e.id
       LEFT JOIN personas pe ON e.persona_id = pe.id
       WHERE ic.miembro_id = ?
       ORDER BY ic.fecha_inscripcion DESC
       LIMIT 20`,
      [miembroId],
    )

    // Estadísticas básicas
    const estadisticas: any = await query(
      `SELECT
        (SELECT COUNT(*) FROM inscripciones_clases ic WHERE ic.miembro_id = ? AND ic.asistio = 1) as clases_asistidas,
        (SELECT COUNT(*) FROM inscripciones_clases ic WHERE ic.miembro_id = ? AND ic.asistio = 0) as clases_pendientes,
        (SELECT COALESCE(SUM(p.monto),0) FROM pagos p JOIN membresias mem ON p.membresia_id = mem.id WHERE mem.miembro_id = ? AND p.estado = 'pagado') as total_pagado,
        (SELECT COALESCE(SUM(p.monto),0) FROM pagos p JOIN membresias mem ON p.membresia_id = mem.id WHERE mem.miembro_id = ? AND p.estado = 'pendiente') as deuda_pendiente
       `,
      [miembroId, miembroId, miembroId, miembroId],
    )

    return NextResponse.json({
      success: true,
      data: {
        miembro,
        pagos,
        reservas,
        estadisticas: estadisticas[0] || {},
      },
    })
  } catch (error) {
    console.error("Error obteniendo detalles de miembro:", error)
    return NextResponse.json({ success: false, error: "Error del servidor" }, { status: 500 })
  }
}
