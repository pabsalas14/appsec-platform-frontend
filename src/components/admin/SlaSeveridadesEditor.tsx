'use client';

import { Input } from '@/components/ui/Input';

export type SlaSeveridadRow = {
  id: string;
  label: string;
  color?: string;
  sla_dias: number;
  cvss_min?: number;
  cvss_max?: number;
};

export function SlaSeveridadesEditor({
  rows,
  onChange,
}: {
  rows: SlaSeveridadRow[];
  onChange: (next: SlaSeveridadRow[]) => void;
}) {
  const patch = (index: number, partial: Partial<SlaSeveridadRow>) => {
    const next = rows.map((r, i) => (i === index ? { ...r, ...partial } : r));
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        SLA base por severidad (se usa cuando no hay fila en la matriz por motor). Rangos CVSS son orientativos para
        clasificación automática.
      </p>
      <div className="overflow-x-auto rounded-lg border border-white/[0.08]">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead className="bg-muted/40">
            <tr>
              <th className="p-2 font-medium">ID</th>
              <th className="p-2 font-medium">Etiqueta</th>
              <th className="p-2 font-medium">SLA (días)</th>
              <th className="p-2 font-medium text-muted-foreground">CVSS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.id} className="border-t border-white/[0.06]">
                <td className="p-2 font-mono text-muted-foreground">{row.id}</td>
                <td className="p-1">
                  <Input
                    className="h-8 border-white/[0.08] bg-background/80 text-xs"
                    value={row.label}
                    onChange={(e) => patch(i, { label: e.target.value })}
                  />
                </td>
                <td className="p-1 w-24">
                  <Input
                    type="number"
                    min={1}
                    max={3650}
                    className="h-8 border-white/[0.08] bg-background/80 font-mono text-xs"
                    value={row.sla_dias}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isFinite(n) && n > 0) patch(i, { sla_dias: Math.floor(n) });
                    }}
                  />
                </td>
                <td className="p-2 text-muted-foreground font-mono text-[10px]">
                  {row.cvss_min != null && row.cvss_max != null
                    ? `${row.cvss_min} – ${row.cvss_max}`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
