import { describe, expect, it } from 'vitest';
import { getLevel, LEVELS, toPublic, transformPoints } from '../content';
import { validateLevels } from '../content/validate';
import { applyVerdict, checkAnswer, endingScore, freshCase, freshProgress, nextStreak, rankFor, resolveEnding, scoreLevel, seasonDay } from '../core/rules';
import type { PuzzleDef } from '../content/schema';
import type { PuzzleState } from '../../shared/types';

const puzzle = (id: string): PuzzleDef => {
  for (const l of LEVELS) for (const p of l.puzzles) if (p.id === id) return p;
  throw new Error(id);
};

describe('content', () => {
  it('validates cleanly', () => expect(validateLevels(LEVELS)).toEqual([]));
  it('never sends solutions to the client', () => {
    for (const l of LEVELS) {
      const json = JSON.stringify(toPublic(l, freshCase()));
      expect(json).not.toContain('"solution"');
      expect(json).not.toContain('"accept"');
      expect(json).not.toContain('"reveal"');
    }
  });
  it('overlay layer realigns when the target transform is applied', () => {
    const pub = toPublic(getLevel(13)!, freshCase());
    const p = pub.puzzles.find((x) => x.config.type === 'OVERLAY')!;
    const cfg = p.config;
    if (cfg.type !== 'OVERLAY') throw new Error();
    const back = transformPoints(cfg.c.layer, -12, 0.8);
    back.forEach(([x, y], i) => {
      expect(x).toBeCloseTo(cfg.c.base[i]![0], 0);
      expect(y).toBeCloseTo(cfg.c.base[i]![1], 0);
    });
  });
  it('applies decision variants', () => {
    const l = getLevel(15)!;
    const hold = toPublic(l, freshCase()).puzzles.map((p) => p.id);
    const trust = toPublic(l, { ...freshCase(), decisions: { D1: 'TRUST' } }).puzzles.map((p) => p.id);
    expect(hold).toContain('P15-B');
    expect(trust).toContain('P15-B2');
    expect(trust).not.toContain('P15-B');
  });
});

describe('checkAnswer', () => {
  it('accepts the right answer and ignores case and spaces', () => {
    expect(checkAnswer(puzzle('P1-C'), [' 3 nov ', 'lantern  seam']).verdict).toBe('correct');
    expect(checkAnswer(puzzle('P1-C'), ['28 Oct', 'Lantern Seam']).verdict).toBe('incorrect');
  });
  it('supports secondary answers and specific wrong lines', () => {
    const p = puzzle('P2-B');
    expect(checkAnswer(p, ['E2-4'])).toMatchObject({ verdict: 'correct' });
    expect(checkAnswer(p, ['E2-5']).message).toContain('came back on');
  });
  it('treats unordered pairs as sets', () => {
    expect(checkAnswer(puzzle('P20-A'), ['E20-2', 'E20-1']).verdict).toBe('correct');
  });
  it('normalises cipher text', () => {
    const p = puzzle('P10-A');
    expect(checkAnswer(p, ['0']).verdict).toBe('correct');
    expect(checkAnswer(p, ['the digit 0']).verdict).toBe('correct');
  });
  it('checks overlay within tolerance', () => {
    const p = LEVELS[12]!.puzzles.find((x) => x.config.type === 'OVERLAY')!;
    expect(checkAnswer(p, ['-10', '0.82']).verdict).toBe('correct');
    expect(checkAnswer(p, ['40', '0.8']).verdict).toBe('incorrect');
  });
  it('rejects junk', () => {
    expect(checkAnswer(puzzle('P1-C'), []).verdict).toBe('incorrect');
    expect(checkAnswer(puzzle('P1-C'), ['x'.repeat(500)]).verdict).toBe('incorrect');
  });
});

describe('state and scoring', () => {
  it('reveals after max attempts', () => {
    const p = puzzle('P1-C');
    let st: PuzzleState = { attempts: 0, solved: false, revealed: false, hint: 0 };
    for (let i = 0; i < 3; i++) st = applyVerdict(p, st, 'incorrect');
    expect(st.revealed).toBe(true);
  });
  it('near answers cost nothing', () => {
    const st = applyVerdict(puzzle('P1-C'), { attempts: 0, solved: false, revealed: false, hint: 0 }, 'near');
    expect(st.attempts).toBe(0);
  });
  it('scores three beams for a clean run', () => {
    const l = getLevel(1)!;
    const prog = freshProgress(1);
    prog.traces = l.traces.map((t) => t.id);
    for (const p of l.puzzles) prog.puzzles[p.id] = { attempts: 0, solved: true, revealed: false, hint: 0 };
    expect(scoreLevel(l, prog, freshCase()).beams).toBe(3);
    const first = l.puzzles[0]!.id;
    prog.puzzles[first] = { attempts: 2, solved: true, revealed: false, hint: 0 };
    expect(scoreLevel(l, prog, freshCase()).beams).toBe(1);
  });
  it('resolves endings', () => {
    const cs = freshCase();
    expect(resolveEnding(cs)).toBe('D');
    for (const k of ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10', 'K11', 'K12'] as const) cs.keystones[k] = 'verified';
    expect(endingScore(cs)).toBe(12);
    expect(resolveEnding(cs)).toBe('A');
    expect(resolveEnding({ ...cs, decisions: { D2: 'ACCEPT' } })).toBe('C');
  });
  it('counts streaks, ranks and season days', () => {
    expect(nextStreak(3, '2026-01-01', '2026-01-02')).toBe(4);
    expect(nextStreak(3, '2026-01-01', '2026-01-03')).toBe(1);
    expect(nextStreak(3, '2026-01-02', '2026-01-02')).toBe(3);
    expect(rankFor(0)).toBe('Novice');
    expect(rankFor(90)).toBe('Keeper');
    expect(seasonDay('2026-01-01', Date.parse('2026-01-10T23:00:00Z'))).toBe(10);
  });
});
