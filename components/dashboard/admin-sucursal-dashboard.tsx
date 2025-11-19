"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, Calendar, AlertTriangle, Loader2, ChevronDown, ChevronRight, Info } from "lucide-react"
import { SemaforizacionLegend } from "./semaforizacion-legend"
import { StatusBadge } from "@/components/ui/status-badge"
import { useRouter } from "next/navigation"

interface Metricas {
  miembros_activos: number
  nuevos_semana: number
  ingresos_mes: number
  clases_hoy: number
  pagos_pendientes: number
  pagos_vencidos: number
}

interface ClaseHoy {
  id: number
  clase_nombre: string
  hora_inicio: string
  capacidad_maxima: number
  inscritos_actuales: number
}

interface DashboardData {
  metricas: Metricas
  clasesHoy: ClaseHoy[]
}

export function AdminSucursalDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [expandedMiembros, setExpandedMiembros] = useState(false)
  const [expandedMiembroId, setExpandedMiembroId] = useState<number | null>(null)
  const [miembrosData, setMiembrosData] = useState<any[]>([])
  const [miembroDetalles, setMiembroDetalles] = useState<any>(null)
  const [loadingMiembros, setLoadingMiembros] = useState(false)
  const [loadingDetalles, setLoadingDetalles] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userStr = localStorage.getItem("gym360_user")
        if (!userStr) {
          setError("No se encontró información del usuario")
          return
        }

        const user = JSON.parse(userStr)
        console.log("[v0] Cargando dashboard para sucursal:", user.sucursal_id)

        const response = await fetch(`/api/admin/dashboard?sucursal_id=${user.sucursal_id}`)
        const data = await response.json()

        if (data.success) {
          setDashboardData(data.data)
          console.log("[v0] Datos del dashboard admin cargados:", data.data)
        } else {
          setError(data.error || "Error cargando datos")
        }
      } catch (err) {
        console.error("Error cargando dashboard admin:", err)
        setError("Error de conexión")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const handleExpandMiembros = async () => {
    if (expandedMiembros) {
      setExpandedMiembros(false)
      return
    }

    setLoadingMiembros(true)
    try {
      const userStr = localStorage.getItem("gym360_user")
      const user = JSON.parse(userStr!)
      const response = await fetch(`/api/dashboard/sucursales/${user.sucursal_id}/miembros`)
      const data = await response.json()
      if (data.success) {
        setMiembrosData(data.data)
        setExpandedMiembros(true)
      }
    } catch (err) {
      console.error("Error cargando miembros:", err)
    } finally {
      setLoadingMiembros(false)
    }
  }

  const handleExpandMiembro = async (miembroId: number) => {
    if (expandedMiembroId === miembroId) {
      setExpandedMiembroId(null)
      setMiembroDetalles(null)
      return
    }

    setLoadingDetalles(true)
    try {
      const response = await fetch(`/api/miembros/${miembroId}`)
      const data = await response.json()
      if (data.success) {
        setMiembroDetalles(data.data)
        setExpandedMiembroId(miembroId)
      }
    } catch (err) {
      console.error("Error cargando detalles del miembro:", err)
    } finally {
      setLoadingDetalles(false)
    }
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
        </Card>
      </div>
    )
  }

  const { metricas, clasesHoy } = dashboardData
  const userStr = localStorage.getItem("gym360_user")
  const user = userStr ? JSON.parse(userStr) : null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-balance">Dashboard - {user?.sucursal_nombre || "Sucursal"}</h1>
        <p className="text-muted-foreground">Gestión y métricas de tu sucursal</p>
      </div>

      {/* Métricas de Sucursal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.miembros_activos}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{metricas.nuevos_semana}</span> nuevos esta semana
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${Number(metricas.ingresos_mes || 0).toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Pagos confirmados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clases Hoy</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.clases_hoy}</div>
            <p className="text-xs text-muted-foreground">Programadas para hoy</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pagos Pendientes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metricas.pagos_pendientes}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">{metricas.pagos_vencidos}</span> vencidos
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-[#15803d]" />
            Sistema de Drill Down - 3 Niveles (Acordeón)
          </CardTitle>
          <CardDescription>
            Haz clic para expandir: Nivel 1: Miembros → Nivel 2: Lista de miembros → Nivel 3: Detalles individuales
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* NIVEL 1: Botón para expandir miembros */}
          <motion.div
            className="border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={handleExpandMiembros}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {expandedMiembros ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                <Users className="h-5 w-5 text-[#15803d]" />
                <div>
                  <h3 className="font-semibold">Miembros de la Sucursal</h3>
                  <p className="text-sm text-muted-foreground">
                    {metricas.miembros_activos} miembros activos - Click para ver lista
                  </p>
                </div>
              </div>
              <StatusBadge status="success">Nivel 1</StatusBadge>
            </div>
          </motion.div>

          {/* NIVEL 2: Lista de miembros */}
          <AnimatePresence>
            {expandedMiembros && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="ml-8 mt-4 space-y-2">
                  {loadingMiembros ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : (
                    miembrosData.map((miembro) => (
                      <div key={miembro.miembro_id}>
                        <motion.div
                          className="border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => handleExpandMiembro(miembro.miembro_id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {expandedMiembroId === miembro.miembro_id ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                              <div>
                                <h4 className="font-medium">
                                  {miembro.nombre} {miembro.apellido}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {miembro.email} - {miembro.plan_nombre}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {miembro.estado === "activo" && <StatusBadge status="success">Activo</StatusBadge>}
                              {miembro.estado === "suspendido" && (
                                <StatusBadge status="warning">Suspendido</StatusBadge>
                              )}
                              {miembro.estado === "inactivo" && <StatusBadge status="danger">Inactivo</StatusBadge>}
                              <StatusBadge status="warning">Nivel 2</StatusBadge>
                            </div>
                          </div>
                        </motion.div>

                        {/* NIVEL 3: Detalles del miembro */}
                        <AnimatePresence>
                          {expandedMiembroId === miembro.miembro_id && (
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
                                ) : miembroDetalles ? (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <h5 className="font-semibold text-[#15803d]">Detalles Completos del Miembro</h5>
                                      <StatusBadge status="danger">Nivel 3</StatusBadge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-sm font-medium">Número de Miembro</p>
                                        <p className="text-sm text-muted-foreground">
                                          {miembroDetalles.numero_miembro}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Teléfono</p>
                                        <p className="text-sm text-muted-foreground">{miembroDetalles.telefono}</p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Fecha de Inicio</p>
                                        <p className="text-sm text-muted-foreground">
                                          {new Date(miembroDetalles.fecha_inicio).toLocaleDateString("es-ES")}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Fecha de Fin</p>
                                        <p className="text-sm text-muted-foreground">
                                          {new Date(miembroDetalles.fecha_fin).toLocaleDateString("es-ES")}
                                        </p>
                                      </div>
                                    </div>

                                    {miembroDetalles.pagos && miembroDetalles.pagos.length > 0 && (
                                      <div>
                                        <h6 className="font-medium mb-2">Historial de Pagos</h6>
                                        <div className="space-y-2">
                                          {miembroDetalles.pagos.slice(0, 3).map((pago: any) => (
                                            <div
                                              key={pago.pago_id}
                                              className="flex items-center justify-between text-sm p-2 bg-background rounded"
                                            >
                                              <span>{new Date(pago.fecha_pago).toLocaleDateString("es-ES")}</span>
                                              <span className="font-medium">${Number(pago.monto).toFixed(2)}</span>
                                              {pago.estado === "pagado" && (
                                                <StatusBadge status="success">Pagado</StatusBadge>
                                              )}
                                              {pago.estado === "pendiente" && (
                                                <StatusBadge status="warning">Pendiente</StatusBadge>
                                              )}
                                              {pago.estado === "vencido" && (
                                                <StatusBadge status="danger">Vencido</StatusBadge>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {miembroDetalles.reservas && miembroDetalles.reservas.length > 0 && (
                                      <div>
                                        <h6 className="font-medium mb-2">Reservas Recientes</h6>
                                        <div className="space-y-2">
                                          {miembroDetalles.reservas.slice(0, 3).map((reserva: any) => (
                                            <div
                                              key={reserva.reserva_id}
                                              className="flex items-center justify-between text-sm p-2 bg-background rounded"
                                            >
                                              <span>{reserva.clase_nombre}</span>
                                              <span className="text-muted-foreground">
                                                {new Date(reserva.fecha_reserva).toLocaleDateString("es-ES")}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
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

      {/* Ocupación de Clases */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Ocupación de Clases - Hoy</CardTitle>
              <CardDescription>Estado actual de las clases programadas (Semaforización)</CardDescription>
            </CardHeader>
            <CardContent>
              {clasesHoy.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No hay clases programadas para hoy</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {clasesHoy.map((clase) => {
                    const porcentaje =
                      clase.capacidad_maxima > 0
                        ? Math.round((clase.inscritos_actuales / clase.capacidad_maxima) * 100)
                        : 0

                    const getOcupacionBadge = () => {
                      if (porcentaje >= 80) return <StatusBadge status="success">Alta ({porcentaje}%)</StatusBadge>
                      if (porcentaje >= 50) return <StatusBadge status="warning">Media ({porcentaje}%)</StatusBadge>
                      return <StatusBadge status="danger">Baja ({porcentaje}%)</StatusBadge>
                    }

                    return (
                      <div key={clase.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h4 className="font-medium">{clase.clase_nombre}</h4>
                            <p className="text-sm text-muted-foreground">{clase.hora_inicio}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-medium">
                              {clase.inscritos_actuales}/{clase.capacidad_maxima}
                            </p>
                            <p className="text-xs text-muted-foreground">Reservas</p>
                          </div>
                          {getOcupacionBadge()}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <SemaforizacionLegend />
      </div>
    </div>
  )
}
