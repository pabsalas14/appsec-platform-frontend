'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { useMemo } from 'react';

import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageWrapper,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { EntityCustomFieldsCard } from '@/components/modules/EntityCustomFieldsCard';
import { useAplicacionMovils } from '@/hooks/useAplicacionMovils';
import { useEjecucionMAST } from '@/hooks/useEjecucionMASTs';
import { useHallazgoMASTs } from '@/hooks/useHallazgoMASTs';
import { cn, formatDate } from '@/lib/utils';

export default function EjecucionMastDetailPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data: row, isLoading, error } = useEjecucionMAST(id || undefined);
  const { data: apps } = useAplicacionMovils();
  const { data: hallazgos } = useHallazgoMASTs();

  const appNombre = useMemo(() => {
    if (!row) return '';
    return apps?.find((a) => a.id === row.aplicacion_movil_id)?.nombre ?? row.aplicacion_movil_id.slice(0, 8);
  }, [row, apps]);

  const findings = useMemo(
    () => (hallazgos ?? []).filter((h) => h.ejecucion_mast_id === id),
    [hallazgos, id],
  );

  if (!id) {
    return (
      <PageWrapper className="p-6">
        <p className="text-sm text-muted-foreground">ID inválido.</p>
      </PageWrapper>
    );
  }

  if (isLoading) {
    return (
      <PageWrapper className="flex min-h-[40vh] items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </PageWrapper>
    );
  }

  if (error || !row) {
    return (
      <PageWrapper className="p-6">
        <p className="text-sm text-destructive">No se encontró la ejecución.</p>
        <Link href="/ejecucion_masts" className="mt-4 inline-block text-sm text-primary underline">
          Volver al listado
        </Link>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/ejecucion_masts"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Ejecuciones MAST
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{appNombre}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {row.ambiente} · {formatDate(row.fecha_inicio)} → {formatDate(row.fecha_fin)}
        </p>
      </div>

      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="campos">
            Campos personalizados
          </TabsTrigger>
        </TabsList>

        <TabsContent value="resumen" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ejecución</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Resultado</p>
                <Badge variant="secondary" className="mt-1">
                  {row.resultado}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Actualizado</p>
                <p className="mt-1">{formatDate(row.updated_at)}</p>
              </div>
              {row.url_reporte && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Reporte</p>
                  <a
                    href={row.url_reporte}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    Abrir enlace <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Hallazgos ({findings.length})</CardTitle>
              <Link
                href="/hallazgo_masts"
                className={cn(
                  'inline-flex items-center justify-center font-medium transition-all duration-200',
                  'border border-white/[0.1] bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20',
                  'text-sm py-1.5 px-3 rounded-lg',
                )}
              >
                Ir a hallazgos
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {findings.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin hallazgos para esta ejecución.</p>
              ) : (
                <ul className="space-y-2">
                  {findings.map((h) => (
                    <li key={h.id}>
                      <Link href={`/hallazgo_masts/${h.id}`} className="text-sm text-primary hover:underline">
                        {h.nombre}
                      </Link>
                      <span className="text-xs text-muted-foreground ml-2">{h.severidad}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campos" className="mt-4">
          <EntityCustomFieldsCard entityType="ejecucion_mast" entityId={row.id} />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
