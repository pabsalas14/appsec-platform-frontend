/**
 * Normaliza pasos de remediación: el backend/Fiscal suele persistir `string[]`,
 * mientras que la UI también acepta objetos `{ orden, paso }`.
 */

export type NormalizedRemediationStep = { orden: number; paso: string };

export function normalizeRemediationSteps(raw: unknown): NormalizedRemediationStep[] {
  if (!Array.isArray(raw)) return [];
  const steps: NormalizedRemediationStep[] = [];
  for (const item of raw) {
    let paso = '';
    if (typeof item === 'string') {
      paso = item.trim();
    } else if (item !== null && typeof item === 'object') {
      const o = item as Record<string, unknown>;
      paso = String(o.paso ?? o.text ?? o.descripcion ?? o.step ?? '').trim();
    }
    if (paso) {
      steps.push({ orden: steps.length + 1, paso });
    }
  }
  return steps;
}

/**
 * Parte la narrativa en bloques legibles (párrafos o frases largas).
 */
export function splitNarrativaParagraphs(text: string | null | undefined): string[] {
  if (!text?.trim()) return [];
  const normalized = text.replace(/\r\n/g, '\n').trim();

  const byBlank = normalized
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (byBlank.length > 1) return byBlank;

  const single = byBlank[0] ?? normalized;
  if (single.length <= 560) return [single];

  const chunks: string[] = [];
  let buf = '';
  const sentences = single.split(/(?<=[.!?])\s+/).filter(Boolean);
  for (const s of sentences) {
    const next = buf ? `${buf} ${s}` : s;
    if (next.length > 360 && buf) {
      chunks.push(buf.trim());
      buf = s;
    } else {
      buf = next;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks.length ? chunks : [single];
}
