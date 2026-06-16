'use client';

import { Loader2, Save, Timer } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SlaPorMotorGridEditor } from '@/components/admin/SlaPorMotorGridEditor';
import { SlaSeveridadesEditor, type SlaSeveridadRow } from '@/components/admin/SlaSeveridadesEditor';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  PageWrapper,
  PremiumPageHeader,
  Switch,
  premiumShellCardClass,
} from '@/components/ui';
import { useSystemSettings, useUpsertSystemSetting } from '@/hooks/useSystemSettings';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { logger } from '@/lib/logger';
import { isBackofficeUser } from '@/lib/roles';
import { cn } from '@/lib/utils';
type PlantillaSla = {
  tipo: string;
  activa: boolean;
  descripcion?: string;
  dias_anticipacion?: number;
};

const SLA_PLANTILLA_TIPOS = new Set(['sla_proximo', 'sla_vencido']);

function isSeveridadRow(x: unknown): x is SlaSeveridadRow {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  return typeof o.id === 'string' && typeof o.label === 'string' && typeof o.sla_dias === 'number';
}

function normalizeSeveridades(raw: unknown): SlaSeveridadRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isSeveridadRow);
}

function normalizePlantillas(raw: unknown): PlantillaSla[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((p) => {
      if (!p || typeof p !== 'object') return null;
      const o = p as Record<string, unknown>;
      if (typeof o.tipo !== 'string' || typeof o.activa !== 'boolean') return null;
      return {
        tipo: o.tipo,
        activa: o.activa,
        descripcion: typeof o.descripcion === 'string' ? o.descripcion : undefined,
        dias_anticipacion: typeof o.dias_anticipacion === 'number' ? o.dias_anticipacion : undefined,
      } as PlantillaSla;
    })
    .filter((x): x is PlantillaSla => x != null);
}

export default function SlaConfigPage() {
  const { data, isLoading } = useSystemSettings();
  const upsert = useUpsertSystemSetting();
  const { data: me } = useCurrentUser();
  const allowed = isBackofficeUser(me?.role);

  const [severidades, setSeveridades] = useState<SlaSeveridadRow[]>([]);
  const [porMotorText, setPorMotorText] = useState('{}');
  const [plantillas, setPlantillas] = useState<PlantillaSla[]>([]);
  const [umbrales, setUmbrales] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!data) return;
    const sSev = data.find((s) => s.key === 'sla.severidades');
    if (sSev) setSeveridades(normalizeSeveridades(sSev.value));

    const sMotor = data.find((s) => s.key === 'sla.por_motor');
    if (sMotor?.value !== null && typeof sMotor.value === 'object') {
      setPorMotorText(JSON.stringify(sMotor.value, null, 2));
    }

    const sPla = data.find((s) => s.key === 'notificaciones.plantillas');
    if (sPla) setPlantillas(normalizePlantillas(sPla.value));

    const sUm = data.find((s) => s.key === 'notificacion.umbrales');
    if (sUm?.value !== null && typeof sUm.value === 'object' && !Array.isArray(sUm.value)) {
      const o = sUm.value as Record<string, unknown>;
      const nums: Record<string, number> = {};
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === 'number' && Number.isFinite(v)) nums[k] = v;
      }
      setUmbrales(nums);
    }
  }, [data]);

  const origSev = useMemo(
    () => {
      const found = data?.find((s) => s.key === "sla.severidades");
      return JSON.stringify(normalizeSeveridades(found?.value || []));
    },
    [data],
  );
  const origMotor = useMemo(() => {
    const s = data?.find((row) => row.key === 'sla.por_motor');
    return s?.value !== null && typeof s.value === 'object' ? JSON.stringify(s.value, null, 2) : '{}';
  }, [data]);
  const origPla = useMemo(
    () => {
      const found = data?.find((s) => s.key === 'notificaciones.plantillas');
      return JSON.stringify(normalizePlantillas(found?.value || []));
    },
    [data],
  );
  const origUm = useMemo(() => {
    const s = data?.find((row) => row.key === 'notificacion.umbrales');
    if (!s?.value || typeof s.value !== 'object' || Array.isArray(s.value)) return '{}';
    const nums: Record<string, number> = {};
    for (const [k, v] of Object.entries(s.value)) {
      if (typeof v === 'number' && Number.isFinite(v)) nums[k] = v;
    }
    return JSON.stringify(nums);
  }, [data]);

  const dirtySev = JSON.stringify(severidades) !== origSev;
  const dirtyMotor = porMotorText.trim() !== origMotor.trim();
  const dirtyPla = JSON.stringify(plantillas) !== origPla;
  const dirtyUm = JSON.stringify(umbrales) !== origUm;

  const saveSev = async () => {
    const row = data?.find((s) => s.key === 'sla.severidades');
    if (!row) {
      toast.error('No se encontró sla.severidades');
      return;
    }
    try {
      await upsert.mutateAsync({ key: 'sla.severidades', value: severidades });
      toast.success('Severidades guardadas');
    } catch (e) {
      logger.error('sla_config.save_severidades', { error: String(e) });
      toast.error('No se pudo guardar');
    }
  };

  const saveMotor = async () => {
    const row = data?.find((s) => s.key === 'sla.por_motor');
    if (!row) {
      toast.error('No se encontró sla.por_motor');
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(porMotorText || '{}');
    } catch {
      toast.error('JSON inválido en matriz por motor');
      return;
    }
    try {
      await upsert.mutateAsync({ key: 'sla.por_motor', value: parsed });
      toast.success('Matriz por motor guardada');
    } catch (e) {
      logger.error('sla_config.save_por_motor', { error: String(e) });
      toast.error('No se pudo guardar');
    }
  };

  const patchPlantilla = (tipo: string, partial: Partial<PlantillaSla>) => {
    setPlantillas((prev) => prev.map((p) => (p.tipo === tipo ? { ...p, ...partial } : p)));
  };

  const savePlantillas = async () => {
    const row = data?.find((s) => s.key === 'notificaciones.plantillas');
    if (!row) {
      toast.error('No se encontró notificaciones.plantillas');
      return;
    }
    try {
      await upsert.mutateAsync({ key: 'notificaciones.plantillas', value: plantillas });
      toast.success('Plantillas guardadas');
    } catch (e) {
      logger.error('sla_config.save_plantillas', { error: String(e) });
      toast.error('No se pudo guardar');
    }
  };

  const saveUmbrales = async () => {
    const row = data?.find((s) => s.key === 'notificacion.umbrales');
    if (!row) {
      toast.error('No se encontró notificacion.umbrales');
      return;
    }
    const prev =
      row.value !== null && typeof row.value === 'object' && !Array.isArray(row.value)
        ? (row.value as Record<string, unknown>)
        : {};
    try {
      await upsert.mutateAsync({
        key: 'notificacion.umbrales',
        value: { ...prev, ...umbrales },
      });
      toast.success('Umbrales guardados');
    } catch (e) {
      logger.error('sla_config.save_umbrales', { error: String(e) });
      toast.error('No se pudo guardar');
    }
  };

  if (!allowed) {
    return (
      <PageWrapper className="p-6">
        <p className="text-sm text-muted-foreground">No tienes permisos para esta sección.</p>
      </PageWrapper>
    );
  }

  if (isLoading || !data) {
    return (
      <PageWrapper className="flex min-h-[40vh] items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </PageWrapper>
    );
  }

  const slaPlantillas = plantillas.filter((p) => SLA_PLANTILLA_TIPOS.has(p.tipo));

  return (
    <PageWrapper className="space-y-6 p-6">
      <PremiumPageHeader
        eyebrow="Administración"
        icon={Timer}
        title="SLA vulnerabilidades"
        description="Severidades base, matriz motor × severidad, anticipación y avisos in-app antes o después del vencimiento. Los cambios aplican al guardar cada bloque."
        action={
          <Link
            href="/admin/settings"
            className={cn(
              'inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] px-3 text-sm font-medium backdrop-blur-sm hover:bg-white/[0.08]',
            )}
          >
            Ver todas las claves
          </Link>
        }
      />

      <Alert className="border-primary/20 bg-primary/[0.06]">
        <AlertDescription className="text-sm text-muted-foreground">
          El job programado y las notificaciones usan <code className="text-xs">notificacion.umbrales</code> y las
          plantillas marcas <code className="text-xs">sla_*</code>. Webhooks salientes siguen configurados por variables
          de entorno del API (p. ej. <code className="text-xs">WEBHOOK_URL</code>).
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-1">
        <Card className={cn(premiumShellCardClass, dirtySev && 'ring-1 ring-amber-500/40')}>
          <CardHeader>
            <CardTitle className="text-base">Severidades globales</CardTitle>
            <CardDescription className="text-xs">Clave: <span className="font-mono">sla.severidades</span></CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SlaSeveridadesEditor rows={severidades} onChange={setSeveridades} />
            <div className="flex justify-end border-t border-white/[0.06] pt-3">
              <Button size="sm" disabled={!dirtySev || upsert.isPending} onClick={() => void saveSev()}>
                <Save className="mr-2 h-4 w-4" />
                Guardar severidades
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className={cn(premiumShellCardClass, dirtyMotor && 'ring-1 ring-amber-500/40')}>
          <CardHeader>
            <CardTitle className="text-base">Matriz motor × severidad</CardTitle>
            <CardDescription className="text-xs">Clave: <span className="font-mono">sla.por_motor</span></CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <SlaPorMotorGridEditor jsonText={porMotorText} onJsonChange={setPorMotorText} />
            <div className="flex justify-end border-t border-white/[0.06] pt-3">
              <Button size="sm" disabled={!dirtyMotor || upsert.isPending} onClick={() => void saveMotor()}>
                <Save className="mr-2 h-4 w-4" />
                Guardar matriz
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className={cn(premiumShellCardClass, (dirtyPla || dirtyUm) && 'ring-1 ring-amber-500/40')}>
          <CardHeader>
            <CardTitle className="text-base">Acciones al vencer (in-app)</CardTitle>
            <CardDescription className="text-xs">
              Claves: <span className="font-mono">notificaciones.plantillas</span>,{' '}
              <span className="font-mono">notificacion.umbrales</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">Días de anticipación (motor de reglas)</p>
              <div className="flex max-w-xs items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={365}
                  className="border-white/[0.08] bg-background/80"
                  value={umbrales.sla_dias_anticipacion ?? ''}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setUmbrales((u) => ({
                      ...u,
                      sla_dias_anticipacion: Number.isFinite(n) ? Math.min(365, Math.max(1, Math.floor(n))) : 7,
                    }));
                  }}
                />
                <span className="text-xs text-muted-foreground">días antes del límite</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium">Plantillas SLA</p>
              {slaPlantillas.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay entradas sla_proximo / sla_vencido en plantillas. Restablece desde Admin → Configuración o
                  seed.
                </p>
              ) : (
                <div className="space-y-4 rounded-lg border border-white/[0.08] p-3">
                  {slaPlantillas.map((p) => (
                    <div key={p.tipo} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-mono text-xs">{p.tipo}</p>
                        <p className="text-xs text-muted-foreground">{p.descripcion ?? '—'}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        {p.tipo === 'sla_proximo' ? (
                          <label className="flex items-center gap-2 text-xs">
                            Avisar con
                            <Input
                              type="number"
                              min={1}
                              max={90}
                              className="h-8 w-16 border-white/[0.08] bg-background/80 font-mono text-xs"
                              value={p.dias_anticipacion ?? ''}
                              onChange={(e) => {
                                const n = Number(e.target.value);
                                if (Number.isFinite(n) && n > 0)
                                  patchPlantilla(p.tipo, { dias_anticipacion: Math.floor(n) });
                              }}
                            />
                            días (plantilla)
                          </label>
                        ) : null}
                        <label className="flex items-center gap-2 text-xs">
                          <Switch
                            checked={p.activa}
                            onCheckedChange={(c) => patchPlantilla(p.tipo, { activa: Boolean(c) })}
                          />
                          Activa
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.06] pt-3">
              <Button
                size="sm"
                variant="outline"
                disabled={!dirtyPla || upsert.isPending}
                onClick={() => void savePlantillas()}
              >
                <Save className="mr-2 h-4 w-4" />
                Guardar plantillas
              </Button>
              <Button size="sm" disabled={!dirtyUm || upsert.isPending} onClick={() => void saveUmbrales()}>
                <Save className="mr-2 h-4 w-4" />
                Guardar umbrales
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}
