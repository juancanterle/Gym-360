"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Mail, Phone, Calendar, DollarSign, AlertCircle } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"

interface MiembroCardProps {
  miembro: {
    id: number
    numero_miembro: string
    nombre: string
    apellido: string
    email: string
    telefono: string
    plan_nombre: string
    deuda_total: number
    dias_mora: number
    dias_para_vencer: number
    asistencias_mes: number
    estados: {
      general: string
      morosidad: string
      membresia: string
    }
  }
  index: number
}

export function MiembroCard({ miembro, index }: MiembroCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge variant={miembro.estados.general as any} />
                <h4 className="font-semibold">
                  {miembro.nombre} {miembro.apellido}
                </h4>
                <span className="text-xs text-muted-foreground">#{miembro.numero_miembro}</span>
              </div>

              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3 w-3" />
                  <span>{miembro.email}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  <span>{miembro.telefono}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{miembro.plan_nombre}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1">
                  <StatusBadge variant={miembro.estados.membresia as any} size="sm" />
                  <span className="text-xs">
                    {miembro.dias_para_vencer > 0
                      ? `Vence en ${miembro.dias_para_vencer} días`
                      : `Vencida hace ${Math.abs(miembro.dias_para_vencer)} días`}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">{miembro.asistencias_mes} asistencias este mes</div>
              </div>
            </div>

            <div className="text-right">
              {miembro.deuda_total > 0 ? (
                <div>
                  <div className="flex items-center gap-1 text-red-600">
                    <DollarSign className="h-4 w-4" />
                    <p className="text-lg font-bold">${miembro.deuda_total.toLocaleString()}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{miembro.dias_mora} días mora</p>
                  <StatusBadge variant={miembro.estados.morosidad as any} size="sm" className="mt-1" />
                </div>
              ) : (
                <div className="flex items-center gap-1 text-green-600">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm font-medium">Al día</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
