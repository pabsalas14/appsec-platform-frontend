'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, Package } from 'lucide-react';

import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageWrapper,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
  DataTableTh,
} from '@/components/ui';
import { useEtapaReleasesByServiceRelease, usePipelineReleasesByServiceRelease } from '@/hooks/useReleaseChildren';
import { useServiceRelease } from '@/hooks/useServiceReleases';
import { formatDate } from '@/lib/utils';

export default function ServiceReleaseDetailPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data: rel, isLoading, error } = useServiceRelease(id || undefined);
  const etapas = useEtapaReleasesByServiceRelease(id || undefined);
  const pipes = usePipelineReleasesByServiceRelease(id || undefined);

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

  if (error || !rel) {
    return (
      <PageWrapper className="p-6">
        <p className="text-sm text-destructive">No se encontró la liberación o no tienes acceso.</p>
        <Link href="/service_releases/registros" className="mt-4 inline-block text-sm text-primary underline">
          Volver al listado
        </Link>
      </PageWrapper>
    );
  }

  const bitacoraRows = [
    ...(etapas.data ?? []).map((e) => ({
      ts: e.updated_at,
      tipo: 'Etapa',
      detalle: `${e.etapa} — ${e.estado}`,
    })),
    ...(pipes.data ?? []).map((p) => ({
      ts: p.updated_at,
      tipo: 'Pipeline',
      detalle: `${p.tipo} ${p.rama} — ${p.resultado}`,
    })),
  ].sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());

  return (
    <PageWrapper className="space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/service_releases/registros"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Liberaciones
        </Link>
      </div>

      <div className="flex items-start gap-3">
        <Package className="h-8 w-8 text-muted-foreground shrink-0 mt-1" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{rel.nombre}</h1>
          <p className="text-sm text-muted-foreground font-mono">{rel.version}</p>
        </div>
        <Badge className="ml-auto">{rel.estado_actual}</Badge>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Información</TabsTrigger>
          <TabsTrigger value="etapas">Etapas</TabsTrigger>
          <TabsTrigger value="pipelines">Pipelines</TabsTrigger>
          <TabsTrigger value="bitacora">Bitácora</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Datos generales</CardTitle>
              <CardDescription>Identificadores y contexto de la liberación.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-1 sm:grid-cols-2">
                <span className="text-muted-foreground">Servicio</span>
                <span className="font-mono text-xs">{rel.servicio_id}</span>
                <span className="text-muted-foreground">Jira</span>
                <span>{rel.jira_referencia ?? '—'}</span>
                <span className="text-muted-foreground">Entrada</span>
                <span>{rel.fecha_entrada ? formatDate(rel.fecha_entrada) : '—'}</span>
                <span className="text-muted-foreground">Actualizado</span>
                <span>{formatDate(rel.updated_at)}</span>
              </div>
              {rel.descripcion ? (
                <div>
                  <p className="text-muted-foreground mb-1">Descripción</p>
                  <p className="whitespace-pre-wrap">{rel.descripcion}</p>
                </div>
              ) : null}
              {rel.contexto_liberacion && Object.keys(rel.contexto_liberacion).length > 0 ? (
                <div>
                  <p className="text-muted-foreground mb-1">Contexto (JSON)</p>
                  <pre className="rounded-md border border-border/60 bg-muted/30 p-3 text-xs overflow-x-auto">
                    {JSON.stringify(rel.contexto_liberacion, null, 2)}
                  </pre>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="etapas">
          <Card>
            <CardHeader>
              <CardTitle>Etapas del flujo</CardTitle>
              <CardDescription>Registros vinculados a esta liberación.</CardDescription>
            </CardHeader>
            <CardContent>
              {etapas.isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : !etapas.data?.length ? (
                <p className="text-sm text-muted-foreground">Sin etapas registradas.</p>
              ) : (
                <DataTable>
                  <DataTableHead>
                    <tr>
                      <DataTableTh>Etapa</DataTableTh>
                      <DataTableTh>Estado</DataTableTh>
                      <DataTableTh>Actualizado</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {etapas.data.map((e) => (
                      <DataTableRow key={e.id}>
                        <DataTableCell>{e.etapa}</DataTableCell>
                        <DataTableCell>{e.estado}</DataTableCell>
                        <DataTableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(e.updated_at)}
                        </DataTableCell>
                      </DataTableRow>
                    ))}
                  </DataTableBody>
                </DataTable>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipelines">
          <Card>
            <CardHeader>
              <CardTitle>Pipelines</CardTitle>
              <CardDescription>Ejecuciones de seguridad asociadas.</CardDescription>
            </CardHeader>
            <CardContent>
              {pipes.isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : !pipes.data?.length ? (
                <p className="text-sm text-muted-foreground">Sin pipelines vinculados.</p>
              ) : (
                <DataTable>
                  <DataTableHead>
                    <tr>
                      <DataTableTh>Tipo</DataTableTh>
                      <DataTableTh>Rama</DataTableTh>
                      <DataTableTh>Resultado</DataTableTh>
                      <DataTableTh>Actualizado</DataTableTh>
                    </tr>
                  </DataTableHead>
                  <DataTableBody>
                    {pipes.data.map((p) => (
                      <DataTableRow key={p.id}>
                        <DataTableCell>{p.tipo}</DataTableCell>
                        <DataTableCell className="font-mono text-xs">{p.rama}</DataTableCell>
                        <DataTableCell>{p.resultado}</DataTableCell>
                        <DataTableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(p.updated_at)}
                        </DataTableCell>
                      </DataTableRow>
                    ))}
                  </DataTableBody>
                </DataTable>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bitacora">
          <Card>
            <CardHeader>
              <CardTitle>Bitácora resumida</CardTitle>
              <CardDescription>
                Actividad derivada de etapas y pipelines. Para trazabilidad completa de cambios usa Admin → Auditoría
                (logs).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!bitacoraRows.length ? (
                <p className="text-sm text-muted-foreground">Sin eventos.</p>
              ) : (
                <ul className="space-y-3">
                  {bitacoraRows.map((row, i) => (
                    <li key={`${row.ts}-${i}`} className="border-l-2 border-primary/30 pl-3 text-sm">
                      <span className="text-xs text-muted-foreground">{formatDate(row.ts)}</span>
                      <span className="ml-2 font-medium">{row.tipo}</span>
                      <p className="text-muted-foreground">{row.detalle}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
