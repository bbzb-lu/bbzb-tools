import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

// Port von verify.js aus der alten Embed-Vorlage: jedes Embed in beiden SharePoint-Grössen
const alle = readdirSync('embeds', { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('_')).map((e) => e.name);
// breite Embeds (embed.json `breit`) haben eigenen Look und eigene Grössen, siehe unten
const breit = (id: string) => JSON.parse(readFileSync(`embeds/${id}/embed.json`, 'utf8')).breit === true;
const ids = alle.filter((id) => !breit(id));
const GROESSEN = [[480, 350], [350, 250]] as const;
const EXTERN = ['https://sudoku-api.vercel.app', 'https://stream.streambase.ch'];

/** Öffnet ein Embed offline (die zwei erlaubten fremden Hosts brechen ab) und sammelt Fehler. */
async function oeffne(page: Page, id: string, [w, h]: readonly [number, number]) {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(`JS: ${e.message}`));
  page.on('response', (r) => r.status() >= 400 && fehler.push(`${r.status()} ${r.url()}`));
  for (const host of EXTERN) await page.route(`${host}/**`, (r) => r.abort());
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`${id}/`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  return fehler;
}

/** Prüft die Pixel- und Grössenregeln auf dem gerade sichtbaren Bildschirm. */
async function regeln(page: Page) {
  return page.evaluate(() => {
    const d = document.documentElement;
    const weich = (s: string) => s !== 'none' && [...s.matchAll(/(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g)].some((m) => parseFloat(m[3]!) > 0);
    const alle = [...document.querySelectorAll<HTMLElement>('*')].filter((e) => e.getClientRects().length);
    return {
      scrollt: d.scrollWidth > d.clientWidth || d.scrollHeight > d.clientHeight,
      rawpixel: [...document.fonts].some((f) => /RawPixel/i.test(f.family) && f.status === 'loaded'),
      rund: alle.filter((e) => getComputedStyle(e).borderRadius.split(' ').some((r) => parseFloat(r) > 0)).map((e) => e.className || e.tagName),
      weich: alle.filter((e) => weich(getComputedStyle(e).boxShadow)).map((e) => e.className || e.tagName),
      schliessen: document.querySelectorAll('.titlebar-close').length,
    };
  });
}

for (const id of ids)
  for (const g of GROESSEN)
    test(`${id} ${g[0]} × ${g[1]}: kein Scrollen, RawPixel, eckig, harte Schatten, keine Fehler`, async ({ page }) => {
      const fehler = await oeffne(page, id, g);
      expect(await regeln(page)).toEqual({ scrollt: false, rawpixel: true, rund: [], weich: [], schliessen: 0 });
      expect(fehler).toEqual([]);
    });

for (const id of ids)
  test(`${id}: Titel-Schrift wächst mit der Grösse (clamp greift)`, async ({ page }) => {
    const groesse = async (g: readonly [number, number]) => {
      await oeffne(page, id, g);
      const titel = page.locator('.ts-title').first();
      return (await titel.count()) ? titel.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)) : null;
    };
    const [gross, klein] = [await groesse(GROESSEN[0]), await groesse(GROESSEN[1])];
    test.skip(gross === null, 'kein Titelbildschirm');
    expect(gross).toBeGreaterThan(klein!);
  });

test('Sudoku ohne Rätsel-API: Einzelspiel startet mit lokalem Rätsel', async ({ page }) => {
  const fehler = await oeffne(page, 'sudoku', GROESSEN[0]);
  await page.locator('#mode-single').click();
  await page.locator('#play-btn').click();
  await expect(page.locator('#game-screen')).toBeVisible({ timeout: 10_000 });
  expect(await page.locator('#board .cell.given').count()).toBeGreaterThan(17);
  expect(await regeln(page)).toMatchObject({ scrollt: false, rund: [], weich: [] });
  expect(fehler).toEqual([]);
});

test('Vier gewinnt gegen den Computer: ein Zug, der Computer antwortet', async ({ page }) => {
  const fehler = await oeffne(page, 'viergewinnt', GROESSEN[0]);
  await page.locator('#mode-cpu').click();
  await page.locator('#start-btn').click();
  await expect(page.locator('#game-screen')).toBeVisible();
  await page.locator('#board .cell').nth(3).click();
  await expect(page.locator('#board .disc')).toHaveCount(2, { timeout: 10_000 });
  expect(await regeln(page)).toMatchObject({ scrollt: false, rund: [], weich: [] });
  expect(fehler).toEqual([]);
});

test('Radio ohne Stream: Seite bleibt ohne Fehler', async ({ page }) => {
  const fehler = await oeffne(page, 'radio-player', GROESSEN[0]);
  await expect(page.locator('body')).toBeVisible();
  expect(fehler).toEqual([]);
});

// Volle Breite, Höhe fest (BREIT_HOEHE): von breit bis Handy ohne Scrollen, Karten ganz sichtbar in 4:3
for (const id of alle.filter(breit))
  for (const g of [[1400, 520], [900, 520], [600, 520], [350, 520]] as const)
    test(`${id} ${g[0]} × ${g[1]}: kein Scrollen, Karten ganz sichtbar in 4:3, keine Fehler`, async ({ page }) => {
      const fehler = await oeffne(page, id, g);
      const r = await page.evaluate(() => ({
        scrollt: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth,
        karten: [...document.querySelectorAll('.card')].map((k) => k.getBoundingClientRect()).map((b) => ({ drin: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, vier3: Math.abs(b.width / b.height - 4 / 3) < 0.02, breite: b.width })),
      }));
      expect(r.scrollt).toBe(false);
      expect(r.karten).toHaveLength(12);
      for (const k of r.karten) expect(k).toMatchObject({ drin: true, vier3: true });
      expect(Math.min(...r.karten.map((k) => k.breite))).toBeGreaterThan(80);
      expect(fehler).toEqual([]);
    });

test('Holz-Memory: Paar finden zeigt die Erklärung, Mischen setzt zurück', async ({ page }) => {
  const fehler = await oeffne(page, 'holz-memory', [900, 520]);
  const [a, b] = await page.locator('.card[data-id="zapfen"]').all();
  await a!.click();
  await b!.click();
  await expect(page.locator('#pairs')).toHaveText('1');
  await expect(page.locator('#info')).toContainText('Zapfen');
  await expect(page.locator('.card[data-id="zapfen"] .nr')).toHaveText(['1', '1']);
  await page.getByRole('button', { name: 'Neu mischen' }).click();
  await expect(page.locator('#pairs')).toHaveText('0');
  await expect(page.locator('.card.done')).toHaveCount(0);
  expect(fehler).toEqual([]);
});

test('Holz-Memory nach dem Sieg: Paare nummeriert, Klick auf eine Karte zeigt die Erklärung', async ({ page }) => {
  const fehler = await oeffne(page, 'holz-memory', [900, 520]);
  const ids = [...new Set(await page.locator('.card').evaluateAll((k) => k.map((e) => (e as HTMLElement).dataset.id!)))];
  for (const id of ids) for (const k of await page.locator(`.card[data-id="${id}"]`).all()) await k.click();
  await expect(page.locator('#info')).toContainText('Geschafft');
  await expect(page.locator('.nr')).toHaveCount(12);
  await page.locator('.card[data-id="kerve"]').first().click();
  await expect(page.locator('#info')).toContainText('Kerve');
  expect(fehler).toEqual([]);
});
