import { query } from "@/lib/database"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const claseId = params.id

    const miembros = await query(
      `
      SELECT 
        ic.id as inscripcion_id,
        m.id as miembro_id,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        m.numero_miembro,
        p.email,
        p.telefono,
        m.activo,
        ic.asistio,
        ic.fecha_inscripcion,
        mem.estado as estado_membresia,
        pm.nombre as plan_nombre,
        (SELECT COUNT(*) FROM pagos p 
         JOIN membresias mem2 ON p.membresia_id = mem2.id
         WHERE mem2.miembro_id = m.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento >= CURDATE()) as pagos_pendientes,
        (SELECT COUNT(*) FROM pagos p 
         JOIN membresias mem3 ON p.membresia_id = mem3.id
         WHERE mem3.miembro_id = m.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         JOIN membresias mem4 ON p.membresia_id = mem4.id
         WHERE mem4.miembro_id = m.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as monto_deuda
      FROM miembros m
      LEFT JOIN personas p ON m.persona_id = p.id
      JOIN inscripciones_clases ic ON m.id = ic.miembro_id
      LEFT JOIN membresias mem ON m.id = mem.miembro_id AND mem.estado = 'activa'
      LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
      WHERE ic.clase_id = ?
      ORDER BY p.apellido, p.nombre
    `,
      [claseId],
    )

    return Response.json({
      success: true,
      data: miembros,
    })
  } catch (error) {
    console.error("Error obteniendo miembros de la clase:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
