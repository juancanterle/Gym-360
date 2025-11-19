 const bcrypt = require("bcryptjs")
const { executeQuery } = require("./database")

// Autenticación y helpers para el nuevo modelo de datos:
// tablas: personas, usuarios, roles, usuarios_roles, administradores, miembros

async function findUserWithProfileByEmail(email) {
  const q = `
    SELECT 
      u.id AS usuario_id,
      u.email AS usuario_email,
      u.password_hash AS password_hash,
      u.activo AS usuario_activo,
      p.id AS persona_id,
      p.nombre AS nombre,
      p.apellido AS apellido,
      p.telefono AS telefono,
      p.fecha_nacimiento,
      p.genero,
      GROUP_CONCAT(DISTINCT r.nombre) AS roles,
      a.id AS administrador_id,
      a.sucursal_id AS administrador_sucursal_id,
      s.nombre AS sucursal_nombre,
      m.id AS miembro_id,
      m.numero_miembro
    FROM usuarios u
    JOIN personas p ON p.id = u.persona_id
    LEFT JOIN usuarios_roles ur ON ur.usuario_id = u.id
    LEFT JOIN roles r ON r.id = ur.rol_id
    LEFT JOIN administradores a ON a.persona_id = p.id
    LEFT JOIN sucursales s ON a.sucursal_id = s.id
    LEFT JOIN miembros m ON m.persona_id = p.id
    WHERE u.email = ? AND u.activo = 1
    GROUP BY u.id, p.id, a.id, s.id, m.id
    LIMIT 1
  `
  const rows = await executeQuery(q, [email])
  return rows[0] || null
}

async function authenticate(email, password) {
  const row = await findUserWithProfileByEmail(email)
  if (!row) return null
  if (!row.password_hash) return null
  const ok = await bcrypt.compare(password, row.password_hash)
  if (!ok) return null
  const roles = row.roles ? row.roles.split(",") : []
  return {
    id: row.usuario_id,
    email: row.usuario_email,
    nombre: row.nombre,
    apellido: row.apellido,
    roles,
    sucursal_id: row.administrador_sucursal_id || null,
    sucursal_nombre: row.sucursal_nombre || null,
    miembro_id: row.miembro_id || null,
    numero_miembro: row.numero_miembro || null,
  }
}

// Helper para crear administrador (capa transaccional simple)
async function createAdmin({ nombre, apellido, email, password, sucursal_id, area = null }) {
  // 1) crear persona
  const insertPersona = `INSERT INTO personas (nombre, apellido, email, telefono, fecha_creacion) VALUES (?, ?, ?, NULL, CURRENT_TIMESTAMP)`
  const resPersona = await executeQuery(insertPersona, [nombre, apellido, email])
  const personaId = resPersona.insertId

  // 2) crear usuario con bcrypt
  const passwordHash = await bcrypt.hash(password, 10)
  const insertUsuario = `INSERT INTO usuarios (persona_id, email, password_hash, activo, fecha_creacion) VALUES (?, ?, ?, 1, NOW())`
  const resUsuario = await executeQuery(insertUsuario, [personaId, email, passwordHash])
  const usuarioId = resUsuario.insertId

  // 3) crear administrador
  const insertAdmin = `INSERT INTO administradores (persona_id, sucursal_id, area) VALUES (?, ?, ?)`
  const resAdmin = await executeQuery(insertAdmin, [personaId, sucursal_id, area])
  const administradorId = resAdmin.insertId

  // 4) asegurar rol 'admin_sucursal' y asociar
  let rows = await executeQuery(`SELECT id FROM roles WHERE nombre = ? LIMIT 1`, ["admin_sucursal"])
  let rolId
  if (rows.length === 0) {
    const r = await executeQuery(`INSERT INTO roles (nombre) VALUES (?)`, ["admin_sucursal"])
    rolId = r.insertId
  } else {
    rolId = rows[0].id
  }
  await executeQuery(`INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES (?, ?)`, [usuarioId, rolId])

  return { usuarioId, personaId, administradorId }
}

module.exports = {
  authenticate,
  findUserWithProfileByEmail,
  createAdmin,
}
