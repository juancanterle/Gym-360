import { query } from "@/lib/database"

export async function GET(request, { params }) {
  try {
    const sucursalId = params.id

    // Obtener todas las membresías de la sucursal con información detallada
    const membresias = await query(
      `
      SELECT 
        mem.id as membresia_id,
        mem.estado as estado_membresia,
        mem.fecha_inicio,
        mem.fecha_fin,
        m.id as miembro_id,
        m.numero_miembro,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        p.telefono,
        m.activo as miembro_activo,
        pm.id as plan_id,
        pm.nombre as plan_nombre,
        pm.precio_mensual,
        pm.duracion_meses,
        DATEDIFF(mem.fecha_fin, CURDATE()) as dias_restantes,
        (SELECT COUNT(*) 
         FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COUNT(*) 
         FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento >= CURDATE()) as pagos_pendientes,
        (SELECT COALESCE(SUM(p.monto), 0) 
         FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as monto_deuda,
        (SELECT COUNT(*) 
         FROM asistencias a 
         WHERE a.miembro_id = m.id 
         AND a.fecha_entrada >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)) as asistencias_mes
      FROM membresias mem
      JOIN miembros m ON mem.miembro_id = m.id
      LEFT JOIN personas p ON m.persona_id = p.id
      JOIN planes_membresia pm ON mem.plan_id = pm.id
      WHERE m.sucursal_id = ?
      ORDER BY 
        CASE mem.estado
          WHEN 'activa' THEN 1
          WHEN 'suspendida' THEN 2
          WHEN 'vencida' THEN 3
          ELSE 4
        END,
        p.apellido, p.nombre
    `,
      [sucursalId],
    )

    return Response.json({
      success: true,
      data: membresias,
    })
  } catch (error) {
    console.error("Error obteniendo membresías de sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
