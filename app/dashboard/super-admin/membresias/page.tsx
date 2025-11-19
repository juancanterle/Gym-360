"use client"

import { MembresiasSection } from "@/components/dashboard/membresias-section"

export default function MembresiasPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gestión de Membresías</h1>
        <p className="text-muted-foreground mt-2">
          Visualiza y monitorea el estado de las membresías por sucursal
        </p>
      </div>
      <MembresiasSection />
    </div>
  )
}
