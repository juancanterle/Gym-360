import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/database";

export async function GET(req, { params }) {
  try {
    const { id } = params; // id de la sucursal

    const query = `
      SELECT 
        c.id,
        tc.nombre AS tipo_clase,
        CONCAT(pe.nombre, ' ', pe.apellido) AS entrenador,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.capacidad_maxima,
        c.inscritos_actuales,
        ROUND((c.inscritos_actuales / c.capacidad_maxima) * 100, 1) AS ocupacion_porcentaje
      FROM clases c
      LEFT JOIN tipos_clases tc ON tc.id = c.tipo_clase_id
      LEFT JOIN entrenadores e ON e.id = c.entrenador_id
      LEFT JOIN personas pe ON e.persona_id = pe.id
      WHERE c.sucursal_id = ?
      ORDER BY c.fecha DESC, c.hora_inicio ASC
    `;

    const clases = await executeQuery(query, [id]);

    return NextResponse.json({ success: true, data: clases });
  } catch (error) {
    console.error("[API Error] /sucursales/[id]/clases →", error);
    return NextResponse.json(
      { success: false, error: "Error obteniendo clases", details: error.message },
      { status: 500 }
    );
  }
}
