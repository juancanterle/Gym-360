import { query } from "@/lib/database"

export async function GET(request) {
  try {
    // Obtener resumen por sucursal
    const sucursales = await query(`
      SELECT 
        s.id,
        s.nombre,
        s.direccion,
        s.activa,
        COUNT(DISTINCT m.id) as total_miembros,
        COUNT(DISTINCT CASE WHEN mem.estado = 'activa' THEN mem.id END) as membresias_activas,
        COUNT(DISTINCT CASE WHEN mem.estado = 'vencida' THEN mem.id END) as membresias_vencidas,
        COUNT(DISTINCT CASE WHEN mem.estado = 'suspendida' THEN mem.id END) as membresias_suspendidas,
        COALESCE(SUM(CASE 
          WHEN p.estado = 'pendiente' 
          AND p.fecha_vencimiento < CURDATE() 
          THEN p.monto 
          ELSE 0 
        END), 0) as deuda_total,
        COUNT(DISTINCT CASE 
          WHEN p.estado = 'pendiente' 
          AND p.fecha_vencimiento < CURDATE() 
          THEN m.id 
        END) as miembros_con_deuda
      FROM sucursales s
      LEFT JOIN miembros m ON s.id = m.sucursal_id
      LEFT JOIN membresias mem ON m.id = mem.miembro_id
      LEFT JOIN pagos p ON mem.id = p.membresia_id
      GROUP BY s.id, s.nombre, s.direccion, s.activa
      ORDER BY s.nombre
    `)

    return Response.json({
      success: true,
      data: sucursales,
    })
  } catch (error) {
    console.error("Error obteniendo membresías:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
