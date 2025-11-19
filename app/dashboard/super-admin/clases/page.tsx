"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Loader2,
  Users,
  Clock,
  UserCheck,
} from "lucide-react"

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function ClasesPage() {
  const [expandedSucursal, setExpandedSucursal] = useState<number | null>(null)
  const [expandedClase, setExpandedClase] = useState<number | null>(null)
  const [sucursalesData, setSucursalesData] = useState<any[]>([])
  const [clasesData, setClasesData] = useState<{ [key: number]: any[] }>({})
  const [miembrosData, setMiembrosData] = useState<{ [key: number]: any[] }>({})
  const [loading, setLoading] = useState(true)
  const [loadingClases, setLoadingClases] = useState(false)
  const [loadingMiembros, setLoadingMiembros] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/super-admin/dashboard")
      const data = await response.json()

      if (data.success) {
        setSucursalesData(data.data.sucursales || [])
      }
    } catch (error) {
      console.error("Error cargando datos:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleSucursal = async (sucursalId: number) => {
    if (expandedSucursal === sucursalId) {
      setExpandedSucursal(null)
    } else {
      setExpandedSucursal(sucursalId)

      if (!clasesData[sucursalId]) {
        await fetchClases(sucursalId)
      }
    }
  }

  const fetchClases = async (sucursalId: number) => {
    setLoadingClases(true)
    try {
      const response = await fetch(`/api/dashboard/sucursales/${sucursalId}/clases`)
      const data = await response.json()

      if (data.success) {
        setClasesData((prev) => ({
          ...prev,
          [sucursalId]: data.data || [],
        }))
      }
    } catch (error) {
      console.error("Error cargando clases:", error)
    } finally {
      setLoadingClases(false)
    }
  }

  const toggleClase = async (claseId: number) => {
    if (expandedClase === claseId) {
      setExpandedClase(null)
    } else {
      setExpandedClase(claseId)

      if (!miembrosData[claseId]) {
        await fetchMiembros(claseId)
      }
    }
  }

  const fetchMiembros = async (claseId: number) => {
    setLoadingMiembros(true)
    try {
      const response = await fetch(`/api/dashboard/clases/${claseId}/miembros`)
      const data = await response.json()

      if (data.success) {
        setMiembrosData((prev) => ({
          ...prev,
          [claseId]: data.data || [],
        }))
      }
    } catch (error) {
      console.error("Error cargando miembros:", error)
    } finally {
      setLoadingMiembros(false)
    }
  }

  const getSemaforizacionColor = (porcentaje: number) => {
    if (porcentaje >= 80) return "default"
    if (porcentaje >= 60) return "secondary"
    return "destructive"
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Cargando clases...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gestión de Clases</h1>
        <p className="text-muted-foreground mt-2">
          Visualiza las clases por sucursal y consulta los miembros inscritos en cada una
        </p>
      </div>

      <motion.div variants={itemVariants} initial="hidden" animate="visible">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#15803d]" />
              Clases por Sucursal
            </CardTitle>
            <CardDescription>
              Haz clic en cada sucursal para ver sus clases y luego en cada clase para ver los miembros inscritos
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

                        <div className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-500" />
                          <span className="font-semibold text-lg">{sucursal.miembros_activos || 0}</span>
                          <span className="text-sm text-muted-foreground">miembros</span>
                          <Badge variant={sucursal.activa ? "default" : "secondary"} className={sucursal.activa ? "bg-green-500 hover:bg-green-600" : ""}>
                            {sucursal.activa ? "✓ Activa" : "○ Inactiva"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Clases de la sucursal */}
                    {expandedSucursal === sucursal.id && (
                      <div className="bg-muted/30 p-4 border-t">
                        <div className="mb-2 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <h4 className="text-sm font-medium">Clases de {sucursal.nombre}</h4>
                        </div>

                        {loadingClases ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span className="ml-2 text-sm">Cargando clases...</span>
                          </div>
                        ) : clasesData[sucursal.id] && clasesData[sucursal.id].length > 0 ? (
                          <div className="space-y-2">
                            {clasesData[sucursal.id].map((clase: any) => {
                              const ocupacionPorcentaje = Number(clase.ocupacion_porcentaje || 0)
                              const fechaFormateada = clase.fecha
                                ? new Date(clase.fecha).toLocaleDateString("es-MX", {
                                    weekday: "short",
                                    month: "short",
                                    day: "numeric",
                                  })
                                : "Sin fecha"
                              const horario =
                                clase.hora_inicio && clase.hora_fin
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
                                          <ChevronDown className="h-4 w-4 text-[#15803d]" />
                                        ) : (
                                          <ChevronRight className="h-4 w-4 text-[#15803d]" />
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
                                          <p className="text-muted-foreground">Ocupación: {ocupacionPorcentaje.toFixed(0)}%</p>
                                        </div>
                                        <Badge variant={getSemaforizacionColor(ocupacionPorcentaje)}>
                                          {ocupacionPorcentaje >= 80 ? "Alta" : ocupacionPorcentaje >= 60 ? "Media" : "Baja"}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Miembros inscritos */}
                                  {expandedClase === clase.id && (
                                    <div className="bg-muted/20 p-3 border-t">
                                      <div className="mb-2 flex items-center gap-2">
                                        <Users className="h-3 w-3 text-muted-foreground" />
                                        <h5 className="text-xs font-medium">Miembros inscritos</h5>
                                      </div>

                                      {loadingMiembros ? (
                                        <div className="flex items-center justify-center py-2">
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        </div>
                                      ) : miembrosData[clase.id] && miembrosData[clase.id].length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                          {miembrosData[clase.id].map((miembro: any, idx: number) => {
                                            const asistio = miembro.asistio === 1 || miembro.asistio === true
                                            const hasPagosVencidos = miembro.pagos_vencidos > 0
                                            const hasPagosPendientes = miembro.pagos_pendientes > 0

                                            return (
                                              <div
                                                key={`${clase.id}-${miembro.inscripcion_id ?? miembro.miembro_id ?? miembro.id ?? idx}-${idx}`}
                                                className="bg-white border rounded p-2 text-xs hover:shadow-sm transition-shadow"
                                              >
                                                <div className="flex items-start justify-between mb-2">
                                                  <div className="flex-1">
                                                    <p className="font-medium text-xs">
                                                      {miembro.nombre} {miembro.apellido}
                                                    </p>
                                                    <p className="text-[10px] text-muted-foreground">{miembro.numero_miembro}</p>
                                                  </div>
                                                </div>

                                                <div className="flex flex-wrap gap-1">
                                                  {asistio ? (
                                                    <Badge variant="default" className="bg-green-500 text-white text-[10px]">
                                                      ✓ Asistió
                                                    </Badge>
                                                  ) : (
                                                    <Badge variant="outline" className="text-[10px] border-gray-300">
                                                      ○ Pendiente
                                                    </Badge>
                                                  )}

                                                  {miembro.estado_membresia === "activa" ? (
                                                    <Badge variant="default" className="bg-blue-500 text-white text-[10px]">
                                                      Membresía Activa
                                                    </Badge>
                                                  ) : miembro.estado_membresia === "suspendida" ? (
                                                    <Badge variant="destructive" className="text-[10px]">
                                                      Suspendida
                                                    </Badge>
                                                  ) : miembro.estado_membresia === "vencida" ? (
                                                    <Badge variant="secondary" className="text-[10px]">
                                                      Vencida
                                                    </Badge>
                                                  ) : null}

                                                  {hasPagosVencidos && Number(miembro.monto_deuda || 0) > 0 ? (
                                                    <Badge variant="destructive" className="text-[10px]">
                                                      Debe: $
                                                      {Number(miembro.monto_deuda).toLocaleString("es-MX", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                      })}
                                                    </Badge>
                                                  ) : hasPagosPendientes ? (
                                                    <Badge
                                                      variant="secondary"
                                                      className="text-[10px] bg-yellow-100 text-yellow-800 border-yellow-200"
                                                    >
                                                      ⏱ {miembro.pagos_pendientes} Pendiente
                                                      {miembro.pagos_pendientes > 1 ? "s" : ""}
                                                    </Badge>
                                                  ) : (
                                                    <Badge variant="default" className="bg-green-500 text-white text-[10px]">
                                                      ✓ Al día
                                                    </Badge>
                                                  )}
                                                </div>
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
                          <p className="text-sm text-muted-foreground py-2">No hay clases disponibles para esta sucursal</p>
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
  )
}
