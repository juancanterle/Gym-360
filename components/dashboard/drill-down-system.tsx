"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronRight } from "lucide-react"
import { SucursalCard } from "./sucursal-card"
import { ClaseCard } from "./clase-card"
import { MiembroCard } from "./miembro-card"
import { SemaforizacionLegend } from "./semaforizacion-legend"

interface DrillDownSystemProps {
  sucursales: any[]
}

export function DrillDownSystem({ sucursales }: DrillDownSystemProps) {
  const [nivel, setNivel] = useState(1)
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState<any>(null)
  const [claseSeleccionada, setClaseSeleccionada] = useState<any>(null)
  const [clasesData, setClasesData] = useState<any[]>([])
  const [miembrosData, setMiembrosData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // NIVEL 1 → NIVEL 2: Drill Down a Sucursal
  const handleSucursalClick = async (sucursal: any) => {
    setSucursalSeleccionada(sucursal)
    setLoading(true)

    try {
      const response = await fetch(`/api/dashboard/sucursales/${sucursal.id}/clases`)
      const result = await response.json()
      if (result.success) {
        setClasesData(result.data)
        setNivel(2)
      }
    } catch (error) {
      console.error("Error cargando clases:", error)
    } finally {
      setLoading(false)
    }
  }

  // NIVEL 2 → NIVEL 3: Drill Down a Clase
  const handleClaseClick = async (clase: any) => {
    if (claseSeleccionada?.tipo_clase_id === clase.tipo_clase_id) {
      setClaseSeleccionada(null)
      setNivel(2)
      return
    }

    setClaseSeleccionada(clase)
    setLoading(true)

    try {
      const response = await fetch(`/api/dashboard/sucursales/${sucursalSeleccionada.id}/miembros?filtro=morosos`)
      const result = await response.json()
      if (result.success) {
        setMiembrosData(result.data)
        setNivel(3)
      }
    } catch (error) {
      console.error("Error cargando miembros:", error)
    } finally {
      setLoading(false)
    }
  }

  // Drill Up: Volver al nivel anterior
  const handleDrillUp = () => {
    if (nivel === 3) {
      setClaseSeleccionada(null)
      setNivel(2)
    } else if (nivel === 2) {
      setSucursalSeleccionada(null)
      setClasesData([])
      setNivel(1)
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setNivel(1)
            setSucursalSeleccionada(null)
            setClaseSeleccionada(null)
          }}
          className={nivel === 1 ? "text-[#15803d] font-semibold" : ""}
        >
          Dashboard
        </Button>
        {nivel >= 2 && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setNivel(2)
                setClaseSeleccionada(null)
              }}
              className={nivel === 2 ? "text-[#15803d] font-semibold" : ""}
            >
              {sucursalSeleccionada?.nombre}
            </Button>
          </>
        )}
        {nivel === 3 && (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="text-[#15803d] font-semibold">{claseSeleccionada?.tipo_clase}</span>
          </>
        )}
      </div>

      {/* Botón Drill Up */}
      {nivel > 1 && (
        <Button onClick={handleDrillUp} variant="outline" className="gap-2 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
      )}

      {/* Leyenda de Semaforización */}
      <SemaforizacionLegend />

      {/* NIVEL 1: Lista de Sucursales */}
      <AnimatePresence mode="wait">
        {nivel === 1 && (
          <motion.div
            key="nivel-1"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#15803d]">Todas las Sucursales</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sucursales.map((sucursal, index) => (
                <motion.div
                  key={sucursal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <SucursalCard sucursal={sucursal} onClick={() => handleSucursalClick(sucursal)} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* NIVEL 2: Clases de la Sucursal */}
        {nivel >= 2 && sucursalSeleccionada && (
          <motion.div
            key="nivel-2"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#15803d]">Clases - {sucursalSeleccionada.nombre}</h2>
            {loading ? (
              <p>Cargando clases...</p>
            ) : (
              <div className="space-y-3">
                {clasesData.map((clase, index) => (
                  <motion.div
                    key={clase.tipo_clase_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <ClaseCard
                      clase={clase}
                      onClick={() => handleClaseClick(clase)}
                      isExpanded={claseSeleccionada?.tipo_clase_id === clase.tipo_clase_id}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* NIVEL 3: Miembros Morosos */}
        {nivel === 3 && claseSeleccionada && (
          <motion.div
            key="nivel-3"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 mt-6"
          >
            <h3 className="text-xl font-bold text-[#15803d]">Miembros con Morosidad</h3>
            {loading ? (
              <p>Cargando miembros...</p>
            ) : (
              <div className="space-y-3">
                {miembrosData.slice(0, 10).map((miembro, index) => (
                  <MiembroCard key={`${sucursalSeleccionada?.id ?? 's'}-${claseSeleccionada?.tipo_clase_id ?? 'c'}-${miembro.id}-${index}`} miembro={miembro} index={index} />
                ))}
                {miembrosData.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No hay miembros morosos en esta sucursal</p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
