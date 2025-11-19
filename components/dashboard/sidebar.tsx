"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BarChart3,
  Users,
  Calendar,
  CreditCard,
  TrendingUp,
  Settings,
  LogOut,
  X,
  Dumbbell,
  BookOpen,
} from "lucide-react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"

interface SidebarProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const navigation = [
  { name: "Dashboard", href: "/dashboard/super-admin", icon: BarChart3 },
  { name: "Membresías", href: "/dashboard/super-admin/membresias", icon: CreditCard },
  { name: "Miembros", href: "/dashboard/super-admin/miembros", icon: Users },
  { name: "Clases", href: "/dashboard/super-admin/clases", icon: Calendar },
  { name: "Rendimiento", href: "/dashboard/super-admin/rendimiento", icon: TrendingUp },
  { name: "Documentación", href: "/dashboard/super-admin/documentacion", icon: BookOpen },
  { name: "Configuración", href: "/dashboard/super-admin/configuracion", icon: Settings },
]

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    localStorage.removeItem("gym360_token")
    router.push("/login")
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => onOpenChange(false)} />}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 ease-in-out lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-sidebar-border">
            <div className="flex items-center space-x-2">
              <Dumbbell className="h-8 w-8 text-sidebar-primary" />
              <span className="text-xl font-bold text-sidebar-foreground">GYM360</span>
            </div>
            <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-4 py-6">
            <nav className="space-y-2">
              {navigation.map((item) => {
                // Comparación exacta: solo activo si pathname coincide EXACTAMENTE
                const isActive = pathname === item.href
                return (
                  <Link key={item.name} href={item.href}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors",
                        isActive && "bg-[#15803d] text-white hover:bg-[#166534] hover:text-white",
                      )}
                    >
                      <item.icon className="mr-3 h-4 w-4" />
                      {item.name}
                    </Button>
                  </Link>
                )
              })}
            </nav>
          </ScrollArea>

          {/* Footer */}
          <div className="border-t border-sidebar-border p-4">
            <Button
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-4 w-4" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
