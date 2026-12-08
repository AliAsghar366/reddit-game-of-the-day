// Authoring schema for level content. SERVER ONLY: these objects contain solutions.
// The client receives LevelPublic objects produced by toPublic() in ./index.ts.
import type {
  Card,
  DecisionDef,
  DecisionId,
  KeystoneId,
  Line,
  Mood,
  Prop,
  PuzzleConfig,
  Stratum,
  Talk,
  TracePublic,
} from '../../shared/types';

export type Solution = {
  /** Accepted answers. Each answer is the array of strings the client submits. */
  accept: string[][];
  /** Also correct, with a note. */
  secondary?: { answer: string[]; note: string }[];
  /** Close answers that do not spend an attempt. */
  near?: { answer: string[]; message: string }[];
  /** Treat answer arrays as sets (order does not matter). */
  unordered?: boolean;
  /** RECON with many blanks: tell the player how many blanks are right. */
  partialCount?: boolean;
  /** CIPHER: compare digits only. */
  digitsOnly?: boolean;
  /** OVERLAY: answer is [rotationDeg, scale]. */
  overlay?: { rot: number; scale: number; rotTol: number; scaleTol: number };
  /** Notebook lines for specific wrong answers, keyed by the joined answer. */
  wrong?: Record<string, string>;
  /** Tier 1 and tier 2 hints. Tier 3 shows `reveal`. */
  hints: [string, string];
  /** The answer explained, shown on solve or reveal. */
  reveal: string;
};

export type PuzzleDef = {
  id: string;
  title: string;
  /** null = unlimited attempts (wrong attempts still cost insight). */
  maxAttempts: number | null;
  keystone?: KeystoneId;
  /** Only part of the level when a decision was made with this choice (or defaulted to it). */
  requires?: { decision: DecisionId; choice: string };
  config: PuzzleConfig;
  solution: Solution;
};

export type LevelDef = {
  day: number;
  title: string;
  act: string;
  date: string;
  location: string;
  objective: string;
  mood: Mood;
  opening: Line[];
  closing: Line[];
  props: Prop[];
  strata: Stratum[];
  traces: TracePublic[];
  cards: Card[];
  /** Card ids from earlier levels that this level's puzzles use (Case File copies). */
  copies: string[];
  puzzles: PuzzleDef[];
  talks: Talk[];
  decision?: DecisionDef;
  theory: { question: string; options: string[] };
};

// ---------- Small authoring helpers ----------
export const prop = (id: string, label: string, x: number, y: number, w: number, h: number, note?: string, afterlight = false): Prop =>
  ({ id, label, x, y, w, h, ...(note ? { note } : {}), ...(afterlight ? { afterlight } : {}) });
export const wall = (id: string, label: string, x: number, y: number, w: number, h: number): Prop =>
  ({ id, label, x, y, w, h, afterlight: true, note: 'Merrowite. Cold to the touch. Sweep it with the Lens.' });
export const trace = (id: string, stratum: string, x: number, y: number, card: string, where: string, required = true): TracePublic =>
  ({ id, stratum, x, y, card, where, required });
export const card = (id: string, kind: Card['kind'], title: string, body: string, keystone?: KeystoneId): Card =>
  ({ id, kind, title, body, ...(keystone ? { keystone } : {}) });
export const line = (who: string, text: string): Line => ({ who, text });
export const W = (text: string): Line => ({ who: 'Wren', text });
export const N = (text: string): Line => ({ who: 'Notebook', text });

/** Keystone id -> the card that carries it. Used for Case File copies and the council. */
export const KEYSTONE_CARDS: Record<KeystoneId, string> = {
  K1: 'E2-3', K2: 'E5-1', K3: 'E10-2', K4: 'E11-1', K5: 'E12-2', K6: 'E13-2',
  K7: 'E16-1', K8: 'E18-2', K9: 'E21-3', K10: 'E24-2', K11: 'E26-3', K12: 'E29-1',
};
