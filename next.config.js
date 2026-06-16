/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Menos módulos en dev: importaciones “barrel” se resuelven a archivos concretos.
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      'recharts',
      '@tanstack/react-query',
    ],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
  },
  async rewrites() {
    const backendUrl = process.env.BACKEND_INTERNAL_URL || 'http://backend:8000';
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
  /**
   * Alias canónicos para tableros BRD: enlaces dinámicos, bookmarks y rutas en español legacy.
   * No consolidamos rutas con UI distinta (p. ej. temas-auditorías vs emerging-themes vs /temas_emergentes).
   * La query string se reenvía en redirecciones internas de Next cuando el cliente sigue la ubicación.
   */
  async redirects() {
    return [
      { source: '/dashboards/ejecutivo', destination: '/dashboards/executive', permanent: false },
      { source: '/dashboards/equipo', destination: '/dashboards/team', permanent: false },
      { source: '/dashboards/programas', destination: '/dashboards/programs', permanent: false },
      {
        source: '/dashboards/programa-detalle',
        destination: '/dashboards/program-detail',
        permanent: false,
      },
      {
        source: '/dashboards/vulnerabilidades',
        destination: '/dashboards/vulnerabilities',
        permanent: false,
      },
      { source: '/dashboards/releases-tabla', destination: '/dashboards/releases', permanent: false },
      { source: '/dashboards/releases-table', destination: '/dashboards/releases', permanent: false },
      { source: '/dashboards/releases-kanban', destination: '/dashboards/kanban', permanent: false },
      {
        source: '/dashboards/temas-emergentes',
        destination: '/dashboards/temas-auditorias',
        permanent: false,
      },
      /** `/dashboards/iniciativas` y `/dashboards/initiatives` son vistas distintas — sin redirect. */
    ];
  },
};

module.exports = nextConfig;
