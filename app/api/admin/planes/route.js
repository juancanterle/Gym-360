import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/database"

export async function GET(request) {
  try {
    const planes = await executeQuery(
      `SELECT 
        id,
        nombre,
        descripcion,
        precio_mensual,
        duracion_meses,
        acceso_clases,
        acceso_equipos,
        activo
       FROM planes_membresia
       WHERE activo = TRUE
       ORDER BY precio_mensual ASC`
    )

    return NextResponse.json({ success: true, data: planes })
  } catch (error) {
    console.error("[API Error] GET /admin/planes →", error)
    return NextResponse.json(
      { success: false, error: "Error obteniendo planes", details: error.message },
      { status: 500 }
    )
  }
}
