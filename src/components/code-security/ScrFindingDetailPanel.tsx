'use client';

import Link from 'next/link';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/Badge';
import {
  findingConfidenceLabel,
  remediationDisplayEs,
  repoName,
  severityLabel,
  statusLabel,
} from '@/lib/scr-format';
import type { CodeSecurityFinding, CodeSecurityReview } from '@/types';

type EscaneoBlock = {
  titulo: string;
  href?: string;
  subtitle: string;
};

type FindingWithAssignee = CodeSecurityFinding & {
  assignee_name?: string | null;
  assignee_email?: string | null;
};

function extractSuspiciousLine(snippet: string | null | undefined, lineStart: number): string | null {
  if (!snippet) return null;
  const target = Number.isFinite(lineStart) ? lineStart : 0;
  const lines = snippet.split('\n');

  const parsed = lines
    .map((raw) => {
      const m = raw.match(/^\s*(\d+)\|\s?(.*)$/);
      if (!m) return null;
      return { num: Number(m[1]), text: m[2].trim() };
    })
    .filter((x): x is { num: number; text: string } => x !== null);

  if (parsed.length === 0) return lines[0]?.trim() || null;
  const exact = parsed.find((p) => p.num === target);
  if (exact?.text) return exact.text;
  // nearest line when range/line numbers differ slightly
  parsed.sort((a, b) => Math.abs(a.num - target) - Math.abs(b.num - target));
  return parsed[0]?.text || null;
}

function extractMethodOrFunctionality(
  line: string | null,
  tipoMalicia: string,
): { title: string; detail: string } {
  if (!line) {
    return { title: 'Comportamiento sospechoso', detail: tipoMalicia };
  }

  const fnPatterns = [
    /(?:function|def|func)\s+([A-Za-z_][\w]*)/i,
    /([A-Za-z_][\w]*)\s*=\s*\([^)]*\)\s*=>/i,
    /([A-Za-z_][\w]*)\s*\([^)]*\)\s*\{/i,
    /([A-Za-z_][\w]*)\s*:\s*function/i,
  ];
  for (const rx of fnPatterns) {
    const m = line.match(rx);
    if (m?.[1]) {
      return { title: `Función detectada: ${m[1]}`, detail: line };
    }
  }

  const call = line.match(/([A-Za-z_][\w]*)\s*\(/);
  if (call?.[1]) {
    return { title: `Llamada sospechosa: ${call[1]}(...)`, detail: line };
  }

  return { title: `Patrón sospechoso: ${tipoMalicia}`, detail: line };
}

export function ScrFindingDetailPanel({
  finding,
  escaneo,
  showAssignee = true,
}: {
  finding: FindingWithAssignee;
  escaneo: EscaneoBlock;
  showAssignee?: boolean;
}) {
  const suspiciousLine = extractSuspiciousLine(finding.codigo_snippet, finding.linea_inicio);
  const methodInfo = extractMethodOrFunctionality(suspiciousLine, finding.tipo_malicia);

  return (
    <div className="mt-6 space-y-4 text-sm">
      <Card>
        <CardContent className="space-y-2 p-4">
          <div className="text-xs text-muted-foreground">Escaneo</div>
          {escaneo.href ? (
            <Link href={escaneo.href} className="font-medium text-primary hover:underline">
              {escaneo.titulo}
            </Link>
          ) : (
            <div className="font-medium text-foreground">{escaneo.titulo}</div>
          )}
          <div className="text-xs text-muted-foreground">{escaneo.subtitle}</div>
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Badge variant="severity" severityName={finding.severidad}>
          {severityLabel(finding.severidad)}
        </Badge>
        <Badge variant="secondary">{statusLabel(finding.estado)}</Badge>
        <Badge variant="outline">{findingConfidenceLabel(finding.confianza)}</Badge>
        {showAssignee && (
          <Badge variant="outline">{finding.assignee_name || finding.assignee_email || 'Sin asignar'}</Badge>
        )}
      </div>
      <section>
        <h3 className="mb-2 font-semibold">Detalle técnico</h3>
        <p className="text-muted-foreground">{finding.descripcion}</p>
      </section>
      <section>
        <h3 className="mb-2 font-semibold">Método/funcionalidad sospechosa</h3>
        <p className="font-medium text-foreground">{methodInfo.title}</p>
        {methodInfo.detail && (
          <pre className="mt-2 overflow-auto rounded-md border border-border bg-background p-3 text-xs text-muted-foreground">
            {methodInfo.detail}
          </pre>
        )}
      </section>
      {finding.codigo_snippet && (
        <section>
          <h3 className="mb-2 font-semibold">Código</h3>
          <pre className="overflow-auto rounded-md border border-border bg-background p-3 text-xs">{finding.codigo_snippet}</pre>
        </section>
      )}
      {finding.impacto && (
        <section>
          <h3 className="mb-2 font-semibold">Impacto</h3>
          <p className="text-muted-foreground">{finding.impacto}</p>
        </section>
      )}
      {finding.remediacion_sugerida && (
        <section>
          <h3 className="mb-2 font-semibold">Remediación</h3>
          <p className="text-muted-foreground">{remediationDisplayEs(finding.remediacion_sugerida)}</p>
        </section>
      )}
    </div>
  );
}

export function buildEscaneoSubtitle(review: CodeSecurityReview, finding: CodeSecurityFinding) {
  return `${repoName(review.url_repositorio)} / ${finding.archivo}:${finding.linea_inicio}-${finding.linea_fin}`;
}
