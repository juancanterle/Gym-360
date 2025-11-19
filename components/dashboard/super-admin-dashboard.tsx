"use client"

import { useState, useEffect } from "react"
import { motion, type Variants, type Transition, type Easing } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  Plus,
  Settings,
  Shield,
  Loader2,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  AlertTriangle,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { AdminManagement } from "./admin-management"
import { SucursalManagement } from "./sucursal-management"
import { MembresiasSection } from "./membresias-section"
import { MiembrosGestionSection } from "./miembros-gestion-section"

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as Easing, // 👈 TypeScript necesita el cast explícito
    },
  },
}

const cardHoverVariants: Variants = {
  rest: { scale: 1 },
  hover: {
    scale: 1.02,
    transition: {
      duration: 0.3,
      ease: "easeInOut" as Easing, // 👈 lo mismo acá
    },
  },
}


export function SuperAdminDashboard() {
  const [activeView, setActiveView] = useState<"dashboard" | "admins" | "sucursales">("dashboard")
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [sucursalesData, setSucursalesData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [expandedSucursal, setExpandedSucursal] = useState<number | null>(null)
  const [expandedClase, setExpandedClase] = useState<number | null>(null)
  const [clasesData, setClasesData] = useState<{ [key: number]: any[] }>({})
  const [miembrosData, setMiembrosData] = useState<{ [key: number]: any[] }>({})
  const [loadingClases, setLoadingClases] = useState(false)
  const [loadingMiembros, setLoadingMiembros] = useState(false)

  // Estados para Nueva Sucursal
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    nombre: "",
    direccion: "",
    telefono: "",
    email: "",
    capacidad_maxima: "",
    fecha_apertura: "",
  })
  const [submitting, setSubmitting] = useState(false)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      console.log("[v0] Cargando dashboard super admin")

      const response = await fetch("/api/super-admin/dashboard")

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Respuesta del API:", data)

      if (data.success) {
        setDashboardData(data.data)
        console.log("[v0] Datos del dashboard cargados:", data.data)
      } else {
        setError(data.error || "Error cargando datos")
        console.error("[v0] Error en respuesta:", data.error)
      }

      const sucursalesResponse = await fetch("/api/dashboard/sucursales")
      if (sucursalesResponse.ok) {
        const sucursalesResult = await sucursalesResponse.json()
        if (sucursalesResult.success) {
          setSucursalesData(sucursalesResult.data || [])
        }
      }
    } catch (err: any) {
      console.error("[v0] Error cargando dashboard super admin:", err)
      setError(`Error de conexión: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeView === "dashboard") {
      fetchDashboardData()
    }
  }, [activeView])

  const toggleSucursal = async (sucursalId: number) => {
    if (expandedSucursal === sucursalId) {
      setExpandedSucursal(null)
      setExpandedClase(null)
    } else {
      setExpandedSucursal(sucursalId)
      setExpandedClase(null)

      if (!clasesData[sucursalId]) {
        setLoadingClases(true)
        try {
          const response = await fetch(`/api/dashboard/sucursales/${sucursalId}/clases`)
          if (response.ok) {
            const result = await response.json()
            if (result.success) {
              setClasesData((prev) => ({ ...prev, [sucursalId]: result.data || [] }))
            }
          }
        } catch (err) {
          console.error("[v0] Error cargando clases:", err)
        } finally {
          setLoadingClases(false)
        }
      }
    }
  }

  const toggleClase = async (claseId: number) => {
    if (expandedClase === claseId) {
      setExpandedClase(null)
    } else {
      setExpandedClase(claseId)

      if (!miembrosData[claseId]) {
        setLoadingMiembros(true)
        try {
          const response = await fetch(`/api/dashboard/clases/${claseId}/miembros`)
          if (response.ok) {
            const result = await response.json()
            if (result.success) {
              setMiembrosData((prev) => ({ ...prev, [claseId]: result.data || [] }))
            }
          }
        } catch (err) {
          console.error("[v0] Error cargando miembros:", err)
        } finally {
          setLoadingMiembros(false)
        }
      }
    }
  }

  const handleSubmitSucursal = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nombre || !formData.direccion || !formData.capacidad_maxima) {
      toast.error("Nombre, dirección y capacidad son obligatorios")
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        nombre: formData.nombre,
        direccion: formData.direccion,
        telefono: formData.telefono || null,
        email: formData.email || null,
        capacidad_maxima: parseInt(formData.capacidad_maxima),
        fecha_apertura: formData.fecha_apertura || null,
      }

      const response = await fetch("/api/super-admin/sucursales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Sucursal creada correctamente")
        setIsDialogOpen(false)
        setFormData({
          nombre: "",
          direccion: "",
          telefono: "",
          email: "",
          capacidad_maxima: "",
          fecha_apertura: "",
        })
        // Recargar datos del dashboard y sucursales
        await fetchDashboardData()
      } else {
        toast.error(result.error || "Error al crear sucursal")
      }
    } catch (error) {
      console.error("Error creando sucursal:", error)
      toast.error("Error de conexión al servidor")
    } finally {
      setSubmitting(false)
    }
  }

  const getSemaforizacionColor = (porcentaje: number, tipo: "ocupacion" | "asistencia" | "pagos") => {
    if (tipo === "ocupacion" || tipo === "asistencia") {
      if (porcentaje >= 80) return "default" // Verde
      if (porcentaje >= 60) return "secondary" // Amarillo
      return "destructive" // Rojo
    } else {
      // pagos
      if (porcentaje >= 90) return "default" // Verde (90%+ pagos al día)
      if (porcentaje >= 70) return "secondary" // Amarillo
      return "destructive" // Rojo
    }
  }

  if (activeView === "sucursales") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setActiveView("dashboard")}>
            ← Volver al Dashboard
          </Button>
        </div>
        <SucursalManagement />
      </div>
    )
  }

  if (activeView === "admins") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={() => setActiveView("dashboard")}>
            ← Volver al Dashboard
          </Button>
        </div>
        <AdminManagement onUpdate={fetchDashboardData} />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Cargando dashboard...</span>
      </div>
    )
  }

  if (error || !dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{error || "No se pudieron cargar los datos"}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Por favor, verifica que:</p>
            <ul className="list-disc list-inside text-sm text-muted-foreground mt-2">
              <li>La base de datos esté conectada</li>
              <li>El servidor esté corriendo</li>
              <li>Las credenciales sean correctas</li>
            </ul>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { metricas, sucursales = [], administradores = [] } = dashboardData

  const semaforizacionData = {
    morosidad_porcentaje:
      metricas.ingresos_mensuales > 0 ? ((metricas.deuda_total || 0) / metricas.ingresos_mensuales) * 100 : 0,
    asistencia_promedio: 75,
    ocupacion_promedio:
      sucursales.length > 0
        ? sucursales.reduce((acc: number, s: any) => acc + Number(s.ocupacion_promedio || 0), 0) / sucursales.length
        : 0,
    retencion_porcentaje: 85,
  }

  return (
    <motion.div className="space-y-6" variants={containerVariants} initial="hidden" animate="visible">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-balance">Panel de Control - Propietario</h1>
          <p className="text-muted-foreground">Gestión integral de todas las sucursales GYM360</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#15803d] hover:bg-[#166534]">
                <Plus className="h-4 w-4 mr-2" />
                Nueva Sucursal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Nueva Sucursal</DialogTitle>
                <DialogDescription>Crea una nueva sucursal para la cadena de gimnasios</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitSucursal} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">
                      Nombre <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Ej: GYM360 Centro"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capacidad_maxima">
                      Capacidad Máxima <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="capacidad_maxima"
                      type="number"
                      value={formData.capacidad_maxima}
                      onChange={(e) => setFormData({ ...formData, capacidad_maxima: e.target.value })}
                      placeholder="Ej: 100"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="direccion">
                    Dirección <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="direccion"
                    value={formData.direccion}
                    onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                    placeholder="Calle, número, colonia, ciudad"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input
                      id="telefono"
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      placeholder="Ej: 555-1234"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="contacto@gym360.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fecha_apertura">Fecha de Apertura</Label>
                  <Input
                    id="fecha_apertura"
                    type="date"
                    value={formData.fecha_apertura}
                    onChange={(e) => setFormData({ ...formData, fecha_apertura: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={submitting} className="bg-[#15803d] hover:bg-[#166534]">
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creando...
                      </>
                    ) : (
                      "Crear Sucursal"
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Configuración
          </Button>
        </div>
      </motion.div>

      {/* Métricas Generales */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d] hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sucursales</CardTitle>
              <Building2 className="h-4 w-4 text-[#15803d]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">{metricas.total_sucursales || 0}</div>
              <p className="text-xs text-muted-foreground">Sucursales activas</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#84cc16] hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
              <Users className="h-4 w-4 text-[#84cc16]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#84cc16]">{metricas.miembros_activos || 0}</div>
              <p className="text-xs text-muted-foreground">En todas las sucursales</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d] hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
              <DollarSign className="h-4 w-4 text-[#15803d]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">
                ${Number(metricas.ingresos_mensuales || 0).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Total del mes actual</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#84cc16] hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Crecimiento</CardTitle>
              <TrendingUp className="h-4 w-4 text-[#84cc16]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#84cc16]">+15.2%</div>
              <p className="text-xs text-muted-foreground">Crecimiento anual</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Panel de Semaforización */}
      <div id="rendimiento">
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">Panel de Semaforización</CardTitle>
            <CardDescription>Indicadores visuales de estado del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center justify-between p-4 bg-white rounded-lg">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Morosidad</p>
                  <p className="text-sm text-muted-foreground">Pagos vencidos</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{semaforizacionData.morosidad_porcentaje.toFixed(1)}%</p>
                  <Badge
                    variant={
                      semaforizacionData.morosidad_porcentaje < 10
                        ? "default"
                        : semaforizacionData.morosidad_porcentaje < 30
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {semaforizacionData.morosidad_porcentaje < 10
                      ? "Óptimo"
                      : semaforizacionData.morosidad_porcentaje < 30
                        ? "Atención"
                        : "Crítico"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white rounded-lg">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Asistencia</p>
                  <p className="text-sm text-muted-foreground">Promedio de presencia</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{semaforizacionData.asistencia_promedio.toFixed(1)}%</p>
                  <Badge
                    variant={
                      semaforizacionData.asistencia_promedio >= 80
                        ? "default"
                        : semaforizacionData.asistencia_promedio >= 60
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {semaforizacionData.asistencia_promedio >= 80
                      ? "Óptimo"
                      : semaforizacionData.asistencia_promedio >= 60
                      ? "Atención"
                      : "Crítico"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white rounded-lg">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Ocupación</p>
                  <p className="text-sm text-muted-foreground">Capacidad utilizada</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{semaforizacionData.ocupacion_promedio.toFixed(1)}%</p>
                  <Badge
                    variant={
                      semaforizacionData.ocupacion_promedio > 80
                        ? "default"
                        : semaforizacionData.ocupacion_promedio > 60
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {semaforizacionData.ocupacion_promedio > 80
                      ? "Óptimo"
                      : semaforizacionData.ocupacion_promedio > 60
                        ? "Atención"
                        : "Crítico"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white rounded-lg">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Retención</p>
                  <p className="text-sm text-muted-foreground">Membresías activas</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{semaforizacionData.retencion_porcentaje.toFixed(1)}%</p>
                  <Badge
                    variant={
                      semaforizacionData.retencion_porcentaje >= 85
                        ? "default"
                        : semaforizacionData.retencion_porcentaje >= 70
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {semaforizacionData.retencion_porcentaje >= 85
                      ? "Óptimo"
                      : semaforizacionData.retencion_porcentaje >= 70
                      ? "Atención"
                      : "Crítico"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-medium text-blue-900 mb-2">Referencia de Colores:</p>
              <div className="flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <Badge variant="default">Verde: Óptimo (&gt;80%)</Badge>
                </span>
                <span className="flex items-center gap-1">
                  <Badge variant="secondary">Amarillo: Atención (60-80%)</Badge>
                </span>
                <span className="flex items-center gap-1">
                  <Badge variant="destructive">Rojo: Crítico (&lt;60%)</Badge>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      </div>

      <div id="clases">
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-bold">Sistema de Drill Down - 3 Niveles (Acordeón)</CardTitle>
              <CardDescription>
                Haz clic en cada nivel para expandir y ver más detalles. Nivel 1: Sucursales → Nivel 2: Clases → Nivel 3:
                Miembros inscritos
              </CardDescription>
            </CardHeader>
          <CardContent>
            {sucursales.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground mb-4">
                  <Badge variant="outline" className="mr-2">
                    Nivel 1
                  </Badge>
                  Sucursales →
                  <Badge variant="outline" className="mx-2">
                    Nivel 2
                  </Badge>
                  Clases →
                  <Badge variant="outline" className="ml-2">
                    Nivel 3
                  </Badge>
                  Miembros inscritos
                </p>

                {sucursales.map((sucursal: any) => (
                  <div key={sucursal.id} className="border rounded-lg overflow-hidden">
                    {/* Nivel 1: Sucursal */}
                    <div
                      className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => toggleSucursal(sucursal.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {expandedSucursal === sucursal.id ? (
                            <ChevronDown className="h-5 w-5 text-[#15803d]" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-[#15803d]" />
                          )}
                          <Building2 className="h-5 w-5 text-[#15803d]" />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{sucursal.nombre}</h3>
                              <Badge variant="outline" className="text-xs">
                                Nivel 1
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{sucursal.direccion}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          {/* Solo mostrar: cantidad de miembros y estado */}
                          <div className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-blue-500" />
                            <span className="font-semibold text-lg">{sucursal.miembros_activos || 0}</span>
                            <span className="text-sm text-muted-foreground">miembros</span>
                          </div>
                          
                          <Badge 
                            variant={sucursal.activa ? "default" : "secondary"} 
                            className={sucursal.activa ? "bg-green-500 hover:bg-green-600" : ""}
                          >
                            {sucursal.activa ? "✓ Activa" : "○ Inactiva"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Nivel 2: Clases */}
                    {expandedSucursal === sucursal.id && (
                      <div className="bg-muted/30 p-4 border-t">
                        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                          <Badge variant="outline">Nivel 2</Badge>
                          Clases de {sucursal.nombre}
                        </h4>
                        {loadingClases ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span className="ml-2 text-sm">Cargando clases...</span>
                          </div>
                        ) : clasesData[sucursal.id] && clasesData[sucursal.id].length > 0 ? (
                          <div className="space-y-2">
                            {clasesData[sucursal.id].map((clase: any) => {
                              const ocupacionPorcentaje = Number(clase.ocupacion_porcentaje || 0)
                              
                              // Formatear fecha y hora
                              const fechaFormateada = clase.fecha 
                                ? new Date(clase.fecha).toLocaleDateString("es-MX", { 
                                    weekday: "short", 
                                    month: "short", 
                                    day: "numeric" 
                                  })
                                : "Sin fecha"
                              
                              const horario = clase.hora_inicio && clase.hora_fin
                                ? `${clase.hora_inicio.substring(0, 5)} - ${clase.hora_fin.substring(0, 5)}`
                                : "Sin horario"

                              return (
                                <div key={clase.id} className="border rounded-lg overflow-hidden bg-white">
                                  <div
                                    className="p-3 hover:bg-muted/50 transition-colors cursor-pointer"
                                    onClick={() => toggleClase(clase.id)}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        {expandedClase === clase.id ? (
                                          <ChevronDown className="h-4 w-4" />
                                        ) : (
                                          <ChevronRight className="h-4 w-4" />
                                        )}
                                        <div>
                                          <p className="font-medium text-sm">{clase.tipo_clase || "Clase sin nombre"}</p>
                                          <p className="text-xs text-muted-foreground">
                                            📅 {fechaFormateada} • 🕐 {horario}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                            👤 {clase.entrenador || "Sin entrenador asignado"}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <div className="text-right text-xs">
                                          <p className="font-medium">
                                            {clase.inscritos_actuales || 0}/{clase.capacidad_maxima || 0}
                                          </p>
                                          <p className="text-muted-foreground">
                                            Ocupación: {ocupacionPorcentaje.toFixed(0)}%
                                          </p>
                                        </div>
                                        <Badge variant={getSemaforizacionColor(ocupacionPorcentaje, "ocupacion")}>
                                          {ocupacionPorcentaje >= 80
                                            ? "🔥 Alta"
                                            : ocupacionPorcentaje >= 60
                                              ? "📊 Media"
                                              : "📉 Baja"}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Nivel 3: Miembros */}
                                  {expandedClase === clase.id && (
                                    <div className="bg-muted/50 p-3 border-t">
                                      <h5 className="text-xs font-semibold mb-2 flex items-center gap-2">
                                        <Badge variant="outline" className="text-xs">
                                          Nivel 3
                                        </Badge>
                                        Miembros inscritos en {clase.nombre}
                                      </h5>
                                      {loadingMiembros ? (
                                        <div className="flex items-center justify-center py-2">
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                          <span className="ml-2 text-xs">Cargando miembros...</span>
                                        </div>
                                      ) : miembrosData[clase.id] && miembrosData[clase.id].length > 0 ? (
                                        <div className="space-y-2">
                                          {miembrosData[clase.id].map((miembro: any, mIndex: number) => {
                                            const hasPagosVencidos = miembro.pagos_vencidos > 0
                                            const hasPagosPendientes = miembro.pagos_pendientes > 0
                                            const asistio = miembro.asistio === 1 || miembro.asistio === true
                                            
                                            return (
                                              <div
                                                key={`${clase.id}-${miembro.inscripcion_id ?? miembro.miembro_id ?? miembro.id ?? mIndex}-${mIndex}`}
                                                className="p-3 bg-white rounded-md border border-gray-200 hover:shadow-sm transition-shadow"
                                              >
                                                <div className="flex items-start justify-between gap-2">
                                                  {/* Info del miembro */}
                                                  <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                      <p className="font-semibold text-sm">
                                                        {miembro.nombre} {miembro.apellido}
                                                      </p>
                                                      <Badge variant="outline" className="text-xs">
                                                        #{miembro.numero_miembro}
                                                      </Badge>
                                                    </div>
                                                    <div className="text-xs text-muted-foreground space-y-0.5">
                                                      <p>📧 {miembro.email}</p>
                                                      {miembro.telefono && <p>📱 {miembro.telefono}</p>}
                                                      {miembro.plan_nombre && (
                                                        <p>💳 Plan: {miembro.plan_nombre}</p>
                                                      )}
                                                    </div>
                                                  </div>
                                                  
                                                  {/* Badges de estado */}
                                                  <div className="flex flex-col gap-1 items-end">
                                                    {/* Badge de asistencia */}
                                                    {asistio ? (
                                                      <Badge variant="default" className="bg-green-500 text-white text-xs">
                                                        ✓ Asistió
                                                      </Badge>
                                                    ) : (
                                                      <Badge variant="outline" className="text-xs border-gray-300">
                                                        ○ Pendiente
                                                      </Badge>
                                                    )}
                                                    
                                                    {/* Badge de membresía */}
                                                    {miembro.estado_membresia === "activa" ? (
                                                      <Badge variant="default" className="bg-blue-500 text-white text-xs">
                                                        Membresía Activa
                                                      </Badge>
                                                    ) : miembro.estado_membresia === "suspendida" ? (
                                                      <Badge variant="destructive" className="text-xs">
                                                        Suspendida
                                                      </Badge>
                                                    ) : miembro.estado_membresia === "vencida" ? (
                                                      <Badge variant="secondary" className="text-xs">
                                                        Vencida
                                                      </Badge>
                                                    ) : null}
                                                    
                                                    {/* Badge de deuda individual */}
                                                    {hasPagosVencidos && Number(miembro.monto_deuda || 0) > 0 ? (
                                                      <Badge variant="destructive" className="text-xs flex items-center gap-1">
                                                        <AlertCircle className="h-3 w-3" />
                                                        Debe: ${Number(miembro.monto_deuda).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                      </Badge>
                                                    ) : hasPagosPendientes ? (
                                                      <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
                                                        ⏱ {miembro.pagos_pendientes} Pendiente{miembro.pagos_pendientes > 1 ? "s" : ""}
                                                      </Badge>
                                                    ) : (
                                                      <Badge variant="default" className="bg-green-500 text-white text-xs">
                                                        ✓ Al día
                                                      </Badge>
                                                    )}
                                                  </div>
                                                </div>
                                                
                                                {/* Fecha de inscripción */}
                                                {miembro.fecha_inscripcion && (
                                                  <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-muted-foreground">
                                                    Inscrito: {new Date(miembro.fecha_inscripcion).toLocaleDateString("es-MX", { 
                                                      year: "numeric", 
                                                      month: "short", 
                                                      day: "numeric" 
                                                    })}
                                                  </div>
                                                )}
                                              </div>
                                            )
                                          })}
                                        </div>
                                      ) : (
                                        <p className="text-xs text-muted-foreground py-2">
                                          No hay miembros inscritos en esta clase
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground py-2">
                            No hay clases disponibles para esta sucursal
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No hay sucursales disponibles</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
      </div>

      {/* Gestión de Membresías por Sucursal */}
      <div id="membresias">
        <MembresiasSection />
      </div>

      {/* Gestión de Miembros - Alta y Baja */}
      <div id="miembros">
        <MiembrosGestionSection />
      </div>

      {/* Gestión de Administradores */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#15803d]" />
              Gestión de Administradores
            </CardTitle>
            <CardDescription>Crea y gestiona cuentas de administradores para cada sucursal</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">
                  Administradores activos: {administradores.filter((a: any) => a.activo).length} de{" "}
                  {metricas.total_sucursales} sucursales
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Desde aquí puedes crear, editar y gestionar todos los administradores del sistema
                </p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setActiveView("sucursales")} variant="outline">
                  <Building2 className="h-4 w-4 mr-2" />
                  Gestionar Sucursales
                </Button>
                <Button onClick={() => setActiveView("admins")} className="bg-[#15803d] hover:bg-[#166534]">
                  <Shield className="h-4 w-4 mr-2" />
                  Gestionar Administradores
                </Button>
              </div>
            </div>

            {administradores.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-medium">Administradores Recientes:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {administradores.slice(0, 4).map((admin: any) => (
                    <div key={`${admin.id}-${admin.sucursal_id ?? admin.email ?? 'na'}`} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <div>
                        <p className="text-sm font-medium">
                          {admin.nombre} {admin.apellido}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Sucursal {admin.sucursal_nombre || "Sin asignar"}
                        </p>
                      </div>
                      <Badge variant={admin.activo ? "default" : "secondary"} className="text-xs">
                        {admin.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
