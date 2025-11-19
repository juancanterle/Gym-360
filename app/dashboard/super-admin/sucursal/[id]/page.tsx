"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { BreadcrumbNav } from "@/components/dashboard/breadcrumb-nav"
import { SemaforizacionLegend } from "@/components/dashboard/semaforizacion-legend"
import { ArrowLeft, Building2, Users, Calendar, Loader2, Eye, DollarSign, TrendingUp } from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    x: -50,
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

export default function SucursalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const sucursalId = params.id as string

  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/sucursales/${sucursalId}`)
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
  }, [sucursalId])

  const getMembresiaBadge = (estado: string, diasRestantes: number) => {
    if (estado !== "activa") return <StatusBadge status="danger">Inactiva</StatusBadge>
    if (diasRestantes <= 7) return <StatusBadge status="warning">Por vencer</StatusBadge>
    return <StatusBadge status="success">Activa</StatusBadge>
  }

  const getOcupacionBadge = (reservas: number, capacidad: number) => {
    const porcentaje = (reservas / capacidad) * 100
    if (porcentaje >= 80) return <StatusBadge status="success">Alta (&gt;80%)</StatusBadge>
    if (porcentaje >= 60) return <StatusBadge status="warning">Media (60-80%)</StatusBadge>
    return <StatusBadge status="danger">Baja (&lt;60%)</StatusBadge>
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

  const { sucursal, miembros, clases, metricas } = data

  return (
    <motion.div className="p-6 space-y-6" variants={containerVariants} initial="hidden" animate="visible" exit="exit">
      <BreadcrumbNav
        items={[
          { label: "Dashboard", href: "/dashboard/super-admin" },
          { label: "Sucursales", href: "/dashboard/super-admin" },
          { label: sucursal.nombre },
        ]}
      />

      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={() => router.back()} className="mb-2 hover:bg-[#15803d]/10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver (Drill Up ↑)
          </Button>
          <h1 className="text-3xl font-bold text-[#15803d]">{sucursal.nombre} - Nivel 2</h1>
          <p className="text-muted-foreground">{sucursal.direccion}</p>
        </div>
        <div className="p-4 bg-[#15803d] rounded-lg">
          <Building2 className="h-12 w-12 text-white" />
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <SemaforizacionLegend />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Miembros Activos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">{sucursal.total_miembros}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#84cc16]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Clases Disponibles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#84cc16]">{sucursal.total_clases}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#15803d]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Ingresos del Mes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#15803d]">${Number(metricas.ingresos_mes).toFixed(2)}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 0.2 }}>
          <Card className="border-l-4 border-l-[#f59e0b]">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Pagos Pendientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#f59e0b]">{metricas.pagos_pendientes}</div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Users className="h-5 w-5 text-[#15803d]" />
              Miembros de la Sucursal
            </CardTitle>
            <CardDescription>
              Haz clic en un miembro para ver sus detalles completos (Drill Down → Nivel 3)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {miembros.map((miembro: any, index: number) => (
                <motion.div
                  key={miembro.miembro_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, boxShadow: "0 4px 12px rgba(21, 128, 61, 0.15)" }}
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all bg-gradient-to-r from-white to-green-50"
                  onClick={() => router.push(`/dashboard/super-admin/miembro/${miembro.miembro_id}`)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#15803d] rounded-full flex items-center justify-center text-white font-bold">
                      {miembro.nombre[0]}
                      {miembro.apellido[0]}
                    </div>
                    <div>
                      <p className="font-medium text-lg">
                        {miembro.nombre} {miembro.apellido}
                      </p>
                      <p className="text-sm text-muted-foreground">{miembro.numero_miembro}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{miembro.plan_nombre || "Sin plan"}</p>
                      <p className="text-xs text-muted-foreground">
                        {miembro.fecha_fin ? new Date(miembro.fecha_fin).toLocaleDateString("es-ES") : "N/A"}
                      </p>
                    </div>
                    {getMembresiaBadge(miembro.membresia_estado, miembro.dias_restantes)}
                    <Button variant="ghost" size="sm" className="hover:bg-[#15803d] hover:text-white">
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Calendar className="h-5 w-5 text-[#15803d]" />
              Clases Programadas
            </CardTitle>
            <CardDescription>Horarios y ocupación de clases con semaforización</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {clases.map((clase: any, index: number) => (
                <motion.div
                  key={clase.clase_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01 }}
                  className="flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r from-white to-green-50"
                >
                  <div>
                    <p className="font-medium text-lg">{clase.nombre}</p>
                    <p className="text-sm text-muted-foreground">
                      {clase.dia_semana} - {clase.hora_inicio} a {clase.hora_fin}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Instructor: {clase.entrenador_nombre} {clase.entrenador_apellido}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#15803d]">
                        {clase.reservas_actuales}/{clase.capacidad_maxima}
                      </p>
                      <p className="text-xs text-muted-foreground">Reservas</p>
                    </div>
                    {getOcupacionBadge(clase.reservas_actuales, clase.capacidad_maxima)}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
