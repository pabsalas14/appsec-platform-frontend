'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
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
import { useEjecucionMASTs } from '@/hooks/useEjecucionMASTs';
import { useHallazgoMAST } from '@/hooks/useHallazgoMASTs';
import { useAplicacionMovils } from '@/hooks/useAplicacionMovils';
import { formatDate } from '@/lib/utils';

export default function HallazgoMastDetailPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data: row, isLoading, error } = useHallazgoMAST(id || undefined);
  const { data: ejecuciones } = useEjecucionMASTs();
  const { data: apps } = useAplicacionMovils();

  const ejecucionLabel = useMemo(() => {
    if (!row) return '';
    const e = ejecuciones?.find((x) => x.id === row.ejecucion_mast_id);
    if (!e) return row.ejecucion_mast_id.slice(0, 8);
    const app = apps?.find((a) => a.id === e.aplicacion_movil_id);
    const nm = app?.nombre ?? '—';
    return `${nm} · ${e.ambiente} · ${formatDate(e.fecha_inicio)}`;
  }, [row, ejecuciones, apps]);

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
        <p className="text-sm text-destructive">No se encontró el hallazgo.</p>
        <Link href="/hallazgo_masts" className="mt-4 inline-block text-sm text-primary underline">
          Volver al listado
        </Link>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/hallazgo_masts"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Hallazgos MAST
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{row.nombre}</h1>
        <p className="text-sm text-muted-foreground mt-1">{ejecucionLabel}</p>
      </div>

      <Tabs defaultValue="detalle">
        <TabsList>
          <TabsTrigger value="detalle">Detalle</TabsTrigger>
          <TabsTrigger value="campos">Campos personalizados</TabsTrigger>
        </TabsList>

        <TabsContent value="detalle" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Clasificación</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Severidad</p>
                <Badge variant="outline" className="mt-1">
                  {row.severidad}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Actualizado</p>
                <p className="mt-1">{formatDate(row.updated_at)}</p>
              </div>
              {row.cwe && (
                <div>
                  <p className="text-xs text-muted-foreground">CWE</p>
                  <p className="mt-1 font-mono text-xs">{row.cwe}</p>
                </div>
              )}
              {row.owasp_categoria && (
                <div>
                  <p className="text-xs text-muted-foreground">OWASP</p>
                  <p className="mt-1">{row.owasp_categoria}</p>
                </div>
              )}
              {row.descripcion && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Descripción</p>
                  <p className="mt-1 whitespace-pre-wrap">{row.descripcion}</p>
                </div>
              )}
              {row.vulnerabilidad_id && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Vulnerabilidad vinculada</p>
                  <Link
                    href={`/vulnerabilidads/${row.vulnerabilidad_id}`}
                    className="mt-1 inline-block text-sm text-primary hover:underline"
                  >
                    Abrir ficha
                  </Link>
                </div>
              )}
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Ejecución MAST</p>
                <Link
                  href={`/ejecucion_masts/${row.ejecucion_mast_id}`}
                  className="mt-1 inline-block text-sm text-primary hover:underline"
                >
                  Ver ejecución
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campos" className="mt-4">
          <EntityCustomFieldsCard entityType="hallazgo_mast" entityId={row.id} />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
