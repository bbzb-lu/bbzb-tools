import { expect, it } from 'vitest';
import { kiUrl } from './images';
import { kiKinds, kiPropsSchema, kiTones } from './schema';

it('jede Kombination aus Art, Fläche und Transparenz hat ein eigenes Bild', () => {
  const urls = kiKinds.flatMap((kind) => kiTones.flatMap((tone) => [false, true].map((transparent) => kiUrl({ kind, tone, transparent }))));
  expect(urls.every(Boolean)).toBe(true);
  expect(new Set(urls).size).toBe(12);
});

it('Schema lehnt unbekannte Arten ab', () => {
  expect(kiPropsSchema.safeParse({ kind: 'gemalt', tone: 'hell', transparent: false }).success).toBe(false);
});
