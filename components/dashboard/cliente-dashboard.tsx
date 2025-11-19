"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, CreditCard, Clock, MapPin, Loader2, Info, ChevronDown, ChevronRight, User } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"

export function ClienteDashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [expandedClases, setExpandedClases] = useState(false)
  const [expandedClaseId, setExpandedClaseId] = useState<number | null>(null)
  const [claseDetalles, setClaseDetalles] = useState<any>(null)
  const [loadingDetalles, setLoadingDetalles] = useState(false)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userStr = localStorage.getItem("gym360_user")
        if (!userStr) {
          setError("No se encontró información del usuario")
          return
        }

        const user = JSON.parse(userStr)
        console.log("[v0] Cargando dashboard para miembro:", user.id)

        const response = await fetch(`/api/cliente/dashboard?miembro_id=${user.id}`)
        const data = await response.json()

        if (data.success) {
          setDashboardData(data.data)
          console.log("[v0] Datos del dashboard cargados:", data.data)
        } else {
          setError(data.error || "Error cargando datos")
        }
      } catch (err) {
        console.error("Error cargando dashboard:", err)
        setError("Error de conexión")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Cargando tu dashboard...</span>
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
        </Card>
      </div>
    )
  }

  const { miembro, proximasClases, pagos, estadisticas } = dashboardData

  const getMembresiaBadge = () => {
    if (miembro.membresia_estado !== "activa") {
      return <StatusBadge status="danger">Inactiva</StatusBadge>
    }

    const diasRestantes = Math.floor(
      (new Date(miembro.fecha_fin).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
    )

    if (diasRestantes <= 7) {
      return <StatusBadge status="warning">Por vencer ({diasRestantes} días)</StatusBadge>
    }

    return <StatusBadge status="success">Activa</StatusBadge>
  }

  const handleExpandClases = () => {
    setExpandedClases(!expandedClases)
  }

  const handleExpandClase = async (claseId: number) => {
    if (expandedClaseId === claseId) {
      setExpandedClaseId(null)
      setClaseDetalles(null)
      return
    }

    setLoadingDetalles(true)
    try {
      const response = await fetch(`/api/clases/${claseId}`)
      const data = await response.json()
      if (data.success) {
        setClaseDetalles(data.data)
        setExpandedClaseId(claseId)
      }
    } catch (err) {
      console.error("Error cargando detalles de la clase:", err)
    } finally {
      setLoadingDetalles(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-balance">Mi Dashboard</h1>
        <p className="text-muted-foreground">
          Bienvenido {miembro.nombre} {miembro.apellido} - Miembro {miembro.numero_miembro}
        </p>
      </div>

      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="h-4 w-4" />
            Indicadores de Estado (Semaforización)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge status="success">Verde</StatusBadge>
              <span className="text-muted-foreground">Membresía activa, pagos al día</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status="warning">Amarillo</StatusBadge>
              <span className="text-muted-foreground">Membresía por vencer, pago pendiente</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status="danger">Rojo</StatusBadge>
              <span className="text-muted-foreground">Membresía vencida, pago atrasado</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estado de Membresía */}
      <Card>
        <CardHeader>
          <CardTitle>Mi Membresía</CardTitle>
          <CardDescription>Estado actual de tu plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Badge variant="default">{miembro.plan_nombre || "Plan Básico"}</Badge>
                {getMembresiaBadge()}
              </div>
              <p className="text-sm text-muted-foreground">
                Válida hasta: {miembro.fecha_fin ? new Date(miembro.fecha_fin).toLocaleDateString("es-ES") : "N/A"}
              </p>
              <p className="text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 inline mr-1" />
                {miembro.sucursal_nombre}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">${Number(miembro.precio_mensual || 0).toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Mensual</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-[#15803d]" />
            Mis Clases - Sistema de Drill Down (3 Niveles)
          </CardTitle>
          <CardDescription>
            Haz clic para expandir: Nivel 1: Mis Clases → Nivel 2: Detalles de clase → Nivel 3: Información del
            entrenador
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* NIVEL 1: Botón para expandir clases */}
          <motion.div
            className="border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={handleExpandClases}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {expandedClases ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                <Calendar className="h-5 w-5 text-[#15803d]" />
                <div>
                  <h3 className="font-semibold">Mis Próximas Clases</h3>
                  <p className="text-sm text-muted-foreground">
                    {proximasClases.length} clases reservadas - Click para ver detalles
                  </p>
                </div>
              </div>
              <StatusBadge status="success">Nivel 1</StatusBadge>
            </div>
          </motion.div>

          {/* NIVEL 2: Lista de clases */}
          <AnimatePresence>
            {expandedClases && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="ml-8 mt-4 space-y-2">
                  {proximasClases.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No tienes clases reservadas</p>
                    </div>
                  ) : (
                    proximasClases.map((reserva: any) => (
                      <div key={reserva.id}>
                        <motion.div
                          className="border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleExpandClase(reserva.clase_id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {expandedClaseId === reserva.clase_id ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                              <Calendar className="h-4 w-4 text-[#15803d]" />
                              <div>
                                <h4 className="font-medium">{reserva.clase_nombre}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {reserva.fecha_texto} - {reserva.hora_inicio}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="default">Confirmada</Badge>
                              <StatusBadge status="warning">Nivel 2</StatusBadge>
                            </div>
                          </div>
                        </motion.div>

                        {/* NIVEL 3: Detalles de la clase y entrenador */}
                        <AnimatePresence>
                          {expandedClaseId === reserva.clase_id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-8 mt-2 p-4 bg-muted/30 rounded-lg border-l-4 border-l-[#15803d]">
                                {loadingDetalles ? (
                                  <div className="flex items-center justify-center py-4">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                  </div>
                                ) : claseDetalles ? (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <h5 className="font-semibold text-[#15803d]">Detalles Completos de la Clase</h5>
                                      <StatusBadge status="danger">Nivel 3</StatusBadge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-sm font-medium">Tipo de Clase</p>
                                        <p className="text-sm text-muted-foreground">{claseDetalles.tipo_clase}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Duración</p>
                                        <p className="text-sm text-muted-foreground">
                                          {claseDetalles.duracion} minutos
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Capacidad</p>
                                        <p className="text-sm text-muted-foreground">
                                          {claseDetalles.inscritos_actuales}/{claseDetalles.capacidad_maxima} personas
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Horario</p>
                                        <p className="text-sm text-muted-foreground">
                                          {claseDetalles.hora_inicio} - {claseDetalles.hora_fin}
                                        </p>
                                      </div>
                                    </div>

                                    {claseDetalles.entrenador && (
                                      <div className="p-3 bg-background rounded-lg border">
                                        <div className="flex items-center gap-3">
                                          <User className="h-8 w-8 text-[#15803d]" />
                                          <div>
                                            <p className="font-medium">
                                              {claseDetalles.entrenador.nombre} {claseDetalles.entrenador.apellido}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                              Entrenador - {claseDetalles.entrenador.especialidad}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                              {claseDetalles.entrenador.email} | {claseDetalles.entrenador.telefono}
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    <div className="flex gap-2">
                                      <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                                        Cancelar Reserva
                                      </Button>
                                      <Button size="sm" className="flex-1 bg-[#15803d] hover:bg-[#166534]">
                                        Ver Ubicación
                                      </Button>
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Estado de Pagos */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Pagos</CardTitle>
          <CardDescription>Historial y próximos vencimientos (con indicadores de estado)</CardDescription>
        </CardHeader>
        <CardContent>
          {pagos.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No hay pagos registrados</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pagos.map((pago: any) => (
                <div key={pago.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <div>
                      <h4 className="font-medium">{new Date(pago.fecha_pago).toLocaleDateString("es-ES")}</h4>
                      <p className="text-sm text-muted-foreground capitalize">{pago.metodo_pago}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">${Number(pago.monto || 0).toFixed(2)}</span>
                    {pago.estado === "pagado" && <StatusBadge status="success">Pagado</StatusBadge>}
                    {pago.estado === "pendiente" && <StatusBadge status="warning">Pendiente</StatusBadge>}
                    {pago.estado === "vencido" && <StatusBadge status="danger">Vencido</StatusBadge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mi Actividad */}
      <Card>
        <CardHeader>
          <CardTitle>Mi Actividad</CardTitle>
          <CardDescription>Resumen de asistencias este mes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Clock className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <p className="text-2xl font-bold">{estadisticas.visitas_mes}</p>
              <p className="text-sm text-muted-foreground">Visitas este mes</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold">{estadisticas.clases_asistidas}</p>
              <p className="text-sm text-muted-foreground">Clases asistidas</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
