const { executeQuery } = require("../../../../lib/database")
const bcrypt = require("bcryptjs")

// PUT - Actualizar administrador (adminId es id de administradores)
export async function PUT(request, { params }) {
  try {
    const adminId = params.id
    const { nombre, apellido, email, password, sucursal_id, activo } = await request.json()
    if (!nombre || !apellido || !email || !sucursal_id) {
      return Response.json({ error: "Nombre, apellido, email y sucursal son requeridos" }, { status: 400 })
    }

    // Verificar que el administrador existe y obtener persona_id / usuario_id
    const rows = await executeQuery(
      `SELECT a.id AS administrador_id, a.persona_id, u.id AS usuario_id
       FROM administradores a
       JOIN personas p ON p.id = a.persona_id
       JOIN usuarios u ON u.persona_id = p.id
       WHERE a.id = ?`,
      [adminId],
    )
    if (rows.length === 0) return Response.json({ error: "Administrador no encontrado" }, { status: 404 })
    const { persona_id: personaId, usuario_id: usuarioId } = rows[0]

    // Verificar email no utilizado por otro usuario
    const emailCheck = await executeQuery("SELECT id FROM usuarios WHERE email = ? AND id != ?", [email, usuarioId])
    if (emailCheck.length > 0) return Response.json({ error: "Ya existe otro usuario con este email" }, { status: 400 })

    // Verificar sucursal
    const suc = await executeQuery("SELECT id FROM sucursales WHERE id = ? AND activa = TRUE", [sucursal_id])
    if (suc.length === 0) return Response.json({ error: "Sucursal no encontrada o inactiva" }, { status: 400 })

    // Actualizar persona
    await executeQuery("UPDATE personas SET nombre = ?, apellido = ? WHERE id = ?", [nombre, apellido, personaId])

    // Actualizar usuario (email, password opcional, activo)
    const paramsUser = [email]
    let updateUserQ = "UPDATE usuarios SET email = ?"
    if (password && password.trim() !== "") {
      const passwordHash = await bcrypt.hash(password, 10)
      updateUserQ += ", password_hash = ?"
      paramsUser.push(passwordHash)
    }
    updateUserQ += ", activo = ? WHERE id = ?"
    paramsUser.push(activo !== undefined ? !!activo : true, usuarioId)
    await executeQuery(updateUserQ, paramsUser)

    // Actualizar administradores.sucursal_id
    await executeQuery("UPDATE administradores SET sucursal_id = ? WHERE id = ?", [sucursal_id, adminId])

    // Devolver admin actualizado
    const updated = await executeQuery(
      `SELECT a.id AS administrador_id, p.nombre, p.apellido, u.email, u.activo, a.sucursal_id, s.nombre AS sucursal_nombre
       FROM administradores a
       JOIN personas p ON p.id = a.persona_id
       JOIN usuarios u ON u.persona_id = p.id
       LEFT JOIN sucursales s ON a.sucursal_id = s.id
       WHERE a.id = ?`,
      [adminId],
    )
    return Response.json({ success: true, message: "Administrador actualizado correctamente", data: updated[0] })
  } catch (error) {
    console.error("Error actualizando administrador:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// DELETE - desactivar administrador (por seguridad hacemos soft-delete en usuarios.activo = 0)
export async function DELETE(request, { params }) {
  try {
    const adminId = params.id
    const rows = await executeQuery(
      `SELECT a.id AS administrador_id, p.nombre, p.apellido, u.id AS usuario_id
       FROM administradores a
       JOIN personas p ON p.id = a.persona_id
       JOIN usuarios u ON u.persona_id = p.id
       WHERE a.id = ?`,
      [adminId],
    )
    if (rows.length === 0) return Response.json({ error: "Administrador no encontrado" }, { status: 404 })
    const usuarioId = rows[0].usuario_id

    await executeQuery("UPDATE usuarios SET activo = 0 WHERE id = ?", [usuarioId])

    return Response.json({
      success: true,
      message: `Administrador ${rows[0].nombre} ${rows[0].apellido} desactivado correctamente`,
    })
  } catch (error) {
    console.error("Error eliminando administrador:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
