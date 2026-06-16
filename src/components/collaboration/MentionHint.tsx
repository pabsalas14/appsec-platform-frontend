'use client';

import { AtSign } from 'lucide-react';

import { cn } from '@/lib/utils';

/** Ayuda compacta para bitácoras colaborativas (ADR notificación vía `mention_service` en backend). */
export function MentionHint({ className }: { className?: string }) {
  return (
    <p
      className={cn('flex items-start gap-2 text-xs text-muted-foreground', className)}
    >
      <AtSign className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70" />
      <span>
        Menciona con <kbd className="rounded border px-1 font-mono text-[10px]">@usuario</kbd> si tu organización
        tiene notificaciones habilitadas; el texto sigue siendo plano.
      </span>
    </p>
  );
}
