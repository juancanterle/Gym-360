import { executeQuery } from "@/lib/database"

// PUT - Actualizar sucursal
export async function PUT(request, { params }) {
  try {
    const sucursalId = params.id
    const { nombre, direccion, telefono, email, capacidad_maxima, fecha_apertura } = await request.json()

    if (!nombre || !direccion || !capacidad_maxima) {
      return Response.json({ error: "Nombre, dirección y capacidad máxima son requeridos" }, { status: 400 })
    }

    // Verificar que la sucursal existe
    const existing = await executeQuery('SELECT id FROM sucursales WHERE id = ?', [sucursalId])
    if (existing.length === 0) {
      return Response.json({ error: "Sucursal no encontrada" }, { status: 404 })
    }

    const updateQuery = `
      UPDATE sucursales 
      SET nombre = ?, direccion = ?, telefono = ?, email = ?, capacidad_maxima = ?, fecha_apertura = ?
      WHERE id = ?
    `

    await executeQuery(updateQuery, [
      nombre,
      direccion,
      telefono || null,
      email || null,
      capacidad_maxima,
      fecha_apertura || null,
      sucursalId,
    ])

    // Obtener la sucursal actualizada
    const updated = await executeQuery('SELECT * FROM sucursales WHERE id = ?', [sucursalId])

    return Response.json({
      success: true,
      message: "Sucursal actualizada correctamente",
      data: updated[0],
    })
  } catch (error) {
    console.error("Error actualizando sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// PATCH - Activar/Desactivar sucursal
export async function PATCH(request, { params }) {
  try {
    const sucursalId = params.id
    const { activa } = await request.json()

    if (typeof activa !== 'boolean') {
      return Response.json({ error: "Estado 'activa' debe ser boolean" }, { status: 400 })
    }

    // Verificar que la sucursal existe
    const existing = await executeQuery('SELECT id, nombre FROM sucursales WHERE id = ?', [sucursalId])
    if (existing.length === 0) {
      return Response.json({ error: "Sucursal no encontrada" }, { status: 404 })
    }

    await executeQuery('UPDATE sucursales SET activa = ? WHERE id = ?', [activa, sucursalId])

    const updated = await executeQuery('SELECT * FROM sucursales WHERE id = ?', [sucursalId])

    return Response.json({
      success: true,
      message: `Sucursal ${activa ? 'activada' : 'desactivada'} correctamente`,
      data: updated[0],
    })
  } catch (error) {
    console.error("Error cambiando estado de sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// DELETE - Eliminar sucursal
export async function DELETE(request, { params }) {
  try {
    const sucursalId = params.id

    // Verificar que la sucursal existe
    const existing = await executeQuery('SELECT id, nombre FROM sucursales WHERE id = ?', [sucursalId])
    if (existing.length === 0) {
      return Response.json({ error: "Sucursal no encontrada" }, { status: 404 })
    }

    // Verificar si tiene miembros activos
    const miembrosActivos = await executeQuery(
      'SELECT COUNT(*) as count FROM miembros WHERE sucursal_id = ? AND activo = TRUE',
      [sucursalId]
    )

    if (miembrosActivos[0].count > 0) {
      return Response.json(
        {
          error: `No se puede eliminar la sucursal porque tiene ${miembrosActivos[0].count} miembros activos. Desactívala en su lugar.`,
        },
        { status: 400 }
      )
    }

    // Eliminar la sucursal (o desactivarla por seguridad)
    await executeQuery('UPDATE sucursales SET activa = FALSE WHERE id = ?', [sucursalId])

    return Response.json({
      success: true,
      message: `Sucursal ${existing[0].nombre} desactivada correctamente`,
    })
  } catch (error) {
    console.error("Error eliminando sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
