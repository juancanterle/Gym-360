import { NextResponse } from "next/server"
import { query } from "@/lib/database"
import bcrypt from "bcryptjs"

export async function POST(request) {
  try {
    const { nombre, apellido, email, telefono, password, sucursal_id } = await request.json()

    if (!sucursal_id) {
      return NextResponse.json({ success: false, error: "Debe seleccionar una sucursal" })
    }

    const sucursalIdNum = Number.parseInt(sucursal_id, 10)
    if (isNaN(sucursalIdNum)) {
      return NextResponse.json({ success: false, error: "ID de sucursal inválido" })
    }

    // Verificar si el email ya existe en usuarios
    const existingUser = await query("SELECT id FROM usuarios WHERE email = ?", [email])
    if (existingUser.length > 0) {
      return NextResponse.json({ success: false, error: "El email ya está registrado" })
    }

    // Verificar que la sucursal exista y esté activa
    const sucursalExists = await query("SELECT id, nombre FROM sucursales WHERE id = ? AND activa = TRUE", [
      sucursalIdNum,
    ])
    if (sucursalExists.length === 0) {
      return NextResponse.json({ success: false, error: "La sucursal seleccionada no está disponible" })
    }

    // Crear persona
    const personaRes = await query(
      "INSERT INTO personas (nombre, apellido, email, telefono, fecha_creacion) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)",
      [nombre, apellido, email, telefono],
    )
    const personaId = personaRes.insertId

    // Crear usuario con bcrypt
    const passwordHash = await bcrypt.hash(password, 10)
    const usuarioRes = await query("INSERT INTO usuarios (persona_id, email, password_hash, activo) VALUES (?, ?, ?, 1)", [
      personaId,
      email,
      passwordHash,
    ])
    const usuarioId = usuarioRes.insertId

    // Crear miembro
    const lastMiembro = await query("SELECT MAX(id) as max_id FROM miembros")
    const nextId = (lastMiembro[0]?.max_id || 0) + 1
    const numeroMiembro = `M${String(nextId).padStart(6, "0")}`

    const miembroRes = await query(
      "INSERT INTO miembros (persona_id, numero_miembro, sucursal_id, activo) VALUES (?, ?, ?, 1)",
      [personaId, numeroMiembro, sucursalIdNum],
    )

    // Asegurar rol 'miembro' y asociar en usuarios_roles
    let roleRows = await query("SELECT id FROM roles WHERE nombre = ? LIMIT 1", ["miembro"])
    let rolId
    if (roleRows.length === 0) {
      const r = await query("INSERT INTO roles (nombre) VALUES (?)", ["miembro"])
      rolId = r.insertId
    } else {
      rolId = roleRows[0].id
    }
    await query("INSERT INTO usuarios_roles (usuario_id, rol_id) VALUES (?, ?)", [usuarioId, rolId])

    // Crear membresía inicial (plan_id fijo = 1)
    const planInfo = await query("SELECT precio_mensual FROM planes_membresia WHERE id = 1")
    const precioPlan = planInfo[0]?.precio_mensual || 0
    await query(
      `INSERT INTO membresias (miembro_id, plan_id, sucursal_id, fecha_inicio, fecha_fin, precio_pagado, estado) 
       VALUES (?, 1, ?, NOW(), DATE_ADD(NOW(), INTERVAL 1 MONTH), ?, 'activa')`,
      [miembroRes.insertId, sucursalIdNum, precioPlan],
    )

    const user = {
      id: usuarioId,
      nombre,
      apellido,
      email,
      tipo: "miembro",
      sucursal_id: sucursalIdNum,
      sucursal_nombre: sucursalExists[0].nombre,
    }

    return NextResponse.json({ success: true, user, redirectUrl: "/dashboard/cliente" })
  } catch (error) {
    console.error("[v1] Error en registro:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor: " + error.message })
  }
}
