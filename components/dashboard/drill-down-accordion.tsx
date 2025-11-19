"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronRight, Building2, Calendar, User, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/ui/status-badge"

interface DrillDownAccordionProps {
  data: any[]
  tipo: "super_admin" | "admin_sucursal" | "cliente"
}

export function DrillDownAccordion({ data, tipo }: DrillDownAccordionProps) {
  const [expandedLevel1, setExpandedLevel1] = useState<number | null>(null)
  const [expandedLevel2, setExpandedLevel2] = useState<{ [key: string]: number | null }>({})
  const [level2Data, setLevel2Data] = useState<{ [key: number]: any[] }>({})
  const [level3Data, setLevel3Data] = useState<{ [key: string]: any[] }>({})
  const [loadingLevel2, setLoadingLevel2] = useState<number | null>(null)
  const [loadingLevel3, setLoadingLevel3] = useState<string | null>(null)

  const toggleLevel1 = async (id: number) => {
    if (expandedLevel1 === id) {
      setExpandedLevel1(null)
      setExpandedLevel2({})
      setLevel3Data({})
    } else {
      setExpandedLevel1(id)
      setExpandedLevel2({})
      setLevel3Data({})

      // Cargar datos del nivel 2 si no existen
      if (!level2Data[id]) {
        setLoadingLevel2(id)
        try {
          if (tipo === "super_admin") {
            // Cargar clases de la sucursal
            const response = await fetch(`/api/dashboard/sucursales/${id}/clases`)
            const result = await response.json()
            if (result.success) {
              setLevel2Data((prev) => ({ ...prev, [id]: result.data }))
            }
          }
        } catch (error) {
          console.error("Error cargando nivel 2:", error)
        } finally {
          setLoadingLevel2(null)
        }
      }
    }
  }

  const toggleLevel2 = async (parentId: number, id: number) => {
    const key = `${parentId}-${id}`

    if (expandedLevel2[parentId] === id) {
      setExpandedLevel2((prev) => ({ ...prev, [parentId]: null }))
      setLevel3Data((prev) => {
        const newData = { ...prev }
        delete newData[key]
        return newData
      })
    } else {
      setExpandedLevel2((prev) => ({ ...prev, [parentId]: id }))

      // Cargar datos del nivel 3 si no existen
      if (!level3Data[key]) {
        setLoadingLevel3(key)
        try {
          if (tipo === "super_admin") {
            // Cargar miembros de la clase
            const response = await fetch(`/api/dashboard/clases/${id}/miembros`)
            const result = await response.json()
            if (result.success) {
              setLevel3Data((prev) => ({ ...prev, [key]: result.data }))
            }
          }
        } catch (error) {
          console.error("Error cargando nivel 3:", error)
        } finally {
          setLoadingLevel3(null)
        }
      }
    }
  }

  if (tipo === "super_admin") {
    return (
      <div className="space-y-3">
        <div className="text-sm text-muted-foreground mb-4">
          <p className="font-medium">Navegación de 3 Niveles:</p>
          <p>Nivel 1: Sucursales → Nivel 2: Clases → Nivel 3: Miembros inscritos</p>
        </div>

        {data.map((sucursal) => (
          <Card key={sucursal.id} className="overflow-hidden">
            {/* NIVEL 1: Sucursal */}
            <div
              className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => toggleLevel1(sucursal.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {expandedLevel1 === sucursal.id ? (
                    <ChevronDown className="h-5 w-5 text-[#15803d]" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  )}
                  <Building2 className="h-5 w-5 text-[#15803d]" />
                  <div>
                    <h3 className="font-semibold">{sucursal.nombre}</h3>
                    <p className="text-sm text-muted-foreground">{sucursal.direccion}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Nivel 1
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{sucursal.miembros} miembros</p>
                    <p className="text-xs text-muted-foreground">${Number(sucursal.ingresos || 0).toFixed(2)}</p>
                  </div>
                  {sucursal.activa ? (
                    <StatusBadge status="success">Activa</StatusBadge>
                  ) : (
                    <StatusBadge status="danger">Inactiva</StatusBadge>
                  )}
                </div>
              </div>
            </div>

            {/* NIVEL 2: Clases */}
            <AnimatePresence>
              {expandedLevel1 === sucursal.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t bg-muted/20"
                >
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-muted-foreground">Nivel 2: Clases de {sucursal.nombre}</p>
                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span>Alta ocupación (&gt;80%)</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                          <span>Media (50-80%)</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-red-500"></div>
                          <span>Baja (&lt;50%)</span>
                        </div>
                      </div>
                    </div>

                    {loadingLevel2 === sucursal.id ? (
                      <div className="text-center py-4 text-sm text-muted-foreground">Cargando clases...</div>
                    ) : level2Data[sucursal.id]?.length === 0 ? (
                      <div className="text-center py-4 text-sm text-muted-foreground">No hay clases disponibles</div>
                    ) : (
                      level2Data[sucursal.id]?.map((clase: any) => {
                        const ocupacion = (clase.inscritos / clase.capacidad_maxima) * 100

                        return (
                          <Card key={clase.id} className="overflow-hidden">
                            <div
                              className="p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                              onClick={() => toggleLevel2(sucursal.id, clase.id)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {expandedLevel2[sucursal.id] === clase.id ? (
                                    <ChevronDown className="h-4 w-4 text-[#84cc16]" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                  )}
                                  <Calendar className="h-4 w-4 text-[#84cc16]" />
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="font-medium text-sm">{clase.nombre}</p>
                                      <Badge variant="outline" className="text-xs">
                                        Nivel 2
                                      </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                      {clase.dia_semana} - {clase.hora_inicio} | Entrenador: {clase.entrenador}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <p className="text-xs font-medium">
                                      {clase.inscritos}/{clase.capacidad_maxima} inscritos
                                    </p>
                                    <p className="text-xs text-muted-foreground">{ocupacion.toFixed(0)}% ocupación</p>
                                  </div>
                                  {ocupacion >= 80 ? (
                                    <StatusBadge status="success">Alta</StatusBadge>
                                  ) : ocupacion >= 50 ? (
                                    <StatusBadge status="warning">Media</StatusBadge>
                                  ) : (
                                    <StatusBadge status="danger">Baja</StatusBadge>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* NIVEL 3: Miembros */}
                            <AnimatePresence>
                              {expandedLevel2[sucursal.id] === clase.id && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="border-t bg-muted/30"
                                >
                                  <div className="p-3 space-y-2">
                                    <div className="flex items-center justify-between mb-2">
                                      <p className="text-xs font-medium text-muted-foreground">
                                        Nivel 3: Miembros inscritos en {clase.nombre}
                                      </p>
                                      <div className="flex items-center gap-3 text-xs">
                                        <div className="flex items-center gap-1">
                                          <CheckCircle className="w-3 h-3 text-green-500" />
                                          <span>Al día</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Clock className="w-3 h-3 text-yellow-500" />
                                          <span>1 pago pendiente</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <AlertCircle className="w-3 h-3 text-red-500" />
                                          <span>&gt;1 pago pendiente</span>
                                        </div>
                                      </div>
                                    </div>

                                    {loadingLevel3 === `${sucursal.id}-${clase.id}` ? (
                                      <div className="text-center py-2 text-xs text-muted-foreground">
                                        Cargando miembros...
                                      </div>
                                    ) : level3Data[`${sucursal.id}-${clase.id}`]?.length === 0 ? (
                                      <div className="text-center py-2 text-xs text-muted-foreground">
                                        No hay miembros inscritos
                                      </div>
                                    ) : (
                                      {level3Data[`${sucursal.id}-${clase.id}`]?.map((miembro: any, idx: number) => (
                                        <div
                                          key={`${clase.id}-${miembro.inscripcion_id ?? miembro.miembro_id ?? miembro.id ?? idx}-${idx}`}
                                          className="flex items-center justify-between p-2 bg-background rounded border"
                                        >
                                          <div className="flex items-center gap-2">
                                            <User className="h-3 w-3 text-muted-foreground" />
                                            <div>
                                              <div className="flex items-center gap-2">
                                                <p className="text-xs font-medium">
                                                  {miembro.nombre} {miembro.apellido}
                                                </p>
                                                <Badge variant="outline" className="text-xs">
                                                  Nivel 3
                                                </Badge>
                                              </div>
                                              <p className="text-xs text-muted-foreground">
                                                #{miembro.numero_miembro}
                                                {miembro.pagos_pendientes > 0 && (
                                                  <span className="ml-2 text-red-500">
                                                    ({miembro.pagos_pendientes} pago
                                                    {miembro.pagos_pendientes > 1 ? "s" : ""} pendiente
                                                    {miembro.pagos_pendientes > 1 ? "s" : ""})
                                                  </span>
                                                )}
                                              </p>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            {miembro.pagos_pendientes === 0 ? (
                                              <StatusBadge status="success">
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Al día
                                              </StatusBadge>
                                            ) : miembro.pagos_pendientes === 1 ? (
                                              <StatusBadge status="warning">
                                                <Clock className="w-3 h-3 mr-1" />1 pendiente
                                              </StatusBadge>
                                            ) : (
                                              <StatusBadge status="danger">
                                                <AlertCircle className="w-3 h-3 mr-1" />
                                                {miembro.pagos_pendientes} pendientes
                                              </StatusBadge>
                                            )}
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </Card>
                        )
                      })
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        ))}
      </div>
    )
  }

  return null
}
