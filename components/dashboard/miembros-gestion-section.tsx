"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Building2,
  Users,
  ChevronDown,
  ChevronRight,
  Loader2,
  UserCheck,
  UserX,
  AlertCircle,
  CheckCircle,
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  CreditCard,
} from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function MiembrosGestionSection() {
  const [expandedSucursal, setExpandedSucursal] = useState<number | null>(null)
  const [sucursalesData, setSucursalesData] = useState<any[]>([])
  const [miembrosData, setMiembrosData] = useState<{ [key: number]: any[] }>({})
  const [loading, setLoading] = useState(true)
  const [loadingMiembros, setLoadingMiembros] = useState(false)
  const [processingMiembro, setProcessingMiembro] = useState<number | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedMiembro, setSelectedMiembro] = useState<any>(null)

  useEffect(() => {
    fetchSucursales()
  }, [])

  const fetchSucursales = async () => {
    try {
      const response = await fetch("/api/super-admin/miembros")
      const data = await response.json()

      if (data.success) {
        setSucursalesData(data.data || [])
      }
    } catch (error) {
      console.error("Error cargando miembros:", error)
      toast.error("Error al cargar información de miembros")
    } finally {
      setLoading(false)
    }
  }

  const toggleSucursal = async (sucursalId: number) => {
    if (expandedSucursal === sucursalId) {
      setExpandedSucursal(null)
    } else {
      setExpandedSucursal(sucursalId)

      // Cargar miembros si no están cargados
      if (!miembrosData[sucursalId]) {
        await fetchMiembrosSucursal(sucursalId)
      }
    }
  }

  const fetchMiembrosSucursal = async (sucursalId: number) => {
    setLoadingMiembros(true)
    try {
      const response = await fetch(`/api/super-admin/miembros/sucursal/${sucursalId}`)
      const data = await response.json()

      if (data.success) {
        setMiembrosData((prev) => ({
          ...prev,
          [sucursalId]: data.data || [],
        }))
      }
    } catch (error) {
      console.error("Error cargando miembros de sucursal:", error)
      toast.error("Error al cargar miembros de la sucursal")
    } finally {
      setLoadingMiembros(false)
    }
  }

  const handleToggleMiembro = (miembro: any) => {
    setSelectedMiembro(miembro)
    setDialogOpen(true)
  }

  const confirmToggleMiembro = async () => {
    if (!selectedMiembro) return

    setProcessingMiembro(selectedMiembro.id)
    setDialogOpen(false)

    try {
      const response = await fetch(`/api/super-admin/miembros/${selectedMiembro.id}/toggle`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activo: !selectedMiembro.activo,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(data.message)

        // Actualizar datos locales
        const sucursalId = Object.keys(miembrosData).find((key) =>
          miembrosData[parseInt(key)].some((m: any) => m.id === selectedMiembro.id),
        )

        if (sucursalId) {
          await fetchMiembrosSucursal(parseInt(sucursalId))
          await fetchSucursales() // Actualizar contadores de sucursales
        }
      } else {
        toast.error(data.error || "Error al actualizar estado del miembro")
      }
    } catch (error) {
      console.error("Error toggling miembro:", error)
      toast.error("Error al actualizar estado del miembro")
    } finally {
      setProcessingMiembro(null)
      setSelectedMiembro(null)
    }
  }

  const getEstadoBadge = (miembro: any) => {
    if (!miembro.activo) {
      return (
        <Badge variant="secondary" className="bg-gray-100 text-gray-800">
          <UserX className="h-3 w-3 mr-1" />
          Inactivo
        </Badge>
      )
    }

    if (miembro.estado_membresia === "activa") {
      return (
        <Badge variant="default" className="bg-green-500">
          <CheckCircle className="h-3 w-3 mr-1" />
          Activo
        </Badge>
      )
    } else if (miembro.estado_membresia === "vencida") {
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3 mr-1" />
          Membresía Vencida
        </Badge>
      )
    } else if (miembro.estado_membresia === "suspendida") {
      return (
        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
          <AlertCircle className="h-3 w-3 mr-1" />
          Suspendida
        </Badge>
      )
    } else {
      return (
        <Badge variant="outline">
          <UserCheck className="h-3 w-3 mr-1" />
          Sin Membresía
        </Badge>
      )
    }
  }

  if (loading) {
    return (
      <motion.div variants={itemVariants}>
        <Card>
          <CardContent className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Cargando miembros...</span>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <>
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#15803d]" />
              Gestión de Miembros - Alta y Baja
            </CardTitle>
            <CardDescription>
              Activa o desactiva miembros por sucursal. Los cambios se reflejan en tiempo real en todo el sistema.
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

                        <div className="flex items-center gap-3">
                          {/* Total miembros */}
                          <div className="flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-md">
                            <Users className="h-4 w-4 text-blue-600" />
                            <span className="font-semibold text-blue-900">{sucursal.total_miembros || 0}</span>
                            <span className="text-xs text-blue-600">total</span>
                          </div>

                          {/* Miembros activos */}
                          <div className="flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-md">
                            <UserCheck className="h-4 w-4 text-green-600" />
                            <span className="font-semibold text-green-900">{sucursal.miembros_activos || 0}</span>
                            <span className="text-xs text-green-600">activos</span>
                          </div>

                          {/* Miembros inactivos */}
                          {sucursal.miembros_inactivos > 0 && (
                            <div className="flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-md">
                              <UserX className="h-4 w-4 text-gray-600" />
                              <span className="font-semibold text-gray-900">{sucursal.miembros_inactivos}</span>
                              <span className="text-xs text-gray-600">inactivos</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Miembros de la sucursal */}
                    {expandedSucursal === sucursal.id && (
                      <div className="bg-muted/30 p-4 border-t">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <h4 className="text-sm font-medium">
                              Miembros de {sucursal.nombre} ({miembrosData[sucursal.id]?.length || 0})
                            </h4>
                          </div>
                        </div>

                        {loadingMiembros ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span className="ml-2 text-sm">Cargando miembros...</span>
                          </div>
                        ) : miembrosData[sucursal.id] && miembrosData[sucursal.id].length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {miembrosData[sucursal.id].map((miembro: any, index: number) => (
                              <div
                                key={`miembro-${sucursal.id}-${miembro.id}-${index}`}
                                className={`bg-white border rounded-lg p-4 transition-all ${
                                  !miembro.activo ? "opacity-60 bg-gray-50" : "hover:shadow-md"
                                }`}
                              >
                                {/* Header con nombre y estado */}
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1">
                                    <p className="font-semibold text-sm">
                                      {miembro.nombre} {miembro.apellido}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{miembro.numero_miembro}</p>
                                  </div>
                                  {getEstadoBadge(miembro)}
                                </div>

                                {/* Información de contacto */}
                                <div className="space-y-1 mb-3 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    <span className="truncate">{miembro.email}</span>
                                  </div>
                                  {miembro.telefono && (
                                    <div className="flex items-center gap-1">
                                      <Phone className="h-3 w-3" />
                                      <span>{miembro.telefono}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    <span>
                                      Registro:{" "}
                                      {new Date(miembro.fecha_registro).toLocaleDateString("es-MX", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })}
                                    </span>
                                  </div>
                                </div>

                                {/* Información adicional */}
                                {miembro.activo && (
                                  <div className="flex gap-2 mb-3 text-xs">
                                    {miembro.plan_nombre && (
                                      <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded">
                                        <CreditCard className="h-3 w-3 text-blue-600" />
                                        <span className="text-blue-900">{miembro.plan_nombre}</span>
                                      </div>
                                    )}
                                    {miembro.asistencias_mes > 0 && (
                                      <div className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded">
                                        <TrendingUp className="h-3 w-3 text-purple-600" />
                                        <span className="text-purple-900">{miembro.asistencias_mes} asist.</span>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Deuda si existe */}
                                {miembro.activo && miembro.monto_deuda > 0 && (
                                  <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs">
                                    <div className="flex items-center gap-1 text-red-900">
                                      <AlertCircle className="h-3 w-3" />
                                      <span className="font-medium">
                                        Deuda: $
                                        {Number(miembro.monto_deuda).toLocaleString("es-MX", {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 2,
                                        })}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Botón de alta/baja */}
                                <Button
                                  size="sm"
                                  variant={miembro.activo ? "outline" : "default"}
                                  className={`w-full ${
                                    miembro.activo
                                      ? "hover:bg-destructive hover:text-white"
                                      : "bg-green-500 hover:bg-green-600"
                                  }`}
                                  onClick={() => handleToggleMiembro(miembro)}
                                  disabled={processingMiembro === miembro.id}
                                >
                                  {processingMiembro === miembro.id ? (
                                    <>
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      Procesando...
                                    </>
                                  ) : miembro.activo ? (
                                    <>
                                      <UserX className="h-4 w-4 mr-2" />
                                      Dar de Baja
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-4 w-4 mr-2" />
                                      Dar de Alta
                                    </>
                                  )}
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground py-2">
                            No hay miembros registrados en esta sucursal
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No hay datos de miembros disponibles</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Dialog de confirmación */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selectedMiembro?.activo ? "¿Dar de baja a este miembro?" : "¿Dar de alta a este miembro?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedMiembro?.activo ? (
                <>
                  Estás a punto de desactivar a <strong>{selectedMiembro?.nombre} {selectedMiembro?.apellido}</strong>.
                  <br />
                  <br />
                  Esto hará que:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>El miembro no pueda acceder al gimnasio</li>
                    <li>Su membresía activa se suspenda automáticamente</li>
                    <li>Los cambios se reflejen en todo el sistema</li>
                  </ul>
                </>
              ) : (
                <>
                  Estás a punto de reactivar a <strong>{selectedMiembro?.nombre} {selectedMiembro?.apellido}</strong>.
                  <br />
                  <br />
                  Esto hará que:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>El miembro pueda acceder nuevamente al gimnasio</li>
                    <li>Su membresía se restaure si aún no ha vencido</li>
                    <li>Los cambios se reflejen en todo el sistema</li>
                  </ul>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmToggleMiembro}
              className={selectedMiembro?.activo ? "bg-destructive hover:bg-destructive/90" : "bg-green-500 hover:bg-green-600"}
            >
              {selectedMiembro?.activo ? "Dar de Baja" : "Dar de Alta"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
