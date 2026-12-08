// Content validator. Checks that every reference in the 30 levels resolves and every
// puzzle's accepted answer can actually be entered with the puzzle's UI.
// Run with `npm run validate:content`; the unit tests run it too.
import type { LevelDef } from './schema';
import { KEYSTONE_CARDS } from './schema';
import { transformPoints } from './index';

export const validateLevels = (levels: LevelDef[]): string[] => {
  const errs: string[] = [];
  const allCards = new Map<string, number>();
  levels.forEach((l, i) => {
    if (l.day !== i + 1) errs.push(`level index ${i} has day ${l.day}`);
    for (const c of l.cards) {
      if (allCards.has(c.id)) errs.push(`card ${c.id} defined twice`);
      allCards.set(c.id, l.day);
    }
  });
  for (const [k, id] of Object.entries(KEYSTONE_CARDS)) if (!allCards.has(id)) errs.push(`keystone ${k} card ${id} missing`);

  for (const l of levels) {
    const at = (m: string) => errs.push(`day ${l.day}: ${m}`);
    const strata = new Set(l.strata.map((s) => s.id));
    const cards = new Set([...l.cards.map((c) => c.id), ...l.copies]);
    for (const id of l.copies) {
      const from = allCards.get(id);
      if (from === undefined) at(`copy ${id} does not exist`);
      else if (from >= l.day) at(`copy ${id} comes from a later day (${from})`);
    }
    const traceIds = new Set<string>();
    for (const t of l.traces) {
      if (traceIds.has(t.id)) at(`trace ${t.id} duplicated`);
      traceIds.add(t.id);
      if (!strata.has(t.stratum)) at(`trace ${t.id} uses unknown stratum ${t.stratum}`);
      if (!l.cards.some((c) => c.id === t.card)) at(`trace ${t.id} card ${t.card} not in level`);
      if (t.x < 0 || t.x > 100 || t.y < 0 || t.y > 100) at(`trace ${t.id} off-scene`);
    }
    if (!l.traces.some((t) => t.required)) at('no required traces');
    if (l.theory.options.length < 2) at('theory needs two options');
    if (!l.opening.length) at('no opening lines');
    const pIds = new Set<string>();
    for (const p of l.puzzles) {
      const pa = (m: string) => at(`${p.id} ${m}`);
      if (pIds.has(p.id)) pa('duplicated');
      pIds.add(p.id);
      const s = p.solution;
      if (s.hints.some((h) => !h.trim()) || !s.reveal.trim()) pa('missing hint or reveal');
      if (p.config.type !== 'OVERLAY' && s.accept.length === 0) pa('no accepted answer');
      const req = p.requires;
      if (req && req.decision !== 'D2' && !l.puzzles.some((q) => q !== p && q.requires?.decision === req.decision && q.requires.choice !== req.choice))
        pa('has a decision variant with no alternative');
      const answers = [...s.accept, ...(s.secondary ?? []).map((x) => x.answer)];
      const cfg = p.config;
      for (const a of answers) {
        switch (cfg.type) {
          case 'DIAL':
            if (a.some((x) => !strata.has(x))) pa(`answer ${a} is not a stratum`);
            if (!cfg.c.multi && a.length !== 1) pa('single dial needs one answer');
            break;
          case 'RECON':
            if (a.length !== cfg.c.blanks.length) pa(`answer has ${a.length} values for ${cfg.c.blanks.length} blanks`);
            a.forEach((x, i) => !cfg.c.blanks[i]?.includes(x) && pa(`blank ${i} cannot be "${x}"`));
            if ((cfg.c.text.match(/\{\d+\}/g) ?? []).length !== cfg.c.blanks.length) pa('text blanks do not match options');
            break;
          case 'CONTRA':
            if (a[0] === 'NONE' ? !cfg.c.allowNone : a.length !== cfg.c.pick) pa(`answer ${a} does not fit pick ${cfg.c.pick}`);
            a.forEach((x) => x !== 'NONE' && !cards.has(x) && pa(`card ${x} not available`));
            break;
          case 'DIALOGUE':
            if (cfg.c.lineOptions) { if (!cfg.c.lineOptions.includes(a[0] ?? '')) pa(`line "${a[0]}" not offered`); }
            else a.forEach((x) => !cards.has(x) && pa(`card ${x} not available`));
            break;
          case 'SEQ': {
            const ids = cfg.c.items.map((x) => x.id).sort().join();
            if ([...a].sort().join() !== ids) pa(`answer ${a} is not an order of the items`);
            if (cfg.c.slots && cfg.c.slots.length !== cfg.c.items.length) pa('slots and items differ');
            if (s.accept.some((x) => x.join() === cfg.c.items.map((i) => i.id).join())) pa('the starting order is already correct');
            break;
          }
          case 'LEDGER':
            if (cfg.c.mode === 'row' && !cfg.c.rows.some((r) => r.id === a[0])) pa(`row ${a[0]} missing`);
            if (cfg.c.mode === 'choice' && !cfg.c.choices?.includes(a[0] ?? '')) pa(`choice ${a[0]} missing`);
            if (cfg.c.mode === 'number' && !/^\d+$/.test(a[0] ?? '')) pa('number answer is not a number');
            break;
          case 'PRISM':
            if (a.length !== cfg.c.prisms.length) pa('one angle per prism');
            a.forEach((x) => !cfg.c.positions.includes(Number(x)) && pa(`angle ${x} not a position`));
            break;
          case 'SIGNAL':
            if (!/^[x_]+$/.test(a[0] ?? '')) pa('signal must be x and _');
            break;
          case 'SWEEP': {
            const m = /^r(\d+)c(\d+)$/.exec(a[0] ?? '');
            if (!m || Number(m[1]) > cfg.c.rows || Number(m[2]) > cfg.c.cols) pa(`cell ${a[0]} outside grid`);
            break;
          }
          case 'CIPHER':
          case 'OVERLAY':
            break;
        }
      }
      if (cfg.type === 'OVERLAY') {
        const o = s.overlay;
        if (!o) pa('overlay solution missing');
        else {
          if (o.rot < -180 || o.rot > 180) pa('rotation outside slider range');
          if (!cfg.c.scale && o.scale !== 1) pa('scale needed but slider hidden');
          if (o.scale < 0.5 || o.scale > 1.5) pa('scale outside slider range');
          const layer = transformPoints(cfg.c.base, -o.rot, 1 / o.scale);
          const back = transformPoints(layer, o.rot, o.scale);
          back.forEach(([x, y], i) => {
            const [bx, by] = cfg.c.base[i]!;
            if (Math.hypot(x - bx, y - by) > 0.5) pa('layer does not realign');
          });
        }
      }
    }
    if (l.decision) {
      if (!l.decision.options.some((o) => o.id === l.decision!.defaultChoice)) at('decision default is not an option');
    }
    for (const t of l.talks) if (!t.choices.length) at(`talk ${t.id} has no choices`);
  }
  const decisionDays = levels.filter((l) => l.decision).map((l) => `${l.decision!.id}@${l.day}`).join(',');
  if (decisionDays !== 'D1@12,D2@20,D3@27') errs.push(`decisions are ${decisionDays}`);
  return errs;
};
