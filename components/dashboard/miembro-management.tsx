"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Ban, 
  CheckCircle, 
  DollarSign, 
  Calendar,
  Eye,
  Loader2,
  AlertCircle,
  TrendingUp,
  Clock
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Miembro {
  id: number
  numero_miembro: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  activo: boolean
  fecha_registro: string
  sucursal_nombre?: string
  plan_nombre?: string
  estado_membresia?: string
  fecha_fin_membresia?: string
  pagos_pendientes: number
  pagos_vencidos: number
  total_asistencias: number
}

interface MiembroManagementProps {
  sucursalId?: number
  isAdminSucursal?: boolean
}

export function MiembroManagement({ sucursalId, isAdminSucursal = true }: MiembroManagementProps) {
  const [miembros, setMiembros] = useState<Miembro[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"todos" | "activos" | "inactivos">("todos")
  const [selectedMiembro, setSelectedMiembro] = useState<Miembro | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [detailData, setDetailData] = useState<any>(null)
  const [planes, setPlanes] = useState<any[]>([])

  // Form states
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    fecha_nacimiento: "",
    genero: "M",
    direccion: "",
    plan_id: "",
  })

  useEffect(() => {
    fetchMiembros()
    fetchPlanes()
  }, [sucursalId])

  const fetchMiembros = async () => {
    try {
      setLoading(true)
      const url = sucursalId 
        ? `/api/admin/miembros?sucursal_id=${sucursalId}`
        : `/api/admin/miembros`
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.success) {
        setMiembros(data.data || [])
      }
    } catch (error) {
      console.error("Error fetching miembros:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPlanes = async () => {
    try {
      const response = await fetch(`/api/admin/planes`)
      const data = await response.json()
      if (data.success) {
        setPlanes(data.data || [])
      }
    } catch (error) {
      console.error("Error fetching planes:", error)
    }
  }

  const fetchMiembroDetail = async (miembroId: number) => {
    try {
      const response = await fetch(`/api/admin/miembros/${miembroId}/detalle`)
      const data = await response.json()
      
      if (data.success) {
        setDetailData(data.data)
        setShowDetailDialog(true)
      }
    } catch (error) {
      console.error("Error fetching miembro detail:", error)
    }
  }

  const handleCreateMiembro = async () => {
    try {
      const response = await fetch(`/api/admin/miembros`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sucursal_id: sucursalId,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        await fetchMiembros()
        setShowDialog(false)
        resetForm()
      } else {
        alert(data.error || "Error al crear miembro")
      }
    } catch (error) {
      console.error("Error creating miembro:", error)
      alert("Error al crear miembro")
    }
  }

  const handleToggleStatus = async (miembroId: number, currentStatus: boolean) => {
    if (!confirm(`¿Desea ${currentStatus ? "dar de baja" : "activar"} este miembro?`)) {
      return
    }

    try {
      const response = await fetch(`/api/admin/miembros/${miembroId}/toggle`, {
        method: "PATCH",
      })

      const data = await response.json()
      
      if (data.success) {
        await fetchMiembros()
      } else {
        alert(data.error || "Error al cambiar estado")
      }
    } catch (error) {
      console.error("Error toggling status:", error)
      alert("Error al cambiar estado")
    }
  }

  const resetForm = () => {
    setFormData({
      nombre: "",
      apellido: "",
      email: "",
      telefono: "",
      fecha_nacimiento: "",
      genero: "M",
      direccion: "",
      plan_id: "",
    })
  }

  const filteredMiembros = miembros.filter((miembro) => {
    const matchesSearch = 
      miembro.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      miembro.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      miembro.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      miembro.numero_miembro.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter = 
      filterStatus === "todos" ||
      (filterStatus === "activos" && miembro.activo) ||
      (filterStatus === "inactivos" && !miembro.activo)

    return matchesSearch && matchesFilter
  })

  // Estadísticas
  const stats = {
    total: miembros.length,
    activos: miembros.filter(m => m.activo).length,
    inactivos: miembros.filter(m => !m.activo).length,
    conDeuda: miembros.filter(m => m.pagos_vencidos > 0).length,
  }

  return (
    <div className="space-y-6">
      {/* Header con estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Miembros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activos}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inactivos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-500">{stats.inactivos}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Con Deuda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.conDeuda}</div>
          </CardContent>
        </Card>
      </div>

      {/* Controles principales */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestión de Miembros</CardTitle>
              <CardDescription>Administra los miembros de tu sucursal</CardDescription>
            </div>
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button onClick={() => resetForm()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Miembro
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Registrar Nuevo Miembro</DialogTitle>
                  <DialogDescription>
                    Completa la información del nuevo miembro
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div>
                    <Label htmlFor="nombre">Nombre *</Label>
                    <Input
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Juan"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="apellido">Apellido *</Label>
                    <Input
                      id="apellido"
                      value={formData.apellido}
                      onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                      placeholder="Pérez"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="juan@ejemplo.com"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input
                      id="telefono"
                      value={formData.telefono}
                      onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      placeholder="555-1234"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="fecha_nacimiento">Fecha de Nacimiento</Label>
                    <Input
                      id="fecha_nacimiento"
                      type="date"
                      value={formData.fecha_nacimiento}
                      onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="genero">Género</Label>
                    <Select
                      value={formData.genero}
                      onValueChange={(value) => setFormData({ ...formData, genero: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M">Masculino</SelectItem>
                        <SelectItem value="F">Femenino</SelectItem>
                        <SelectItem value="Otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="col-span-2">
                    <Label htmlFor="direccion">Dirección</Label>
                    <Input
                      id="direccion"
                      value={formData.direccion}
                      onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                      placeholder="Calle 123, Ciudad"
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <Label htmlFor="plan_id">Plan de Membresía *</Label>
                    <Select
                      value={formData.plan_id}
                      onValueChange={(value) => setFormData({ ...formData, plan_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {planes.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id.toString()}>
                            {plan.nombre} - ${plan.precio_mensual}/mes
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowDialog(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateMiembro}>
                    Crear Miembro
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, email o número de miembro..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="activos">Activos</SelectItem>
                <SelectItem value="inactivos">Inactivos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Cargando miembros...</span>
            </div>
          ) : filteredMiembros.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No se encontraron miembros con los filtros seleccionados.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="grid gap-4">
              {filteredMiembros.map((miembro, idx) => (
                <Card key={`${miembro.id}-${miembro.numero_miembro}-${idx}`} className={!miembro.activo ? "opacity-60" : ""}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">
                            {miembro.nombre} {miembro.apellido}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            #{miembro.numero_miembro}
                          </Badge>
                          {!miembro.activo && (
                            <Badge variant="secondary">Inactivo</Badge>
                          )}
                          {miembro.pagos_vencidos > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              ⚠ {miembro.pagos_vencidos} pago{miembro.pagos_vencidos > 1 ? 's' : ''} vencido{miembro.pagos_vencidos > 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                          <div>
                            <p>📧 {miembro.email}</p>
                            {miembro.telefono && <p>📱 {miembro.telefono}</p>}
                          </div>
                          <div>
                            {miembro.plan_nombre && (
                              <p>💳 Plan: {miembro.plan_nombre}</p>
                            )}
                            {miembro.estado_membresia && (
                              <p>
                                Estado:{" "}
                                <Badge
                                  variant={
                                    miembro.estado_membresia === "activa"
                                      ? "default"
                                      : miembro.estado_membresia === "vencida"
                                        ? "destructive"
                                        : "secondary"
                                  }
                                  className="text-xs"
                                >
                                  {miembro.estado_membresia}
                                </Badge>
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          <span>📅 Registro: {new Date(miembro.fecha_registro).toLocaleDateString("es-MX")}</span>
                          {miembro.total_asistencias > 0 && (
                            <span>✓ {miembro.total_asistencias} asistencias</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchMiembroDetail(miembro.id)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Ver Detalle
                        </Button>
                        
                        <Button
                          variant={miembro.activo ? "destructive" : "default"}
                          size="sm"
                          onClick={() => handleToggleStatus(miembro.id, miembro.activo)}
                        >
                          {miembro.activo ? (
                            <>
                              <Ban className="h-4 w-4 mr-1" />
                              Dar de Baja
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Activar
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de detalle */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Detalle del Miembro
            </DialogTitle>
          </DialogHeader>
          
          {detailData && (
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Información</TabsTrigger>
                <TabsTrigger value="pagos">Pagos</TabsTrigger>
                <TabsTrigger value="asistencias">Asistencias</TabsTrigger>
              </TabsList>
              
              <TabsContent value="info" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Datos Personales</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-muted-foreground">Nombre Completo</Label>
                      <p className="font-medium">{detailData.miembro.nombre} {detailData.miembro.apellido}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Número de Miembro</Label>
                      <p className="font-medium">#{detailData.miembro.numero_miembro}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Email</Label>
                      <p className="font-medium">{detailData.miembro.email}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Teléfono</Label>
                      <p className="font-medium">{detailData.miembro.telefono || "N/A"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Fecha de Registro</Label>
                      <p className="font-medium">{new Date(detailData.miembro.fecha_registro).toLocaleDateString("es-MX")}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Estado</Label>
                      <Badge variant={detailData.miembro.activo ? "default" : "secondary"}>
                        {detailData.miembro.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {detailData.membresia && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Membresía</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label className="text-muted-foreground">Plan</Label>
                        <p className="font-medium">{detailData.membresia.plan_nombre}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Estado</Label>
                        <Badge variant={detailData.membresia.estado === "activa" ? "default" : "secondary"}>
                          {detailData.membresia.estado}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Fecha Inicio</Label>
                        <p className="font-medium">{new Date(detailData.membresia.fecha_inicio).toLocaleDateString("es-MX")}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Fecha Fin</Label>
                        <p className="font-medium">{new Date(detailData.membresia.fecha_fin).toLocaleDateString("es-MX")}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
              
              <TabsContent value="pagos">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Historial de Pagos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detailData.pagos && detailData.pagos.length > 0 ? (
                      <div className="space-y-2">
                        {detailData.pagos.map((pago: any) => (
                          <div key={pago.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">${pago.monto}</p>
                              <p className="text-xs text-muted-foreground">
                                Vence: {new Date(pago.fecha_vencimiento).toLocaleDateString("es-MX")}
                              </p>
                            </div>
                            <Badge variant={
                              pago.estado === "pagado" ? "default" :
                              pago.estado === "pendiente" && new Date(pago.fecha_vencimiento) < new Date() ? "destructive" :
                              "secondary"
                            }>
                              {pago.estado}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">No hay pagos registrados</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="asistencias">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Historial de Asistencias</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detailData.asistencias && detailData.asistencias.length > 0 ? (
                      <div className="space-y-2">
                        {detailData.asistencias.slice(0, 10).map((asistencia: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between p-2 border-b">
                            <div>
                              <p className="text-sm font-medium">
                                {new Date(asistencia.fecha_entrada).toLocaleDateString("es-MX")}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Entrada: {asistencia.fecha_entrada ? new Date(asistencia.fecha_entrada).toLocaleTimeString("es-MX") : "N/A"}
                              </p>
                            </div>
                            {asistencia.fecha_salida && (
                              <p className="text-xs text-muted-foreground">
                                Salida: {new Date(asistencia.fecha_salida).toLocaleTimeString("es-MX")}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">No hay asistencias registradas</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
