"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronRight, Users, Clock, User } from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"

interface ClaseCardProps {
  clase: {
    tipo_clase_id: number
    tipo_clase: string
    descripcion: string
    duracion_minutos: number
    total_clases: number
    promedio_inscritos: number
    promedio_capacidad: number
    ocupacion_promedio: number
    entrenador_principal: string
    horario_popular: string
    estado_ocupacion: string
  }
  onClick: () => void
  isExpanded: boolean
}

export function ClaseCard({ clase, onClick, isExpanded }: ClaseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.01 }}
    >
      <Card className="hover:shadow-md transition-shadow" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <StatusBadge variant={clase.estado_ocupacion as any} />
              <div className="flex-1">
                <h4 className="font-semibold text-[#15803d]">{clase.tipo_clase}</h4>
                <p className="text-sm text-muted-foreground">{clase.descripcion}</p>

                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {clase.duracion_minutos} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {clase.promedio_inscritos}/{clase.promedio_capacidad}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {clase.entrenador_principal || "Sin entrenador"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-2xl font-bold text-[#15803d]">{clase.ocupacion_promedio}%</p>
                <p className="text-xs text-muted-foreground">Ocupación</p>
              </div>
              <Button variant="ghost" size="icon">
                <ChevronRight className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
