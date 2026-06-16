'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownAZ, ArrowUpAZ, BarChart3, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Card,
  CardContent,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableRow,
  DataTableTh,
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  EmptyState,
  PageHeader,
  PageWrapper,
  Select,
  Textarea,
} from '@/components/ui';
import { CatalogPaginationBar } from '@/components/catalog/CatalogPaginationBar';
import {
  useActividadMensualServiciosRegulados,
  useActividadMensualServiciosReguladosScoringConfig,
  useCreateActividadMensualServiciosRegulados,
  useDeleteActividadMensualServiciosRegulados,
  useUpdateActividadMensualServiciosRegulados,
} from '@/hooks/useActividadMensualServiciosRegulados';
import { useCelulas } from '@/hooks/useCelulas';
import { useClientPagedList } from '@/hooks/useClientPagedList';
import { useGerencias } from '@/hooks/useGerencias';
import { useOrganizacions } from '@/hooks/useOrganizacions';
import { useServicioReguladoRegistros } from '@/hooks/useServicioReguladoRegistros';
import { useServicios } from '@/hooks/useServicios';
import { useSubdireccions } from '@/hooks/useSubdireccions';
import { logger } from '@/lib/logger';
import {
  ActividadMensualServiciosReguladosCreateSchema,
  type ActividadMensualServiciosRegulados,
  type ActividadMensualServiciosReguladosCreate,
} from '@/lib/schemas/actividad_mensual_servicios_regulados.schema';
import { extractErrorMessage, formatDate } from '@/lib/utils';

const formSchema = ActividadMensualServiciosReguladosCreateSchema;
type FormData = z.infer<typeof formSchema>;

function FormFields({
  initial,
  onSuccess,
  registroOptions,
  subEstadoOptions,
}: {
  initial?: ActividadMensualServiciosRegulados | null;
  onSuccess: () => void;
  registroOptions: { value: string; label: string }[];
  subEstadoOptions: string[];
}) {
  const createMut = useCreateActividadMensualServiciosRegulados();
  const updateMut = useUpdateActividadMensualServiciosRegulados();
  const isEdit = Boolean(initial);
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initial
      ? {
          servicio_regulado_registro_id: initial.servicio_regulado_registro_id,
          mes: initial.mes,
          ano: initial.ano,
          total_hallazgos: initial.total_hallazgos ?? null,
          criticos: initial.criticos ?? null,
          altos: initial.altos ?? null,
          medios: initial.medios ?? null,
          bajos: initial.bajos ?? null,
          sub_estado: initial.sub_estado ?? null,
          notas: initial.notas ?? null,
        }
      : {
          servicio_regulado_registro_id: registroOptions[0]?.value ?? '',
          mes: new Date().getMonth() + 1,
          ano: new Date().getFullYear(),
          total_hallazgos: null,
          criticos: null,
          altos: null,
          medios: null,
          bajos: null,
          sub_estado: null,
          notas: null,
        },
  });
  const pending = createMut.isPending || updateMut.isPending;
  const nOpt = (name: keyof FormData) =>
    form.register(name, { valueAsNumber: true, setValueAs: (v) => (v === '' || v == null ? null : Number(v)) });

  const onSubmit = form.handleSubmit((data) => {
    const payload: ActividadMensualServiciosReguladosCreate = {
      servicio_regulado_registro_id: data.servicio_regulado_registro_id,
      mes: data.mes,
      ano: data.ano,
      total_hallazgos: data.total_hallazgos ?? null,
      criticos: data.criticos ?? null,
      altos: data.altos ?? null,
      medios: data.medios ?? null,
      bajos: data.bajos ?? null,
      sub_estado: data.sub_estado?.trim() || null,
      notas: data.notas?.trim() || null,
    };
    if (isEdit && initial) {
      updateMut.mutate(
        { id: initial.id, ...payload },
        {
          onSuccess: () => { toast.success('Actualizado'); onSuccess(); },
          onError: (e) => {
            logger.error('actividad_mensual_sr.update.failed', { error: e });
            toast.error(extractErrorMessage(e, 'Error al guardar'));
          },
        },
      );
    } else {
      createMut.mutate(payload, {
        onSuccess: () => { toast.success('Creado'); onSuccess(); },
        onError: (e) => {
          logger.error('actividad_mensual_sr.create.failed', { error: e });
          toast.error(extractErrorMessage(e, 'Error al crear'));
        },
      });
    }
  });

  return (
    <form className="space-y-3" onSubmit={onSubmit}>
      <div>
        <label className="text-sm font-medium">Servicio / Regulación</label>
        <Select
          className="mt-1"
          value={form.watch('servicio_regulado_registro_id')}
          onChange={(e) => form.setValue('servicio_regulado_registro_id', e.target.value, { shouldValidate: true })}
          options={registroOptions}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm font-medium">Mes (1-12)</label>
          <Input className="mt-1" type="number" min={1} max={12} {...form.register('mes', { valueAsNumber: true })} />
        </div>
        <div>
          <label className="text-sm font-medium">Año</label>
          <Input className="mt-1" type="number" {...form.register('ano', { valueAsNumber: true })} />
        </div>
      </div>
      {(['total_hallazgos', 'criticos', 'altos', 'medios', 'bajos'] as const).map((f) => (
        <div key={f}>
          <label className="text-sm font-medium">{f}</label>
          <Input className="mt-1" type="number" {...nOpt(f)} />
        </div>
      ))}
      <div>
        <label className="text-sm font-medium">Sub-estado</label>
        {subEstadoOptions.length > 0 ? (
          <Select
            className="mt-1"
            value={form.watch('sub_estado') ?? ''}
            onChange={(e) => form.setValue('sub_estado', e.target.value || null)}
            options={[
              { value: '', label: '— Sin sub-estado' },
              ...subEstadoOptions.map((s) => ({ value: s, label: s })),
            ]}
          />
        ) : (
          <Input className="mt-1" placeholder="Ej. Pendiente, En revisión…" {...form.register('sub_estado')} />
        )}
      </div>
      {isEdit && initial && (
        <p className="text-xs text-muted-foreground">
          Score: {initial.score != null ? initial.score.toFixed(2) : '—'}
        </p>
      )}
      <div>
        <label className="text-sm font-medium">Notas</label>
        <Textarea className="mt-1" rows={2} {...form.register('notas')} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <DialogClose asChild>
          <Button type="button" variant="outline">Cancelar</Button>
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEdit ? 'Guardar' : 'Crear'}
        </Button>
      </div>
    </form>
  );
}

export default function ActividadMensualServiciosReguladosPage() {
  const { data: rows, isLoading, isError } = useActividadMensualServiciosRegulados();
  const { data: registros } = useServicioReguladoRegistros();
  const { data: srvs } = useServicios();
  const { data: subdirs } = useSubdireccions();
  const { data: gerencias } = useGerencias();
  const { data: orgs } = useOrganizacions();
  const { data: celulas } = useCelulas();
  const { data: scoringCfg } = useActividadMensualServiciosReguladosScoringConfig();
  const [q, setQ] = useState('');
  const [filterSubId, setFilterSubId] = useState('');
  const [filterGerId, setFilterGerId] = useState('');
  const [sortDesc, setSortDesc] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<ActividadMensualServiciosRegulados | null>(null);
  const deleteMut = useDeleteActividadMensualServiciosRegulados();

  useEffect(() => {
    setFilterGerId('');
  }, [filterSubId]);

  const srvById = useMemo(
    () => new Map((srvs ?? []).map((s) => [s.id, s])),
    [srvs],
  );
  const registroToServicioId = useMemo(
    () => new Map((registros ?? []).map((r) => [r.id, r.servicio_id])),
    [registros],
  );

  const subOptions = useMemo(
    () => [
      { value: '', label: 'Todas las subdirecciones' },
      ...(subdirs ?? []).map((s) => ({ value: s.id, label: s.nombre })),
    ],
    [subdirs],
  );
  const gerenciaOptions = useMemo(() => {
    const gers = gerencias ?? [];
    const list = filterSubId ? gers.filter((g) => g.subdireccion_id === filterSubId) : gers;
    return [
      { value: '', label: 'Todas las gerencias' },
      ...list.map((g) => ({ value: g.id, label: g.nombre })),
    ];
  }, [gerencias, filterSubId]);

  const allowedCelulaIds = useMemo(() => {
    if (!filterGerId && !filterSubId) return null;
    const orgList = orgs ?? [];
    const celList = celulas ?? [];
    if (filterGerId) {
      const orgIds = new Set(orgList.filter((o) => o.gerencia_id === filterGerId).map((o) => o.id));
      return new Set(celList.filter((c) => orgIds.has(c.organizacion_id)).map((c) => c.id));
    }
    const gerIds = new Set((gerencias ?? []).filter((g) => g.subdireccion_id === filterSubId).map((g) => g.id));
    const orgIds = new Set(orgList.filter((o) => gerIds.has(o.gerencia_id)).map((o) => o.id));
    return new Set(celList.filter((c) => orgIds.has(c.organizacion_id)).map((c) => c.id));
  }, [filterGerId, filterSubId, orgs, celulas, gerencias]);

  const registroOptions = useMemo(
    () => (registros ?? []).map((r) => ({ value: r.id, label: r.nombre_regulacion ?? r.id.slice(0, 8) })),
    [registros],
  );
  const registroName = useCallback(
    (id: string) => (registros ?? []).find((r) => r.id === id)?.nombre_regulacion ?? id.slice(0, 8),
    [registros],
  );

  const filtered = useMemo(() => {
    let list = rows ?? [];
    if (allowedCelulaIds !== null) {
      list = list.filter((row) => {
        const sid = registroToServicioId.get(row.servicio_regulado_registro_id);
        const s = sid ? srvById.get(sid) : undefined;
        return s ? allowedCelulaIds.has(s.celula_id) : false;
      });
    }
    if (!q.trim()) return list;
    const n = q.trim().toLowerCase();
    return list.filter(
      (r) =>
        String(r.mes).includes(n) ||
        String(r.ano).includes(n) ||
        registroName(r.servicio_regulado_registro_id).toLowerCase().includes(n) ||
        (r.notas && r.notas.toLowerCase().includes(n)) ||
        (r.sub_estado && r.sub_estado.toLowerCase().includes(n)),
    );
  }, [rows, q, registroName, allowedCelulaIds, registroToServicioId, srvById]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      const cmp = (a.ano * 100 + a.mes) - (b.ano * 100 + b.mes);
      return sortDesc ? -cmp : cmp;
    });
    return list;
  }, [filtered, sortDesc]);

  const list = useClientPagedList(sorted, [q, sortDesc, filterSubId, filterGerId]);

  return (
    <PageWrapper className="space-y-6 p-6">
      <PageHeader
        title="Actividad mensual — Servicios Regulados"
        description="Métricas mensuales por regulación. Filtra por subdirección o gerencia (vía servicio del registro regulado)."
      >
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nuevo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Nueva actividad Servicios Regulados</DialogTitle></DialogHeader>
            <FormFields
              onSuccess={() => setCreateOpen(false)}
              registroOptions={registroOptions}
              subEstadoOptions={scoringCfg?.sub_estados_mes ?? []}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        <CardContent className="p-4">
          <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
              <Select
                label="Subdirección"
                value={filterSubId}
                onChange={(e) => setFilterSubId(e.target.value)}
                options={subOptions}
              />
              <Select
                label="Gerencia"
                value={filterGerId}
                onChange={(e) => setFilterGerId(e.target.value)}
                options={gerenciaOptions}
              />
            </div>
            {(filterSubId || filterGerId) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => {
                  setFilterSubId('');
                  setFilterGerId('');
                }}
              >
                Limpiar filtros org.
              </Button>
            )}
          </div>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="max-w-md flex-1">
              <label className="text-sm font-medium">Buscar</label>
              <Input
                className="mt-1"
                placeholder="Regulación, mes, año, notas…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" onClick={() => setSortDesc((v) => !v)}>
              {sortDesc ? <ArrowDownAZ className="mr-2 h-4 w-4" /> : <ArrowUpAZ className="mr-2 h-4 w-4" />}
              {sortDesc ? 'Reciente primero' : 'Antiguo primero'}
            </Button>
          </div>
          {isLoading && <Loader2 className="h-6 w-6 animate-spin mx-auto my-8" />}
          {isError && <p className="text-destructive">Error al cargar.</p>}
          {!isLoading && list.total === 0 && (
            <EmptyState
              icon={BarChart3}
              title={rows?.length ? 'Sin resultados con estos filtros' : 'Sin actividad mensual registrada'}
              description={
                rows?.length
                  ? 'Ajusta subdirección, gerencia o búsqueda; o limpia filtros.'
                  : 'Registra la primera captura mensual asociada a un registro regulado.'
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {rows?.length ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setFilterSubId('');
                        setFilterGerId('');
                        setQ('');
                      }}
                    >
                      Limpiar filtros y búsqueda
                    </Button>
                  ) : null}
                  <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Nueva actividad
                  </Button>
                </div>
              }
            />
          )}
          {list.total > 0 && (
            <DataTable>
              <DataTableHead>
                <tr>
                  <DataTableTh>Regulación</DataTableTh>
                  <DataTableTh>Mes / Año</DataTableTh>
                  <DataTableTh>Sub-estado</DataTableTh>
                  <DataTableTh>Total</DataTableTh>
                  <DataTableTh>Score</DataTableTh>
                  <DataTableTh>Actualizado</DataTableTh>
                  <DataTableTh className="w-[100px]"> </DataTableTh>
                </tr>
              </DataTableHead>
              <DataTableBody>
                {list.paged.map((item) => (
                  <DataTableRow key={item.id}>
                    <DataTableCell className="text-sm text-muted-foreground max-w-[160px] truncate">
                      {registroName(item.servicio_regulado_registro_id)}
                    </DataTableCell>
                    <DataTableCell>{item.mes}/{item.ano}</DataTableCell>
                    <DataTableCell className="text-sm">{item.sub_estado ?? '—'}</DataTableCell>
                    <DataTableCell>{item.total_hallazgos ?? '—'}</DataTableCell>
                    <DataTableCell className="tabular-nums">
                      {item.score != null ? item.score.toFixed(2) : '—'}
                    </DataTableCell>
                    <DataTableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(item.updated_at)}
                    </DataTableCell>
                    <DataTableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="xs" onClick={() => setEdit(item)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="xs">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar?</AlertDialogTitle>
                              <AlertDialogDescription>No se puede deshacer.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  deleteMut.mutate(item.id, {
                                    onSuccess: () => toast.success('Eliminado'),
                                    onError: (e) => toast.error(extractErrorMessage(e, 'Error')),
                                  })
                                }
                              >
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>
          )}
          {list.total > 0 ? (
            <CatalogPaginationBar
              page={list.page}
              pageCount={list.pageCount}
              total={list.total}
              from={list.from}
              to={list.to}
              pageSize={list.pageSize}
              onPageChange={list.setPage}
              onPageSizeChange={(n) => {
                list.setPageSize(n);
                list.setPage(0);
              }}
            />
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={edit !== null} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Editar actividad Servicios Regulados</DialogTitle></DialogHeader>
          {edit && (
            <FormFields
              key={edit.id}
              initial={edit}
              onSuccess={() => setEdit(null)}
              registroOptions={registroOptions}
              subEstadoOptions={scoringCfg?.sub_estados_mes ?? []}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageWrapper>
  );
}
