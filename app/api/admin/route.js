const { executeQuery } = require("../../../lib/database")
const { createAdmin } = require("../../../lib/auth")

// GET - Obtener todos los administradores (desde administradores/personas/usuarios)
export async function GET(request) {
  try {
    const q = `
      SELECT 
        a.id AS administrador_id,
        p.id AS persona_id,
        u.id AS usuario_id,
        p.nombre,
        p.apellido,
        u.email,
        u.activo,
        a.sucursal_id,
        s.nombre as sucursal_nombre,
        u.fecha_creacion
      FROM administradores a
      JOIN personas p ON p.id = a.persona_id
      JOIN usuarios u ON u.persona_id = p.id
      LEFT JOIN sucursales s ON a.sucursal_id = s.id
      WHERE u.activo = 1
      ORDER BY p.nombre, p.apellido
    `
    const admins = await executeQuery(q)
    return Response.json({ success: true, data: admins })
  } catch (error) {
    console.error("Error obteniendo administradores:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// POST - Crear nuevo administrador (usa createAdmin helper)
export async function POST(request) {
  try {
    const { nombre, apellido, email, password, sucursal_id, area } = await request.json()
    if (!nombre || !apellido || !email || !password || !sucursal_id) {
      return Response.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    // Verificar que la sucursal exista
    const sucursal = await executeQuery("SELECT id, nombre FROM sucursales WHERE id = ? AND activa = TRUE", [
      sucursal_id,
    ])
    if (sucursal.length === 0) {
      return Response.json({ error: "Sucursal no encontrada o inactiva" }, { status: 400 })
    }

    // Crear usando helper (crea persona, usuario (bcrypt), administradores y usuarios_roles)
    const created = await createAdmin({ nombre, apellido, email, password, sucursal_id, area })

    // Consultar fila creada para devolver información
    const newAdmin = await executeQuery(
      `
      SELECT 
        a.id AS administrador_id,
        p.nombre, p.apellido, u.email, u.activo, a.sucursal_id, s.nombre as sucursal_nombre
      FROM administradores a
      JOIN personas p ON p.id = a.persona_id
      JOIN usuarios u ON u.persona_id = p.id
      LEFT JOIN sucursales s ON a.sucursal_id = s.id
      WHERE a.id = ?
    `,
      [created.administradorId],
    )

    return Response.json({
      success: true,
      message: "Administrador creado correctamente",
      data: newAdmin[0],
    })
  } catch (error) {
    console.error("Error creando administrador:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
