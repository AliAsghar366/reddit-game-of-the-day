// Browser playthrough of all 30 days against the local harness (npm run local must be running).
// It uses only the visible UI: the strata dial, the Lens, the evidence cards and every puzzle
// input. Answers come from the server content so the script can play perfectly.
// Usage: npm run e2e  (BASE=http://localhost:5178 DAYS=30 SHOTS=screens)
import { mkdirSync } from 'node:fs';
import { chromium, type Locator, type Page } from 'playwright';
import { activePuzzles, getLevel, TOTAL_DAYS } from '../src/server/content';
import type { CaseState } from '../src/shared/types';

const BASE = process.env.BASE ?? 'http://localhost:5178';
const DAYS = Number(process.env.DAYS ?? TOTAL_DAYS);
const SHOTS = process.env.SHOTS ?? 'test-results/screens';
const USER = `e2e${Date.now() % 100000}`;
const CHOICES: Record<string, string> = { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL' };
mkdirSync(SHOTS, { recursive: true });

const caseState = async (page: Page): Promise<CaseState> =>
  page.evaluate(async (u) => (await (await fetch('/api/case', { headers: { 'x-al-dev-user': u } })).json()).data.caseState, USER);

const closeDialogs = async (page: Page) => {
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible())) return;
    await d.getByRole('button').first().click();
  }
};

const recordTraces = async (page: Page, day: number) => {
  const level = getLevel(day)!;
  const svg = page.locator('svg.scene');
  for (const t of level.traces) {
    const label = level.strata.find((s) => s.id === t.stratum)!.label;
    await page.getByRole('radio', { name: label, exact: true }).click();
    await svg.scrollIntoViewIfNeeded();
    const box = (await svg.boundingBox())!;
    await page.mouse.move(box.x + (t.x / 100) * box.width, box.y + (t.y / 100) * box.height);
    await page.getByRole('button', { name: 'Record trace' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Add to evidence' }).click();
  }
};

const answerPuzzle = async (page: Page, initial: Locator, day: number, pid: string, cs: CaseState) => {
  let box = initial;
  const p = activePuzzles(getLevel(day)!, cs).find((x) => x.id === pid)!;
  const a = p.solution.accept[0] ?? [];
  const cfg = p.config;
  const level = getLevel(day)!;
  switch (cfg.type) {
    case 'DIAL':
      for (const id of a) await box.getByRole('button', { name: level.strata.find((s) => s.id === id)!.label, exact: true }).click();
      break;
    case 'RECON':
      for (let i = 0; i < a.length; i++) await box.getByLabel(`Blank ${i + 1}`, { exact: true }).selectOption(a[i]!);
      break;
    case 'CONTRA':
    case 'DIALOGUE':
      if (cfg.type === 'DIALOGUE' && cfg.c.lineOptions) await box.getByRole('button', { name: a[0]!, exact: true }).click();
      else
        for (const id of a) {
          if (id === 'NONE') await box.getByRole('button', { name: /Nothing disproves/ }).click();
          else {
            const c = [...level.cards, ...level.copies.map((x) => ({ id: x }))].find((k) => k.id === id) as { title?: string } | undefined;
            const title = c?.title ?? (await page.evaluate(async ([d, cid, u]) => {
              const r = await (await fetch(`/api/level/${d}`, { headers: { 'x-al-dev-user': u! } })).json();
              return r.data.level.cards.find((k: { id: string }) => k.id === cid).title as string;
            }, [String(day), id, USER]));
            await box.locator('button.card').filter({ has: page.locator('b', { hasText: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) }).first().click();
          }
        }
      break;
    case 'SEQ': {
      const order = cfg.c.items.map((i) => i.id);
      for (let target = 0; target < a.length; target++) {
        let at = order.indexOf(a[target]!);
        const label = cfg.c.items.find((i) => i.id === a[target])!.label;
        while (at > target) {
          await box.getByRole('button', { name: `Move ${label} up`, exact: true }).click();
          [order[at - 1], order[at]] = [order[at]!, order[at - 1]!];
          at--;
        }
      }
      if (await box.getByRole('button', { name: 'This order is right as it is' }).isVisible()) await box.getByRole('button', { name: 'This order is right as it is' }).click();
      break;
    }
    case 'OVERLAY': {
      const o = p.solution.overlay!;
      const ranges = box.locator('input[type=range]');
      await ranges.nth(0).fill(String(o.rot));
      if (cfg.c.scale) await ranges.nth(1).fill(String(o.scale));
      break;
    }
    case 'CIPHER':
      await box.getByLabel('Your reading').fill(a.join(' '));
      break;
    case 'LEDGER':
      if (cfg.c.mode === 'row') await box.locator('tbody tr').nth(cfg.c.rows.findIndex((r) => r.id === a[0])).click();
      else if (cfg.c.mode === 'choice') await box.getByRole('button', { name: a[0]!, exact: true }).click();
      else await box.getByLabel('Number').fill(a[0]!);
      break;
    case 'PRISM':
      for (let i = 0; i < cfg.c.prisms.length; i++) {
        const name = cfg.c.prisms[i]!;
        for (let k = 0; k < cfg.c.positions.length; k++) {
          if (await box.getByRole('button', { name: `${name}: ${a[i]} degrees. Tap to rotate.`, exact: true }).count()) break;
          await box.getByRole('button', { name: new RegExp(`^${name}: `) }).click();
        }
      }
      break;
    case 'SIGNAL':
      for (const ch of a[0]!) await box.getByRole('button', { name: ch === 'x' ? 'Flash' : 'Pause', exact: true }).click();
      break;
    case 'SWEEP': {
      const m = /^r(\d+)c(\d+)$/.exec(a[0]!)!;
      await box.getByRole('button', { name: `Row ${m[1]}, column ${m[2]}`, exact: true }).click();
      break;
    }
  }
  await box.getByRole('button', { name: 'Deduce' }).click();
  box = page.locator(`article[data-puzzle="${pid}"]`);
  await box.locator('.tag', { hasText: /Solved|Revealed/ }).waitFor({ timeout: 5000 });
  const solved = await box.locator('.tag.ok', { hasText: 'Solved' }).count();
  if (!solved) throw new Error(`day ${day} ${pid} was not solved: ${await box.innerText()}`);
};

const playDay = async (page: Page, day: number) => {
  await page.goto(`${BASE}/game.html?user=${USER}&day=${day}`);
  await page.getByRole('heading', { name: new RegExp(`^Day ${day}:`) }).waitFor();
  await closeDialogs(page);
  if (day === 1) await page.screenshot({ path: `${SHOTS}/day01-start.png` });
  await recordTraces(page, day);
  for (const b of await page.getByRole('button', { name: /^(✓ )?Talk:/ }).all()) {
    await b.click();
    const d = page.getByRole('dialog');
    const choices = d.locator('.col button');
    if (await choices.count()) await choices.first().click();
    await d.getByRole('button', { name: 'Close' }).click();
  }
  const cs = await caseState(page);
  for (const p of activePuzzles(getLevel(day)!, cs)) {
    const box = page.locator(`article[data-puzzle="${p.id}"]`);
    await box.getByRole('button', { name: 'Deduce' }).waitFor();
    await box.waitFor();
    if ([1, 13, 21, 29].includes(day) && p === activePuzzles(getLevel(day)!, cs)[0]) {
      await page.locator('svg.scene').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${SHOTS}/day${String(day).padStart(2, '0')}-scene.png` });
    }
    await answerPuzzle(page, box, day, p.id, cs);
  }
  const dec = getLevel(day)!.decision;
  if (dec) await page.getByRole('button', { name: dec.options.find((o) => o.id === CHOICES[dec.id])!.label, exact: true }).click();
  await page.getByRole('button', { name: 'Close the day' }).click();
  await page.getByRole('region', { name: 'Result' }).waitFor();
  await closeDialogs(page);
  const text = await page.getByRole('region', { name: 'Result' }).innerText();
  const beams = (text.match(/✦/g) ?? []).length;
  if ([1, 12, 30].includes(day)) await page.screenshot({ path: `${SHOTS}/day${String(day).padStart(2, '0')}-result.png`, fullPage: true });
  console.log(`day ${day}: ${beams} beams${/Ending ([A-D])/.exec(text)?.[0] ? ` · ${/Ending ([A-D]): [^\n]+/.exec(text)![0]}` : ''}`);
  return { beams, text };
};

const VIDEO = process.env.VIDEO; // set to a folder to record the run (used for the trailer)
const browser = await chromium.launch(VIDEO ? { slowMo: 140 } : {});
const page = await browser.newPage({
  viewport: { width: 760, height: 900 },
  ...(VIDEO ? { recordVideo: { dir: VIDEO, size: { width: 760, height: 900 } } } : {}),
});
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
try {
  await page.goto(`${BASE}/splash.html?user=${USER}&day=1`);
  await page.getByRole('button', { name: 'Begin the case' }).waitFor();
  await page.screenshot({ path: `${SHOTS}/splash.png` });
  let last = { beams: 0, text: '' };
  for (let d = 1; d <= DAYS; d++) {
    last = await playDay(page, d);
    if (last.beams !== 3) throw new Error(`day ${d} got ${last.beams} beams`);
  }
  await page.getByRole('button', { name: 'Case index' }).last().click();
  await page.getByRole('button', { name: 'Case File' }).click();
  await page.getByRole('heading', { name: 'Case File' }).waitFor();
  await page.screenshot({ path: `${SHOTS}/casefile.png`, fullPage: true });
  if (DAYS === TOTAL_DAYS && !/Ending A/.test(last.text)) throw new Error('expected ending A');
  if (errors.length) throw new Error(`browser errors:\n${errors.join('\n')}`);
  console.log(`E2E OK: ${DAYS} days played through the UI, every day 3 beams.`);
} finally {
  await browser.close();
}
