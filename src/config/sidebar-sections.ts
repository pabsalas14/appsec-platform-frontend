/**
 * Navegación lateral (`Sidebar`): aquí personalizas los **títulos de bloque**
 * (`title`, p. ej. `1 · Dashboards`) y las **etiquetas** de cada enlace (`label`).
 *
 * Los números «1 · …» son solo convención visual; puedes renombrarlos sin tocar rutinas.
 */

import {
  AppWindow,
  BarChart3,
  Bell,
  Bug,
  ClipboardList,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  LayoutGrid,
  LineChart,
  PanelsTopLeft,
  Network,
  Package,
  Plug,
  Rocket,
  Sigma,
  Smartphone,
  ScrollText,
  Server,
  Settings,
  Timer,
  ShieldCheck,
  Target,
  TrendingUp,
  UserCircle,
  Users,
  FileWarning,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
};

export type NavGroup = { title: string; items: NavItem[] };

export type NavSection =
  | { title: string; items: NavItem[]; adminOnly?: boolean; groups?: undefined }
  | { title: string; groups: NavGroup[]; adminOnly?: boolean; items?: undefined };

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    title: '1 · Dashboards',
    items: [
      { href: '/dashboards/hub', label: 'Hub tableros (BRD)', icon: LayoutGrid },
      { href: '/dashboards/executive', label: 'Dashboard ejecutivo', icon: LayoutDashboard },
      { href: '/madurez', label: 'Score de madurez', icon: TrendingUp },
      { href: '/dashboards', label: 'Mis dashboards', icon: PanelsTopLeft },
    ],
  },
  {
    title: '2 · Organización e inventario',
    items: [
      { href: '/organizacion/jerarquia', label: 'Dashboard / jerarquía', icon: Network },
      { href: '/inventario', label: 'Repositorios y activos', icon: Package },
    ],
  },
  {
    title: '3 · Gestión de vulnerabilidades',
    items: [
      { href: '/dashboards/vulnerabilities', label: 'Dashboard vulnerabilidades', icon: ShieldCheck },
      { href: '/dashboards/concentrado', label: 'Vista concentrada (motores)', icon: BarChart3 },
      { href: '/vulnerabilidads/registros', label: 'Registros de hallazgos', icon: Bug },
      { href: '/vulnerabilidads/import', label: 'Importación masiva', icon: FileSearch },
      { href: '/plan_remediacions', label: 'Planes de remediación', icon: ClipboardList },
      { href: '/excepcion_vulnerabilidads', label: 'Excepciones / riesgo aceptado', icon: FileWarning },
    ],
  },
  {
    title: '4 · Operación y liberaciones',
    items: [
      { href: '/dashboards/kanban', label: 'Dashboard Kanban', icon: Server },
      { href: '/dashboards/releases', label: 'Dashboard tabla liberaciones', icon: LayoutDashboard },
      { href: '/service_releases/registros', label: 'Servicios y liberaciones', icon: Package },
      { href: '/hallazgo_pipelines', label: 'Pipeline de escaneos', icon: GitBranch },
      { href: '/temas_emergentes/registros', label: 'Temas emergentes (registros)', icon: FileSearch },
    ],
  },
  {
    title: '5 · Programas anuales',
    items: [
      { href: '/dashboards/programs', label: 'Dashboard heatmap', icon: LineChart },
      { href: '/programas', label: 'Gestión de programas', icon: Target },
      { href: '/iniciativas/registros', label: 'Iniciativas', icon: Rocket },
      { href: '/auditorias/registros', label: 'Auditorías', icon: FileSearch },
      { href: '/servicio_regulado_registros', label: 'Servicios regulados', icon: ScrollText },
    ],
  },
  {
    title: '6 · Desempeño (OKR)',
    groups: [
      {
        title: 'Resumen',
        items: [
          { href: '/mis_compromisos', label: 'Mis compromisos', icon: UserCircle },
          { href: '/dashboards/team', label: 'Mi equipo', icon: Users },
          { href: '/okr_dashboard', label: 'Dashboard OKR', icon: LineChart },
        ],
      },
      {
        title: 'Registros OKR',
        items: [
          { href: '/okr_compromisos', label: 'Compromisos OKR', icon: ClipboardList },
          { href: '/okr_revision_qs', label: 'Revisiones Q', icon: FileSearch },
          { href: '/okr_cierre_qs', label: 'Cierre Q', icon: ScrollText },
        ],
      },
    ],
  },
  {
    title: '7 · Indicadores (KPIs)',
    groups: [
      {
        title: 'General',
        items: [
          { href: '/indicadores', label: 'Dashboard indicadores', icon: LineChart },
          { href: '/indicadores_formulas', label: 'Fórmulas', icon: Sigma },
        ],
      },
      {
        title: 'MAST — captura mensual',
        items: [
          { href: '/dashboards/mast', label: 'Dashboard MAST', icon: Smartphone },
          { href: '/indicadores?motor=MAST', label: 'KPIs MAST (tablero)', icon: LineChart },
          { href: '/ejecucion_masts', label: 'Ejecuciones MAST', icon: GitBranch },
          { href: '/vulnerabilidads/registros?fuente=MAST', label: 'Hallazgos fuente MAST', icon: Bug },
        ],
      },
    ],
  },
  {
    title: '8 · Code Security (SCR)',
    items: [
      { href: '/code_security_reviews/dashboard', label: 'Dashboard SCR', icon: LayoutDashboard },
      { href: '/code_security_reviews/new', label: 'Nuevo escaneo', icon: FileSearch },
      { href: '/code_security_reviews/findings', label: 'Hallazgos SCR', icon: Bug },
      { href: '/code_security_reviews/history', label: 'Historial', icon: ScrollText },
      { href: '/code_security_reviews/forensic', label: 'Investigación forense', icon: Network },
      { href: '/code_security_reviews/agents', label: 'Agentes', icon: ShieldCheck },
    ],
  },
  {
    title: '9 · Notificaciones',
    items: [
      { href: '/notificacions', label: 'Centro de notificaciones', icon: Bell },
      { href: '/notificacions/preferences', label: 'Preferencias', icon: Settings },
    ],
  },
  {
    title: '10 · Administración',
    adminOnly: true,
    items: [
      { href: '/admin', label: 'Panel admin', icon: Settings, adminOnly: true },
      { href: '/admin/operacion', label: 'Operación BRD', icon: Server, adminOnly: true },
      { href: '/admin/sla-config', label: 'SLA vulnerabilidades', icon: Timer, adminOnly: true },
      { href: '/admin/integrations', label: 'Integraciones (SCR, LLM)', icon: Plug, adminOnly: true },
      { href: '/admin/roles', label: 'Usuarios y roles', icon: Users, adminOnly: true },
      { href: '/admin/settings', label: 'Configuración', icon: ScrollText, adminOnly: true },
    ],
  },
  {
    title: '11 · Developer',
    items: [
      { href: '/kitchen-sink', label: 'Kitchen Sink', icon: AppWindow },
      { href: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
];
