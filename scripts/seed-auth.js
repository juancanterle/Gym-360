// scripts/seed-auth.js
// Seed helper para crear personas, usuarios, roles, usuarios_roles, administradores y miembros
// Uso: desde PowerShell en el root del proyecto:
// node scripts/seed-auth.js

const mysql = require("mysql2/promise")
const bcrypt = require("bcryptjs")

// Configuración desde variables de entorno (o valores por defecto para desarrollo)
const DB_CONFIG = {
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gym360_db",
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
}

async function run() {
  const pool = mysql.createPool({ ...DB_CONFIG, waitForConnections: true, connectionLimit: 5 })
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()

    // Helpers
    async function getRoleId(name) {
      const [rows] = await conn.query("SELECT id FROM roles WHERE nombre = ? LIMIT 1", [name])
      if (rows.length) return rows[0].id
      const [r] = await conn.query("INSERT INTO roles (nombre) VALUES (?)", [name])
      return r.insertId
    }

    async function findPersonaByEmail(email) {
      const [rows] = await conn.query("SELECT id FROM personas WHERE email = ? LIMIT 1", [email])
      return rows.length ? rows[0].id : null
    }

    async function createPersonaIfNotExists({ nombre, apellido, email, telefono = null }) {
      const existing = await findPersonaByEmail(email)
      if (existing) return existing
      const [res] = await conn.query(
        "INSERT INTO personas (nombre, apellido, email, telefono, fecha_creacion) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)",
        [nombre, apellido, email, telefono],
      )
      return res.insertId
    }

    async function createUsuario(personaId, email, plainPassword) {
      // Si ya existe usuario para esa persona, actualizar password/email si necesario
      const [rows] = await conn.query("SELECT id FROM usuarios WHERE persona_id = ? LIMIT 1", [personaId])
      const passwordHash = await bcrypt.hash(plainPassword, 10)
      if (rows.length) {
        await conn.query("UPDATE usuarios SET email = ?, password_hash = ?, activo = 1 WHERE id = ?", [
          email,
          passwordHash,
          rows[0].id,
        ])
        return rows[0].id
      }
      const [r] = await conn.query(
        "INSERT INTO usuarios (persona_id, email, password_hash, activo, fecha_creacion) VALUES (?, ?, ?, 1, NOW())",
        [personaId, email, passwordHash],
      )
      return r.insertId
    }

    async function assignRole(usuarioId, roleName) {
      const rolId = await getRoleId(roleName)
      await conn.query("INSERT IGNORE INTO usuarios_roles (usuario_id, rol_id) VALUES (?, ?)", [usuarioId, rolId])
    }

    async function createAdministrador(personaId, sucursalId, area = null) {
      // Evita duplicados: si ya existe admin para persona, devolver id existente
      const [rows] = await conn.query("SELECT id FROM administradores WHERE persona_id = ? LIMIT 1", [personaId])
      if (rows.length) return rows[0].id
      const [r] = await conn.query("INSERT INTO administradores (persona_id, sucursal_id, area) VALUES (?, ?, ?)", [
        personaId,
        sucursalId,
        area,
      ])
      return r.insertId
    }

    async function createMiembro(personaId, sucursalId) {
      // Si ya existe miembro para persona, devolver id
      const [rows] = await conn.query("SELECT id FROM miembros WHERE persona_id = ? LIMIT 1", [personaId])
      if (rows.length) return rows[0].id
      // Generar número de miembro único (simple)
      const [maxRow] = await conn.query("SELECT MAX(id) as max_id FROM miembros")
      const next = (maxRow[0].max_id || 0) + 1
      const numero = `M${String(next).padStart(6, "0")}`
      const [r] = await conn.query(
        "INSERT INTO miembros (persona_id, numero_miembro, sucursal_id, activo) VALUES (?, ?, ?, 1)",
        [personaId, numero, sucursalId],
      )
      return r.insertId
    }

    // Datos de ejemplo alineados con el antiguo script SQL
    const OWNER = { nombre: "Propietario", apellido: "Sistema", email: "dueno@gym360.com", password: "superadmin123" }
    const ADMINS = [
      { nombre: "Carlos", apellido: "Administrador", email: "admin.centro@gym360.com", sucursal_id: 1, password: "admin123" },
      { nombre: "María", apellido: "Gestora", email: "admin.norte@gym360.com", sucursal_id: 2, password: "admin123" },
      { nombre: "Roberto", apellido: "Manager", email: "admin.sur@gym360.com", sucursal_id: 3, password: "admin123" },
      { nombre: "Ana", apellido: "Coordinadora", email: "admin.este@gym360.com", sucursal_id: 4, password: "admin123" },
    ]
    const MEMBERS = [
      { nombre: "Pedro", apellido: "Gonzalez", email: "pedro.gonzalez@email.com" },
      { nombre: "Lucia", apellido: "Fernandez", email: "lucia.fernandez@email.com" },
      { nombre: "Miguel", apellido: "Torres", email: "miguel.torres@email.com" },
      { nombre: "Carmen", apellido: "Ruiz", email: "carmen.ruiz@email.com" },
      { nombre: "Andres", apellido: "Morales", email: "andres.morales@email.com" },
    ]

    // Roles: asegurar existencia
    await getRoleId("super_admin")
    await getRoleId("admin_sucursal")
    await getRoleId("miembro")

    // Owner
    const ownerPersonaId = await createPersonaIfNotExists(OWNER)
    const ownerUsuarioId = await createUsuario(ownerPersonaId, OWNER.email, OWNER.password)
    await assignRole(ownerUsuarioId, "super_admin")

    // Admins
    for (const a of ADMINS) {
      const pId = await createPersonaIfNotExists(a)
      const uId = await createUsuario(pId, a.email, a.password)
      await createAdministrador(pId, a.sucursal_id)
      await assignRole(uId, "admin_sucursal")
    }

    // Miembros (clientes)
    for (const m of MEMBERS) {
      const pId = await createPersonaIfNotExists(m)
      const uId = await createUsuario(pId, m.email, "cliente123")
      await createMiembro(pId, 1) // por defecto asignamos sucursal 1 (ajustar si hace falta)
      await assignRole(uId, "miembro")
    }

    await conn.commit()
    console.log("Seed completed successfully.")
  } catch (err) {
    await conn.rollback()
    console.error("Seed failed:", err)
  } finally {
    conn.release()
    await pool.end()
  }
}

run().catch((e) => { console.error(e); process.exit(1) })
