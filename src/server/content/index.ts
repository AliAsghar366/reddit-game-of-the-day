// Content registry. SERVER ONLY. toPublic() is the only path from content to the client.
import type { Card, CaseState, DecisionId, LevelPublic, PuzzlePublic } from '../../shared/types';
import { ACT1 } from './act1';
import { ACT2 } from './act2';
import { ACT3 } from './act3';
import { ACT4 } from './act4';
import { ACT5 } from './act5';
import type { LevelDef, PuzzleDef } from './schema';

export const LEVELS: LevelDef[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5];
export const TOTAL_DAYS = LEVELS.length;

const CARD_INDEX = new Map<string, Card>();
for (const l of LEVELS) for (const c of l.cards) CARD_INDEX.set(c.id, c);

export const getLevel = (day: number): LevelDef | undefined => LEVELS.find((l) => l.day === day);
export const getCard = (id: string): Card | undefined => CARD_INDEX.get(id);

/** Decision defaults for players who never played a decision level (drop-in rule). */
export const DECISION_DEFAULTS: Record<DecisionId, string> = { D1: 'HOLD', D2: 'REFUSE', D3: 'KEEP' };

export const decisionOf = (cs: CaseState, id: DecisionId): string => cs.decisions[id] ?? DECISION_DEFAULTS[id];

const applies = (req: { decision: DecisionId; choice: string } | undefined, cs: CaseState) =>
  !req || decisionOf(cs, req.decision) === req.choice;

/** The puzzles that apply to this player, given their decisions. */
export const activePuzzles = (level: LevelDef, cs: CaseState): PuzzleDef[] =>
  level.puzzles.filter((p) => applies(p.requires, cs));

/** Rotate and scale points around (50, 50). */
export const transformPoints = (pts: [number, number][], rotDeg: number, scale: number): [number, number][] => {
  const r = (rotDeg * Math.PI) / 180;
  return pts.map(([x, y]) => {
    const dx = (x - 50) * scale;
    const dy = (y - 50) * scale;
    return [
      Math.round((50 + dx * Math.cos(r) - dy * Math.sin(r)) * 100) / 100,
      Math.round((50 + dx * Math.sin(r) + dy * Math.cos(r)) * 100) / 100,
    ];
  });
};

const toPublicPuzzle = (p: PuzzleDef): PuzzlePublic => {
  const out: PuzzlePublic = { id: p.id, title: p.title, maxAttempts: p.maxAttempts, config: p.config };
  if (p.keystone) out.keystone = p.keystone;
  const ov = p.solution.overlay;
  if (p.config.type === 'OVERLAY' && ov) {
    // The layer starts transformed by the inverse of the target, so applying the target aligns it.
    const layer = transformPoints(p.config.c.base, -ov.rot, 1 / ov.scale);
    out.config = { type: 'OVERLAY', c: { ...p.config.c, layer } };
  }
  return out;
};

/** Strip solutions and resolve copies and decision variants. */
export const toPublic = (level: LevelDef, cs: CaseState): LevelPublic => {
  const traced = new Set(level.traces.map((t) => t.card));
  const copies = level.copies.map((id) => CARD_INDEX.get(id)).filter((c): c is Card => !!c);
  const given = [...level.cards.filter((c) => !traced.has(c.id)).map((c) => c.id), ...copies.map((c) => c.id)];
  const pub: LevelPublic = {
    day: level.day,
    title: level.title,
    act: level.act,
    date: level.date,
    location: level.location,
    objective: level.objective,
    mood: level.mood,
    opening: level.opening,
    closing: level.closing,
    props: level.props,
    strata: level.strata,
    traces: level.traces,
    cards: [...level.cards, ...copies],
    given,
    puzzles: activePuzzles(level, cs).map(toPublicPuzzle),
    talks: level.talks.filter((t) => applies(t.requires, cs)),
    theory: level.theory,
  };
  if (level.decision) pub.decision = level.decision;
  return pub;
};
