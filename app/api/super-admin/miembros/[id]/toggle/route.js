import { query } from "@/lib/database"

export async function PATCH(request, { params }) {
  try {
    const miembroId = params.id
    const body = await request.json()
    const { activo } = body

    // Actualizar estado del miembro
    await query(
      `UPDATE miembros 
       SET activo = ? 
       WHERE id = ?`,
      [activo, miembroId],
    )

    // Si se desactiva el miembro, suspender su membresía activa
    if (!activo) {
      await query(
        `UPDATE membresias 
         SET estado = 'suspendida' 
         WHERE miembro_id = ? 
         AND estado = 'activa'`,
        [miembroId],
      )
    } else {
      // Si se reactiva, restaurar membresía si aún no ha vencido
      await query(
        `UPDATE membresias 
         SET estado = 'activa' 
         WHERE miembro_id = ? 
         AND estado = 'suspendida'
         AND fecha_fin >= CURDATE()`,
        [miembroId],
      )
    }

    // Obtener información actualizada del miembro
    const miembro = await query(
      `SELECT 
        m.*,
        mem.estado as estado_membresia
       FROM miembros m
       LEFT JOIN membresias mem ON m.id = mem.miembro_id
       WHERE m.id = ?
       LIMIT 1`,
      [miembroId],
    )

    return Response.json({
      success: true,
      message: activo ? "Miembro activado correctamente" : "Miembro desactivado correctamente",
      data: miembro[0],
    })
  } catch (error) {
    console.error("Error actualizando estado del miembro:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
