'use client';

import Link from 'next/link';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS: Record<string, string> = {
  Critica: '#f43f5e',
  Alta: '#fb923c',
  Media: '#eab308',
  Baja: '#22c55e',
  Informativa: '#64748b',
};

export function ExecutiveSeverityDonut({
  rows,
  hrefForSeverity,
}: {
  rows: Array<{ severity: string; count: number }>;
  hrefForSeverity: (sev: string) => string;
}) {
  const data = rows.filter((r) => r.count > 0);
  if (data.length === 0) {
    return <p className="py-6 text-center text-xs text-slate-500">Sin hallazgos abiertos.</p>;
  }
  return (
    <div className="space-y-3">
      <div className="h-[200px] w-full">
        <ResponsiveContainer>
          <PieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(34, 211, 238, 0.25)',
                borderRadius: 8,
              }}
            />
            <Pie
              data={data}
              dataKey="count"
              nameKey="severity"
              innerRadius={48}
              outerRadius={78}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.severity}
                  fill={COLORS[entry.severity] ?? '#94a3b8'}
                  className="cursor-pointer"
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid grid-cols-2 gap-1.5 text-[11px]">
        {data.map((r) => (
          <li key={r.severity}>
            <Link
              href={hrefForSeverity(r.severity)}
              className="flex items-center justify-between rounded-md border border-slate-700/60 bg-slate-900/40 px-2 py-1 hover:bg-slate-800/60"
            >
              <span className="text-slate-300">{r.severity}</span>
              <span className="font-mono text-slate-100">{r.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
