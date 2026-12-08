// Types shared by the client and the server.
// Content types with solutions live in src/server/content/schema.ts and never reach the client.

export type Day = number; // 1..30
export type KeystoneId =
  | 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K6'
  | 'K7' | 'K8' | 'K9' | 'K10' | 'K11' | 'K12';
export type DecisionId = 'D1' | 'D2' | 'D3';
export type EndingId = 'A' | 'B' | 'C' | 'D';
export type Relationship = 'maren' | 'agnes' | 'rose' | 'bram';

export type PuzzleType =
  | 'SWEEP' | 'DIAL' | 'RECON' | 'CONTRA' | 'DIALOGUE' | 'SEQ'
  | 'OVERLAY' | 'CIPHER' | 'LEDGER' | 'PRISM' | 'SIGNAL';

export type Mood = 'interior' | 'night' | 'coast' | 'storm' | 'dark' | 'dawn';

/** A drawn object in the scene. Coordinates are percentages of the scene (0-100). */
export type Prop = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The merrowite surface that holds afterimages. */
  afterlight?: boolean;
  /** Text shown when the player examines the prop (present day). */
  note?: string;
};

export type Stratum = { id: string; label: string };

/** A trace as sent to the client. Position is needed to draw the glow. */
export type TracePublic = {
  id: string;
  stratum: string;
  x: number;
  y: number;
  card: string;
  required: boolean;
  /** Screen-reader and assisted-search hint, e.g. "the hearth wall, left side". */
  where: string;
};

export type CardKind = 'present' | 'afterimage' | 'document' | 'dialogue';
export type Card = {
  id: string;
  title: string;
  body: string;
  kind: CardKind;
  keystone?: KeystoneId;
};

export type Line = { who: string; text: string };

export type ChoiceEffect = {
  rel?: Partial<Record<Relationship, number>>;
  flag?: string;
};
export type DialogueChoice = { id: string; label: string; reply: string; effect?: ChoiceEffect };
export type Talk = {
  id: string;
  /** Lines shown before the choice. */
  lines: Line[];
  choices: DialogueChoice[];
  /** Only shown when this decision was made with this choice. */
  requires?: { decision: DecisionId; choice: string };
};

export type DecisionOption = { id: string; label: string; reply: string };
export type DecisionDef = { id: DecisionId; prompt: string; options: DecisionOption[]; defaultChoice: string };

// ---------- Puzzle configs (public; no answers) ----------
export type DialConfig = { question: string; multi?: boolean };
export type ReconConfig = { text: string; blanks: string[][] };
export type ContraConfig = { claim: string; speaker?: string; pick: 1 | 2; allowNone?: boolean };
export type DialogueConfig = { speaker: string; line: string; pick: 1; lineOptions?: string[] };
export type SeqConfig = { instruction: string; items: { id: string; label: string }[]; slots?: string[] };
export type OverlayConfig = {
  instruction: string;
  /** Landmarks of the base layer (percent of the overlay box). */
  base: [number, number][];
  /** The overlay layer as it starts; the player rotates/scales it to match the base. */
  layer: [number, number][];
  labels?: string[];
  scale: boolean;
};
export type CipherConfig = { prompt: string; display?: string; mirrored?: boolean; placeholder?: string };
export type LedgerConfig = {
  prompt: string;
  columns: string[];
  rows: { id: string; cells: string[] }[];
  /** 'row': choose a row; 'choice': choose from choices; 'number': type a number. */
  mode: 'row' | 'choice' | 'number';
  choices?: string[];
};
export type PrismConfig = { prompt: string; prisms: string[]; positions: number[]; target: string };
export type SignalConfig = { prompt: string; cue?: string };
export type GridConfig = { prompt: string; rows: number; cols: number; pattern: string };

export type PuzzleConfig =
  | { type: 'DIAL'; c: DialConfig }
  | { type: 'RECON'; c: ReconConfig }
  | { type: 'CONTRA'; c: ContraConfig }
  | { type: 'DIALOGUE'; c: DialogueConfig }
  | { type: 'SEQ'; c: SeqConfig }
  | { type: 'OVERLAY'; c: OverlayConfig }
  | { type: 'CIPHER'; c: CipherConfig }
  | { type: 'LEDGER'; c: LedgerConfig }
  | { type: 'PRISM'; c: PrismConfig }
  | { type: 'SIGNAL'; c: SignalConfig }
  | { type: 'SWEEP'; c: GridConfig };

export type PuzzlePublic = {
  id: string;
  title: string;
  maxAttempts: number | null;
  keystone?: KeystoneId;
  config: PuzzleConfig;
};

export type LevelPublic = {
  day: Day;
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
  /** Cards this level can yield plus cards given at the start. */
  cards: Card[];
  /** Cards given at the start (documents, dialogue, Case File copies). */
  given: string[];
  puzzles: PuzzlePublic[];
  talks: Talk[];
  decision?: DecisionDef;
  theory: { question: string; options: string[] };
};

// ---------- Player state ----------
export type PuzzleState = { attempts: number; solved: boolean; revealed: boolean; hint: 0 | 1 | 2 | 3 };

export type LevelProgress = {
  day: Day;
  traces: string[];
  puzzles: Record<string, PuzzleState>;
  talks: Record<string, string>;
  complete: boolean;
  beams: 0 | 1 | 2 | 3;
  insight: number;
  completedAt?: number;
};

export type CaseState = {
  keystones: Partial<Record<KeystoneId, 'verified' | 'unverified'>>;
  decisions: Partial<Record<DecisionId, string>>;
  rel: Record<Relationship, number>;
  flags: Record<string, string>;
  ending?: EndingId;
};

export type Settings = {
  textSize: 100 | 125 | 150;
  highContrast: boolean;
  assisted: boolean;
  reducedMotion: boolean;
  dyslexia: boolean;
  relaxedTimers: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  textSize: 100,
  highContrast: false,
  assisted: false,
  reducedMotion: false,
  dyslexia: false,
  relaxedTimers: false,
};

export type Profile = {
  username: string;
  streak: number;
  bestStreak: number;
  lastDate?: string;
  beamsTotal: number;
  insightTotal: number;
  rank: string;
  settings: Settings;
};

export type DaySummary = { day: Day; title: string; date: string; unlocked: boolean; beams: number; complete: boolean };

// ---------- API ----------
export type ApiOk<T> = { ok: true; data: T };
export type ApiErr = { ok: false; error: { code: string; message: string } };
export type ApiResponse<T> = ApiOk<T> | ApiErr;

export type InitData = {
  user: { loggedIn: boolean; username?: string; guest: boolean };
  postDay: Day;
  today: Day;
  days: DaySummary[];
  profile: Profile;
  keystones: number;
};

export type LevelData = { level: LevelPublic; progress: LevelProgress; caseState: CaseState };

export type Verdict = 'correct' | 'incorrect' | 'partial' | 'near';

export type DeduceRequest = { day: Day; puzzleId: string; answer: string[] };
export type DeduceResult = {
  verdict: Verdict;
  message: string;
  state: PuzzleState;
  /** Present when the puzzle is now resolved by reveal or solution. */
  solution?: string;
  attemptsLeft: number | null;
  keystone?: { id: KeystoneId; status: 'verified' | 'unverified' };
};

export type HintResult = { tier: 1 | 2 | 3; text: string; state: PuzzleState; solution?: string };

export type CompleteResult = {
  beams: 0 | 1 | 2 | 3;
  insight: number;
  streak: number;
  rank: string;
  shareText: string;
  ending?: { id: EndingId; title: string; text: string; score: number };
};

export type TheoryData = { question: string; options: string[]; counts: number[] | null; myVote: number | null };
export type LeaderboardData = { top: { username: string; insight: number }[]; me: { rank: number; insight: number } | null };
