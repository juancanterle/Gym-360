import { query } from "@/lib/database"

export async function GET(request) {
  try {
    console.log("[v0] Obteniendo datos del dashboard super admin")

    // Métricas generales del sistema
    const metricas = await query(`
      SELECT 
        (SELECT COUNT(*) FROM sucursales WHERE activa = TRUE) as total_sucursales,
        (SELECT COUNT(*) FROM miembros WHERE activo = TRUE) as miembros_activos,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         WHERE p.estado = 'pagado'
           AND MONTH(p.fecha_pago) = MONTH(CURDATE())
           AND YEAR(p.fecha_pago) = YEAR(CURDATE())) as ingresos_mensuales,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         WHERE p.estado = 'pendiente'
           AND p.fecha_vencimiento < CURDATE()) as deuda_total,
        (SELECT COUNT(*) FROM pagos p 
         WHERE p.estado = 'pendiente'
           AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COUNT(*) FROM pagos p 
         WHERE p.estado = 'pendiente') as pagos_pendientes_total
    `)

    // Información de cada sucursal
    const sucursales = await query(`
      SELECT 
        s.id, s.nombre, s.direccion, s.activa,
        p.nombre as admin_nombre, p.apellido as admin_apellido,
        (SELECT COUNT(*) FROM miembros WHERE sucursal_id = s.id AND activo = TRUE) as miembros_activos,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         JOIN membresias mem ON p.membresia_id = mem.id 
         WHERE mem.sucursal_id = s.id 
           AND p.estado = 'pagado'
           AND MONTH(p.fecha_pago) = MONTH(CURDATE())
           AND YEAR(p.fecha_pago) = YEAR(CURDATE())) as ingresos_mes,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         JOIN membresias mem ON p.membresia_id = mem.id 
         WHERE mem.sucursal_id = s.id 
           AND p.estado = 'pendiente'
           AND p.fecha_vencimiento < CURDATE()) as deuda_vencida,
        (SELECT COUNT(*) FROM pagos p 
         JOIN membresias mem ON p.membresia_id = mem.id 
         WHERE mem.sucursal_id = s.id 
           AND p.estado = 'pendiente'
           AND p.fecha_vencimiento < CURDATE()) as pagos_vencidos,
        (SELECT COUNT(*) FROM clases WHERE sucursal_id = s.id AND estado = 'programada') as total_clases,
        (SELECT COALESCE(AVG(c.inscritos_actuales / c.capacidad_maxima * 100), 0) 
         FROM clases c WHERE c.sucursal_id = s.id AND c.estado = 'programada') as ocupacion_promedio
      FROM sucursales s
      LEFT JOIN administradores a ON s.id = a.sucursal_id
      LEFT JOIN personas p ON p.id = a.persona_id
      LEFT JOIN usuarios u ON u.persona_id = p.id AND u.activo = 1
      ORDER BY s.nombre
    `)

    // Administradores recientes
    const administradores = await query(`
      SELECT 
        a.id AS administrador_id,
        p.nombre, p.apellido, u.activo,
        s.nombre AS sucursal_nombre
      FROM administradores a
      JOIN personas p ON p.id = a.persona_id
      JOIN usuarios u ON u.persona_id = p.id
      LEFT JOIN sucursales s ON a.sucursal_id = s.id
      WHERE u.activo = 1
      ORDER BY u.fecha_creacion DESC
      LIMIT 4
    `)

    return Response.json({
      success: true,
      data: {
        metricas: metricas[0],
        sucursales,
        administradores,
      },
    })
  } catch (error) {
    console.error("Error obteniendo datos del dashboard super admin:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
