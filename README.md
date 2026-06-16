# AppSec Platform - Frontend Application

A modern, responsive React application for comprehensive application security management and vulnerability tracking.

## 🎯 Overview

The AppSec Platform Frontend is a full-featured SPA (Single Page Application) built with Next.js 14 that provides intuitive interfaces for:

- **Dashboard Analytics** - Real-time security KPIs and metrics visualization
- **Vulnerability Management** - Browse, filter, and manage vulnerabilities
- **Compliance Tracking** - Monitor compliance status and requirements
- **Team Management** - User roles, permissions, and team organization
- **Admin Panel** - System configuration and user administration
- **Advanced Search** - OmniSearch capabilities across the entire platform
- **Reporting** - Generate and export security reports
- **Dark Mode** - Full dark/light theme support

## 🛠 Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Framework** | Next.js | 14.2.0 |
| **Language** | TypeScript | 5.5+ |
| **Styling** | Tailwind CSS | 3.4+ |
| **UI Components** | Shadcn UI | Latest |
| **State Management** | TanStack Query | 5.96+ |
| **HTTP Client** | Axios | 1.7+ |
| **Form Handling** | React Hook Form | 7.53+ |
| **Validation** | Zod | 4.3+ |
| **Icons** | Lucide React | 0.400+ |
| **Testing** | Vitest / Playwright | Latest |
| **Code Quality** | ESLint / TypeScript | Latest |

## 📋 Prerequisites

- Node.js 20.x or higher
- npm or yarn package manager
- Backend API running (http://localhost:8000)
- Git

## 🚀 Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/appsec-platform-frontend.git
cd appsec-platform-frontend

# Build the Docker image
docker build -t appsec-platform-frontend:latest .

# Run the container
docker run -d \
  --name appsec-frontend \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:8000 \
  appsec-platform-frontend:latest

# Access the application
open http://localhost:3000
```

### Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env.local

# 3. Configure API endpoint (ensure backend is running)
# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:8000

# 4. Generate API types from OpenAPI schema
npm run types:gen

# 5. Start development server with Turbo
npm run dev

# 6. Open in browser
open http://localhost:3000
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # Home page
│   │   ├── layout.tsx         # Root layout
│   │   ├── dashboards/        # Dashboard pages
│   │   ├── modules/           # Module pages
│   │   ├── admin/             # Admin pages
│   │   └── api/               # API routes
│   ├── components/
│   │   ├── common/            # Reusable components (Header, Footer, etc.)
│   │   ├── modules/           # Module-specific components
│   │   ├── dashboards/        # Dashboard components
│   │   └── ui/                # Shadcn UI components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility functions
│   ├── services/              # API client services
│   ├── types/                 # TypeScript type definitions
│   │   ├── api.ts            # Generated OpenAPI types
│   │   ├── index.ts          # Custom types
│   │   └── ...
│   ├── styles/                # Global styles
│   └── config/                # App configuration
├── __tests__/                 # Unit tests
├── e2e/                       # End-to-end tests (Playwright)
├── public/                    # Static assets
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── tailwind.config.js        # Tailwind CSS configuration
├── next.config.js            # Next.js configuration
└── .env.example              # Environment variables template
```

## 🔧 Configuration

### Environment Variables

Create `.env.local` in the project root:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# Optional: For production builds
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_ANALYTICS_ID=

# Optional: Feature flags
NEXT_PUBLIC_ENABLE_ADMIN=true
```

See `.env.example` for all available options.

## 🚀 Available Scripts

```bash
# Development
npm run dev              # Start dev server with Turbo
npm run dev:webpack    # Start dev server with Webpack

# Production
npm run build           # Build for production
npm start               # Start production server
npm run start:prodish   # Build and start locally

# Code Quality
npm run lint           # Run ESLint and TypeScript check
npm run lint:fix       # Fix linting issues
npm run typecheck      # TypeScript type checking

# Testing
npm run test           # Run unit tests (watch mode)
npm run test:run       # Run unit tests once
npm run test:coverage  # Generate coverage report
npm run test:e2e       # Run end-to-end tests
npm run test:e2e:install # Install Playwright browsers

# API Types
npm run types:gen      # Generate types from OpenAPI schema
```

## 📚 Key Pages & Features

### Public Pages
- `/` - Landing/Home page
- `/login` - User authentication
- `/register` - User registration (if enabled)

### Authenticated Pages
- `/dashboards/executive` - Executive dashboard with KPIs
- `/dashboards/team` - Team performance metrics
- `/dashboards/compliance` - Compliance status overview
- `/modules/*` - Module management pages
- `/admin/*` - Administration panel (admin only)

### Features
- **OmniSearch** - Global search across all modules
- **Dark Mode** - Toggle theme with theme switcher
- **Responsive Design** - Mobile-friendly layout
- **Real-time Updates** - Query caching and invalidation
- **Type-safe API Calls** - Auto-generated API types

## 🧪 Testing

### Unit Tests

```bash
# Run all tests
npm run test

# Run specific test file
npm run test src/components/MyComponent.test.tsx

# Generate coverage report
npm run test:coverage
```

### End-to-End Tests

```bash
# Install Playwright browsers
npm run test:e2e:install

# Run e2e tests
npm run test:e2e

# Run specific test
npx playwright test e2e/dashboards.spec.ts
```

## 🔐 Security Features

- **HTTPS/TLS** - Secure communication with backend
- **CSRF Protection** - Token-based CSRF protection
- **XSS Prevention** - React's built-in XSS protection
- **CORS** - Proper CORS configuration
- **Content Security Policy** - CSP headers in Next.js
- **Secure Storage** - Tokens stored in httpOnly cookies
- **Input Validation** - Zod schema validation

## 📊 Performance Optimization

- **Turbopack** - Fast build and dev server
- **Code Splitting** - Automatic route-based splitting
- **Image Optimization** - Next.js Image component
- **CSS Optimization** - Tailwind CSS purging
- **Bundle Analysis** - Tree-shaking and minification
- **Caching** - TanStack Query for server state
- **Lazy Loading** - Components and routes loaded on demand

## 🎨 Component Library

Uses Shadcn UI components built on Radix UI:

- **Form Components** - Input, Textarea, Select, Checkbox
- **Layout** - Card, Container, Grid, Flex
- **Navigation** - Tabs, Menu, Breadcrumb
- **Feedback** - Alert, Toast, Progress
- **Dialogs** - Dialog, Popover, Tooltip, Sheet
- **Data Display** - Table, List, Badge
- **Icons** - Lucide React icons

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and test: `npm run test`
3. Lint your code: `npm run lint:fix`
4. TypeScript check: `npm run typecheck`
5. Commit: `git commit -m "feat: description"`
6. Push and create a Pull Request

## 📖 Additional Documentation

- `docs/COMPONENTS.md` - Component library reference
- `docs/API_INTEGRATION.md` - API integration guide
- `docs/DEPLOYMENT.md` - Deployment instructions
- `e2e/` - End-to-end test examples

## 🌐 API Integration

The frontend communicates with the backend API via:

1. **Axios HTTP Client** - Configured in `src/services/api.ts`
2. **TanStack Query** - Server state management
3. **OpenAPI Schema** - Auto-generated types from backend

Regenerate types when backend API changes:

```bash
npm run types:gen
```

## 🐳 Docker Deployment

### Development Image

```bash
docker-compose -f docker-compose.override.yml up
```

### Production Image

```bash
docker build -t appsec-frontend:prod --target runner .
docker run -p 3000:3000 appsec-frontend:prod
```

## 📝 License

Proprietary and Confidential

## 🆘 Troubleshooting

### API Connection Issues
```bash
# Check backend is running
curl http://localhost:8000/docs

# Update API URL in .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Type Generation Issues
```bash
# Ensure backend OpenAPI endpoint is accessible
curl http://localhost:8000/openapi.json

# Regenerate types
npm run types:gen
```
