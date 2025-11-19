import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/database"

export async function PATCH(request, { params }) {
  try {
    const { id } = params

    // Obtener estado actual
    const miembro = await executeQuery(
      `SELECT activo FROM miembros WHERE id = ?`,
      [id]
    )

    if (miembro.length === 0) {
      return NextResponse.json(
        { success: false, error: "Miembro no encontrado" },
        { status: 404 }
      )
    }

    const nuevoEstado = !miembro[0].activo

    // Actualizar estado
    await executeQuery(
      `UPDATE miembros SET activo = ? WHERE id = ?`,
      [nuevoEstado, id]
    )

    // Si se desactiva el miembro, suspender su membresía
    if (!nuevoEstado) {
      await executeQuery(
        `UPDATE membresias SET estado = 'suspendida' WHERE miembro_id = ? AND estado = 'activa'`,
        [id]
      )
    }

    return NextResponse.json({
      success: true,
      data: { activo: nuevoEstado },
      message: `Miembro ${nuevoEstado ? "activado" : "desactivado"} exitosamente`,
    })
  } catch (error) {
    console.error("[API Error] PATCH /admin/miembros/[id]/toggle →", error)
    return NextResponse.json(
      { success: false, error: "Error cambiando estado del miembro", details: error.message },
      { status: 500 }
    )
  }
}
