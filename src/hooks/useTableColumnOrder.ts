'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

/** Orden de columnas persistente en localStorage (complementa visibilidad). */
export function useTableColumnOrder<T extends string>(storageKey: string, defaultOrder: readonly T[]) {
  const [order, setOrder] = useState<T[]>([...defaultOrder]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const allowed = new Set(defaultOrder);
      const next = parsed.filter((x): x is T => typeof x === 'string' && allowed.has(x as T));
      const tail = defaultOrder.filter((c) => !next.includes(c));
      setOrder([...next, ...tail]);
    } catch {
      /* ignore */
    }
  }, [storageKey, defaultOrder]);

  const persist = useCallback(
    (cols: T[]) => {
      setOrder(cols);
      try {
        localStorage.setItem(storageKey, JSON.stringify(cols));
      } catch {
        /* quota */
      }
    },
    [storageKey],
  );

  const move = useCallback(
    (col: T, dir: -1 | 1) => {
      const i = order.indexOf(col);
      if (i < 0) return;
      const j = i + dir;
      if (j < 0 || j >= order.length) return;
      const next = [...order];
      [next[i], next[j]] = [next[j], next[i]];
      persist(next);
    },
    [order, persist],
  );

  const orderedKeys = useMemo(() => order, [order]);

  return { orderedKeys, move, resetOrder: () => persist([...defaultOrder]) };
}
