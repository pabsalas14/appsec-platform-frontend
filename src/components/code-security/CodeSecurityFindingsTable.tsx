'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui';
import {
  Select as RadixSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/radix-select';
import { FileText, CheckCircle, XCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CodeSecurityFinding } from '@/types';
import api from '@/lib/api';
import { toast } from 'sonner';
import { findingConfidenceLabel, severityLabel, statusLabel } from '@/lib/scr-format';

import { ScrFindingDetailPanel } from './ScrFindingDetailPanel';

const STATUS_COLORS = {
  DETECTED: 'bg-gray-100 text-gray-800',
  IN_REVIEW: 'bg-blue-100 text-blue-800',
  IN_CORRECTION: 'bg-yellow-100 text-yellow-800',
  CORRECTED: 'bg-green-100 text-green-800',
  VERIFIED: 'bg-emerald-100 text-emerald-800',
  FALSE_POSITIVE: 'bg-purple-100 text-purple-800',
  CLOSED: 'bg-gray-100 text-gray-600',
};

export function CodeSecurityFindingsTable({
  findings,
  reviewId,
  reviewTitulo,
  repoUrl,
}: {
  findings: CodeSecurityFinding[];
  reviewId?: string;
  /** Título del escaneo para el panel de detalle (misma UX que Hallazgos SCR). */
  reviewTitulo?: string;
  repoUrl?: string | null;
}) {
  const [selected, setSelected] = useState<CodeSecurityFinding | null>(null);
  const queryClient = useQueryClient();

  const markAsFPMutation = useMutation({
    mutationFn: async (findingId: string) => {
      await api.post(`/code_security_reviews/${reviewId}/findings/${findingId}/false-positive`, {
        reason: 'Marcado por usuario',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['code_security_reviews', reviewId, 'findings'] });
    },
  });

  const unmarkAsFPMutation = useMutation({
    mutationFn: async (findingId: string) => {
      await api.delete(`/code_security_reviews/${reviewId}/findings/${findingId}/false-positive`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['code_security_reviews', reviewId, 'findings'] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ findingId, estado }: { findingId: string; estado: string }) => {
      await api.patch(`/code_security_reviews/${reviewId}/findings/${findingId}`, { estado });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['code_security_reviews', reviewId, 'findings'] });
      queryClient.invalidateQueries({ queryKey: ['findings', reviewId] });
      toast.success('Estatus actualizado');
    },
    onError: () => {
      toast.error('No se pudo actualizar el estatus');
    },
  });

  const isFP = (finding: CodeSecurityFinding) => finding.estado === 'FALSE_POSITIVE';

  const tituloEscaneo = reviewTitulo ?? 'Este escaneo';
  const subtitleFor = (f: CodeSecurityFinding) =>
    repoUrl ? `${repoUrl.split('/').filter(Boolean).pop() ?? repoUrl} / ${f.archivo}:${f.linea_inicio}-${f.linea_fin}` : `${f.archivo}:${f.linea_inicio}-${f.linea_fin}`;

  if (findings.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No hay hallazgos en este análisis.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {findings.map((finding) => (
        <Card key={finding.id} className="overflow-hidden">
          <div
            role="button"
            tabIndex={0}
            className="cursor-pointer p-4"
            onClick={() => setSelected(finding)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelected(finding);
              }
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <code className="text-sm font-mono">
                      {finding.archivo}:{finding.linea_inicio}-{finding.linea_fin}
                    </code>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="severity" severityName={finding.severidad}>
                      {severityLabel(finding.severidad)}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{finding.tipo_malicia}</span>
                    <span className="text-sm text-muted-foreground">{findingConfidenceLabel(finding.confianza)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                {reviewId && (
                  <>
                    {isFP(finding) ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => unmarkAsFPMutation.mutate(finding.id)}
                        disabled={unmarkAsFPMutation.isPending}
                        title="Quitar marca de falso positivo"
                      >
                        <CheckCircle className="h-4 w-4 text-purple-500" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsFPMutation.mutate(finding.id)}
                        disabled={markAsFPMutation.isPending}
                        title="Marcar como falso positivo"
                      >
                        <XCircle className="h-4 w-4 text-gray-400 hover:text-purple-500" />
                      </Button>
                    )}
                  </>
                )}
                <Badge className={STATUS_COLORS[finding.estado as keyof typeof STATUS_COLORS]}>{statusLabel(finding.estado)}</Badge>
                <RadixSelect
                  value={finding.estado}
                  onValueChange={(value: string) => {
                    if (!reviewId) return;
                    updateStatusMutation.mutate({ findingId: finding.id, estado: value });
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DETECTED">Detectado</SelectItem>
                    <SelectItem value="IN_REVIEW">En revisión</SelectItem>
                    <SelectItem value="IN_CORRECTION">En corrección</SelectItem>
                    <SelectItem value="CORRECTED">Corregido</SelectItem>
                    <SelectItem value="VERIFIED">Certificado</SelectItem>
                    <SelectItem value="FALSE_POSITIVE">Falso positivo</SelectItem>
                    <SelectItem value="CLOSED">Cerrado</SelectItem>
                  </SelectContent>
                </RadixSelect>
              </div>
            </div>
          </div>
        </Card>
      ))}

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.tipo_malicia}</SheetTitle>
              </SheetHeader>
              <ScrFindingDetailPanel
                finding={selected}
                escaneo={{
                  titulo: tituloEscaneo,
                  subtitle: subtitleFor(selected),
                }}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
