"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Plus, Edit, Trash2, Power, PowerOff, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Sucursal {
  id: number
  nombre: string
  direccion: string
  telefono?: string
  email?: string
  capacidad_maxima: number
  fecha_apertura?: string
  activa: boolean
}

export function SucursalManagement() {
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSucursal, setEditingSucursal] = useState<Sucursal | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    direccion: "",
    telefono: "",
    email: "",
    capacidad_maxima: "",
    fecha_apertura: "",
  })
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("success")

  useEffect(() => {
    fetchSucursales()
  }, [])

  const fetchSucursales = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/sucursales')
      const json = await res.json()
      if (json.success) {
        setSucursales(json.data || [])
      }
    } catch (err) {
      console.error('Error cargando sucursales:', err)
      showMessage('Error cargando sucursales', 'error')
    } finally {
      setLoading(false)
    }
  }

  const showMessage = (msg: string, type: "success" | "error" = "success") => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(""), 3000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const payload = {
        nombre: formData.nombre,
        direccion: formData.direccion,
        telefono: formData.telefono || null,
        email: formData.email || null,
        capacidad_maxima: parseInt(formData.capacidad_maxima),
        fecha_apertura: formData.fecha_apertura || null,
      }

      let res
      if (editingSucursal) {
        res = await fetch(`/api/super-admin/sucursales/${editingSucursal.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch(`/api/super-admin/sucursales`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      const json = await res.json()
      if (json.success) {
        showMessage(
          editingSucursal ? 'Sucursal actualizada correctamente' : 'Sucursal creada correctamente',
          'success'
        )
        fetchSucursales()
        resetForm()
        setIsDialogOpen(false)
      } else {
        showMessage(json.error || 'Error al guardar sucursal', 'error')
      }
    } catch (err) {
      console.error('Error guardando sucursal:', err)
      showMessage('Error de conexión al servidor', 'error')
    }
  }

  const handleEdit = (sucursal: Sucursal) => {
    setEditingSucursal(sucursal)
    setFormData({
      nombre: sucursal.nombre,
      direccion: sucursal.direccion,
      telefono: sucursal.telefono || "",
      email: sucursal.email || "",
      capacidad_maxima: sucursal.capacidad_maxima.toString(),
      fecha_apertura: sucursal.fecha_apertura || "",
    })
    setIsDialogOpen(true)
  }

  const handleToggleStatus = async (sucursalId: number, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/super-admin/sucursales/${sucursalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activa: !currentStatus }),
      })

      const json = await res.json()
      if (json.success) {
        showMessage(
          currentStatus ? 'Sucursal desactivada' : 'Sucursal activada',
          'success'
        )
        fetchSucursales()
      } else {
        showMessage(json.error || 'Error al cambiar estado', 'error')
      }
    } catch (err) {
      console.error('Error cambiando estado:', err)
      showMessage('Error de conexión al servidor', 'error')
    }
  }

  const handleDelete = async (sucursalId: number) => {
    if (!confirm('¿Estás seguro de eliminar esta sucursal? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const res = await fetch(`/api/super-admin/sucursales/${sucursalId}`, {
        method: 'DELETE',
      })

      const json = await res.json()
      if (json.success) {
        showMessage('Sucursal eliminada correctamente', 'success')
        fetchSucursales()
      } else {
        showMessage(json.error || 'Error al eliminar sucursal', 'error')
      }
    } catch (err) {
      console.error('Error eliminando sucursal:', err)
      showMessage('Error de conexión al servidor', 'error')
    }
  }

  const resetForm = () => {
    setFormData({
      nombre: "",
      direccion: "",
      telefono: "",
      email: "",
      capacidad_maxima: "",
      fecha_apertura: "",
    })
    setEditingSucursal(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Cargando sucursales...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Sucursales</h2>
          <p className="text-muted-foreground">
            Administra todas las sucursales del gimnasio
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                resetForm()
                setIsDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nueva Sucursal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingSucursal ? "Editar Sucursal" : "Nueva Sucursal"}
              </DialogTitle>
              <DialogDescription>
                {editingSucursal
                  ? "Modifica los datos de la sucursal seleccionada"
                  : "Crea una nueva sucursal para la cadena de gimnasios"}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Sucursal Centro"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacidad_maxima">Capacidad Máxima *</Label>
                  <Input
                    id="capacidad_maxima"
                    type="number"
                    min="1"
                    value={formData.capacidad_maxima}
                    onChange={(e) => setFormData({ ...formData, capacidad_maxima: e.target.value })}
                    placeholder="200"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="direccion">Dirección *</Label>
                <Textarea
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  placeholder="Av. Principal 123, Centro"
                  rows={2}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefono">Teléfono</Label>
                  <Input
                    id="telefono"
                    type="tel"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    placeholder="555-0101"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="sucursal@gym360.com"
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

              <Button type="submit" className="w-full">
                {editingSucursal ? "Actualizar Sucursal" : "Crear Sucursal"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {message && (
        <Alert variant={messageType === "error" ? "destructive" : "default"}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4">
        {sucursales.map((sucursal) => (
          <Card key={sucursal.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{sucursal.nombre}</h3>
                      <Badge variant={sucursal.activa ? "default" : "secondary"}>
                        {sucursal.activa ? "Activa" : "Inactiva"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{sucursal.direccion}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      {sucursal.telefono && (
                        <p>
                          <span className="text-muted-foreground">Teléfono:</span>{" "}
                          {sucursal.telefono}
                        </p>
                      )}
                      {sucursal.email && (
                        <p>
                          <span className="text-muted-foreground">Email:</span> {sucursal.email}
                        </p>
                      )}
                      <p>
                        <span className="text-muted-foreground">Capacidad:</span>{" "}
                        {sucursal.capacidad_maxima} personas
                      </p>
                      {sucursal.fecha_apertura && (
                        <p>
                          <span className="text-muted-foreground">Apertura:</span>{" "}
                          {new Date(sucursal.fecha_apertura).toLocaleDateString("es-ES")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleStatus(sucursal.id, sucursal.activa)}
                    title={sucursal.activa ? "Desactivar" : "Activar"}
                  >
                    {sucursal.activa ? (
                      <PowerOff className="h-4 w-4" />
                    ) : (
                      <Power className="h-4 w-4" />
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(sucursal)}
                    title="Editar"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(sucursal.id)}
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {sucursales.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay sucursales registradas</h3>
              <p className="text-muted-foreground mb-4">
                Comienza creando tu primera sucursal para el sistema
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Crear Primera Sucursal
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
