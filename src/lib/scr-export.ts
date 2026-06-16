'use client';

import { toast } from 'sonner';

import { logger } from '@/lib/logger';

/** Misma base que `api` (vacío = mismo origen / rewrites Next). */
export function scrApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || '';
}

export function scrExportUrl(reviewId: string, format: 'json' | 'pdf'): string {
  return `${scrApiBaseUrl()}/api/v1/code_security_reviews/${reviewId}/export?format=${format}`;
}

export function scrCompareExportUrl(baseReviewId: string, targetReviewId: string): string {
  return `${scrApiBaseUrl()}/api/v1/code_security_reviews/compare/export?format=pdf&base_review_id=${baseReviewId}&target_review_id=${targetReviewId}`;
}

/** Descarga binaria (PDF) o JSON del endpoint de exportación SCR. */
export async function downloadScrExport(reviewId: string, format: 'json' | 'pdf'): Promise<boolean> {
  try {
    const res = await fetch(scrExportUrl(reviewId, format), { credentials: 'include' });
    if (!res.ok) {
      if (res.status === 404 && format === 'pdf') {
        toast.error(
          'El PDF no está disponible: el informe ejecutivo aún no se ha generado. Espera a que el escaneo finalice correctamente.',
        );
      } else if (res.status === 403) {
        toast.error('No tienes permiso para exportar este escaneo.');
      } else {
        toast.error(`No se pudo exportar (${res.status}).`);
      }
      return false;
    }
    const blob = await res.blob();
    const cd = res.headers.get('Content-Disposition');
    let filename = `csr-${reviewId.slice(0, 8)}.${format}`;
    const m = cd?.match(/filename="([^"]+)"/);
    if (m?.[1]) filename = m[1];
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    return true;
  } catch (error) {
    logger.error('scr.export.download_failed', { error: String(error), reviewId, format });
    toast.error('Error de red al exportar.');
    return false;
  }
}

export async function downloadScrComparePdf(baseReviewId: string, targetReviewId: string): Promise<boolean> {
  try {
    const res = await fetch(scrCompareExportUrl(baseReviewId, targetReviewId), { credentials: 'include' });
    if (!res.ok) {
      toast.error(`No se pudo generar la comparación PDF (${res.status}).`);
      return false;
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scr-compare-${baseReviewId.slice(0, 8)}-${targetReviewId.slice(0, 8)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
    return true;
  } catch (error) {
    logger.error('scr.export.compare_failed', { error: String(error) });
    toast.error('Error de red al exportar la comparación.');
    return false;
  }
}
