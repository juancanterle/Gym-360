"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, Edit, Shield } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Admin {
  id: number
  nombre: string
  apellido: string
  email: string
  sucursal_id: number
  sucursal_nombre: string
  activo: boolean
}

export function AdminManagement({ onUpdate }: { onUpdate?: () => void }) {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: "",
    password: "",
    sucursal_id: "",
  })
  const [message, setMessage] = useState("")

  const sucursales = [
    { id: 1, nombre: "Sucursal Centro" },
    { id: 2, nombre: "Sucursal Norte" },
    { id: 3, nombre: "Sucursal Sur" },
    { id: 4, nombre: "Sucursal Este" },
  ]

  useEffect(() => {
    fetchAdmins()
  }, [])

  async function fetchAdmins() {
    try {
      setLoading(true)
      const res = await fetch('/api/admin')
      if (!res.ok) throw new Error('Error fetching admins')
      const body = await res.json()
      if (body.success) {
        // normalize to Admin interface
        const list = (body.data || []).map((a: any) => ({
          id: a.administrador_id || a.id,
          nombre: a.nombre,
          apellido: a.apellido,
          email: a.email,
          sucursal_id: a.sucursal_id,
          sucursal_nombre: a.sucursal_nombre,
          activo: !!a.activo,
        }))
        setAdmins(list)
      } else {
        console.error('Error cargando administradores', body.error)
      }
    } catch (err) {
      console.error('Error fetching admins', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      nombre: formData.nombre,
      apellido: formData.apellido,
      email: formData.email,
      password: formData.password,
      sucursal_id: Number.parseInt(formData.sucursal_id || '0'),
    }

    try {
      if (editingAdmin) {
        const res = await fetch(`/api/admin/${editingAdmin.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const body = await res.json()
        if (!res.ok || !body.success) throw new Error(body.error || 'Error updating admin')
        setMessage('Administrador actualizado correctamente')
      } else {
        const res = await fetch('/api/admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const body = await res.json()
        if (!res.ok || !body.success) throw new Error(body.error || 'Error creating admin')
        setMessage('Administrador creado correctamente')
      }

      await fetchAdmins()
      onUpdate?.()
      setIsDialogOpen(false)
      setEditingAdmin(null)
      setFormData({ nombre: '', apellido: '', email: '', password: '', sucursal_id: '' })
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      console.error('Error saving admin', err)
      alert('Ocurrió un error al guardar el administrador')
    }
  }

  const handleEdit = (admin: Admin) => {
    setEditingAdmin(admin)
    setFormData({
      nombre: admin.nombre,
      apellido: admin.apellido,
      email: admin.email,
      password: "",
      sucursal_id: admin.sucursal_id.toString(),
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (adminId: number) => {
    if (!confirm('¿Eliminar este administrador?')) return
    try {
      const res = await fetch(`/api/admin/${adminId}`, { method: 'DELETE' })
      const body = await res.json()
      if (!res.ok || !body.success) throw new Error(body.error || 'Error deleting admin')
      setMessage('Administrador eliminado correctamente')
      await fetchAdmins()
      onUpdate?.()
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      console.error('Error deleting admin', err)
      alert('No se pudo eliminar el administrador')
    }
  }

  const toggleStatus = async (adminId: number) => {
    try {
      const res = await fetch(`/api/admin/${adminId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleActivo: true }),
      })
      const body = await res.json()
      if (!res.ok || !body.success) throw new Error(body.error || 'Error toggling admin')
      await fetchAdmins()
      onUpdate?.()
    } catch (err) {
      console.error('Error toggling status', err)
      alert('No se pudo cambiar el estado del administrador')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Administradores</h2>
          <p className="text-muted-foreground">Administra los usuarios con acceso administrativo a las sucursales</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingAdmin(null)
                setFormData({ nombre: "", apellido: "", email: "", password: "", sucursal_id: "" })
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Administrador
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingAdmin ? "Editar Administrador" : "Nuevo Administrador"}</DialogTitle>
              <DialogDescription>
                {editingAdmin
                  ? "Modifica los datos del administrador seleccionado"
                  : "Crea un nuevo administrador para gestionar una sucursal"}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apellido">Apellido</Label>
                  <Input
                    id="apellido"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{editingAdmin ? "Nueva Contraseña (opcional)" : "Contraseña"}</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingAdmin}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sucursal">Sucursal</Label>
                <Select
                  value={formData.sucursal_id}
                  onValueChange={(value) => setFormData({ ...formData, sucursal_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una sucursal" />
                  </SelectTrigger>
                  <SelectContent>
                    {sucursales.map((sucursal) => (
                      <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                        {sucursal.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full">
                {editingAdmin ? "Actualizar Administrador" : "Crear Administrador"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4">
        {admins.map((admin) => (
          <Card key={admin.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">
                      {admin.nombre} {admin.apellido}
                    </h3>
                    <p className="text-sm text-muted-foreground">{admin.email}</p>
                    <p className="text-sm text-muted-foreground">{admin.sucursal_nombre}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge variant={admin.activo ? "default" : "secondary"}>{admin.activo ? "Activo" : "Inactivo"}</Badge>

                  <Button variant="outline" size="sm" onClick={() => toggleStatus(admin.id)}>
                    {admin.activo ? "Desactivar" : "Activar"}
                  </Button>

                  <Button variant="outline" size="sm" onClick={() => handleEdit(admin)}>
                    <Edit className="h-4 w-4" />
                  </Button>

                  <Button variant="outline" size="sm" onClick={() => handleDelete(admin.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
