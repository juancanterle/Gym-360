"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { BreadcrumbNav } from "@/components/dashboard/breadcrumb-nav"
import { SemaforizacionLegend } from "@/components/dashboard/semaforizacion-legend"
import { ArrowLeft, User, CreditCard, Calendar, MapPin, Loader2, Phone, Mail } from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.3 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
}

export default function MiembroDetailPage() {
  const params = useParams()
  const router = useRouter()
  const miembroId = params.id as string

  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/miembros/${miembroId}`)
        const result = await response.json()

        if (result.success) {
          setData(result.data)
        } else {
          setError(result.error)
        }
      } catch (err) {
        setError("Error de conexión")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [miembroId])

  const getPagoBadge = (estado: string) => {
    if (estado === "pagado") return <StatusBadge status="success">Pagado</StatusBadge>
    if (estado === "pendiente") return <StatusBadge status="warning">Pendiente</StatusBadge>
    return <StatusBadge status="danger">Vencido</StatusBadge>
  }

  const getReservaBadge = (estado: string) => {
    if (estado === "asistio") return <StatusBadge status="success">Asistió</StatusBadge>
    if (estado === "confirmada") return <StatusBadge status="warning">Confirmada</StatusBadge>
    return <StatusBadge status="danger">Cancelada</StatusBadge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[#15803d]" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-6">
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{error || "No se pudieron cargar los datos"}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const { miembro, pagos, reservas, estadisticas } = data

  return (
    <motion.div className="p-6 space-y-6" variants={containerVariants} initial="hidden" animate="visible" exit="exit">
      <BreadcrumbNav
        items={[
          { label: "Dashboard", href: "/dashboard/super-admin" },
          { label: miembro.sucursal_nombre, href: `/dashboard/super-admin/sucursal/${miembro.sucursal_id}` },
          { label: `${miembro.nombre} ${miembro.apellido}` },
        ]}
      />

      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={() => router.back()} className="mb-2 hover:bg-[#15803d]/10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver (Drill Up ↑)
          </Button>
          <h1 className="text-3xl font-bold text-[#15803d]">
            {miembro.nombre} {miembro.apellido} - Nivel 3
          </h1>
          <p className="text-muted-foreground">Miembro {miembro.numero_miembro}</p>
        </div>
        <div className="p-4 bg-gradient-to-br from-[#15803d] to-[#84cc16] rounded-lg">
          <User className="h-12 w-12 text-white" />
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <SemaforizacionLegend />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d]">
            <CardHeader>
              <CardTitle className="text-[#15803d]">Información Personal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#15803d]" />
                <span className="text-sm">{miembro.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#15803d]" />
                <span className="text-sm">{miembro.telefono}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#15803d]" />
                <span className="text-sm">{miembro.sucursal_nombre}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#15803d]" />
                <span className="text-sm">
                  Miembro desde: {new Date(miembro.fecha_registro).toLocaleDateString("es-ES")}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#84cc16]">
            <CardHeader>
              <CardTitle className="text-[#84cc16]">Estado de Membresía</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Plan:</span>
                <span className="font-medium">{miembro.plan_nombre || "Sin plan"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Estado:</span>
                {miembro.membresia_estado === "activa" ? (
                  <StatusBadge status="success">Activa</StatusBadge>
                ) : (
                  <StatusBadge status="danger">Inactiva</StatusBadge>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Vence:</span>
                <span className="font-medium">
                  {miembro.fecha_fin ? new Date(miembro.fecha_fin).toLocaleDateString("es-ES") : "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Días restantes:</span>
                <span className="font-medium">{miembro.dias_restantes > 0 ? miembro.dias_restantes : 0} días</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Precio mensual:</span>
                <span className="font-medium text-[#15803d]">${Number(miembro.precio_plan || 0).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Clases Asistidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">{estadisticas.clases_asistidas || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#f59e0b]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Clases Pendientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#f59e0b]">{estadisticas.clases_pendientes || 0}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Pagado</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">
                ${Number(estadisticas.total_pagado || 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#dc2626]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Deuda Pendiente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#dc2626]">
                ${Number(estadisticas.deuda_pendiente || 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <CreditCard className="h-5 w-5 text-[#15803d]" />
              Historial de Pagos
            </CardTitle>
            <CardDescription>Pagos con semaforización de estado</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pagos.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No hay pagos registrados</p>
              ) : (
                pagos.map((pago: any, index: number) => (
                  <motion.div
                    key={pago.pago_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-3 border rounded-lg bg-gradient-to-r from-white to-green-50"
                  >
                    <div>
                      <p className="font-medium">{new Date(pago.fecha_pago).toLocaleDateString("es-ES")}</p>
                      <p className="text-sm text-muted-foreground capitalize">{pago.metodo_pago}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-medium text-[#15803d]">${Number(pago.monto).toFixed(2)}</span>
                      {getPagoBadge(pago.estado)}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calendar className="h-5 w-5 text-[#15803d]" />
              Historial de Reservas
            </CardTitle>
            <CardDescription>Reservas con semaforización de asistencia</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reservas.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No hay reservas registradas</p>
              ) : (
                reservas.map((reserva: any, index: number) => (
                  <motion.div
                    key={reserva.reserva_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.01 }}
                    className="flex items-center justify-between p-3 border rounded-lg bg-gradient-to-r from-white to-green-50"
                  >
                    <div>
                      <p className="font-medium">{reserva.clase_nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        {reserva.dia_semana} - {reserva.hora_inicio} | {reserva.entrenador_nombre}{" "}
                        {reserva.entrenador_apellido}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Reservado: {new Date(reserva.fecha_reserva).toLocaleDateString("es-ES")}
                      </p>
                    </div>
                    {getReservaBadge(reserva.estado)}
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
