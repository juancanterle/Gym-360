import { authenticate } from "../../../../lib/auth.js"


export async function POST(request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return Response.json({ error: "Email y contraseña son requeridos" }, { status: 400 })
    }

    const user = await authenticate(email, password)

    if (!user) {
      return Response.json({ error: "Credenciales inválidas" }, { status: 401 })
    }

    // Determinar la ruta de redirección según los roles/perfil devuelto por authenticate
    let redirectUrl = "/dashboard"

    // Si es miembro (tiene miembro_id) -> cliente
    if (user.miembro_id) {
      redirectUrl = "/dashboard/cliente"
    } else {
      // roles puede ser un array o undefined
      const roles = Array.isArray(user.roles) ? user.roles : (user.roles ? (String(user.roles).split(",")) : [])
      if (roles.includes("super_admin")) {
        redirectUrl = "/dashboard/super-admin"
      } else if (roles.includes("admin_sucursal")) {
        redirectUrl = "/dashboard/admin"
      } else {
        redirectUrl = "/dashboard"
      }
    }

    return Response.json({
      success: true,
      user: user,
      redirectUrl: redirectUrl,
    })
  } catch (error) {
    console.error("Error en login:", error)
    return Response.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
