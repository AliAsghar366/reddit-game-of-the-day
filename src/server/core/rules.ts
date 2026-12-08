// Pure game rules: answer checking, scoring, endings. No I/O, fully unit-tested.
import type {
  CaseState,
  EndingId,
  KeystoneId,
  LevelProgress,
  PuzzleState,
  Verdict,
} from '../../shared/types';
import type { LevelDef, PuzzleDef } from '../content/schema';
import { activePuzzles, decisionOf } from '../content';

// ---------- Answer checking ----------
const STOP = new Set(['the', 'a', 'an']);

export const norm = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ');

const cipherNorm = (s: string, digitsOnly: boolean): string =>
  digitsOnly
    ? s.replace(/\D/g, '')
    : s
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(/\s+/)
        .filter((w) => w && !STOP.has(w))
        .join(' ');

const key = (answer: string[], unordered: boolean): string => {
  const a = answer.map(norm);
  return (unordered ? [...a].sort() : a).join('|');
};

export type Check = { verdict: Verdict; message: string; partial?: number };

export const checkAnswer = (p: PuzzleDef, answer: string[]): Check => {
  const s = p.solution;
  if (!Array.isArray(answer) || answer.length === 0 || answer.some((x) => typeof x !== 'string' || x.length > 400)) {
    return { verdict: 'incorrect', message: 'That answer could not be read.' };
  }

  if (p.config.type === 'OVERLAY' && s.overlay) {
    const rot = Number(answer[0]);
    const scale = Number(answer[1] ?? '1');
    if (!Number.isFinite(rot) || !Number.isFinite(scale)) return { verdict: 'incorrect', message: 'Not aligned yet.' };
    const d = Math.abs((((rot - s.overlay.rot) % 360) + 540) % 360 - 180);
    const ok = d <= s.overlay.rotTol && Math.abs(scale - s.overlay.scale) <= s.overlay.scaleTol;
    return ok ? { verdict: 'correct', message: 'Aligned.' } : { verdict: 'incorrect', message: d <= s.overlay.rotTol * 3 ? 'Close. Keep adjusting.' : 'The landmarks do not line up.' };
  }

  if (p.config.type === 'CIPHER') {
    const got = cipherNorm(answer.join(' '), !!s.digitsOnly);
    const ok = s.accept.some((a) => cipherNorm(a.join(' '), !!s.digitsOnly) === got);
    return ok ? { verdict: 'correct', message: 'That reads true.' } : { verdict: 'incorrect', message: 'That does not read right.' };
  }

  const unordered = !!s.unordered;
  const k = key(answer, unordered);
  if (s.accept.some((a) => key(a, unordered) === k)) return { verdict: 'correct', message: 'Verified.' };
  const sec = s.secondary?.find((x) => key(x.answer, unordered) === k);
  if (sec) return { verdict: 'correct', message: sec.note };
  const near = s.near?.find((x) => key(x.answer, unordered) === k);
  if (near) return { verdict: 'near', message: near.message };

  const wrongLine = s.wrong?.[k];
  if (s.partialCount && s.accept[0]) {
    const target = s.accept[0].map(norm);
    const right = answer.map(norm).filter((v, i) => v === target[i]).length;
    return { verdict: 'partial', message: `${right} of ${target.length} blanks are right.`, partial: right };
  }
  return { verdict: 'incorrect', message: wrongLine ?? 'That does not fit the evidence.' };
};

// ---------- Puzzle state ----------
export const freshPuzzle = (): PuzzleState => ({ attempts: 0, solved: false, revealed: false, hint: 0 });
export const resolved = (st: PuzzleState | undefined): boolean => !!st && (st.solved || st.revealed);

export const freshProgress = (day: number): LevelProgress => ({
  day, traces: [], puzzles: {}, talks: {}, complete: false, beams: 0, insight: 0,
});

export const freshCase = (): CaseState => ({
  keystones: {}, decisions: {}, rel: { maren: 0, agnes: 0, rose: 0, bram: 0 }, flags: {},
});

/** Apply a verdict to puzzle state. Returns the new state and whether the answer is now revealed. */
export const applyVerdict = (p: PuzzleDef, st: PuzzleState, verdict: Verdict): PuzzleState => {
  if (resolved(st)) return st;
  if (verdict === 'correct') return { ...st, solved: true };
  if (verdict === 'near') return st;
  const attempts = st.attempts + 1;
  const out: PuzzleState = { ...st, attempts };
  if (p.maxAttempts !== null && attempts >= p.maxAttempts) out.revealed = true;
  return out;
};

// ---------- Level completion ----------
export const requiredTracesFound = (level: LevelDef, prog: LevelProgress): boolean =>
  level.traces.filter((t) => t.required).every((t) => prog.traces.includes(t.id));

export const levelReady = (level: LevelDef, prog: LevelProgress, cs: CaseState): { ok: boolean; missing: string[] } => {
  const missing: string[] = [];
  if (!requiredTracesFound(level, prog)) missing.push('traces');
  for (const p of activePuzzles(level, cs)) if (!resolved(prog.puzzles[p.id])) missing.push(p.id);
  if (level.decision && !cs.decisions[level.decision.id]) missing.push(level.decision.id);
  return { ok: missing.length === 0, missing };
};

export const scoreLevel = (level: LevelDef, prog: LevelProgress, cs: CaseState): { beams: 0 | 1 | 2 | 3; insight: number } => {
  const puzzles = activePuzzles(level, cs);
  let wrong = 0;
  let revealed = false;
  let solved = 0;
  let tier2 = 0;
  let tier3 = 0;
  for (const p of puzzles) {
    const st = prog.puzzles[p.id] ?? freshPuzzle();
    wrong += st.attempts;
    if (st.revealed) revealed = true;
    if (st.solved) solved += 1;
    if (st.hint >= 2) tier2 += 1;
    if (st.hint >= 3) tier3 += 1;
  }
  const optional = level.traces.filter((t) => !t.required);
  const optFound = optional.filter((t) => prog.traces.includes(t.id)).length;
  let beams: 0 | 1 | 2 | 3 = 1;
  if (wrong <= 1 && !revealed) beams = 2;
  if (beams === 2 && optFound === optional.length && tier3 <= 1) beams = 3;
  const insight = Math.max(10, 100 * solved - 15 * wrong - 10 * tier2 - 25 * tier3 + 5 * optFound);
  return { beams, insight };
};

// ---------- Keystones and endings ----------
export const keystoneStatus = (st: PuzzleState): 'verified' | 'unverified' => (st.solved ? 'verified' : 'unverified');

/** Verified overrides unverified, never the other way round. */
export const mergeKeystone = (cs: CaseState, id: KeystoneId, status: 'verified' | 'unverified'): CaseState => {
  if (cs.keystones[id] === 'verified') return cs;
  return { ...cs, keystones: { ...cs.keystones, [id]: status } };
};

export const ENDINGS: Record<EndingId, { title: string; text: string }> = {
  A: {
    title: 'The Light Returns',
    text: 'Demolition is halted. The inquiry is reopened, Corran is arrested, and the 1980 verdict is struck out. At dawn the island relights the lamp together.',
  },
  B: {
    title: 'The Lantern Kept',
    text: 'Demolition is halted for an independent survey. Corran resigns from the council, with no charges "for now". The Packet clears Ida\'s name.',
  },
  C: {
    title: 'Afterglow',
    text: 'You own the cottage and the tower, so the demolition is cancelled. The truth stays private, between you and Ida\'s last plate. Corran remains respected.',
  },
  D: {
    title: 'Dark Water',
    text: 'The council is not persuaded, and the tower comes down at dawn. You carry the final plate out of the dust, and that night you project it onto the harbour wall for the whole island to see.',
  },
};

export const endingScore = (cs: CaseState): number => {
  const verified = Object.values(cs.keystones).filter((v) => v === 'verified').length;
  const maren = decisionOf(cs, 'D1') === 'TRUST' && cs.rel.maren >= 0 ? 1 : 0;
  const rose = decisionOf(cs, 'D3') === 'TELL' ? 1 : 0;
  return verified + maren + rose;
};

export const resolveEnding = (cs: CaseState): EndingId => {
  if (decisionOf(cs, 'D2') === 'ACCEPT') return 'C';
  const s = endingScore(cs);
  if (s >= 11) return 'A';
  if (s >= 7) return 'B';
  return 'D';
};

// ---------- Profile ----------
export const rankFor = (beamsTotal: number): string =>
  beamsTotal >= 80 ? 'Keeper' : beamsTotal >= 55 ? 'Lamplighter' : beamsTotal >= 30 ? "Keeper's Hand" : beamsTotal >= 10 ? 'Reader' : 'Novice';

export const utcDate = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** A streak counts consecutive UTC days on which the player completed at least one level. */
export const nextStreak = (streak: number, lastDate: string | undefined, today: string): number => {
  if (lastDate === today) return Math.max(streak, 1);
  if (!lastDate) return 1;
  const diff = Math.round((Date.parse(today) - Date.parse(lastDate)) / 86_400_000);
  return diff === 1 ? streak + 1 : 1;
};

/** Season day (1-based) from the season start date. */
export const seasonDay = (startIso: string, nowMs: number): number =>
  Math.floor((Date.parse(utcDate(nowMs)) - Date.parse(startIso)) / 86_400_000) + 1;

export const shareText = (day: number, title: string, beams: number, keystone: 'verified' | 'unverified' | undefined, wrong: number, streak: number): string => {
  const stars = '✦'.repeat(beams) + '✧'.repeat(3 - beams);
  const ks = keystone ? (keystone === 'verified' ? ' · Keystone ✓' : ' · Keystone (unverified)') : '';
  return `AFTERLIGHT · Day ${day} · ${title}\n${stars}${ks} · Wrong attempts ${wrong}\nStreak ${streak}`;
};

export const wrongAttempts = (level: LevelDef, prog: LevelProgress, cs: CaseState): number =>
  activePuzzles(level, cs).reduce((n, p) => n + (prog.puzzles[p.id]?.attempts ?? 0), 0);
