'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ClipboardList, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageWrapper,
  Select,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { EntityCustomFieldsCard } from '@/components/modules/EntityCustomFieldsCard';
import { useAuditoria, useUpdateAuditoria } from '@/hooks/useAuditorias';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { extractErrorMessage, formatDate } from '@/lib/utils';

function normalizeEstado(raw: string): string {
  const u = raw.trim().toUpperCase();
  if (u.includes('PLAN')) return 'PLANIFICADA';
  if (u.includes('EJEC') || u.includes('PROGRES') || u.includes('CURSO')) return 'EJECUCION';
  if (u.includes('REVIS')) return 'REVISION';
  if (u.includes('CERR') || u.includes('COMPLET')) return 'CERRADA';
  return raw;
}

export default function AuditoriaDetailPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data: row, isLoading, error } = useAuditoria(id || undefined);
  const { data: me } = useCurrentUser();
  const updateMut = useUpdateAuditoria();
  const [nextEstado, setNextEstado] = useState('');

  const norm = row?.estado ? normalizeEstado(row.estado) : '';
  const isOwner = me?.id && row?.user_id && me.id === row.user_id;
  const role = (me?.role ?? '').toLowerCase();
  const isAdmin = role === 'admin' || role === 'super_admin';
  const isChief = ['chief_appsec', 'lider_programa', 'admin', 'super_admin'].includes(role);

  const opcionesCambio = useMemo(() => {
    if (!row) return [];
    const n = norm;
    const opts: { value: string; label: string }[] = [];
    if (n === 'PLANIFICADA' && isAdmin) opts.push({ value: 'EJECUCION', label: 'Ejecución' });
    if (n === 'EJECUCION' && isOwner) opts.push({ value: 'REVISION', label: 'Revisión' });
    if (n === 'REVISION' && isChief) opts.push({ value: 'CERRADA', label: 'Cerrada' });
    return opts;
  }, [norm, isAdmin, isChief, isOwner, row]);

  const applyEstadoApi = (apiValue: string) => {
    if (!id) return;
    updateMut.mutate(
      { id, estado: apiValue },
      {
        onSuccess: () => {
          toast.success('Estado actualizado');
          setNextEstado('');
        },
        onError: (e) => toast.error(extractErrorMessage(e, 'Transición no permitida')),
      },
    );
  };

  const onSubmitTransition = () => {
    if (!nextEstado.trim()) {
      toast.error('Elige un estado destino');
      return;
    }
    applyEstadoApi(nextEstado.trim());
  };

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
        <p className="text-sm text-destructive">No se encontró la auditoría.</p>
        <Link href="/auditorias/registros" className="mt-4 inline-block text-sm text-primary underline">
          Volver
        </Link>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="space-y-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/auditorias/registros"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Auditorías
        </Link>
      </div>

      <div className="flex items-start gap-3">
        <ClipboardList className="h-8 w-8 text-muted-foreground shrink-0 mt-1" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{row.titulo}</h1>
          <p className="text-sm text-muted-foreground">{row.tipo}</p>
        </div>
        <Badge variant="outline">{row.estado}</Badge>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Información</TabsTrigger>
          <TabsTrigger value="estado">Estado</TabsTrigger>
          <TabsTrigger value="campos">Campos extra</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Detalle</CardTitle>
              <CardDescription>Alcance y fechas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground text-xs uppercase tracking-wide">Alcance</p>
                <p className="whitespace-pre-wrap mt-1">{row.alcance}</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground text-xs">Inicio</p>
                  <p>{formatDate(row.fecha_inicio)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Fin</p>
                  <p>{row.fecha_fin ? formatDate(row.fecha_fin) : '—'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="estado">
          <Card>
            <CardHeader>
              <CardTitle>Transiciones</CardTitle>
              <CardDescription>
                Las transiciones siguen la máquina de estados del API (BRD). Si falta permiso, la API responderá con
                error.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-md">
              <p className="text-sm">
                Estado actual: <strong>{row.estado}</strong> (normalizado: {norm || '—'})
              </p>
              <div className="space-y-2">
                <Select
                  label="Nuevo estado"
                  value={nextEstado}
                  onChange={(e) => setNextEstado(e.target.value)}
                  options={[
                    { value: '', label: 'Selecciona…' },
                    ...opcionesCambio,
                    { value: 'PLANIFICADA', label: 'PLANIFICADA (forzar)' },
                    { value: 'EJECUCION', label: 'EJECUCION (forzar)' },
                    { value: 'REVISION', label: 'REVISION (forzar)' },
                    { value: 'CERRADA', label: 'CERRADA (forzar)' },
                  ]}
                />
                <Button type="button" onClick={onSubmitTransition} disabled={updateMut.isPending}>
                  Guardar estado
                </Button>
                {opcionesCambio.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No hay transición automática sugerida para tu rol; usa los valores forzar solo si conoces la máquina
                    de estados.
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campos">
          <EntityCustomFieldsCard entityType="auditoria" entityId={row.id} />
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
}
