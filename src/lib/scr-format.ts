import type { CodeSecurityFinding, CodeSecurityReview } from '@/types';

export const SCR_SEVERITIES = ['CRITICO', 'ALTO', 'MEDIO', 'BAJO'] as const;

export const severityLabels: Record<string, string> = {
  CRITICO: 'Crítico',
  critical: 'Crítico',
  ALTO: 'Alto',
  high: 'Alto',
  MEDIO: 'Medio',
  medium: 'Medio',
  BAJO: 'Bajo',
  low: 'Bajo',
};

export const statusLabels: Record<string, string> = {
  PENDING: 'Pendiente',
  ANALYZING: 'En ejecución',
  COMPLETED: 'Completado',
  FAILED: 'Fallido',
  DETECTED: 'Abierto',
  IN_REVIEW: 'En revisión',
  IN_CORRECTION: 'En corrección',
  CORRECTED: 'Corregido',
  VERIFIED: 'Certificado',
  FALSE_POSITIVE: 'Falso positivo',
  CLOSED: 'Cerrado',
};

export function statusLabel(status: string | null | undefined) {
  return status ? statusLabels[status] ?? status : 'N/D';
}

export function severityLabel(severity: string | null | undefined) {
  return severity ? severityLabels[severity] ?? severity : 'N/D';
}

export function repoName(url?: string | null) {
  if (!url) return 'N/D';
  const cleaned = url.replace(/\.git$/, '');
  return cleaned.split('/').filter(Boolean).pop() ?? cleaned;
}

export function scanModeLabel(mode: string | null | undefined) {
  const labels: Record<string, string> = {
    PUBLIC_URL: 'URL pública',
    REPO_TOKEN: 'Repositorio privado',
    BRANCH_TARGET: 'Rama específica',
    ORG_BATCH: 'Organización',
  };
  return mode ? labels[mode] ?? mode : 'N/D';
}

export function formatDate(value?: string | null) {
  if (!value) return 'N/D';
  return new Date(value).toLocaleString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function confidencePercent(value?: number | null) {
  if (typeof value !== 'number') return 'N/D';
  return `${Math.round(value * 100)}%`;
}

/** Texto de confianza para tablas y paneles de hallazgos (español). */
export function findingConfidenceLabel(value?: number | null) {
  if (typeof value !== 'number') return 'N/D';
  return `Confianza ${Math.round(value * 100)}%`;
}

export function formatDuration(ms?: number | null) {
  if (!ms || ms <= 0) return 'N/D';
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes <= 0) return `${seconds}s`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours <= 0) return `${minutes}m ${seconds}s`;
  return `${hours}h ${remainingMinutes}m`;
}

export function formatUsd(value?: number | null) {
  if (typeof value !== 'number') return '$0.00';
  return `$${value.toFixed(value > 0 && value < 0.01 ? 4 : 2)}`;
}

export function getConfigString(review: CodeSecurityReview, keys: string[]) {
  const config = review.scr_config;
  if (!config) return null;
  for (const key of keys) {
    const value = config[key];
    if (typeof value === 'string' && value.trim()) {
      return value;
    }
  }
  return null;
}

export function severityCounts(findings: CodeSecurityFinding[]) {
  return {
    critical: findings.filter((finding) => finding.severidad === 'CRITICO' || finding.severidad === 'critical').length,
    high: findings.filter((finding) => finding.severidad === 'ALTO' || finding.severidad === 'high').length,
    medium: findings.filter((finding) => finding.severidad === 'MEDIO' || finding.severidad === 'medium').length,
    low: findings.filter((finding) => finding.severidad === 'BAJO' || finding.severidad === 'low').length,
  };
}

/** Formato unificado para badges C/H/M/L desde el agregado del backend. */
export function severityCountsFromFindingCounts(counts: Record<string, number> | null | undefined) {
  if (!counts || typeof counts !== 'object') {
    return { critical: 0, high: 0, medium: 0, low: 0 };
  }
  return {
    critical: Number(counts.CRITICO ?? counts.critical ?? 0) || 0,
    high: Number(counts.ALTO ?? counts.high ?? 0) || 0,
    medium: Number(counts.MEDIO ?? counts.medium ?? 0) || 0,
    low: Number(counts.BAJO ?? counts.low ?? 0) || 0,
  };
}

/** Prioriza `finding_counts` del listado; evita cargar hallazgos completos por fila. */
export function severityCountsForHistoryRow(
  review: Pick<CodeSecurityReview, 'finding_counts'> & { findings?: CodeSecurityFinding[] },
) {
  if (review.finding_counts && Object.keys(review.finding_counts).length > 0) {
    return severityCountsFromFindingCounts(review.finding_counts);
  }
  return severityCounts(review.findings ?? []);
}

/** Remediación para UI: corrige texto legacy en inglés del Inspector (hallazgos ya persistidos). */
export function remediationDisplayEs(text: string | null | undefined): string {
  if (!text?.trim()) return '';
  const t = text.trim();
  if (/^Review the affected code path/i.test(t)) {
    return 'Revisa la ruta de código afectada y aplica controles de privilegio mínimo acorde al riesgo.';
  }
  return t;
}

export function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const AGENT_ASSIGNED = 'agent-assigned';

/** Etiqueta legible para columna «Proveedor LLM» cuando scr_config usa modo por agente. */
export function formatLlmProviderDisplay(raw: string | null | undefined): string {
  if (!raw || raw === 'N/D') return 'N/D';
  if (raw.trim().toLowerCase() === AGENT_ASSIGNED) {
    return 'Por agentes (Inspector / Detective / Fiscal)';
  }
  return raw;
}

/** Segunda línea del bloque LLM: modelo o texto cuando el proveedor es por agente. */
export function formatLlmModelDisplay(modelRaw: string | null | undefined, providerRaw: string | null | undefined): string {
  const p = providerRaw?.trim().toLowerCase();
  if (!modelRaw || modelRaw === 'N/D' || p === AGENT_ASSIGNED) {
    return 'Según configuración SCR';
  }
  return modelRaw;
}

/** Proveedor a mostrar: prioriza campos resueltos por la API. */
export function getReviewLlmProviderDisplay(review: CodeSecurityReview): string {
  const r = review as CodeSecurityReview & { llm_provider_resolved?: string | null };
  if (r.llm_provider_resolved && r.llm_provider_resolved.trim()) {
    return formatLlmProviderDisplay(r.llm_provider_resolved);
  }
  return formatLlmProviderDisplay(getConfigString(review, ['llm_provider', 'provider']) ?? 'N/D');
}

/** Modelo a mostrar: prioriza campos resueltos por la API. */
export function getReviewLlmModelDisplay(review: CodeSecurityReview): string {
  const rawProv = getConfigString(review, ['llm_provider', 'provider']);
  const r = review as CodeSecurityReview & {
    llm_model_resolved?: string | null;
    llm_provider_resolved?: string | null;
  };
  if (r.llm_model_resolved && r.llm_model_resolved.trim()) {
    const provForLabel = r.llm_provider_resolved ?? rawProv;
    return formatLlmModelDisplay(r.llm_model_resolved, provForLabel);
  }
  return formatLlmModelDisplay(getConfigString(review, ['llm_model', 'model']) ?? 'N/D', rawProv);
}
