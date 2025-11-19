# 🏋️ GYM360 - Plan Maestro de Implementación Funcional

## 📊 Estado Actual de la Base de Datos

### ✅ Estructura Completa (OK)
Tu base de datos tiene **todas las tablas necesarias**:
- ✅ `sucursales` - Gestión de sucursales
- ✅ `usuarios_sistema` - Admins y super admin
- ✅ `usuarios_miembros` - Login de clientes
- ✅ `miembros` - Datos de clientes
- ✅ `planes_membresia` - Planes disponibles
- ✅ `membresias` - Suscripciones activas
- ✅ `entrenadores` - Staff de entrenadores
- ✅ `tipos_clases` - Catálogo de clases
- ✅ `clases` - Clases programadas
- ✅ `inscripciones_clases` - Reservas de miembros
- ✅ `pagos` - Registro de pagos
- ✅ `asistencias` - Control de acceso

### 📝 Script Actualizado
- ✅ `verificar-datos.sql` - Ahora usa el esquema correcto

---

## 🎯 Funcionalidades por Implementar

### 1. 👑 DASHBOARD SUPER ADMIN (Dueño)

#### Ya Implementado:
- ✅ Vista de métricas consolidadas (básico)
- ✅ Gestión CRUD de administradores de sucursal

#### Por Implementar:
- ⚠️ **Gestión de Sucursales** (CRÍTICO para el profesor)
  - [ ] Ver lista de sucursales con estado (activa/inactiva)
  - [ ] Crear nueva sucursal
  - [ ] Editar datos de sucursal
  - [ ] Activar/Desactivar sucursales
  - [ ] Ver métricas por sucursal

- ⚠️ **Dashboard Consolidado** (IMPORTANTE)
  - [ ] Ingresos mensuales totales
  - [ ] Ingresos por sucursal
  - [ ] Total de miembros activos (todas las sucursales)
  - [ ] Pagos confirmados vs pendientes
  - [ ] Clases más populares
  - [ ] Gráficos de tendencias

#### APIs Necesarias:
```
POST   /api/super-admin/sucursales           - Crear sucursal
PUT    /api/super-admin/sucursales/[id]      - Editar sucursal
PATCH  /api/super-admin/sucursales/[id]      - Activar/desactivar
GET    /api/super-admin/metrics              - Métricas consolidadas
GET    /api/super-admin/ingresos             - Reporte de ingresos
```

---

### 2. 👨‍💼 DASHBOARD ADMIN SUCURSAL

#### Ya Implementado:
- ✅ Vista de dashboard con métricas de sucursal
- ✅ Sistema drill-down (3 niveles) para miembros
- ✅ Visualización de clases del día

#### Por Implementar:
- ⚠️ **Gestión de Miembros** (CRÍTICO)
  - [ ] Ver lista completa de miembros de su sucursal
  - [ ] Agregar nuevo miembro manualmente
  - [ ] Editar datos de miembro
  - [ ] Asignar/cambiar membresía
  - [ ] Activar/Desactivar miembro
  - [ ] Ver historial de pagos del miembro
  - [ ] Registrar asistencia manual

- ⚠️ **Gestión de Clases** (IMPORTANTE)
  - [ ] Ver calendario de clases
  - [ ] Crear nueva clase
  - [ ] Editar/Cancelar clase
  - [ ] Ver lista de inscritos por clase
  - [ ] Marcar asistencia a clase

- ⚠️ **Gestión de Pagos** (IMPORTANTE)
  - [ ] Ver pagos pendientes
  - [ ] Registrar pago manual
  - [ ] Ver morosos
  - [ ] Enviar recordatorios (opcional)

- ⚠️ **Gestión de Entrenadores** (OPCIONAL)
  - [ ] Ver entrenadores de la sucursal
  - [ ] Asignar entrenador a clase

#### APIs Necesarias:
```
// Miembros
GET    /api/admin/miembros                   - Lista de miembros
POST   /api/admin/miembros                   - Crear miembro
PUT    /api/admin/miembros/[id]              - Editar miembro
PATCH  /api/admin/miembros/[id]/status       - Activar/desactivar
GET    /api/admin/miembros/[id]/historial    - Historial completo

// Clases
GET    /api/admin/clases                     - Lista de clases
POST   /api/admin/clases                     - Crear clase
PUT    /api/admin/clases/[id]                - Editar clase
DELETE /api/admin/clases/[id]                - Cancelar clase
GET    /api/admin/clases/[id]/inscritos      - Ver inscritos
POST   /api/admin/clases/[id]/asistencia     - Marcar asistencia

// Pagos
GET    /api/admin/pagos                      - Lista de pagos
POST   /api/admin/pagos                      - Registrar pago
GET    /api/admin/pagos/pendientes           - Pagos pendientes
GET    /api/admin/pagos/morosos              - Miembros morosos
```

---

### 3. 👤 PORTAL CLIENTE/MIEMBRO

#### Estado Actual:
- ⚠️ **NO IMPLEMENTADO** (Prioridad ALTA para demostración)

#### Por Implementar:
- ⚠️ **Registro de Nuevo Miembro** (CRÍTICO)
  - [ ] Formulario de registro público
  - [ ] Selección de sucursal
  - [ ] Selección de plan de membresía
  - [ ] Creación automática de usuario_miembro
  - [ ] Generación automática de número de miembro

- ⚠️ **Login de Cliente** (CRÍTICO)
  - [ ] Página de login separada
  - [ ] Autenticación con usuarios_miembros
  - [ ] Redirección a dashboard de cliente

- ⚠️ **Dashboard de Cliente** (IMPORTANTE)
  - [ ] Ver datos de membresía activa
  - [ ] Ver fecha de vencimiento
  - [ ] Ver sucursal asignada
  - [ ] Ver historial de asistencia
  - [ ] Métricas personales

- ⚠️ **Inscripción a Clases** (IMPORTANTE)
  - [ ] Ver calendario de clases disponibles
  - [ ] Filtrar por tipo de clase
  - [ ] Inscribirse a clase (validar cupos)
  - [ ] Ver mis clases reservadas
  - [ ] Cancelar reserva

- ⚠️ **Gestión de Pagos** (IMPORTANTE)
  - [ ] Ver historial de pagos
  - [ ] Ver próximo pago
  - [ ] Simular pago (para demo)
  - [ ] Descargar comprobante (PDF opcional)

#### APIs Necesarias:
```
// Registro y Auth
POST   /api/auth/register/cliente            - Registro nuevo miembro
POST   /api/auth/login/cliente               - Login cliente
GET    /api/cliente/dashboard                - Dashboard cliente
GET    /api/cliente/membresia                - Datos de membresía

// Clases
GET    /api/cliente/clases/disponibles       - Clases disponibles
POST   /api/cliente/clases/[id]/inscribir    - Inscribirse
DELETE /api/cliente/clases/[id]/cancelar     - Cancelar inscripción
GET    /api/cliente/mis-clases               - Mis reservas

// Pagos
GET    /api/cliente/pagos                    - Historial de pagos
POST   /api/cliente/pagos                    - Registrar pago (demo)
GET    /api/cliente/pagos/pendientes         - Pagos pendientes
```

---

## 🔐 Control de Acceso (CRÍTICO)

### Problema Actual:
- ⚠️ No hay validación de roles en las rutas
- ⚠️ Cualquier usuario puede acceder a cualquier dashboard

### Solución Requerida:
Implementar middleware de autenticación:

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('gym360_session')
  const { pathname } = request.nextUrl
  
  // Proteger rutas según rol
  if (pathname.startsWith('/dashboard/super-admin')) {
    // Solo super_admin
  }
  if (pathname.startsWith('/dashboard/admin')) {
    // Solo admin_sucursal
  }
  if (pathname.startsWith('/dashboard/cliente')) {
    // Solo usuarios_miembros
  }
}
```

---

## 📅 Plan de Implementación Sugerido

### FASE 1: Demostración Básica (2-3 horas)
**Objetivo:** Mostrar flujo completo básico al profesor

1. ✅ Cargar datos de muestra (scripts SQL)
2. 🔄 Implementar registro de cliente
3. 🔄 Implementar login de cliente
4. 🔄 Dashboard básico de cliente
5. 🔄 Inscripción a clases
6. 🔄 Gestión de sucursales (super admin)

### FASE 2: Funcionalidad Completa (4-6 horas)
**Objetivo:** Sistema completamente funcional

7. Gestión completa de miembros (admin)
8. Gestión completa de clases (admin)
9. Sistema de pagos funcional
10. Reportes y métricas
11. Middleware de autenticación

### FASE 3: Pulido (2-3 horas)
**Objetivo:** Presentación profesional

12. Validaciones de formularios
13. Mensajes de error/éxito
14. Loading states
15. Responsive design
16. Testing básico

---

## 🚀 Prioridades Inmediatas

### Para Demostración al Profesor (MUST HAVE):

1. **Registro de Cliente** ⭐⭐⭐
   - Permite al profesor ver el flujo completo desde que un cliente se registra

2. **Gestión de Sucursales** ⭐⭐⭐
   - Demuestra que el super admin puede activar/desactivar sucursales

3. **Inscripción a Clases** ⭐⭐⭐
   - Muestra interacción del cliente con el sistema

4. **Dashboard con Datos Reales** ⭐⭐
   - Cargar scripts SQL con datos de muestra
   - Mostrar métricas reales

### Nice to Have:
- Sistema de pagos simulado
- Exportar reportes PDF
- Notificaciones por email
- Gráficos interactivos

---

## 📦 Archivos a Crear/Modificar

### Nuevos Componentes:
- `app/registro/cliente/page.tsx` - Registro público
- `app/login/cliente/page.tsx` - Login cliente
- `app/dashboard/cliente/page.tsx` - Dashboard cliente
- `components/cliente/` - Componentes del portal
- `components/super-admin/sucursal-management.tsx`
- `components/admin/miembro-form.tsx`
- `components/admin/clase-form.tsx`

### Nuevas APIs:
- `app/api/auth/register/cliente/route.ts`
- `app/api/super-admin/sucursales/route.ts`
- `app/api/admin/miembros/route.ts`
- `app/api/admin/clases/route.ts`
- `app/api/cliente/clases/route.ts`

### Modificar:
- `lib/auth.js` - Agregar funciones para clientes
- `middleware.ts` - Control de acceso por rol
- Componentes existentes - Conectar a BD

---

## ❓ Preguntas para Ti

1. **¿Cuándo presentas al profesor?** Esto define las prioridades.

2. **¿Qué funcionalidades son CRÍTICAS para la demostración?**
   - ¿Registro de clientes?
   - ¿Gestión de sucursales?
   - ¿Inscripción a clases?

3. **¿Quieres implementar pagos reales o simulados?**
   - Simulado es más rápido para demo

4. **¿Ya cargaste los datos de muestra?**
   - Ejecuta: `mysql -u root -p gym360_db < scripts/02-insert-sample-data.sql`

---

## 🎬 Siguiente Paso

**Dime qué priorizar y empiezo:**
- A) Registro + Login de clientes
- B) Gestión de sucursales (super admin)
- C) Inscripción a clases
- D) Todas las funcionalidades básicas en orden

¿Por cuál empezamos? 🚀
