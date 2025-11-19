import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/database"

export async function GET(request, { params }) {
  try {
    const { id } = params

    // Información del miembro (incluye datos de persona)
    const miembro = await executeQuery(
      `SELECT 
        m.id,
        m.numero_miembro,
        m.fecha_registro,
        m.activo,
        m.sucursal_id,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        p.telefono,
        p.fecha_nacimiento,
        p.genero,
        s.nombre as sucursal_nombre
       FROM miembros m
       LEFT JOIN personas p ON m.persona_id = p.id
       LEFT JOIN sucursales s ON m.sucursal_id = s.id
       WHERE m.id = ?`,
      [id]
    )

    if (miembro.length === 0) {
      return NextResponse.json(
        { success: false, error: "Miembro no encontrado" },
        { status: 404 }
      )
    }

    // Membresía activa
    const membresia = await executeQuery(
      `SELECT 
        mem.*,
        pm.nombre as plan_nombre,
        pm.precio_mensual as precio
       FROM membresias mem
       JOIN planes_membresia pm ON mem.plan_id = pm.id
       WHERE mem.miembro_id = ?
       ORDER BY mem.fecha_inicio DESC
       LIMIT 1`,
      [id]
    )

    // Historial de pagos
    const pagos = await executeQuery(
      `SELECT 
        p.*
       FROM pagos p
       JOIN membresias mem ON p.membresia_id = mem.id
       WHERE mem.miembro_id = ?
       ORDER BY p.fecha_vencimiento DESC
       LIMIT 20`,
      [id]
    )

    // Historial de asistencias (últimas 30)
    const asistencias = await executeQuery(
      `SELECT *
       FROM asistencias
       WHERE miembro_id = ?
       ORDER BY fecha_entrada DESC
       LIMIT 30`,
      [id]
    )

    // Clases inscritas
    const clases = await executeQuery(
      `SELECT 
        c.id,
        tc.nombre as tipo_clase,
        CONCAT(pe.nombre, ' ', pe.apellido) as entrenador,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        ic.asistio,
        ic.fecha_inscripcion
       FROM inscripciones_clases ic
       JOIN clases c ON ic.clase_id = c.id
       JOIN tipos_clases tc ON c.tipo_clase_id = tc.id
       LEFT JOIN entrenadores e ON c.entrenador_id = e.id
       LEFT JOIN personas pe ON e.persona_id = pe.id
       WHERE ic.miembro_id = ?
       ORDER BY c.fecha DESC
       LIMIT 20`,
      [id]
    )

    return NextResponse.json({
      success: true,
      data: {
        miembro: miembro[0],
        membresia: membresia[0] || null,
        pagos,
        asistencias,
        clases,
      },
    })
  } catch (error) {
    console.error("[API Error] GET /admin/miembros/[id]/detalle →", error)
    return NextResponse.json(
      { success: false, error: "Error obteniendo detalle del miembro", details: error.message },
      { status: 500 }
    )
  }
}
