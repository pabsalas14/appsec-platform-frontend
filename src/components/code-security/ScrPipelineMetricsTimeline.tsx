'use client';

import { Cpu } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/card';

import type { ScrAnalysisMetric } from '@/types';

interface ScrPipelineMetricsTimelineProps {
  metrics: ScrAnalysisMetric[];
}

function formatAgentLabel(agent: string) {
  const map: Record<string, string> = {
    inspector: 'Inspector',
    detective: 'Detective',
    fiscal: 'Fiscal',
  };
  const key = agent.toLowerCase();
  return map[key] ?? agent;
}

export function ScrPipelineMetricsTimeline({ metrics }: ScrPipelineMetricsTimelineProps) {
  const sorted = [...metrics].sort(
    (a, b) => new Date(a.started_at).getTime() - new Date(b.started_at).getTime(),
  );

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        No hay eventos forenses git/commits registrados para esta corrida. Aquí ves las fases del
        pipeline que sí se ejecutaron (tokens, duración y estado).
      </p>
      <div className="space-y-4">
        {sorted.map((m, index) => (
          <div key={m.id} className="relative">
            {index < sorted.length - 1 && (
              <div className="absolute left-6 top-12 h-[calc(100%+0.5rem)] w-0.5 bg-border" />
            )}
            <Card className="relative border-white/[0.1] bg-white/[0.02]">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-primary" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{formatAgentLabel(m.agent)}</span>
                        <Badge variant="outline" className="text-xs capitalize">
                          {m.status}
                        </Badge>
                      </div>
                      <time className="text-xs text-muted-foreground">
                        {new Date(m.started_at).toLocaleString('es-MX', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </time>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>Duración: {m.duration_ms >= 1000 ? `${(m.duration_ms / 1000).toFixed(1)} s` : `${m.duration_ms} ms`}</span>
                      <span>Tokens: {m.tokens_used ?? 0}</span>
                      {m.error && (
                        <span className="text-destructive">Error: {m.error}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
