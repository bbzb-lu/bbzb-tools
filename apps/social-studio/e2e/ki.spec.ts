import { expect, test, type Page } from '@playwright/test';
import { kiLabel } from '../src/tokens';
import { elements, exportPng, newProject } from './fixtures';

const library = (page: Page) => page.getByRole('complementary', { name: 'Bibliothek' });
const ki = async (page: Page) => (await elements(page))[0]!;

test('KI-Deklaration aus den Tags: Label einfügen, Art, Fläche und Transparenz wechseln, Seitenverhältnis bleibt, Export läuft', async ({ page }) => {
  await newProject(page, 'Post 4:5');
  await library(page).getByRole('tab', { name: 'Tags' }).click();
  await library(page).getByRole('button', { name: 'KI', exact: true }).click();
  await expect.poll(() => elements(page)).toHaveLength(1);
  const el = await ki(page);
  expect(el).toMatchObject({ type: 'ki', height: kiLabel.height, props: { kind: 'generiert', tone: 'dunkel', transparent: false } });
  expect(el.width / el.height).toBeCloseTo(6608 / 1437, 1); // Label, nicht verzerrt
  const cx = el.x + el.width / 2;

  await page.getByLabel('Art', { exact: true }).selectOption('kreis');
  await expect.poll(async () => (await ki(page)).props).toMatchObject({ kind: 'kreis' });
  const kreis = await ki(page);
  expect(kreis.width / kreis.height).toBeCloseTo(1465 / 1437, 1);
  expect(kreis.height).toBe(kiLabel.height);
  expect(kreis.x + kreis.width / 2).toBeCloseTo(cx, 5); // Mitte bleibt

  await page.getByRole('radio', { name: 'Hell' }).click({ force: true }); // wechselt erst nach dem Laden des Bilds, check() wäre zu ungeduldig
  await expect.poll(async () => (await ki(page)).props).toMatchObject({ tone: 'hell' });
  await page.getByRole('switch', { name: /Transparent/ }).click();
  await expect.poll(async () => (await ki(page)).props).toEqual({ kind: 'kreis', tone: 'hell', transparent: true });

  // Ein Undo-Schritt je Wahl
  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await ki(page)).props).toEqual({ kind: 'kreis', tone: 'hell', transparent: false });

  const [png] = await exportPng(page);
  expect(png!.width).toBe(1080);
});
