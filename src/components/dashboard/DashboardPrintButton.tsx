'use client';

import { Printer } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

type Props = {
  /** Título que aparecerá en el diálogo del navegador al guardar como PDF. */
  documentTitle?: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'icon' | 'xs';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass';
};

/**
 * Abre el diálogo de impresión del navegador (Guardar como PDF).
 * Requiere que el layout oculte sidebar/header en @media print (ver `globals.css` y layout dashboard).
 */
export function DashboardPrintButton({
  documentTitle,
  label = 'PDF / imprimir',
  className,
  size = 'sm',
  variant = 'outline',
}: Props) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn('print:hidden', className)}
      onClick={() => {
        if (documentTitle && typeof document !== 'undefined') {
          const prev = document.title;
          document.title = documentTitle;
          window.print();
          queueMicrotask(() => {
            document.title = prev;
          });
        } else {
          window.print();
        }
      }}
    >
      <Printer className="mr-2 h-4 w-4" aria-hidden />
      {label}
    </Button>
  );
}
