import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/database"

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const sucursalId = searchParams.get("sucursal_id")

    let query = `
      SELECT 
        m.id,
        m.numero_miembro,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        p.telefono,
        m.activo,
        m.fecha_registro,
        s.nombre as sucursal_nombre,
        mem.estado as estado_membresia,
        mem.fecha_fin as fecha_fin_membresia,
        pm.nombre as plan_nombre,
        (SELECT COUNT(*) FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente') as pagos_pendientes,
        (SELECT COUNT(*) FROM pagos p 
         WHERE p.membresia_id = mem.id 
         AND p.estado = 'pendiente'
         AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COUNT(*) FROM asistencias a 
         WHERE a.miembro_id = m.id) as total_asistencias
      FROM miembros m
      LEFT JOIN personas p ON m.persona_id = p.id
      LEFT JOIN sucursales s ON m.sucursal_id = s.id
      LEFT JOIN membresias mem ON m.id = mem.miembro_id AND mem.estado = 'activa'
      LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
    `

    const params = []

    if (sucursalId) {
      query += ` WHERE m.sucursal_id = ?`
      params.push(sucursalId)
    }

    query += ` ORDER BY m.fecha_registro DESC`

    const miembros = await executeQuery(query, params)

    return NextResponse.json({ success: true, data: miembros })
  } catch (error) {
    console.error("[API Error] GET /admin/miembros →", error)
    return NextResponse.json(
      { success: false, error: "Error obteniendo miembros", details: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const {
      nombre,
      apellido,
      email,
      telefono,
      fecha_nacimiento,
      genero,
      direccion,
      sucursal_id,
      plan_id,
    } = body

    // Validaciones
    if (!nombre || !apellido || !email || !sucursal_id || !plan_id) {
      return NextResponse.json(
        { success: false, error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe
    const existingPersona = await executeQuery(
      `SELECT id FROM personas WHERE email = ?`,
      [email]
    )

    if (existingPersona.length > 0) {
      return NextResponse.json(
        { success: false, error: "El email ya está registrado" },
        { status: 400 }
      )
    }

    // Crear persona
    const resultPersona = await executeQuery(
      `INSERT INTO personas (nombre, apellido, email, telefono, fecha_nacimiento, genero, direccion, fecha_creacion, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, 1)`,
      [nombre, apellido, email, telefono || null, fecha_nacimiento || null, genero || null, direccion || null]
    )

    const personaId = resultPersona.insertId

    // Insertar miembro referenciando persona
    const resultMiembro = await executeQuery(
      `INSERT INTO miembros (numero_miembro, fecha_registro, activo, sucursal_id, persona_id)
       VALUES (NULL, CURDATE(), 1, ?, ?)`,
      [sucursal_id, personaId]
    )

    const miembroId = resultMiembro.insertId

    // Obtener información del plan
    const plan = await executeQuery(
      `SELECT * FROM planes_membresia WHERE id = ?`,
      [plan_id]
    )

    if (plan.length === 0) {
      return NextResponse.json(
        { success: false, error: "Plan no encontrado" },
        { status: 404 }
      )
    }

    // Crear membresía automáticamente
    const fechaInicio = new Date()
    const fechaFin = new Date()
    fechaFin.setMonth(fechaFin.getMonth() + plan[0].duracion_meses)

    await executeQuery(
      `INSERT INTO membresias 
        (miembro_id, plan_id, sucursal_id, fecha_inicio, fecha_fin, precio_pagado, estado)
       VALUES (?, ?, ?, ?, ?, ?, 'activa')`,
      [miembroId, plan_id, sucursal_id, fechaInicio.toISOString().split('T')[0], fechaFin.toISOString().split('T')[0], plan[0].precio_mensual]
    )

    return NextResponse.json({
      success: true,
      data: { id: miembroId },
      message: "Miembro creado exitosamente",
    })
  } catch (error) {
    console.error("[API Error] POST /admin/miembros →", error)
    return NextResponse.json(
      { success: false, error: "Error creando miembro", details: error.message },
      { status: 500 }
    )
  }
}
