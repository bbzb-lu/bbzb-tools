import { loadUrlImage } from '../../../canvas/images';
import type { KiProps } from './schema';

// Gebündelte Labels der Schule (Medienbibliothek, Dezember 2026), auf 400 px Höhe verkleinert.
const files = import.meta.glob('../../../../brand/ki/*.png', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

/** URL des Bilds für diese Props; undefined, wenn die Datei fehlt. */
export function kiUrl(p: KiProps): string | undefined {
  return files[`../../../../brand/ki/${p.kind}-${p.tone}${p.transparent ? '-transparent' : ''}.png`];
}

/** Seitenverhältnis des Bilds für diese Props (Kreis fast quadratisch, Labels breit). */
export async function kiRatio(p: KiProps): Promise<number> {
  const url = kiUrl(p);
  if (!url) throw new Error('KI-Bild fehlt');
  const img = await loadUrlImage(url);
  return img.naturalWidth / img.naturalHeight;
}
