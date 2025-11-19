import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const sucursalId = params.id

    // Información de la sucursal
    const sucursalResult = await query(
      `SELECT s.*, 
        COUNT(DISTINCT m.id) as total_miembros,
        COUNT(DISTINCT c.id) as total_clases,
        COUNT(DISTINCT e.id) as total_entrenadores
       FROM sucursales s
       LEFT JOIN miembros m ON s.id = m.sucursal_id AND m.activo = TRUE
       LEFT JOIN clases c ON s.id = c.sucursal_id
       LEFT JOIN entrenadores e ON s.id = e.sucursal_id
       WHERE s.id = ?
       GROUP BY s.id`,
      [sucursalId],
    )

    if (!sucursalResult || sucursalResult.length === 0) {
      return NextResponse.json({ success: false, error: "Sucursal no encontrada" }, { status: 404 })
    }

    const sucursal = sucursalResult[0]

    // Miembros de la sucursal con estado de membresía
    const miembros = await query(
      `SELECT 
        m.id,
        m.numero_miembro,
        p.id as persona_id,
        p.nombre,
        p.apellido,
        p.email,
        m.fecha_registro,
        mem.estado as membresia_estado,
        mem.fecha_fin,
        pm.nombre as plan_nombre,
        pm.precio_mensual as precio_plan,
        DATEDIFF(mem.fecha_fin, NOW()) as dias_restantes
       FROM miembros m
       LEFT JOIN personas p ON m.persona_id = p.id
       LEFT JOIN membresias mem ON m.id = mem.miembro_id
       LEFT JOIN planes_membresia pm ON mem.plan_id = pm.id
       WHERE m.sucursal_id = ?
       ORDER BY m.fecha_registro DESC`,
      [sucursalId],
    )

    // Clases de la sucursal
    const clases = await query(
      `SELECT 
        c.id,
        tc.nombre as tipo_clase,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.capacidad_maxima,
        c.inscritos_actuales,
        CONCAT(pe.nombre, ' ', pe.apellido) as entrenador_nombre,
        (SELECT COUNT(*) FROM inscripciones_clases ic WHERE ic.clase_id = c.id AND ic.asistio = 0) as reservas_actuales
       FROM clases c
       LEFT JOIN tipos_clases tc ON tc.id = c.tipo_clase_id
       LEFT JOIN entrenadores e ON c.entrenador_id = e.id
       LEFT JOIN personas pe ON e.persona_id = pe.id
       WHERE c.sucursal_id = ?
       ORDER BY c.fecha, c.hora_inicio`,
      [sucursalId],
    )

    // Ingresos del mes
    const ingresosResult = await query(
      `SELECT COALESCE(SUM(p.monto), 0) as ingresos_mes
       FROM pagos p
       JOIN membresias mem ON p.membresia_id = mem.id
       WHERE mem.sucursal_id = ?
       AND MONTH(p.fecha_pago) = MONTH(NOW())
       AND YEAR(p.fecha_pago) = YEAR(NOW())
       AND p.estado = 'pagado'`,
      [sucursalId],
    )

    // Pagos pendientes
    const pagosPendientes = await query(
      `SELECT COUNT(*) as total
       FROM pagos p
       JOIN membresias mem ON p.membresia_id = mem.id
       WHERE mem.sucursal_id = ?
       AND p.estado = 'pendiente'`,
      [sucursalId],
    )

    return NextResponse.json({
      success: true,
      data: {
        sucursal,
        miembros,
        clases,
        metricas: {
          ingresos_mes: ingresosResult[0]?.ingresos_mes || 0,
          pagos_pendientes: pagosPendientes[0]?.total || 0,
        },
      },
    })
  } catch (error) {
    console.error("Error obteniendo detalles de sucursal:", error)
    return NextResponse.json({ success: false, error: "Error del servidor" }, { status: 500 })
  }
}
