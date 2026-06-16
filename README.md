<div align="center">

# 🎨 AppSec Platform - Frontend

**Interfaz Moderna para Gestión Integral de Ciberseguridad Aplicativa**

[![React](https://img.shields.io/badge/React-18.3+-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Next.js](https://img.shields.io/badge/Next.js-14.2+-000000?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=flat-square&logo=docker)](https://www.docker.com)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)](LICENSE)

[🌐 Inicio Rápido](#-quick-start) • [📚 Documentación](#-documentación) • [🛠 Desarrollo](#-desarrollo) • [🤝 Contribuir](#-contributing)

</div>

---

## 📋 Descripción

Aplicación web moderna SPA (Single Page Application) construida con **Next.js 14** y **React 18** para la gestión integral de seguridad de aplicaciones. Interfaz intuitiva y responsiva que proporciona:

- 📊 **Dashboards Avanzados** - 9+ dashboards con visualizaciones en tiempo real
- 🔍 **Búsqueda Omnipresente** - OmniSearch para encontrar cualquier cosa al instante
- 🔐 **Gestión de Vulnerabilidades** - Interfaz completa para triage y tracking
- ✅ **Control de Cumplimiento** - Monitoreo de estándares y regulaciones
- 👥 **Administración de Equipos** - Gestión de usuarios y permisos
- 📄 **Reportes Dinámicos** - Generación y exportación de reportes
- 🌗 **Dark Mode** - Soporte completo de tema oscuro/claro
- 📱 **Diseño Responsivo** - Funciona perfectamente en móvil, tablet y desktop

---

## 🛠 Stack Tecnológico

### Frontend Framework
| Componente | Tecnología | Versión | Descripción |
|-----------|-----------|---------|------------|
| **Framework** | Next.js | 14.2.0 | React framework con SSR/SSG |
| **Runtime** | React | 18.3.0 | Librería de UI con hooks |
| **Lenguaje** | TypeScript | 5.5+ | Tipado estático y seguridad |
| **Styling** | Tailwind CSS | 3.4+ | Utilidades CSS para diseño |

### UI & Components
| Componente | Tecnología | Versión | Descripción |
|-----------|-----------|---------|------------|
| **UI Kit** | Shadcn UI | Latest | Componentes accesibles y hermosos |
| **Base UI** | Radix UI | Latest | Primitivos sin estilo y accesibles |
| **Iconos** | Lucide React | 0.400+ | Iconos SVG de alta calidad |
| **Animaciones** | Framer Motion | 12.38+ | Animaciones y transiciones |

### State Management & Data
| Componente | Tecnología | Versión | Descripción |
|-----------|-----------|---------|------------|
| **Server State** | TanStack Query | 5.96+ | Caché y sincronización de servidor |
| **HTTP Client** | Axios | 1.7+ | Cliente HTTP basado en promesas |
| **Forms** | React Hook Form | 7.53+ | Formas eficientes sin dependencias |
| **Validación** | Zod | 4.3+ | TypeScript-first validación |

### Utilidades
| Componente | Tecnología | Descripción |
|-----------|-----------|------------|
| **Gráficos** | Recharts | Gráficos React componibles |
| **Tabla Dinámica** | React Grid Layout | Layout de grillas personalizable |
| **Exportación** | ExcelJS | Generación de Excel |
| **Notificaciones** | Sonner | Toast notifications |
| **Temas** | Next Themes | Gestión de temas claro/oscuro |

### Testing & Quality
| Componente | Tecnología | Descripción |
|-----------|-----------|------------|
| **Unit Tests** | Vitest | Testing rápido y moderno |
| **E2E Testing** | Playwright | Testing de navegador automatizado |
| **Linting** | ESLint | Análisis estático de código |
| **Formateo** | Prettier | Formateador de código |

---

## 📋 Requisitos Previos

- **Node.js** 20.x o superior
- **npm** 10.x o superior (o yarn/pnpm)
- **Backend API** corriendo en http://localhost:8000
- **Git** para control de versiones

### Verificar Versiones

```bash
node --version    # v20.x o superior
npm --version     # 10.x o superior
```

---

## 🚀 Quick Start

### Opción 1: Con Docker (Recomendado ⭐)

```bash
# 1. Clonar repositorio
git clone https://github.com/pabsalas14/appsec-platform-frontend.git
cd appsec-platform-frontend

# 2. Construir imagen Docker
docker build -t appsec-frontend:latest .

# 3. Ejecutar contenedor
docker run -d \
  --name appsec-frontend \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  appsec-frontend:latest

# 4. Acceder a la aplicación
open http://localhost:3000
```

### Opción 2: Desarrollo Local

```bash
# 1. Instalar dependencias
npm install

# 2. Crear archivo .env.local
cp .env.example .env.local

# 3. Editar .env.local (asegurar que backend está en puerto 8000)
# NEXT_PUBLIC_API_URL=http://localhost:8000

# 4. Generar tipos desde OpenAPI (opcional pero recomendado)
npm run types:gen

# 5. Iniciar servidor de desarrollo
npm run dev

# 6. Abrir en navegador
open http://localhost:3000
```

La aplicación estará disponible en: **http://localhost:3000**

---

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── app/                          # 🎯 Next.js App Router
│   │   ├── page.tsx                 # Página principal
│   │   ├── layout.tsx               # Layout raíz
│   │   ├── (auth)/                  # Grupo de rutas privadas
│   │   │   ├── page.tsx             # Dashboard principal
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── layout.tsx
│   │   ├── dashboards/              # Páginas de dashboards
│   │   │   ├── executive/
│   │   │   ├── team/
│   │   │   ├── compliance/
│   │   │   └── analytics/
│   │   ├── modules/                 # Páginas de módulos
│   │   │   ├── vulnerabilities/
│   │   │   ├── compliance/
│   │   │   ├── initiatives/
│   │   │   └── ...
│   │   ├── admin/                   # Panel administrativo
│   │   │   ├── users/
│   │   │   ├── settings/
│   │   │   └── ...
│   │   └── api/                     # API routes (opcional)
│   │
│   ├── components/                  # 🎨 Componentes React
│   │   ├── common/                  # Componentes reutilizables
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Navigation.tsx
│   │   │   └── Footer.tsx
│   │   ├── modules/                 # Componentes por módulo
│   │   │   ├── VulnerabilityCard.tsx
│   │   │   ├── ComplianceStatus.tsx
│   │   │   └── ...
│   │   ├── dashboards/              # Componentes de dashboards
│   │   │   ├── KPICard.tsx
│   │   │   ├── VulnerabilityChart.tsx
│   │   │   └── ...
│   │   └── ui/                      # Shadcn UI components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       └── ...
│   │
│   ├── hooks/                       # 🪝 Custom React Hooks
│   │   ├── useVulnerabilities.ts
│   │   ├── useAuth.ts
│   │   ├── useDashboard.ts
│   │   └── ...
│   │
│   ├── lib/                         # 🛠 Funciones de utilidad
│   │   ├── utils.ts                 # Utilidades (cn, etc)
│   │   ├── api-client.ts            # Cliente HTTP
│   │   ├── validators.ts            # Validadores Zod
│   │   └── helpers.ts
│   │
│   ├── services/                    # 📡 Servicios de API
│   │   ├── api/
│   │   │   ├── vulnerabilities.ts
│   │   │   ├── auth.ts
│   │   │   ├── dashboards.ts
│   │   │   └── ...
│   │   └── index.ts
│   │
│   ├── types/                       # 📝 TypeScript Types
│   │   ├── api.ts                   # Tipos generados desde OpenAPI
│   │   ├── index.ts                 # Tipos personalizados
│   │   ├── dashboard.ts
│   │   └── ...
│   │
│   ├── config/                      # ⚙️ Configuración
│   │   ├── constants.ts             # Constantes de la app
│   │   └── site.ts                  # Configuración del sitio
│   │
│   └── styles/                      # 🎨 Estilos globales
│       └── globals.css
│
├── __tests__/                       # 🧪 Tests unitarios
│   ├── components/
│   ├── hooks/
│   └── utils/
│
├── e2e/                             # 🎬 Tests E2E con Playwright
│   ├── business-flows/
│   ├── features/
│   ├── data-validation/
│   └── filters-and-pagination/
│
├── public/                          # 📦 Assets estáticos
│   ├── images/
│   ├── icons/
│   └── ...
│
├── package.json                     # 📋 Dependencias y scripts
├── tsconfig.json                    # ⚙️ Configuración TypeScript
├── tailwind.config.js               # 🎨 Configuración Tailwind
├── next.config.js                   # ⚙️ Configuración Next.js
├── playwright.config.ts             # 🎬 Configuración Playwright
└── .env.example                     # ⚙️ Variables de entorno
```

---

## ⚙️ Configuración del Entorno

### Variables de Entorno (`.env.local`)

```bash
# ========== API CONFIGURATION ==========
NEXT_PUBLIC_API_URL=http://localhost:8000

# ========== ANALYTICS (Opcional) ==========
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_ANALYTICS_ID=

# ========== FEATURE FLAGS (Opcional) ==========
NEXT_PUBLIC_ENABLE_ADMIN=true
NEXT_PUBLIC_ENABLE_AI_FEATURES=true
NEXT_PUBLIC_MAINTENANCE_MODE=false

# ========== SECURITY (Opcional) ==========
NEXT_PUBLIC_CSP_HEADER=true
NEXT_PUBLIC_SECURE_HEADERS=true
```

Ver `.env.example` para opciones completas.

---

## 📚 Scripts Disponibles

### Desarrollo

```bash
# Servidor de desarrollo con Turbo (recomendado)
npm run dev

# Servidor de desarrollo con Webpack
npm run dev:webpack

# Verificación de tipos en tiempo real
npm run typecheck:watch
```

### Producción

```bash
# Compilar para producción
npm run build

# Iniciar servidor de producción
npm start

# Build + Start en una sola línea
npm run start:prodish
```

### Calidad de Código

```bash
# Linting y verificación de tipos
npm run lint

# Arreglar problemas de linting
npm run lint:fix

# Verificación de tipos solamente
npm run typecheck

# Análisis de dependencias muertas
npm run knip
```

### Testing

```bash
# Tests unitarios (modo watch)
npm run test

# Tests unitarios (una sola ejecución)
npm run test:run

# Tests con reporte de cobertura
npm run test:coverage

# Tests E2E (Playwright)
npm run test:e2e

# Instalar navegadores de Playwright
npm run test:e2e:install
```

### Utilidades

```bash
# Generar tipos desde OpenAPI del backend
npm run types:gen

# Ver análisis del bundle
npm run analyze

# Limpiar cache
rm -rf .next && npm run build
```

---

## 🎯 Páginas y Funcionalidades Principales

### 🔐 Autenticación
- **Página Login** - `/login` - Autenticación de usuarios
- **Página Register** - `/register` - Registro de nuevos usuarios
- **Password Reset** - Recuperación de contraseña
- **Protección de rutas** - Middleware de autenticación

### 📊 Dashboards (9 totales)
| # | Nombre | Ruta | KPIs |
|---|--------|------|------|
| 1 | **Ejecutivo** | `/dashboards/executive` | CVSS, Críticas, Trends |
| 2 | **Equipo** | `/dashboards/team` | Workload, Performance, SLA |
| 3 | **Cumplimiento** | `/dashboards/compliance` | Compliance %, Audits |
| 4 | **Analítica** | `/dashboards/analytics` | Trends, Patterns |

### 🔍 Módulos Principales

**Vulnerabilidades**
- Listado con filtros avanzados
- Vista detallada con historial
- Triage y asignación
- Bulk import/export

**Cumplimiento**
- Estado de regulaciones
- Historial de auditorías
- Validación automática
- Reportes de cumplimiento

**Iniciativas**
- Seguimiento de proyectos
- Hitos y entregas
- Equipos y responsables

**Reportes**
- Generación PDF
- Exportación Excel
- Programados automáticos

### 👨‍💼 Admin Panel
- 👥 Gestión de usuarios
- 🔑 Control de permisos
- ⚙️ Configuración del sistema
- 📊 Estadísticas y auditoría
- 🔍 Búsqueda OmniSearch

---

## 🎨 Componentes Disponibles

Usando **Shadcn UI** y **Radix UI**, tenemos acceso a:

### Componentes de Formulario
- `Button` - Botones con variantes
- `Input` - Campos de texto
- `Select` - Selecciones dropdown
- `Checkbox` - Casillas de verificación
- `Switch` - Interruptores toggle
- `Textarea` - Campos de texto largo
- `Popover` - Popups flotantes
- `Dialog` - Modales

### Componentes de Layout
- `Card` - Contenedores estilizados
- `Tabs` - Navegación por pestañas
- `Accordion` - Contenido colapsable
- `Separator` - Divisores visuales
- `Badge` - Etiquetas
- `Avatar` - Imágenes de usuario

### Componentes de Datos
- `Table` - Tablas interactivas
- `Progress` - Barras de progreso
- `Scroll Area` - Áreas scrolleables
- `Tooltip` - Tooltips informativos

---

## 🧪 Testing

### Tests Unitarios

```bash
# Ejecutar tests
npm run test

# Tests específicos
npm run test src/components/Button.test.tsx

# Con coverage
npm run test:coverage
```

### Tests E2E

```bash
# Instalar navegadores
npm run test:e2e:install

# Ejecutar tests
npm run test:e2e

# Modo debug
npx playwright test --debug

# Modo UI
npx playwright test --ui
```

### Ejemplo de Test

```typescript
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});
```

---

## 🔄 Integración con API

### Cliente HTTP (Axios)

```typescript
import { api } from '@/services/api';

// GET
const vulnerabilities = await api.vulnerabilities.list();

// POST
const newVuln = await api.vulnerabilities.create({
  title: 'SQL Injection',
  severity: 'high'
});

// PUT
await api.vulnerabilities.update(id, { status: 'fixed' });

// DELETE
await api.vulnerabilities.delete(id);
```

### Con TanStack Query

```typescript
import { useQuery } from '@tanstack/react-query';

export function VulnerabilityList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['vulnerabilities'],
    queryFn: () => api.vulnerabilities.list(),
  });

  if (isLoading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data?.map(vuln => (
        <VulnerabilityCard key={vuln.id} vulnerability={vuln} />
      ))}
    </div>
  );
}
```

---

## 🌗 Dark Mode

El proyecto soporta tema oscuro/claro automáticamente:

```typescript
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      🌙 / ☀️
    </button>
  );
}
```

---

## 🚀 Deployment

### Vercel (Recomendado)

```bash
# 1. Push a GitHub
git push origin main

# 2. Conectar en Vercel y deploy automático
# https://vercel.com/new

# 3. Variables de entorno
# NEXT_PUBLIC_API_URL=https://api.ejemplo.com
```

### Docker

```bash
# Build
docker build -t appsec-frontend:prod --target runner .

# Run
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.ejemplo.com \
  appsec-frontend:prod
```

### Self-Hosted

```bash
# Build
npm run build

# Start
npm start

# Con PM2
pm2 start npm --name "appsec-frontend" -- start
```

---

## 🔐 Seguridad

✅ **XSS Prevention** - Validación de entrada nativa de React
✅ **CSRF Protection** - CORS y SameSite cookies
✅ **Secure Storage** - Tokens en httpOnly cookies
✅ **Content Security Policy** - Headers de seguridad
✅ **Input Validation** - Zod schema validation
✅ **Type Safety** - TypeScript en todo el código

---

## ⚡ Performance

### Optimizaciones Aplicadas
- ⚡ **Next.js Turbo** - Compilación ultrarrápida
- 🎯 **Code Splitting** - Carga bajo demanda
- 🖼️ **Image Optimization** - Imágenes responsive
- 💾 **Caching** - Estrategias de cache con Query
- 📦 **Bundle Analysis** - Tree-shaking automático

### Métricas Web Vitals
```bash
# Analizar performance
npm run build
npm start

# Con Lighthouse
npm install -g lighthouse
lighthouse http://localhost:3000
```

---

## 🤝 Contributing

### Empezar a Contribuir

1. **Fork** el repositorio
2. **Crea rama**: `git checkout -b feature/mi-feature`
3. **Haz cambios** siguiendo estándares
4. **Tests**: `npm run test:run`
5. **Lint**: `npm run lint:fix`
6. **Commit**: `git commit -m "feat: descripción"`
7. **Push**: `git push origin feature/mi-feature`
8. **Pull Request** con descripción

### Convención de Commits

```
<tipo>(<scope>): <descripción>

<descripción detallada>
```

**Tipos:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`

Ejemplos:
- `feat(dashboard): agregar chart de vulnerabilidades`
- `fix(auth): corregir bug en login`
- `docs(readme): actualizar instrucciones`

---

## 🐛 Troubleshooting

### API Connection
```bash
# Verificar backend está corriendo
curl http://localhost:8000/docs

# Actualizar API URL en .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Build Errors
```bash
# Limpiar cache
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

### Type Errors
```bash
# Regenerar tipos
npm run types:gen

# Verificar tipos
npm run typecheck
```

---

## 📚 Documentación Adicional

- 📖 [Guía de Componentes](./docs/COMPONENTS.md)
- 🔌 [Integración con API](./docs/API_INTEGRATION.md)
- 🚀 [Guía de Deployment](./docs/DEPLOYMENT.md)
- 🧪 [Testing Guide](./docs/TESTING.md)

---

## 📊 Estadísticas

- 📁 **600+ Archivos** componentes y código
- ⚛️ **100+ Componentes** React reutilizables
- 📄 **50+ Páginas** y vistas
- 🎨 **Completamente Responsivo** - Mobile, Tablet, Desktop
- 🌗 **Full Dark Mode Support**

---

## 📝 Licencia

Propiedad intelectual - Uso privado y confidencial

---

## 📞 Soporte

Para reportar bugs o sugerir mejoras:
- 🐛 Issues: Abre un issue en GitHub
- 💬 Discussions: Participa en discussions

---

<div align="center">

**Hecho con ❤️ para la Seguridad de Aplicaciones**

[⬆ Volver al inicio](#-appsec-platform---frontend)

</div>
