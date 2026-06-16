'use client';

import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { apiClient } from '@/lib/api';
import { logger } from '@/lib/logger';

/** Panel narrativo — usa `/ia/improve-text/preview` (dry-run, sin tokens). */
export function ExecutiveIaSummaryCard({
  draftText,
}: {
  draftText: string;
}) {
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await apiClient.post<{ status?: string; data?: { improved?: string } }>(
        '/ia/improve-text/preview',
        {
          text: draftText.slice(0, 9500),
          tone: 'ejecutivo',
          language: 'es',
          context: 'Resumen ejecutivo mensual AppSec (dashboard)',
        },
      );
      setText(res.data?.data?.improved ?? '');
      logger.info('dashboard.executive.ia_preview', {});
    } catch (e) {
      logger.error('dashboard.executive.ia_preview_failed', { error: String(e) });
      setText('No se pudo generar el resumen. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-violet-500/30 bg-slate-900/50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm text-slate-100">
          <Sparkles className="h-4 w-4 text-violet-400" />
          Análisis IA (periodo)
        </CardTitle>
        <CardDescription className="text-[11px]">
          Vista previa local del asistente de redacción (sin consumo de tokens).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button type="button" size="sm" variant="secondary" onClick={() => void generate()} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Generar / actualizar narrativa
        </Button>
        {text ? (
          <p className="rounded-md border border-white/[0.08] bg-slate-950/60 p-3 text-[12px] leading-relaxed text-slate-200">
            {text}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500">Pulsa el botón para formatear el borrador con tono ejecutivo.</p>
        )}
      </CardContent>
    </Card>
  );
}
