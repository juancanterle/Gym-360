import type React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  // Primary prop names supported for backward compatibility
  status?: "success" | "warning" | "danger"
  variant?: string
  size?: "sm" | "md" | "lg"
  children?: React.ReactNode
  className?: string
}

function mapToStatus(v?: string) {
  if (!v) return undefined
  const normalized = String(v).toLowerCase()
  if (normalized === "success" || normalized === "verde" || normalized === "default") return "success"
  if (normalized === "warning" || normalized === "amarillo" || normalized === "secondary") return "warning"
  if (normalized === "danger" || normalized === "destructive" || normalized === "rojo") return "danger"
  return undefined
}

export function StatusBadge({ status, variant, size = "md", children, className }: StatusBadgeProps) {
  const finalStatus = (status as any) ?? mapToStatus(variant)

  const variants: Record<string, string> = {
    success: "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-100",
    danger: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
  }

  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[11px]" : size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs"

  const label =
    children ?? (finalStatus === "success" ? "Óptimo" : finalStatus === "warning" ? "Atención" : "Crítico")

  return (
    <Badge variant="outline" className={cn(variants[finalStatus ?? "success"], sizeClass, className)}>
      {label}
    </Badge>
  )
}
