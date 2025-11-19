"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronRight, Users, DollarSign, AlertTriangle, TrendingUp } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"

interface SucursalCardProps {
  sucursal: {
    id: number
    nombre: string
    miembros_activos: number
    ocupacion_promedio: number
    ingresos_mes: number
    deuda_total: number
    membresias_vencidas: number
    estados: {
      ocupacion: string
      morosidad: string
      membresias: string
    }
  }
  onClick: () => void
}

export function SucursalCard({ sucursal, onClick }: SucursalCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      className="cursor-pointer"
    >
      <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-[#15803d]" onClick={onClick}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <h3 className="text-xl font-bold text-[#15803d]">{sucursal.nombre}</h3>
                <StatusBadge variant={sucursal.estados.ocupacion as any} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Miembros Activos</p>
                    <p className="text-lg font-semibold">{sucursal.miembros_activos}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ocupación</p>
                    <p className="text-lg font-semibold">{sucursal.ocupacion_promedio}%</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ingresos del Mes</p>
                    <p className="text-lg font-semibold text-green-600">${sucursal.ingresos_mes.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Deuda Total</p>
                    <p className="text-lg font-semibold text-red-600">${sucursal.deuda_total.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {sucursal.membresias_vencidas > 0 && (
                <div className="mt-4 p-2 bg-orange-50 dark:bg-orange-950 rounded-md">
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    ⚠️ {sucursal.membresias_vencidas} membresías vencidas
                  </p>
                </div>
              )}
            </div>

            <Button variant="ghost" size="icon" className="ml-4">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
