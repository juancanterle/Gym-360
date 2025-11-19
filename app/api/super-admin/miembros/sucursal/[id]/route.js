import { query } from "@/lib/database"

export async function GET(request, { params }) {
  try {
    const sucursalId = params.id

    // Obtener todos los miembros de la sucursal con información completa
    const miembros = await query(
      `
      SELECT 
        m.id,
        m.numero_miembro,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        p.telefono,
        p.fecha_nacimiento,
        p.genero,
        m.fecha_registro,
        m.activo,
        mem.id as membresia_id,
        mem.estado as estado_membresia,
        mem.fecha_inicio as membresia_fecha_inicio,
        mem.fecha_fin as membresia_fecha_fin,
        pm.nombre as plan_nombre,
        pm.precio_mensual,
        DATEDIFF(mem.fecha_fin, CURDATE()) as dias_restantes,
        (SELECT COUNT(*) 
         FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COALESCE(SUM(p.monto), 0) 
         FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as monto_deuda,
        (SELECT COUNT(*) 
         FROM asistencias a 
         WHERE a.miembro_id = m.id 
         AND a.fecha_entrada >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)) as asistencias_mes,
        (SELECT COUNT(*) 
         FROM inscripciones_clases ic 
         WHERE ic.miembro_id = m.id) as clases_inscritas
      FROM miembros m
      LEFT JOIN personas p ON m.persona_id = p.id
      LEFT JOIN membresias mem ON m.id = mem.miembro_id
      LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
      WHERE m.sucursal_id = ?
      ORDER BY 
        m.activo DESC,
        p.apellido, p.nombre
    `,
      [sucursalId],
    )

    return Response.json({
      success: true,
      data: miembros,
    })
  } catch (error) {
    console.error("Error obteniendo miembros de sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
