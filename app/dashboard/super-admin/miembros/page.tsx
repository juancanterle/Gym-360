"use client"

import { MiembrosGestionSection } from "@/components/dashboard/miembros-gestion-section"

export default function MiembrosPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gestión de Miembros</h1>
        <p className="text-muted-foreground mt-2">
          Activa o desactiva miembros por sucursal. Los cambios se reflejan en tiempo real en todo el sistema.
        </p>
      </div>
      <MiembrosGestionSection />
    </div>
  )
}
