import { executeQuery } from "@/lib/database"

// POST - Crear nueva sucursal
export async function POST(request) {
  try {
    const { nombre, direccion, telefono, email, capacidad_maxima, fecha_apertura } = await request.json()

    if (!nombre || !direccion || !capacidad_maxima) {
      return Response.json({ error: "Nombre, dirección y capacidad máxima son requeridos" }, { status: 400 })
    }

    const insertQuery = `
      INSERT INTO sucursales (nombre, direccion, telefono, email, capacidad_maxima, fecha_apertura, activa)
      VALUES (?, ?, ?, ?, ?, ?, TRUE)
    `

    const result = await executeQuery(insertQuery, [
      nombre,
      direccion,
      telefono || null,
      email || null,
      capacidad_maxima,
      fecha_apertura || null,
    ])

    // Obtener la sucursal creada
    const newSucursal = await executeQuery(
      `SELECT * FROM sucursales WHERE id = ?`,
      [result.insertId]
    )

    return Response.json({
      success: true,
      message: "Sucursal creada correctamente",
      data: newSucursal[0],
    })
  } catch (error) {
    console.error("Error creando sucursal:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
