'use client';

import Link from 'next/link';
import { Loader2, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DashboardPrintButton } from '@/components/dashboard/DashboardPrintButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';
import { cn } from '@/lib/utils';
import { MastApplicationCard } from './components/MastApplicationCard';
import { MastDetailPanel } from './components/MastDetailPanel';
import { useAplicacionMovils } from '@/hooks/useAplicacionMovils';
import { useEjecucionMASTs } from '@/hooks/useEjecucionMASTs';
import { useHallazgoMASTs } from '@/hooks/useHallazgoMASTs';
import type { AplicacionMovil } from '@/lib/schemas/aplicacion_movil.schema';

export default function MastDashboardPage() {
  const { data: apps, isLoading: loadingApps } = useAplicacionMovils();
  const { data: ejecuciones, isLoading: loadingEj } = useEjecucionMASTs();
  const { data: hallazgos, isLoading: loadingHall } = useHallazgoMASTs();
  const [selected, setSelected] = useState<AplicacionMovil | null>(null);

  const byApp = useMemo(() => {
    const ejs = ejecuciones ?? [];
    const hjs = hallazgos ?? [];
    const ejByApp = new Map<string, typeof ejs>();
    for (const e of ejs) {
      const k = e.aplicacion_movil_id;
      if (!ejByApp.has(k)) ejByApp.set(k, []);
      ejByApp.get(k)!.push(e);
    }
    const ejIds = new Set(ejs.map((x) => x.id));
    const hallByEj = new Map<string, typeof hjs>();
    for (const h of hjs) {
      if (!ejIds.has(h.ejecucion_mast_id)) continue;
      const k = h.ejecucion_mast_id;
      if (!hallByEj.has(k)) hallByEj.set(k, []);
      hallByEj.get(k)!.push(h);
    }
    return { ejByApp, hallByEj };
  }, [ejecuciones, hallazgos]);

  const loading = loadingApps || loadingEj || loadingHall;
  const appList = apps ?? [];

  const selectedExecutions = selected
    ? byApp.ejByApp.get(selected.id) ?? []
    : [];
  const selectedFindings = selected
    ? selectedExecutions.flatMap((e) => byApp.hallByEj.get(e.id) ?? [])
    : [];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">MAST</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            <span className="font-medium text-foreground/90">Mobile Application Security Testing</span>
            {' — '}
            Vista por aplicación, ejecuciones y hallazgos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/ejecucion_masts"
            className={cn(
              'inline-flex items-center justify-center font-medium transition-all duration-200',
              'border border-white/[0.1] bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20',
              'text-sm py-1.5 px-3 rounded-lg',
            )}
          >
            Ejecuciones
          </Link>
          <Link
            href="/hallazgo_masts"
            className={cn(
              'inline-flex items-center justify-center font-medium transition-all duration-200',
              'border border-white/[0.1] bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20',
              'text-sm py-1.5 px-3 rounded-lg',
            )}
          >
            Hallazgos
          </Link>
          <Link
            href="/aplicacion_movils"
            className={cn(
              'inline-flex items-center justify-center font-medium transition-all duration-200',
              'border border-white/[0.1] bg-white/[0.03] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/20',
              'text-sm py-1.5 px-3 rounded-lg',
            )}
          >
            Aplicaciones
          </Link>
          <DashboardPrintButton
            documentTitle="AppSec — Dashboard MAST"
            label="PDF / imprimir"
            variant="outline"
            size="sm"
            className="border-white/[0.1] bg-white/[0.03]"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Smartphone className="h-5 w-5" />
            Aplicaciones
          </CardTitle>
          <CardDescription>
            Selecciona una tarjeta para ver detalle (hallazgos por severidad, ejecuciones y score).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : appList.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              Sin aplicaciones registradas. Crea una en Inventario → Aplicaciones móviles.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {appList.map((app) => {
                const executions = byApp.ejByApp.get(app.id) ?? [];
                const findings = executions.flatMap((e) => byApp.hallByEj.get(e.id) ?? []);
                return (
                  <MastApplicationCard
                    key={app.id}
                    app={app}
                    executions={executions}
                    findings={findings}
                    selected={selected?.id === app.id}
                    onClick={() => setSelected(app)}
                  />
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <MastDetailPanel
        app={selected}
        executions={selectedExecutions}
        findings={selectedFindings}
        isLoading={false}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
