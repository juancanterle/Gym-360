"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Building2,
  CreditCard,
  Users,
  ChevronDown,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock,
  Calendar,
} from "lucide-react"

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function MembresiasSection() {
  const [expandedSucursal, setExpandedSucursal] = useState<number | null>(null)
  const [sucursalesData, setSucursalesData] = useState<any[]>([])
  const [membresiasData, setMembresiasData] = useState<{ [key: number]: any[] }>({})
  const [loading, setLoading] = useState(true)
  const [loadingMembresias, setLoadingMembresias] = useState(false)

  useEffect(() => {
    fetchSucursales()
  }, [])

  const fetchSucursales = async () => {
    try {
      const response = await fetch("/api/super-admin/membresias")
      const data = await response.json()

      if (data.success) {
        setSucursalesData(data.data || [])
      }
    } catch (error) {
      console.error("Error cargando membresías:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSucursal = async (sucursalId: number) => {
    if (expandedSucursal === sucursalId) {
      setExpandedSucursal(null)
    } else {
      setExpandedSucursal(sucursalId)

      // Cargar membresías si no están cargadas
      if (!membresiasData[sucursalId]) {
        setLoadingMembresias(true)
        try {
          const response = await fetch(`/api/super-admin/membresias/${sucursalId}`)
          const data = await response.json()

          if (data.success) {
            setMembresiasData((prev) => ({
              ...prev,
              [sucursalId]: data.data || [],
            }))
          }
        } catch (error) {
          console.error("Error cargando membresías de sucursal:", error)
        } finally {
          setLoadingMembresias(false)
        }
      }
    }
  }

  const getEstadoMembresiaBadge = (estado: string, diasRestantes: number) => {
    if (estado === "activa") {
      if (diasRestantes < 7) {
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Vence en {diasRestantes} día{diasRestantes !== 1 ? "s" : ""}
          </Badge>
        )
      }
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle className="h-3 w-3 mr-1" />
          Activa
        </Badge>
      )
    } else if (estado === "vencida") {
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3 mr-1" />
          Vencida
        </Badge>
      )
    } else if (estado === "suspendida") {
      return (
        <Badge variant="secondary">
          <AlertCircle className="h-3 w-3 mr-1" />
          Suspendida
        </Badge>
      )
    }
    return null
  }

  const getDeudaBadge = (pagosVencidos: number, montoDeuda: number) => {
    if (pagosVencidos > 0 && montoDeuda > 0) {
      return (
        <Badge variant="destructive" className="text-xs">
          <AlertCircle className="h-3 w-3 mr-1" />
          Debe: ${Number(montoDeuda).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Badge>
      )
    }
    return (
      <Badge variant="default" className="bg-green-500 text-xs">
        <CheckCircle className="h-3 w-3 mr-1" />
        Al día
      </Badge>
    )
  }

  if (loading) {
    return (
      <motion.div variants={itemVariants}>
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Cargando membresías...</span>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#15803d]" />
            Gestión de Membresías
          </CardTitle>
          <CardDescription>
            Visualiza y monitorea el estado de las membresías por sucursal. Haz clic en cada sucursal para ver el
            detalle de sus miembros.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sucursalesData.length > 0 ? (
            <div className="space-y-3">
              {sucursalesData.map((sucursal) => (
                <div key={sucursal.id} className="border rounded-lg overflow-hidden bg-white shadow-sm">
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
                          <h3 className="font-semibold">{sucursal.nombre}</h3>
                          <p className="text-sm text-muted-foreground">{sucursal.direccion}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Métricas de membresías */}
                        <div className="flex gap-3 text-sm">
                          <div className="flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-md">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="font-semibold text-green-900">{sucursal.membresias_activas || 0}</span>
                            <span className="text-xs text-green-600">activas</span>
                          </div>

                          {sucursal.membresias_vencidas > 0 && (
                            <div className="flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-md">
                              <AlertCircle className="h-4 w-4 text-red-600" />
                              <span className="font-semibold text-red-900">{sucursal.membresias_vencidas}</span>
                              <span className="text-xs text-red-600">vencidas</span>
                            </div>
                          )}

                          {sucursal.miembros_con_deuda > 0 && (
                            <div className="flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-md border border-orange-200">
                              <AlertCircle className="h-4 w-4 text-orange-600" />
                              <span className="font-semibold text-orange-900">
                                ${Number(sucursal.deuda_total || 0).toLocaleString("es-MX", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}
                              </span>
                              <span className="text-xs text-orange-600">deuda</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Membresías de la sucursal */}
                  {expandedSucursal === sucursal.id && (
                    <div className="bg-muted/30 p-4 border-t">
                      <div className="mb-2 flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <h4 className="text-sm font-medium">
                          Membresías de {sucursal.nombre} ({membresiasData[sucursal.id]?.length || 0})
                        </h4>
                      </div>

                      {loadingMembresias ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span className="ml-2 text-sm">Cargando membresías...</span>
                        </div>
                      ) : membresiasData[sucursal.id] && membresiasData[sucursal.id].length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {membresiasData[sucursal.id].map((membresia: any) => (
                            <div
                              key={membresia.membresia_id}
                              className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                              {/* Header del miembro */}
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <p className="font-semibold text-sm">
                                    {membresia.nombre} {membresia.apellido}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{membresia.numero_miembro}</p>
                                  <p className="text-xs text-muted-foreground">{membresia.email}</p>
                                </div>
                                {!membresia.miembro_activo && (
                                  <Badge variant="secondary" className="text-xs">
                                    Inactivo
                                  </Badge>
                                )}
                              </div>

                              {/* Información del plan */}
                              <div className="mb-3 p-2 bg-blue-50 rounded">
                                <p className="text-xs font-medium text-blue-900">{membresia.plan_nombre}</p>
                                <p className="text-xs text-blue-600">
                                  ${Number(membresia.precio_mensual).toLocaleString("es-MX")} / {membresia.duracion_meses}{" "}
                                  {membresia.duracion_meses === 1 ? "mes" : "meses"}
                                </p>
                              </div>

                              {/* Fechas */}
                              <div className="mb-3 text-xs text-muted-foreground space-y-1">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    Inicio:{" "}
                                    {new Date(membresia.fecha_inicio).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>
                                    Vence:{" "}
                                    {new Date(membresia.fecha_fin).toLocaleDateString("es-MX", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                              </div>

                              {/* Badges de estado */}
                              <div className="flex flex-wrap gap-2">
                                {getEstadoMembresiaBadge(membresia.estado_membresia, membresia.dias_restantes)}
                                {getDeudaBadge(membresia.pagos_vencidos, membresia.monto_deuda)}
                              </div>

                              {/* Asistencias del mes */}
                              {membresia.asistencias_mes > 0 && (
                                <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                                  📊 {membresia.asistencias_mes} asistencia{membresia.asistencias_mes !== 1 ? "s" : ""}{" "}
                                  este mes
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground py-2">
                          No hay membresías registradas en esta sucursal
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No hay datos de membresías disponibles</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
