'use client';

import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';

type BulkActionBarProps = {
  open: boolean;
  selectedCount: number;
  onClear: () => void;
  children: ReactNode;
};

/** Barra fija inferior reutilizable para acciones masivas en tablas (patrón §13). */
export function BulkActionBar({ open, selectedCount, onClear, children }: BulkActionBarProps) {
  if (!open || selectedCount <= 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 px-4 py-3 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium">
          {selectedCount} seleccionado{selectedCount === 1 ? '' : 's'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {children}
          <Button type="button" size="sm" variant="ghost" onClick={onClear}>
            Limpiar selección
          </Button>
        </div>
      </div>
    </div>
  );
}
