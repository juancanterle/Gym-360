"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { AlertTriangle, TrendingUp, Users, DollarSign } from "lucide-react"

interface SemaforizacionData {
  morosidad_porcentaje: number
  asistencia_promedio: number
  ocupacion_promedio: number
  retencion_porcentaje: number
}

interface SemaforizacionPanelProps {
  data: SemaforizacionData
  tipo: "super_admin" | "admin_sucursal" | "miembro"
}

export function SemaforizacionPanel({ data, tipo }: SemaforizacionPanelProps) {
  // Calcular estados de semaforización (normalizados a success|warning|danger)
  const estadoMorosidad =
    data.morosidad_porcentaje > 30 ? "danger" : data.morosidad_porcentaje > 10 ? "warning" : "success"

  const estadoAsistencia =
    data.asistencia_promedio < 60 ? "danger" : data.asistencia_promedio < 80 ? "warning" : "success"

  const estadoOcupacion =
    data.ocupacion_promedio < 60 ? "danger" : data.ocupacion_promedio < 80 ? "warning" : "success"

  const estadoRetencion =
    data.retencion_porcentaje < 70 ? "danger" : data.retencion_porcentaje < 85 ? "warning" : "success"

  return (
    <Card className="border-2 border-[#15803d]/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[#15803d]" />
          Panel de Semaforización
        </CardTitle>
        <CardDescription>Indicadores visuales de estado del sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Morosidad */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Morosidad</p>
                <p className="text-xs text-muted-foreground">Pagos vencidos</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{data.morosidad_porcentaje.toFixed(1)}%</span>
              <StatusBadge variant={estadoMorosidad as any} />
            </div>
          </div>

          {/* Asistencia */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Asistencia</p>
                <p className="text-xs text-muted-foreground">Promedio de presencia</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{data.asistencia_promedio.toFixed(1)}%</span>
              <StatusBadge status={estadoAsistencia as any}>{estadoAsistencia === 'success' ? 'Óptimo' : estadoAsistencia === 'warning' ? 'Atención' : 'Crítico'}</StatusBadge>
            </div>
          </div>

          {/* Ocupación */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Ocupación</p>
                <p className="text-xs text-muted-foreground">Capacidad utilizada</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{data.ocupacion_promedio.toFixed(1)}%</span>
              <StatusBadge status={estadoOcupacion as any}>{estadoOcupacion === 'success' ? 'Óptimo' : estadoOcupacion === 'warning' ? 'Atención' : 'Crítico'}</StatusBadge>
            </div>
          </div>

          {/* Retención */}
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Retención</p>
                <p className="text-xs text-muted-foreground">Membresías activas</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{data.retencion_porcentaje.toFixed(1)}%</span>
              <StatusBadge status={estadoRetencion as any}>{estadoRetencion === 'success' ? 'Óptimo' : estadoRetencion === 'warning' ? 'Atención' : 'Crítico'}</StatusBadge>
            </div>
          </div>
        </div>

        {/* Leyenda */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
          <p className="text-sm font-medium mb-2">Referencia de Colores:</p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge variant="success" size="sm" />
              <span>Verde: Óptimo (&gt;80%)</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge variant="warning" size="sm" />
              <span>Amarillo: Atención (60-80%)</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge variant="destructive" size="sm" />
              <span>Rojo: Crítico (&lt;60%)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
