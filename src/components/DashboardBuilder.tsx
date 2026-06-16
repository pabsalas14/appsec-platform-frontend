'use client';

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import GridLayout from 'react-grid-layout';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { logger } from '@/lib/logger';
import { apiClient } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Save,
  Eye,
  EyeOff,
  Trash2,
  LayoutGrid,
  BarChart2,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Gauge,
  Grid3x3,
  Table2,
  Activity,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Dashboard, DashboardUpdate, type Widget, type WidgetConfig } from '@/schemas/dashboard-schema';
import { useUpdateDashboard } from '@/hooks/useDashboard';
import { cn } from '@/lib/utils';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

interface DashboardBuilderProps {
  dashboard: Dashboard;
  onSave?: () => void;
  className?: string;
}

/** Catálogo AppSec: 7 tipos (grid 12 col, datos + drill-down). */
const WIDGET_CATALOG: {
  type: Widget['type'];
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: 'kpi_card', label: 'KPI', description: 'Métrica destacada', icon: Activity },
  { type: 'bar_chart', label: 'Barras', description: 'Comparar categorías', icon: BarChart2 },
  { type: 'line_chart', label: 'Línea', description: 'Tendencia temporal', icon: LineChartIcon },
  { type: 'donut_gauge', label: 'Donut', description: 'Proporciones', icon: PieChartIcon },
  { type: 'gauge_chart', label: 'Gauge', description: 'Progreso vs meta', icon: Gauge },
  { type: 'heatmap', label: 'Heatmap', description: 'Mapa de calor', icon: Grid3x3 },
  { type: 'data_table', label: 'Tabla', description: 'Filas y columnas', icon: Table2 },
];

const BASE_TABLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'tasks', label: 'tasks — Tareas' },
  { value: 'service_releases', label: 'service_releases' },
  { value: 'projects', label: 'projects' },
  { value: 'users', label: 'users' },
  { value: 'pipeline_releases', label: 'pipeline_releases' },
  { value: 'audit_logs', label: 'audit_logs' },
  { value: 'code_security_findings', label: 'code_security_findings' },
];

function defaultSizeForType(type: Widget['type']): { w: number; h: number; minW: number; minH: number } {
  switch (type) {
    case 'kpi_card':
      return { w: 3, h: 2, minW: 2, minH: 2 };
    case 'data_table':
    case 'heatmap':
      return { w: 6, h: 4, minW: 4, minH: 3 };
    default:
      return { w: 4, h: 3, minW: 2, minH: 2 };
  }
}

function buildQueryConfig(dataSource: string): Record<string, unknown> {
  return { base_table: dataSource, limit: 50 };
}

interface LayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
  minW?: number;
  minH?: number;
}

type ExecutePreview = {
  rows: Record<string, unknown>[];
  meta?: { count?: number };
  error?: string;
};

function WidgetCanvasPreview({
  widget,
  preview,
}: {
  widget: Widget;
  preview?: ExecutePreview;
}) {
  const rows = preview?.rows ?? [];
  const count = preview?.meta?.count ?? rows.length;
  const err = preview?.error;

  if (err) {
    return (
      <p className="text-xs text-destructive line-clamp-3" title={err}>
        {err}
      </p>
    );
  }

  const chartKeys =
    rows.length > 0 && typeof rows[0] === 'object' && rows[0]
      ? Object.keys(rows[0] as object).filter((k) => {
          const v = (rows[0] as Record<string, unknown>)[k];
          return typeof v === 'number';
        })
      : [];
  const labelKey =
    rows.length > 0 && typeof rows[0] === 'object' && rows[0]
      ? Object.keys(rows[0] as object).find((k) => {
          const v = (rows[0] as Record<string, unknown>)[k];
          return typeof v === 'string' || v instanceof String;
        }) ?? chartKeys[0]
      : 'x';

  const chartData = rows.slice(0, 12).map((row, i) => {
    const r = row as Record<string, unknown>;
    const name = String(r[labelKey] ?? r.id ?? i);
    const yKey = chartKeys[0] ?? 'value';
    const v = r[yKey];
    const value = typeof v === 'number' ? v : Number(v) || 0;
    return { name: name.slice(0, 12), value };
  });

  switch (widget.type) {
    case 'kpi_card':
      return (
        <div className="flex flex-col justify-center h-full min-h-[72px]">
          <span className="text-3xl font-semibold tabular-nums">{count}</span>
          <span className="text-xs text-muted-foreground">filas (vista previa)</span>
        </div>
      );
    case 'bar_chart':
      return chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%" minHeight={100}>
          <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} width={32} />
            <Tooltip />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="hsl(var(--primary))" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-xs text-muted-foreground">Ejecuta datos de prueba en el inspector</p>
      );
    case 'line_chart':
      return chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%" minHeight={100}>
          <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} width={32} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p className="text-xs text-muted-foreground">Ejecuta datos de prueba en el inspector</p>
      );
    case 'donut_gauge': {
      const pie =
        chartData.length > 0
          ? chartData.map((d, i) => ({ ...d, fill: `hsl(var(--chart-${(i % 5) + 1}))` }))
          : [
              { name: 'A', value: 40, fill: 'hsl(var(--chart-1))' },
              { name: 'B', value: 35, fill: 'hsl(var(--chart-2))' },
              { name: 'C', value: 25, fill: 'hsl(var(--chart-3))' },
            ];
      return (
        <ResponsiveContainer width="100%" height="100%" minHeight={100}>
          <PieChart>
            <Pie data={pie} dataKey="value" nameKey="name" innerRadius={28} outerRadius={48} paddingAngle={2}>
              {pie.map((entry, index) => (
                <Cell key={entry.name} fill={'fill' in entry && typeof entry.fill === 'string' ? entry.fill : `hsl(var(--chart-${index + 1}))`} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      );
    }
    case 'gauge_chart':
      return (
        <div className="flex flex-col items-center justify-center h-full gap-1">
          <Gauge className="h-10 w-10 text-muted-foreground" />
          <span className="text-lg font-medium">{count ? `${Math.min(100, count)}%` : '—'}</span>
        </div>
      );
    case 'heatmap':
      return (
        <div className="grid grid-cols-6 gap-0.5 h-full min-h-[80px]">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="rounded-sm"
              style={{
                background: `color-mix(in oklch, hsl(var(--primary)) ${20 + (i * 3) % 60}%, transparent)`,
                minHeight: 10,
              }}
            />
          ))}
        </div>
      );
    case 'data_table':
      return rows.length > 0 ? (
        <div className="overflow-auto max-h-[140px] text-[10px]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                {Object.keys(rows[0] as object)
                  .slice(0, 5)
                  .map((k) => (
                    <th key={k} className="text-left p-1 font-medium">
                      {k}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 5).map((row, ri) => (
                <tr key={ri} className="border-b border-border/50">
                  {Object.values(row as Record<string, unknown>)
                    .slice(0, 5)
                    .map((cell, ci) => (
                      <td key={ci} className="p-1 truncate max-w-[80px]">
                        {String(cell)}
                      </td>
                    ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Sin filas — ejecuta prueba en inspector</p>
      );
    default:
      return <p className="text-xs text-muted-foreground">{widget.type}</p>;
  }
}

export const DashboardBuilder: React.FC<DashboardBuilderProps> = ({
  dashboard,
  onSave,
  className,
}) => {
  const [name, setName] = useState(dashboard.nombre);
  const [description, setDescription] = useState(dashboard.descripcion || '');
  const [layout, setLayout] = useState(dashboard.layout_json);
  const [previewMode, setPreviewMode] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [previewByWidget, setPreviewByWidget] = useState<Record<string, ExecutePreview>>({});
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const [gridWidth, setGridWidth] = useState(1200);

  const updateMutation = useUpdateDashboard(dashboard.id!);

  const validateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiClient.post('/admin/query-builder/validate', body);
      return res.data.data as { valid: boolean; errors: string[]; warnings: string[] };
    },
  });

  const executeMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await apiClient.post('/admin/query-builder/execute', body, {
        params: { max_rows: 80, timeout_seconds: 20 },
      });
      return res.data.data as { rows: Record<string, unknown>[]; meta?: { count?: number }; error?: string };
    },
  });

  useEffect(() => {
    const el = gridWrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setGridWidth(Math.max(320, el.offsetWidth)));
    ro.observe(el);
    setGridWidth(Math.max(320, el.offsetWidth));
    return () => ro.disconnect();
  }, []);

  const selectedWidget = useMemo(
    () => layout.widgets.find((w) => w.id === selectedWidgetId) ?? null,
    [layout.widgets, selectedWidgetId],
  );

  const tableSelectOptions = useMemo(() => {
    const opts = [...BASE_TABLE_OPTIONS];
    if (selectedWidget && !opts.some((o) => o.value === selectedWidget.config.dataSource)) {
      opts.push({
        value: selectedWidget.config.dataSource,
        label: `${selectedWidget.config.dataSource} (actual)`,
      });
    }
    return opts;
  }, [selectedWidget]);

  const handleLayoutChange = useCallback((newLayout: LayoutItem[]) => {
    if (previewMode) return;
    setLayout((prev) => ({
      ...prev,
      widgets: prev.widgets.map((widget) => {
        const newPos = newLayout.find((l) => l.i === widget.id);
        if (newPos) {
          return {
            ...widget,
            layout: {
              x: newPos.x,
              y: newPos.y,
              w: newPos.w,
              h: newPos.h,
              minW: widget.layout.minW,
              minH: widget.layout.minH,
            },
          };
        }
        return widget;
      }),
    }));
    setIsDirty(true);
  }, [previewMode]);

  const addWidgetOfType = useCallback(
    (type: Widget['type']) => {
      const { w, h, minW, minH } = defaultSizeForType(type);
      const id = `widget-${Date.now()}`;
      const newWidget: Widget = {
        id,
        type,
        layout: { x: 0, y: layout.widgets.length * 2, w, h, minW, minH },
        config: {
          title: `Nuevo ${WIDGET_CATALOG.find((c) => c.type === type)?.label ?? type}`,
          dataSource: 'tasks',
        },
        visible: true,
      };
      setLayout((prev) => ({
        ...prev,
        widgets: [...prev.widgets, newWidget],
      }));
      setSelectedWidgetId(id);
      setIsDirty(true);
    },
    [layout.widgets.length],
  );

  const handleRemoveWidget = useCallback(
    (widgetId: string) => {
      setLayout((prev) => ({
        ...prev,
        widgets: prev.widgets.filter((w) => w.id !== widgetId),
      }));
      setPreviewByWidget((prev) => {
        const next = { ...prev };
        delete next[widgetId];
        return next;
      });
      setSelectedWidgetId((cur) => (cur === widgetId ? null : cur));
      setIsDirty(true);
    },
    [],
  );

  const patchSelectedConfig = useCallback(
    (partial: Partial<WidgetConfig>) => {
      if (!selectedWidgetId) return;
      setLayout((prev) => ({
        ...prev,
        widgets: prev.widgets.map((w) =>
          w.id === selectedWidgetId ? { ...w, config: { ...w.config, ...partial } } : w,
        ),
      }));
      setIsDirty(true);
    },
    [selectedWidgetId],
  );

  const handleSave = useCallback(async () => {
    try {
      const data: DashboardUpdate = {
        nombre: name,
        descripcion: description || undefined,
        layout_json: layout,
      };
      await updateMutation.mutateAsync(data);
      setIsDirty(false);
      onSave?.();
    } catch (error) {
      logger.error('dashboard.builder.save_failed', { error: String(error) });
    }
  }, [name, description, layout, updateMutation, onSave]);

  const onValidateQuery = useCallback(() => {
    if (!selectedWidget) return;
    validateMutation.mutate(buildQueryConfig(selectedWidget.config.dataSource));
  }, [selectedWidget, validateMutation]);

  const onExecutePreview = useCallback(() => {
    if (!selectedWidget) return;
    executeMutation.mutate(buildQueryConfig(selectedWidget.config.dataSource), {
      onSuccess: (data) => {
        setPreviewByWidget((prev) => ({
          ...prev,
          [selectedWidget.id]: {
            rows: data.rows ?? [],
            meta: data.meta,
            error: data.error,
          },
        }));
      },
      onError: (e: Error) => {
        setPreviewByWidget((prev) => ({
          ...prev,
          [selectedWidget.id]: { rows: [], error: e.message },
        }));
      },
    });
  }, [selectedWidget, executeMutation]);

  const layoutArray: LayoutItem[] = layout.widgets.map((widget) => ({
    i: widget.id,
    x: widget.layout.x,
    y: widget.layout.y,
    w: widget.layout.w,
    h: widget.layout.h,
    minW: widget.layout.minW,
    minH: widget.layout.minH,
  }));

  const cols = layout.grid.cols ?? 12;

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex-1 min-w-0">
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setIsDirty(true);
            }}
            placeholder="Nombre del dashboard"
            className="text-2xl font-bold h-10 mb-2"
            disabled={previewMode}
          />
          <Input
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setIsDirty(true);
            }}
            placeholder="Descripción (opcional)"
            disabled={previewMode}
            className="text-sm"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant={previewMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPreviewMode(!previewMode)}
            className="gap-2"
          >
            {previewMode ? (
              <>
                <EyeOff className="h-4 w-4" />
                Editar
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                Vista previa
              </>
            )}
          </Button>
          <Button onClick={handleSave} disabled={!isDirty || updateMutation.isPending} className="gap-2">
            <Save className="h-4 w-4" />
            Guardar
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 min-h-[560px]">
        {/* Catálogo */}
        <aside className="w-full lg:w-56 shrink-0 border rounded-lg bg-muted/20">
          <div className="p-3 border-b flex items-center gap-2">
            <LayoutGrid className="h-4 w-4" />
            <span className="text-sm font-medium">Widgets</span>
          </div>
          <ScrollArea className="h-[240px] lg:h-[520px]">
            <div className="p-2 space-y-1">
              {WIDGET_CATALOG.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  disabled={previewMode}
                  onClick={() => addWidgetOfType(item.type)}
                  className={cn(
                    'w-full text-left rounded-md border border-transparent px-2 py-2 text-sm transition-colors',
                    'hover:bg-accent hover:border-border',
                    'disabled:opacity-50 disabled:pointer-events-none',
                  )}
                >
                  <div className="flex items-start gap-2">
                    <item.icon className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Lienzo */}
        <div ref={gridWrapRef} className="flex-1 min-w-0 border rounded-lg bg-muted/30 p-3 overflow-auto">
          {layout.widgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground text-sm">
              <p>Añade widgets desde el catálogo izquierdo.</p>
              <p className="text-xs mt-1">Grid de {cols} columnas · arrastra y redimensiona en modo edición</p>
            </div>
          ) : (
            <GridLayout
              className="min-h-[400px]"
              layout={layoutArray}
              onLayoutChange={handleLayoutChange}
              cols={cols}
              rowHeight={layout.grid.rowHeight}
              width={gridWidth}
              isDraggable={!previewMode}
              isResizable={!previewMode}
              compactType={
                layout.grid.compactType === 'both'
                  ? 'vertical'
                  : (layout.grid.compactType as 'vertical' | 'horizontal' | null)
              }
              preventCollision={false}
              useCSSTransforms={true}
            >
              {layout.widgets.map((widget) => {
                const isSel = selectedWidgetId === widget.id;
                const preview = previewByWidget[widget.id];
                return (
                  <div
                    key={widget.id}
                    className={cn(
                      'rounded-lg border bg-background p-2 shadow-sm transition-shadow',
                      isSel && !previewMode ? 'ring-2 ring-primary' : 'hover:shadow-md',
                    )}
                    role="presentation"
                    onClick={() => !previewMode && setSelectedWidgetId(widget.id)}
                  >
                    <Card className="h-full border-0 shadow-none flex flex-col">
                      <CardHeader className="p-2 pb-1">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-sm truncate">{widget.config.title}</CardTitle>
                          {!previewMode && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 -m-1 shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveWidget(widget.id);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {widget.type} · {widget.config.dataSource}
                        </p>
                      </CardHeader>
                      <CardContent className="p-2 pt-0 flex-1 min-h-0 flex flex-col">
                        <WidgetCanvasPreview widget={widget} preview={preview} />
                        {previewMode && widget.config.drillDownHref?.startsWith('/') && (
                          <Link
                            href={widget.config.drillDownHref}
                            className="text-xs text-primary mt-2 inline-flex"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Ir al detalle →
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </GridLayout>
          )}
        </div>

        {/* Inspector */}
        <aside className="w-full lg:w-80 shrink-0 border rounded-lg bg-card flex flex-col max-h-[560px]">
          <div className="p-3 border-b">
            <span className="text-sm font-medium">Configuración</span>
            <p className="text-xs text-muted-foreground mt-0.5">Datos, consulta y drill-down</p>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-4">
              {!selectedWidget || previewMode ? (
                <p className="text-sm text-muted-foreground">
                  {previewMode
                    ? 'Sal de vista previa para editar propiedades.'
                    : 'Selecciona un widget en el lienzo.'}
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wb-title">Título</Label>
                    <Input
                      id="wb-title"
                      value={selectedWidget.config.title}
                      onChange={(e) => patchSelectedConfig({ title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Select
                      label="Tabla origen (base_table)"
                      options={tableSelectOptions}
                      value={selectedWidget.config.dataSource}
                      onChange={(e) => patchSelectedConfig({ dataSource: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wb-metric">Métrica / campo (opcional)</Label>
                    <Input
                      id="wb-metric"
                      placeholder="count, severity, …"
                      value={selectedWidget.config.metric ?? ''}
                      onChange={(e) => patchSelectedConfig({ metric: e.target.value || undefined })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wb-drill">Drill-down (ruta)</Label>
                    <Input
                      id="wb-drill"
                      placeholder="/tasks o URL"
                      value={selectedWidget.config.drillDownHref ?? ''}
                      onChange={(e) => patchSelectedConfig({ drillDownHref: e.target.value || undefined })}
                    />
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Query Builder</span>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={onValidateQuery}
                        disabled={validateMutation.isPending}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Validar
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="gap-1"
                        onClick={onExecutePreview}
                        disabled={executeMutation.isPending}
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        Datos de prueba
                      </Button>
                    </div>
                    {validateMutation.isSuccess && validateMutation.data && (
                      <Alert variant={validateMutation.data.valid ? 'default' : 'destructive'} className="py-2">
                        {validateMutation.data.valid ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <AlertTitle className="text-xs">{validateMutation.data.valid ? 'Válido' : 'Inválido'}</AlertTitle>
                        <AlertDescription className="text-xs space-y-1">
                          {validateMutation.data.errors?.length ? (
                            <ul className="list-disc pl-4">
                              {validateMutation.data.errors.map((x) => (
                                <li key={x}>{x}</li>
                              ))}
                            </ul>
                          ) : null}
                          {validateMutation.data.warnings?.length ? (
                            <p className="text-muted-foreground">{validateMutation.data.warnings.join(' · ')}</p>
                          ) : null}
                        </AlertDescription>
                      </Alert>
                    )}
                    {executeMutation.isError && (
                      <Alert variant="destructive" className="py-2">
                        <AlertDescription className="text-xs">{String(executeMutation.error)}</AlertDescription>
                      </Alert>
                    )}
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
};
