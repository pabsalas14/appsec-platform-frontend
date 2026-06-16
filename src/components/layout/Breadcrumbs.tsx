"use client";

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment } from 'react';

const LABELS: Record<string, string> = {
  '': 'Inicio',
  tasks: 'Tareas',
  projects: 'Proyectos',
  kanban: 'Kanban',
  uploads: 'Archivos',
  admin: 'Administración',
  users: 'Usuarios',
  roles: 'Roles',
  'audit-logs': 'Registro de auditoría',
  settings: 'Configuración',
  profile: 'Perfil',
  'kitchen-sink': 'Kitchen sink',
  dashboards: 'Dashboards',
  /** Sub-rutas bajo /dashboards (Hub BRD + tableros) */
  hub: 'Hub tableros BRD',
  executive: 'Ejecutivo',
  vulnerabilities: 'Vulnerabilidades',
  team: 'Equipo',
  programs: 'Programas',
  'program-detail': 'Detalle de programa',
  releases: 'Liberaciones',
  initiatives: 'Iniciativas',
  'emerging-themes': 'Temas emergentes',
  concentrado: 'Vulnerabilidades por motor',
  'temas-auditorias': 'Temas y auditorías',
  plataforma: 'Release de plataforma',
  mast: 'Dashboard MAST',
  builder: 'Constructor de tableros',
  okr: 'Dashboard OKR',
  operacion: 'Operación liberaciones',
  vulnerabilidads: 'Vulnerabilidades',
  auditorias: 'Auditorías',
  excepcion_vulnerabilidads: 'Excepciones vuln.',
  'programa_threat_modelings': 'Programas de threat modeling',
  'sesion_threat_modelings': 'Sesiones de threat modeling',
  subdireccions: 'Subdirecciones',
  gerencias: 'Gerencias',
  organizacions: 'Organizaciones',
  celulas: 'Células',
  repositorios: 'Repositorios',
  'activo_webs': 'Activos web',
  servicios: 'Servicios',
  'service_releases': 'Liberaciones de servicio',
  'etapa_releases': 'Etapas de liberación',
  'pipeline_releases': 'Pipelines',
  hallazgo_sasts: 'Hallazgos SAST',
  hallazgo_dasts: 'Hallazgos DAST',
  hallazgo_masts: 'Hallazgos MAST',
  ejecucion_masts: 'Ejecuciones MAST',
  hallazgo_pipelines: 'Hallazgos pipeline',
  hallazgo_terceros: 'Hallazgos tercero',
  revision_terceros: 'Revisiones tercero',
  hallazgo_auditorias: 'Hallazgos auditoría',
  amenazas: 'Amenazas',
  iniciativas: 'Iniciativas',
  indicadores: 'Indicadores',
  indicadores_formulas: 'Fórmulas de indicadores',
  madurez: 'Score de madurez',
  'query-builder': 'Query Builder',
  organizacion: 'Organización',
  inventario: 'Inventario',
  notificacions: 'Notificaciones',
  code_security_reviews: 'Code Security Review',
  registros: 'Registros',
  preferences: 'Preferencias',
  /** Alias tablero vuln por motor */
  'vulnerabilities-motor': 'Vulnerabilidades por motor',
  servicio_regulado_registros: 'Servicios regulados',
  actividad_mensual_servicios_regulados: 'Actividad mensual (regulados)',
  actividad_mensual_sasts: 'Actividad mensual SAST',
  actividad_mensual_dasts: 'Actividad mensual DAST',
  actividad_mensual_source_codes: 'Actividad mensual source',
  plan_remediacions: 'Planes de remediación',
  temas_emergentes: 'Temas emergentes',
  mis_compromisos: 'Mis compromisos',
  okr_dashboard: 'Dashboard OKR',
  okr_compromisos: 'Compromisos OKR',
  okr_revision_qs: 'Revisiones trimestrales',
  okr_cierre_qs: 'Cierre trimestral',
  okr_evidencias: 'Evidencias OKR',
  okr_subcompromisos: 'Subcompromisos OKR',
  okr_categorias: 'Categorías OKR',
  okr_plan_anuals: 'Plan anual OKR',
  okr_equipo: 'Equipo OKR',
  flujos_estatus: 'Flujos de estatus',
  'sla-config': 'SLA vulnerabilidades',
  'risk-scoring': 'Risk scoring',
  'audit-overview': 'Resumen auditoría',
  'email-notifications': 'Notificaciones por correo',
  'custom-fields': 'Campos personalizados',
  'module-views': 'Vistas por módulo',
  'validation-rules': 'Reglas de validación',
  integrations: 'Integraciones',
  catalogs: 'Catálogos',
  'ai-rules': 'Reglas IA',
  'ia-config': 'Configuración IA',
  formulas: 'Fórmulas (admin)',
  ejecucion_dasts: 'Ejecuciones DAST',
  historial_vulnerabilidads: 'Historial vulnerabilidades',
  evidencia_auditorias: 'Evidencia auditorías',
  evidencia_remediacions: 'Evidencia remediación',
  evidencia_regulacions: 'Evidencia regulación',
  estado_cumplimientos: 'Estado cumplimientos',
  control_mitigacions: 'Controles de mitigación',
  control_seguridads: 'Controles de seguridad',
  control_source_codes: 'Control source code',
  regulacion_controls: 'Controles de regulación',
  aceptacion_riesgos: 'Aceptación de riesgos',
  aplicacion_movils: 'Aplicaciones móviles',
  revision_source_codes: 'Revisiones source code',
  regla_so_ds: 'Reglas SoD',
  tipo_pruebas: 'Tipos de prueba',
  herramienta_externas: 'Herramientas externas',
  filtros_guardados: 'Filtros guardados',
  dashboard_configs: 'Configuración de tableros',
  changelog_entradas: 'Changelog',
  cierre_conclusiones: 'Cierre de conclusiones',
  actualizacion_temas: 'Actualización temas',
  actualizacion_iniciativas: 'Actualización iniciativas',
  direccions: 'Direcciones',
  programa_sasts: 'Programas SAST',
  programa_dasts: 'Programas DAST',
  programa_source_codes: 'Programas source code',
};

function toLabel(segment: string): string {
  if (segment in LABELS) return LABELS[segment];
  // UUIDs and IDs → shortened
  if (/^[0-9a-f]{8}-/i.test(segment)) return segment.slice(0, 8);
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground">
      <Link href="/" className="transition-colors hover:text-foreground">
        {LABELS['']}
      </Link>
      {segments.map((seg, idx) => {
        const href = '/' + segments.slice(0, idx + 1).join('/');
        const isLast = idx === segments.length - 1;
        return (
          <Fragment key={href}>
            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
            {isLast ? (
              <span className="truncate font-medium text-foreground">{toLabel(seg)}</span>
            ) : (
              <Link href={href} className="transition-colors hover:text-foreground">
                {toLabel(seg)}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
