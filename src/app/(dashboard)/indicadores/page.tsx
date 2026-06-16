'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CalendarRange,
  ChevronDown,
  Download,
  Filter,
  Info,
  LineChart,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart as RechartsLine,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { DashboardPrintButton } from '@/components/dashboard/DashboardPrintButton';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  PageHeader,
  PageWrapper,
  Select,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import api from '@/lib/api';
import { logger } from '@/lib/logger';
import { extractErrorMessage } from '@/lib/utils';

type FormulaRow = {
  id: string;
  code: string;
  nombre: string;
  motor: string;
  periodicidad: string;
  formula?: Record<string, unknown>;
};

type CalcRow = {
  code: string;
  nombre: string;
  value: number;
  status: string;
};

const ALL_MOTORS = '__all__';

const MOTOR_HUB_ORDER = ['SAST', 'DAST', 'SCA', 'CDS', 'MDA', 'MAST'] as const;

const MOTOR_STYLE: Record<string, { bar: string; label: string }> = {
  SAST: { bar: 'bg-blue-500', label: 'text-blue-400' },
  DAST: { bar: 'bg-orange-500', label: 'text-orange-400' },
  SCA: { bar: 'bg-emerald-500', label: 'text-emerald-400' },
  CDS: { bar: 'bg-amber-500', label: 'text-amber-400' },
  MDA: { bar: 'bg-violet-500', label: 'text-violet-400' },
  MAST: { bar: 'bg-lime-500', label: 'text-lime-400' },
};

function suffixMotorCodes(motor: string) {
  return [`${motor}-001`, `${motor}-001b`, `${motor}-002`, `${motor}-003`, `${motor}-004`];
}

function formatMetric(v: number | undefined) {
  if (v === undefined || Number.isNaN(v)) return '—';
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  return v.toFixed(2);
}

/** Barra SLA especificación §3.1: verde &lt;5%, amarillo 5–15%, rojo &gt;15% */
function slaBarTone(pct: number) {
  if (pct < 5) return { fill: 'bg-emerald-500', label: 'verde' as const };
  if (pct <= 15) return { fill: 'bg-amber-500', label: 'amarillo' as const };
  return { fill: 'bg-red-500', label: 'rojo' as const };
}

function semaforoClass(pct: number) {
  if (pct < 5) return 'bg-emerald-500 shadow-emerald-500/40';
  if (pct <= 15) return 'bg-amber-500 shadow-amber-500/40';
  return 'bg-red-500 shadow-red-500/50';
}

/** Semáforo por % aprobación (mayor es mejor): verde ≥85%, amarillo ≥60%. */
function semaforoAprobacion(pct: number) {
  if (pct >= 85) return 'bg-emerald-500 shadow-emerald-500/40';
  if (pct >= 60) return 'bg-amber-500 shadow-amber-500/40';
  return 'bg-red-500 shadow-red-500/50';
}

function formulaSnippet(row: FormulaRow | undefined) {
  if (!row?.formula || typeof row.formula !== 'object') return '—';
  const t = (row.formula as { type?: string }).type;
  return t ? String(t) : '—';
}

type DrillState =
  | { kind: 'hub' }
  | { kind: 'motor'; motor: string }
  | { kind: 'pipeline'; pipeline: 'sast' | 'dast' };

export default function IndicadoresPage() {
  const searchParams = useSearchParams();
  const [formulas, setFormulas] = useState<FormulaRow[]>([]);
  const [madurez, setMadurez] = useState<{ score: number; max: number } | null>(null);
  const [calcs, setCalcs] = useState<Record<string, CalcRow | null>>({});
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [motor, setMotor] = useState<string>(ALL_MOTORS);
  const [drill, setDrill] = useState<DrillState>({ kind: 'hub' });

  const [manualCode, setManualCode] = useState('');
  const [manualPeriod, setManualPeriod] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [manualVal, setManualVal] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [manualSaving, setManualSaving] = useState(false);

  const [trendCode, setTrendCode] = useState('');
  const [trendSeries, setTrendSeries] = useState<{ period: string; value: number; manual: boolean }[]>([]);
  const [trendLoading, setTrendLoading] = useState(false);

  const [motorDetailTrendLoading, setMotorDetailTrendLoading] = useState(false);
  const [motorTrendMerged, setMotorTrendMerged] = useState<
    { period: string; identificadas: number; remediadas: number; backlog: number }[]
  >([]);

  const [pipelineDetailTrendLoading, setPipelineDetailTrendLoading] = useState(false);
  const [pipelineTrendMerged, setPipelineTrendMerged] = useState<
    { period: string; aprobados: number; rechazados: number; pct: number }[]
  >([]);

  const yearNow = new Date().getFullYear();

  const loadFormulas = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [fr, m] = await Promise.all([
        api.get<{ data: FormulaRow[] }>('/indicadores_formulas'),
        api.get<{ data: { score: number; max: number } }>('/madurez/summary'),
      ]);
      setFormulas(fr.data?.data ?? []);
      setMadurez(m.data?.data ?? null);
    } catch (e) {
      setErr(extractErrorMessage(e, 'Error al cargar indicadores'));
      logger.error('indicadores.load', { e });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFormulas();
  }, [loadFormulas]);

  useEffect(() => {
    const m = searchParams.get('motor')?.trim();
    if (m) setMotor(m);
  }, [searchParams]);

  const formulasKey = useMemo(() => formulas.map((f) => f.code).sort().join(','), [formulas]);

  const byCode = useMemo(() => {
    const m: Record<string, FormulaRow> = {};
    formulas.forEach((f) => {
      m[f.code] = f;
    });
    return m;
  }, [formulas]);

  useEffect(() => {
    if (formulas.length === 0) return;
    let cancelled = false;
    (async () => {
      setCalculating(true);
      setErr(null);
      try {
        const results = await Promise.all(
          formulas.map((f) =>
            api
              .get<{ data: CalcRow }>(`/indicadores/${encodeURIComponent(f.code)}/calculate`)
              .then((r) => r.data?.data ?? null)
              .catch(() => null),
          ),
        );
        if (cancelled) return;
        setCalcs((prev) => {
          const n = { ...prev };
          formulas.forEach((f, i) => {
            n[f.code] = results[i];
          });
          return n;
        });
      } catch (e) {
        if (!cancelled) {
          setErr(extractErrorMessage(e, 'Error al evaluar indicadores'));
          logger.error('indicadores.autocalc', { e });
        }
      } finally {
        if (!cancelled) setCalculating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [formulasKey, formulas]);

  const motors = useMemo(() => {
    const s = new Set((formulas ?? []).map((f) => (f.motor || 'General').trim() || 'General'));
    return Array.from(s).sort();
  }, [formulas]);

  const filtered = useMemo(() => {
    if (motor === ALL_MOTORS) return formulas;
    return formulas.filter((f) => (f.motor || 'General') === motor);
  }, [formulas, motor]);

  const filteredKey = useMemo(() => filtered.map((f) => f.code).join(','), [filtered]);

  useEffect(() => {
    if (filtered.length === 0) return;
    if (!manualCode || !filtered.some((f) => f.code === manualCode)) {
      setManualCode(filtered[0].code);
    }
    if (!trendCode || !filtered.some((f) => f.code === trendCode)) {
      setTrendCode(filtered[0].code);
    }
  }, [filteredKey, filtered, manualCode, trendCode]);

  useEffect(() => {
    if (!trendCode) return;
    let cancelled = false;
    (async () => {
      setTrendLoading(true);
      try {
        const r = await api.get<{
          data: { series?: { period: string; value: number; manual: boolean }[] };
        }>(`/indicadores/${encodeURIComponent(trendCode)}/trend?months=12`);
        if (cancelled) return;
        setTrendSeries(r.data?.data?.series ?? []);
      } catch (e) {
        if (!cancelled) {
          logger.error('indicadores.trend', { e });
          setTrendSeries([]);
        }
      } finally {
        if (!cancelled) setTrendLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trendCode]);

  useEffect(() => {
    if (drill.kind !== 'motor') {
      setMotorTrendMerged([]);
      return;
    }
    const m = drill.motor;
    const c1 = `${m}-001`;
    const c2 = `${m}-001b`;
    const c3 = `${m}-003`;
    if (!byCode[c1] && !byCode[c2] && !byCode[c3]) {
      setMotorTrendMerged([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setMotorDetailTrendLoading(true);
      try {
        const [r1, r2, r3] = await Promise.all([
          byCode[c1]
            ? api.get<{ data: { series?: { period: string; value: number }[] } }>(
                `/indicadores/${encodeURIComponent(c1)}/trend?months=12`,
              )
            : Promise.resolve({ data: { data: { series: [] } } }),
          byCode[c2]
            ? api.get<{ data: { series?: { period: string; value: number }[] } }>(
                `/indicadores/${encodeURIComponent(c2)}/trend?months=12`,
              )
            : Promise.resolve({ data: { data: { series: [] } } }),
          byCode[c3]
            ? api.get<{ data: { series?: { period: string; value: number }[] } }>(
                `/indicadores/${encodeURIComponent(c3)}/trend?months=12`,
              )
            : Promise.resolve({ data: { data: { series: [] } } }),
        ]);
        if (cancelled) return;
        const s1 = r1.data?.data?.series ?? [];
        const s2 = r2.data?.data?.series ?? [];
        const s3 = r3.data?.data?.series ?? [];
        const periods = new Set<string>();
        s1.forEach((x) => periods.add(x.period));
        s2.forEach((x) => periods.add(x.period));
        s3.forEach((x) => periods.add(x.period));
        const sorted = Array.from(periods).sort();
        const map1 = Object.fromEntries(s1.map((x) => [x.period, x.value]));
        const map2 = Object.fromEntries(s2.map((x) => [x.period, x.value]));
        const map3 = Object.fromEntries(s3.map((x) => [x.period, x.value]));
        setMotorTrendMerged(
          sorted.map((period) => ({
            period,
            identificadas: map1[period] ?? 0,
            remediadas: map2[period] ?? 0,
            backlog: map3[period] ?? 0,
          })),
        );
      } catch (e) {
        if (!cancelled) {
          logger.error('indicadores.detail.trend', { e });
          setMotorTrendMerged([]);
        }
      } finally {
        if (!cancelled) setMotorDetailTrendLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [drill, byCode]);

  useEffect(() => {
    if (drill.kind !== 'pipeline') {
      setPipelineTrendMerged([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setPipelineDetailTrendLoading(true);
      try {
        const [ra, rr, rp] = await Promise.all([
          api.get<{ data: { series?: { period: string; value: number }[] } }>(
            `/indicadores/${encodeURIComponent('PIPE-APROB')}/trend?months=12`,
          ),
          api.get<{ data: { series?: { period: string; value: number }[] } }>(
            `/indicadores/${encodeURIComponent('PIPE-RECH')}/trend?months=12`,
          ),
          api.get<{ data: { series?: { period: string; value: number }[] } }>(
            `/indicadores/${encodeURIComponent('PIPE-PCT-OK')}/trend?months=12`,
          ),
        ]);
        if (cancelled) return;
        const sa = ra.data?.data?.series ?? [];
        const sr = rr.data?.data?.series ?? [];
        const sp = rp.data?.data?.series ?? [];
        const periods = new Set<string>();
        sa.forEach((x) => periods.add(x.period));
        sr.forEach((x) => periods.add(x.period));
        sp.forEach((x) => periods.add(x.period));
        const sorted = Array.from(periods).sort();
        const mapA = Object.fromEntries(sa.map((x) => [x.period, x.value]));
        const mapR = Object.fromEntries(sr.map((x) => [x.period, x.value]));
        const mapP = Object.fromEntries(sp.map((x) => [x.period, x.value]));
        setPipelineTrendMerged(
          sorted.map((period) => ({
            period,
            aprobados: mapA[period] ?? 0,
            rechazados: mapR[period] ?? 0,
            pct: mapP[period] ?? 0,
          })),
        );
      } catch (e) {
        if (!cancelled) {
          logger.error('indicadores.pipeline.trend', { e });
          setPipelineTrendMerged([]);
        }
      } finally {
        if (!cancelled) setPipelineDetailTrendLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [drill.kind]);

  const noFormulasAtAll = !loading && formulas.length === 0;
  const noFormulasForMotor = !loading && formulas.length > 0 && filtered.length === 0;

  const pageTitle =
    drill.kind === 'motor'
      ? `Indicadores ${drill.motor}`
      : drill.kind === 'pipeline'
        ? drill.pipeline === 'sast'
          ? 'Pipeline SAST'
          : 'Pipeline DAST'
        : 'Dashboard de Indicadores';

  const pageDescription =
    drill.kind === 'hub'
      ? 'Vista resumen: tarjetas por motor y pipeline; clic para detalle. Captura manual e histórico en la sección inferior.'
      : drill.kind === 'motor'
        ? 'Detalle BRD: KPIs oficiales, tendencia y tablas. Vuelve al resumen con el botón superior.'
        : 'Telemetría CI/CD agregada (métricas globales donde no hay desglose por tipo en datos).';

  return (
    <PageWrapper className="space-y-6 p-6">
      <PageHeader title={pageTitle} description={pageDescription}>
        <div className="flex flex-wrap items-center gap-2">
          {drill.kind !== 'hub' ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => setDrill({ kind: 'hub' })}
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Volver
            </Button>
          ) : null}
          <Link
            href="/indicadores_formulas"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.08]"
          >
            Definir fórmulas
          </Link>
          <DashboardPrintButton
            documentTitle="AppSec — Indicadores (KPIs)"
            label="PDF / imprimir"
            variant="outline"
            size="sm"
            className="shrink-0"
          />
        </div>
      </PageHeader>

      {drill.kind === 'hub' ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="gap-2" disabled>
              <CalendarRange className="h-4 w-4" />
              Ene {yearNow} — Dic {yearNow}
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button type="button" variant="outline" size="sm" className="gap-2">
                  <Filter className="h-4 w-4" />
                  Filtros
                </Button>
              </SheetTrigger>
              <SheetContent className="border-border bg-background">
                <SheetHeader>
                  <SheetTitle>Filtros organizacionales</SheetTitle>
                  <SheetDescription>
                    Dirección y subdirección (alcance por rol) estarán disponibles cuando el backend exponga el filtro de
                    ámbito. Por ahora los datos siguen las reglas de visibilidad del usuario actual.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-2"
              onClick={() => toast.info('Exportación PDF: pendiente de integración con informes.')}
            >
              <Download className="h-4 w-4" />
              Exportar
            </Button>
          </div>
          {calculating ? (
            <span className="text-sm text-muted-foreground">Actualizando métricas…</span>
          ) : null}
        </div>
      ) : null}

      <div
        className="flex gap-2 rounded-lg border border-border/80 bg-muted/30 p-3 text-sm text-muted-foreground"
        role="note"
      >
        <Info className="h-4 w-4 shrink-0 text-foreground" />
        <p>
          Códigos desde <span className="font-mono text-xs">indicadores_formulas</span>. Los valores tipo 1 se evalúan al
          cargar; la tendencia mensual reutiliza el cálculo actual salvo capturas manuales guardadas por periodo.
        </p>
      </div>

      {err ? <p className="mb-2 text-sm text-destructive">{err}</p> : null}

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 pt-4">
          <LineChart className="h-5 w-5 shrink-0 text-primary" />
          {madurez ? (
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted-foreground">Score de madurez (resumen)</p>
              <p className="text-2xl font-semibold">
                {madurez.score} / {madurez.max}
              </p>
            </div>
          ) : (
            <div className="min-w-0 flex-1 text-sm text-muted-foreground">
              Sin resumen de madurez (<span className="font-mono text-xs">/madurez/summary</span>).
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadFormulas()}
            className="ml-auto shrink-0"
            disabled={loading}
          >
            <RefreshCw className="mr-1 h-4 w-4" />
            Refrescar datos
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-muted-foreground">Cargando fórmulas…</p>
      ) : noFormulasAtAll ? (
        <Card className="border-dashed">
          <CardContent className="space-y-4 pt-6">
            <p className="text-sm font-medium text-foreground">Aún no hay fórmulas de indicadores</p>
            <Link
              href="/indicadores_formulas"
              className="inline-flex w-fit items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              Ir a fórmulas de indicadores
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {drill.kind === 'hub' ? (
            <div className="space-y-8">
              <section>
                <div className="mb-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Indicadores por motor
                  </p>
                  <p className="text-xs text-muted-foreground">Clic en una tarjeta para el detalle BRD y gráficos.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                  {MOTOR_HUB_ORDER.map((m) => {
                    const codes = suffixMotorCodes(m);
                    const hasAny = codes.some((c) => byCode[c]);
                    if (!hasAny) return null;
                    const cBacklog = calcs[`${m}-003`]?.value ?? 0;
                    const c001 = calcs[`${m}-001`]?.value;
                    const c001b = calcs[`${m}-001b`]?.value;
                    const c002 = calcs[`${m}-002`]?.value;
                    const c004 = calcs[`${m}-004`]?.value ?? 0;
                    const sla = slaBarTone(c004);
                    const sty = MOTOR_STYLE[m] ?? { bar: 'bg-primary', label: 'text-primary' };

                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDrill({ kind: 'motor', motor: m })}
                        className="rounded-xl border border-border bg-card p-3.5 text-left transition hover:border-primary/50 hover:shadow-md focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className={`mb-2 h-0.5 w-full rounded-full ${sty.bar}`} />
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-bold ${sty.label} bg-muted`}
                            >
                              {m.slice(0, 3)}
                            </span>
                            <span className="text-sm font-semibold">{m}</span>
                          </div>
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full shadow-md ${semaforoClass(c004)}`}
                            title="% SLA vencido"
                          />
                        </div>
                        <p className="mb-0.5 text-[10px] uppercase text-muted-foreground">Backlog activo</p>
                        <p className="text-xl font-bold tabular-nums">{formatMetric(cBacklog)}</p>
                        <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 border-t border-border/60 pt-2 text-[11px]">
                          <div>
                            <p className="text-[9px] uppercase text-muted-foreground">Identif.</p>
                            <p className="font-semibold tabular-nums">{formatMetric(c001)}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-muted-foreground">Remed.</p>
                            <p className="font-semibold tabular-nums">{formatMetric(c001b)}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-muted-foreground">% Rem.</p>
                            <p className="font-semibold tabular-nums">{formatMetric(c002)}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase text-muted-foreground">SLA ven.</p>
                            <p className="font-semibold tabular-nums text-foreground">{formatMetric(c004)}%</p>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="mb-0.5 flex justify-between text-[10px] text-muted-foreground">
                            <span>SLA vencido</span>
                            <span>{formatMetric(c004)}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full transition-all ${sla.fill}`}
                              style={{ width: `${Math.min(100, Math.max(0, c004))}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <div className="mb-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Indicadores de pipeline
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Totales por tipo (SAST/DAST); aprobación y rechazos son métricas globales CI/CD hasta disponer de
                    desglose por motor en datos.
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {(
                    [
                      { key: 'sast' as const, title: 'Pipeline SAST', totalCode: 'PIPE-SAST-TOTAL' },
                      { key: 'dast' as const, title: 'Pipeline DAST', totalCode: 'PIPE-DAST-TOTAL' },
                    ] as const
                  ).map((pc) => {
                    const total = calcs[pc.totalCode]?.value ?? 0;
                    const aprob = calcs['PIPE-APROB']?.value ?? 0;
                    const rech = calcs['PIPE-RECH']?.value ?? 0;
                    const pct = calcs['PIPE-PCT-OK']?.value ?? 0;
                    const pctOk = calcs['PIPE-PCT-OK'];
                    return (
                      <button
                        key={pc.key}
                        type="button"
                        onClick={() => setDrill({ kind: 'pipeline', pipeline: pc.key })}
                        className="rounded-xl border border-border bg-card p-4 text-left transition hover:border-primary/50 hover:shadow-md focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold">{pc.title}</p>
                            <p className="text-xs text-muted-foreground">CI/CD — escaneos en pipeline</p>
                          </div>
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full shadow-md ${semaforoAprobacion(pct)}`}
                            title="% aprobación CI/CD"
                          />
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div>
                            <p className="text-[10px] text-muted-foreground">Total</p>
                            <p className="text-lg font-bold text-blue-400 tabular-nums">{formatMetric(total)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">Aprob.</p>
                            <p className="text-lg font-bold text-emerald-400 tabular-nums">{formatMetric(aprob)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">Rech.</p>
                            <p className="text-lg font-bold text-red-400 tabular-nums">{formatMetric(rech)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">% OK</p>
                            <p
                              className={`text-lg font-bold tabular-nums ${pct >= 60 ? 'text-emerald-400' : 'text-red-400'}`}
                            >
                              {formatMetric(pct)}%
                            </p>
                          </div>
                        </div>
                        <p className="mt-3 text-[10px] text-muted-foreground">
                          Aprob./Rech./% globales · Semáforo según % aprobación
                          {pctOk ? (
                            <Badge variant={pctOk.status === 'green' ? 'success' : 'severity'} className="ml-2">
                              {pctOk.status}
                            </Badge>
                          ) : null}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : null}

          {drill.kind === 'motor' ? (
            <MotorDetailPanel
              motor={drill.motor}
              byCode={byCode}
              calcs={calcs}
              motorTrendMerged={motorTrendMerged}
              detailTrendLoading={motorDetailTrendLoading}
              onOpenManualSection={() => {
                setDrill({ kind: 'hub' });
                document.getElementById('indicadores-operativa')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          ) : null}

          {drill.kind === 'pipeline' ? (
            <PipelineDetailPanel
              kind={drill.pipeline}
              calcs={calcs}
              pipelineTrendMerged={pipelineTrendMerged}
              detailTrendLoading={pipelineDetailTrendLoading}
            />
          ) : null}

          <Collapsible id="indicadores-operativa" className="group rounded-xl border border-border/80 bg-muted/20">
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-medium hover:bg-muted/40">
              <span>Operativa: lista, captura manual e histórico 12M</span>
              <ChevronDown className="h-4 w-4 shrink-0 transition group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="border-t border-border/80 px-4 pb-4 pt-2">
              <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="w-full min-w-[200px] max-w-sm">
                  <Select
                    label="Motor (filtro lista)"
                    value={motor}
                    onChange={(e) => setMotor(e.target.value)}
                    options={[
                      { value: ALL_MOTORS, label: 'Todos los motores' },
                      ...motors.map((mo) => ({ value: mo, label: mo })),
                    ]}
                  />
                </div>
              </div>

              <Tabs defaultValue="auto" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="auto">Indicadores automáticos (tipo 1)</TabsTrigger>
                  <TabsTrigger value="manual">Captura manual (tipo 2)</TabsTrigger>
                  <TabsTrigger value="history">Histórico 12 meses</TabsTrigger>
                </TabsList>

                <TabsContent value="auto" className="space-y-2">
                  {noFormulasForMotor ? (
                    <p className="text-muted-foreground">
                      No hay fórmulas para el motor seleccionado.{' '}
                      <Link href="/indicadores_formulas" className="font-medium text-primary underline-offset-4 hover:underline">
                        Fórmulas
                      </Link>
                      .
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {filtered.map((f) => {
                        const c = calcs[f.code];
                        return (
                          <li key={f.id}>
                            <Card>
                              <CardContent className="flex flex-wrap items-center gap-2 pt-4">
                                <span className="font-mono text-sm">{f.code}</span>
                                <span className="text-xs text-muted-foreground">({f.motor || '—'})</span>
                                <span className="flex-1 text-sm">{f.nombre}</span>
                                {c ? (
                                  <span className="flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">Valor</span>
                                    <strong>{typeof c.value === 'number' ? c.value.toFixed(2) : c.value}</strong>
                                    <Badge
                                      variant={
                                        c.status === 'green' ? 'success' : c.status === 'yellow' ? 'severity' : 'default'
                                      }
                                    >
                                      {c.status}
                                    </Badge>
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </CardContent>
                            </Card>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </TabsContent>

                <TabsContent value="manual">
                  <Card>
                    <CardContent className="space-y-4 pt-6">
                      {filtered.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No hay indicadores en el motor seleccionado.</p>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground">
                            Captura por <span className="font-mono">(código, YYYY-MM)</span>. Obligatorio justificar en
                            contexto operativo según política interna.
                          </p>
                          <div className="grid max-w-xl gap-3">
                            <Select
                              label="Indicador"
                              value={manualCode}
                              onChange={(e) => setManualCode(e.target.value)}
                              options={filtered.map((f) => ({ value: f.code, label: `${f.code} — ${f.nombre}` }))}
                            />
                            <Input
                              label="Periodo (YYYY-MM)"
                              value={manualPeriod}
                              onChange={(e) => setManualPeriod(e.target.value)}
                              placeholder="2026-04"
                            />
                            <Input
                              label="Valor numérico"
                              type="number"
                              step="any"
                              value={manualVal}
                              onChange={(e) => setManualVal(e.target.value)}
                            />
                            <div className="space-y-1.5">
                              <label className="text-sm font-medium text-muted-foreground" htmlFor="manual-notes">
                                Notas (opcional)
                              </label>
                              <textarea
                                id="manual-notes"
                                className="min-h-[72px] w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-foreground"
                                value={manualNotes}
                                onChange={(e) => setManualNotes(e.target.value)}
                              />
                            </div>
                            <Button
                              type="button"
                              disabled={manualSaving || !manualCode || !manualPeriod}
                              onClick={async () => {
                                const v = parseFloat(manualVal);
                                if (Number.isNaN(v)) {
                                  toast.error('Valor numérico inválido');
                                  return;
                                }
                                setManualSaving(true);
                                try {
                                  await api.put(
                                    `/indicadores/${encodeURIComponent(manualCode)}/manual/${encodeURIComponent(manualPeriod)}`,
                                    {
                                      valor: v,
                                      notas: manualNotes.trim() || null,
                                    },
                                  );
                                  toast.success('Valor guardado');
                                  logger.info('indicadores.manual.save', { code: manualCode, period: manualPeriod });
                                  void loadFormulas();
                                } catch (e) {
                                  toast.error(extractErrorMessage(e, 'No se pudo guardar'));
                                  logger.error('indicadores.manual.save.failed', { e });
                                } finally {
                                  setManualSaving(false);
                                }
                              }}
                            >
                              {manualSaving ? 'Guardando…' : 'Guardar captura'}
                            </Button>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="history">
                  <Card>
                    <CardContent className="space-y-4 pt-6">
                      {filtered.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No hay indicadores en el motor seleccionado.</p>
                      ) : (
                        <>
                          <div className="max-w-xs">
                            <Select
                              label="Indicador para serie 12M"
                              value={trendCode}
                              onChange={(e) => setTrendCode(e.target.value)}
                              options={filtered.map((f) => ({ value: f.code, label: `${f.code} — ${f.nombre}` }))}
                            />
                          </div>
                          {trendLoading ? (
                            <p className="text-sm text-muted-foreground">Cargando serie…</p>
                          ) : trendSeries.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Sin datos de serie.</p>
                          ) : (
                            <div className="h-72 w-full max-w-4xl">
                              <ResponsiveContainer width="100%" height="100%">
                                <RechartsLine data={trendSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" className="stroke-white/10" />
                                  <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                                  <YAxis tick={{ fontSize: 11 }} />
                                  <RechartsTooltip />
                                  <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="hsl(var(--primary))"
                                    dot={false}
                                    strokeWidth={2}
                                  />
                                </RechartsLine>
                              </ResponsiveContainer>
                            </div>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CollapsibleContent>
          </Collapsible>
        </>
      )}
    </PageWrapper>
  );
}

function MotorDetailPanel(props: {
  motor: string;
  byCode: Record<string, FormulaRow>;
  calcs: Record<string, CalcRow | null>;
  motorTrendMerged: { period: string; identificadas: number; remediadas: number; backlog: number }[];
  detailTrendLoading: boolean;
  onOpenManualSection: () => void;
}) {
  const { motor, byCode, calcs, motorTrendMerged, detailTrendLoading, onOpenManualSection } = props;
  const codes = suffixMotorCodes(motor);
  const sty = MOTOR_STYLE[motor] ?? { bar: 'bg-primary', label: 'text-primary' };
  const motorColor =
    motor === 'SAST'
      ? '#60a5fa'
      : motor === 'DAST'
        ? '#fb923c'
        : motor === 'SCA'
          ? '#34d399'
          : motor === 'CDS'
            ? '#fbbf24'
            : motor === 'MDA'
              ? '#a78bfa'
              : '#84cc16';

  const donutData = [
    { name: 'Críticas', value: 0, fill: '#f87171' },
    { name: 'Altas', value: 0, fill: '#fb923c' },
    { name: 'Medias', value: 0, fill: '#fbbf24' },
    { name: 'Bajas', value: 0, fill: '#94a3b8' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`h-8 w-1 rounded-full ${sty.bar}`} />
          <h2 className="text-lg font-semibold">Detalle {motor}</h2>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onOpenManualSection}>
          Capturar valor manual
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {codes.map((code) => {
          const row = byCode[code];
          const c = calcs[code];
          return (
            <Card key={code} className="border-border/80">
              <CardContent className="space-y-1 pt-4">
                <p className="font-mono text-[10px] text-muted-foreground">{code}</p>
                <p className="line-clamp-2 text-[11px] text-muted-foreground">{row?.nombre ?? '—'}</p>
                <p className="text-2xl font-bold tabular-nums">{formatMetric(c?.value)}</p>
                {c ? (
                  <Badge variant={c.status === 'green' ? 'success' : c.status === 'yellow' ? 'severity' : 'default'}>
                    {c.status}
                  </Badge>
                ) : null}
                <p className="text-[10px] italic text-muted-foreground">fórmula: {formulaSnippet(row)}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-border/80 lg:col-span-2">
          <CardContent className="space-y-2 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tendencia (identificadas / remediadas / backlog)
            </p>
            {detailTrendLoading ? (
              <p className="text-sm text-muted-foreground">Cargando…</p>
            ) : motorTrendMerged.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin serie o fórmulas ausentes para este motor.</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLine data={motorTrendMerged} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-white/10" />
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="identificadas" name="Identificadas" stroke="#f87171" dot={false} strokeWidth={2} />
                    <Line type="monotone" dataKey="remediadas" name="Remediadas/cerradas" stroke="#4ade80" dot={false} strokeWidth={2} />
                    <Line
                      type="monotone"
                      dataKey="backlog"
                      name="Backlog activo"
                      stroke={motorColor}
                      dot={false}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                    />
                  </RechartsLine>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="space-y-2 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Backlog por severidad</p>
            <p className="text-[11px] text-muted-foreground">
              Pendiente de indicadores dedicados por severidad; visualización placeholder.
            </p>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={62}>
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={d.fill} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-2 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">SLA por severidad</p>
          <p className="text-sm text-muted-foreground">
            Tabla detallada cuando el concentrado exponga conteos por severidad y SLA; use la configuración en{' '}
            <span className="font-mono text-xs">indicadores_formulas</span> como referencia de plazos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function PipelineDetailPanel(props: {
  kind: 'sast' | 'dast';
  calcs: Record<string, CalcRow | null>;
  pipelineTrendMerged: { period: string; aprobados: number; rechazados: number; pct: number }[];
  detailTrendLoading: boolean;
}) {
  const { kind, calcs, pipelineTrendMerged, detailTrendLoading } = props;
  const totalCode = kind === 'sast' ? 'PIPE-SAST-TOTAL' : 'PIPE-DAST-TOTAL';
  const title = kind === 'sast' ? 'Pipeline SAST' : 'Pipeline DAST';

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">{title}</h2>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total (tipo)', value: calcs[totalCode]?.value },
          { label: 'Total escaneos (global)', value: calcs['PIPE-TOTAL']?.value },
          { label: 'Aprobados', value: calcs['PIPE-APROB']?.value },
          { label: 'Rechazados', value: calcs['PIPE-RECH']?.value },
          { label: '% aprobación', value: calcs['PIPE-PCT-OK']?.value },
        ].map((k) => (
          <Card key={k.label} className="border-border/80">
            <CardContent className="pt-4 text-center">
              <p className="text-[10px] text-muted-foreground">{k.label}</p>
              <p className="text-xl font-bold tabular-nums">{formatMetric(k.value)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/80">
          <CardContent className="space-y-2 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Escaneos por mes (aprob. vs rech.)
            </p>
            {detailTrendLoading ? (
              <p className="text-sm text-muted-foreground">Cargando…</p>
            ) : pipelineTrendMerged.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipelineTrendMerged} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-white/10" />
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <RechartsTooltip />
                    <Bar dataKey="aprobados" name="Aprobados" stackId="a" fill="#4ade80" />
                    <Bar dataKey="rechazados" name="Rechazados" stackId="a" fill="#f87171" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="space-y-2 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">% aprobación (serie)</p>
            {detailTrendLoading ? (
              <p className="text-sm text-muted-foreground">Cargando…</p>
            ) : pipelineTrendMerged.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLine data={pipelineTrendMerged} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-white/10" />
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                    <RechartsTooltip />
                    <Line type="monotone" dataKey="pct" name="% OK" stroke="hsl(var(--primary))" dot={false} strokeWidth={2} />
                  </RechartsLine>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80">
        <CardContent className="space-y-2 pt-4">
          <p className="text-xs text-muted-foreground">
            Top CWE y desglose organizacional: requiere endpoints de agregación; placeholder según especificación.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
