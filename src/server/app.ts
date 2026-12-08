// The HTTP API. createApp() takes its dependencies so the same routes run on Reddit
// (src/server/index.ts), in unit tests, and in the local harness (tools/local-server.ts).
import { Hono, type Context } from 'hono';
import type {
  CaseState,
  CompleteResult,
  DaySummary,
  DeduceResult,
  HintResult,
  InitData,
  LevelData,
  LevelProgress,
  Settings,
  TheoryData,
} from '../shared/types';
import { DEFAULT_SETTINGS } from '../shared/types';
import { activePuzzles, getLevel, LEVELS, toPublic, TOTAL_DAYS } from './content';
import { KEYSTONE_CARDS } from './content/schema';
import {
  applyVerdict,
  checkAnswer,
  ENDINGS,
  endingScore,
  freshPuzzle,
  levelReady,
  mergeKeystone,
  nextStreak,
  rankFor,
  requiredTracesFound,
  resolved,
  resolveEnding,
  scoreLevel,
  seasonDay,
  shareText,
  utcDate,
  wrongAttempts,
} from './core/rules';
import { Store, type RedisLike } from './core/store';

export type Ctx = {
  userId?: string | undefined;
  username?: string | undefined;
  loid?: string | undefined;
  postId?: string | undefined;
  postDay?: number | undefined;
  subredditName?: string | undefined;
};

export type Deps = {
  redis: RedisLike;
  /** Per-request identity. On Reddit this reads the Devvit context. */
  ctx: (c: Context) => Ctx;
  now?: () => number;
  /** Creates the custom post for a day. Absent in tests. */
  submitPost?: (day: number, title: string) => Promise<{ id: string; url?: string }>;
  /** API requests allowed per player per minute (default 120). */
  rateLimit?: number;
};

type Who = { id: string; loggedIn: boolean; username: string };

const ok = <T>(c: Context, data: T) => c.json({ ok: true, data });
const fail = (c: Context, status: 400 | 401 | 403 | 404 | 409 | 429, code: string, message: string) =>
  c.json({ ok: false, error: { code, message } }, status);

const readJson = async (c: Context): Promise<Record<string, unknown>> => {
  try {
    const b: unknown = await c.req.json();
    return b && typeof b === 'object' ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
};
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : undefined);
const str = (v: unknown): string | undefined => (typeof v === 'string' && v.length <= 200 ? v : undefined);

export const createApp = (deps: Deps) => {
  const store = new Store(deps.redis);
  const now = deps.now ?? (() => Date.now());
  const app = new Hono();
  const api = new Hono();
  const internal = new Hono();

  const who = (c: Context): Who | undefined => {
    const x = deps.ctx(c);
    if (x.userId) return { id: x.userId, loggedIn: true, username: x.username ?? 'player' };
    if (x.loid) return { id: `g_${x.loid}`, loggedIn: false, username: 'guest' };
    return undefined;
  };

  const ensureSeason = async () => {
    const s = await store.season();
    if (s) return s;
    const fresh = { startUtc: utcDate(now()), demoUnlockAll: false };
    await store.setSeason(fresh);
    return fresh;
  };

  const today = async (): Promise<number> => {
    const s = await ensureSeason();
    if (s.demoUnlockAll) return TOTAL_DAYS;
    return Math.min(TOTAL_DAYS, Math.max(1, seasonDay(s.startUtc, now())));
  };

  const unlocked = async (day: number) => Number.isInteger(day) && day >= 1 && day <= (await today());

  /** Merge a guest's progress into their account after they log in. */
  const importGuest = async (userId: string, loid: string | undefined) => {
    if (!loid) return;
    const g = `g_${loid}`;
    if (!(await store.hasProfile(g))) return;
    for (const l of LEVELS) {
      const [gp, up] = await Promise.all([store.level(g, l.day), store.level(userId, l.day)]);
      const better = gp.complete && (!up.complete || gp.beams > up.beams);
      const moreTraces = !up.complete && !gp.complete && gp.traces.length > up.traces.length;
      if (better || moreTraces) await store.saveLevel(userId, gp);
    }
    const [gc, uc] = await Promise.all([store.caseState(g), store.caseState(userId)]);
    let merged: CaseState = { ...uc, decisions: { ...gc.decisions, ...uc.decisions }, flags: { ...gc.flags, ...uc.flags } };
    for (const [k, v] of Object.entries(gc.keystones)) merged = mergeKeystone(merged, k as keyof CaseState['keystones'], v);
    await store.saveCase(userId, merged);
    await store.deletePlayer(g, TOTAL_DAYS);
  };

  // ---------------- /api ----------------
  api.use('*', async (c, next) => {
    const w = who(c);
    if (w && !(await store.allow(w.id, deps.rateLimit ?? 120))) return fail(c, 429, 'rate_limited', 'Too many requests. Wait a moment.');
    await next();
  });

  api.get('/init', async (c) => {
    const w = who(c);
    const x = deps.ctx(c);
    const t = await today();
    if (w?.loggedIn) await importGuest(w.id, x.loid);
    let postDay = x.postDay;
    if (!postDay && x.postId) postDay = await store.postDay(x.postId);
    if (!postDay || postDay > t) postDay = t;
    const progress = w ? await store.levels(w.id, LEVELS.map((l) => l.day)) : [];
    const days: DaySummary[] = LEVELS.map((l, i) => ({
      day: l.day, title: l.title, date: l.date, unlocked: l.day <= t,
      beams: progress[i]?.beams ?? 0, complete: progress[i]?.complete ?? false,
    }));
    const profile = w ? await store.profile(w.id) : await store.profile('nobody');
    if (w?.loggedIn && profile.username !== w.username) {
      profile.username = w.username;
      await store.saveProfile(w.id, profile);
    }
    const cs = w ? await store.caseState(w.id) : undefined;
    const data: InitData = {
      user: { loggedIn: !!w?.loggedIn, guest: !!w && !w.loggedIn, ...(w?.loggedIn ? { username: w.username } : {}) },
      postDay, today: t, days, profile,
      keystones: cs ? Object.values(cs.keystones).filter((v) => v === 'verified').length : 0,
    };
    return ok(c, data);
  });

  api.get('/level/:day', async (c) => {
    const w = who(c);
    if (!w) return fail(c, 401, 'no_identity', 'Open this post on Reddit to play.');
    const day = Number(c.req.param('day'));
    const level = getLevel(day);
    if (!level || !(await unlocked(day))) return fail(c, 403, 'locked', 'This day has not unlocked yet.');
    const [progress, caseState] = await Promise.all([store.level(w.id, day), store.caseState(w.id)]);
    if (progress.traces.length === 0 && Object.keys(progress.puzzles).length === 0) await store.stat(day, 'starts');
    const data: LevelData = { level: toPublic(level, caseState), progress, caseState };
    return ok(c, data);
  });

  /** Load the level, the player's progress and Case File for a write. */
  const load = async (c: Context, dayRaw: unknown) => {
    const w = who(c);
    if (!w) return { error: fail(c, 401, 'no_identity', 'Open this post on Reddit to play.') } as const;
    const day = num(dayRaw);
    const level = day ? getLevel(day) : undefined;
    if (!day || !level || !(await unlocked(day))) return { error: fail(c, 403, 'locked', 'This day has not unlocked yet.') } as const;
    const [prog, cs] = await Promise.all([store.level(w.id, day), store.caseState(w.id)]);
    return { w, day, level, prog, cs };
  };

  api.post('/trace', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const id = str(b.traceId);
    const t = L.level.traces.find((x) => x.id === id);
    if (!t) return fail(c, 400, 'bad_trace', 'Unknown trace.');
    if (!L.prog.traces.includes(t.id)) {
      L.prog.traces.push(t.id);
      await store.saveLevel(L.w.id, L.prog);
    }
    return ok(c, { traces: L.prog.traces, ready: requiredTracesFound(L.level, L.prog) });
  });

  api.post('/talk', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const talk = toPublic(L.level, L.cs).talks.find((t) => t.id === str(b.talkId));
    const choice = talk?.choices.find((ch) => ch.id === str(b.choiceId));
    if (!talk || !choice) return fail(c, 400, 'bad_choice', 'Unknown choice.');
    if (!L.prog.talks[talk.id]) {
      L.prog.talks[talk.id] = choice.id;
      const e = choice.effect;
      if (e?.rel) for (const [k, v] of Object.entries(e.rel)) L.cs.rel[k as keyof CaseState['rel']] += v ?? 0;
      if (e?.flag) {
        const [fk, fv] = e.flag.split(':');
        if (fk) L.cs.flags[fk] = fv ?? 'yes';
      }
      await Promise.all([store.saveLevel(L.w.id, L.prog), store.saveCase(L.w.id, L.cs)]);
    }
    return ok(c, { talks: L.prog.talks, rel: L.cs.rel, reply: choice.reply });
  });

  /** A puzzle is open when the required traces are found and every earlier puzzle is resolved. */
  const puzzleOpen = (L: { level: NonNullable<ReturnType<typeof getLevel>>; prog: LevelProgress; cs: CaseState }, id: string) => {
    if (!requiredTracesFound(L.level, L.prog)) return false;
    for (const p of activePuzzles(L.level, L.cs)) {
      if (p.id === id) return true;
      if (!resolved(L.prog.puzzles[p.id])) return false;
    }
    return false;
  };

  api.post('/deduce', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const p = activePuzzles(L.level, L.cs).find((x) => x.id === str(b.puzzleId));
    if (!p) return fail(c, 400, 'bad_puzzle', 'Unknown puzzle.');
    if (!puzzleOpen(L, p.id)) return fail(c, 409, 'not_open', 'Find the evidence first.');
    const answer = Array.isArray(b.answer) ? b.answer.map((x) => String(x)) : [];
    const before = L.prog.puzzles[p.id] ?? freshPuzzle();
    if (resolved(before)) return fail(c, 409, 'resolved', 'Already resolved.');
    const chk = checkAnswer(p, answer);
    let message = chk.message;
    // At the council, unverified keystones are "noted but disputed".
    if (L.day === 30 && chk.verdict === 'correct') {
      const ks = Object.entries(KEYSTONE_CARDS).find(([, cardId]) => cardId === answer[0])?.[0] as keyof CaseState['keystones'] | undefined;
      message = ks && L.cs.keystones[ks] !== 'verified' ? 'Noted, but disputed: this evidence was never verified.' : 'Upheld.';
    }
    const st = applyVerdict(p, before, chk.verdict);
    L.prog.puzzles[p.id] = st;
    const res: DeduceResult = {
      verdict: chk.verdict, message, state: st,
      attemptsLeft: p.maxAttempts === null ? null : Math.max(0, p.maxAttempts - st.attempts),
    };
    if (resolved(st)) res.solution = p.solution.reveal;
    if (resolved(st) && p.keystone) {
      const status = st.solved ? 'verified' : 'unverified';
      L.cs = mergeKeystone(L.cs, p.keystone, status);
      res.keystone = { id: p.keystone, status: L.cs.keystones[p.keystone] ?? status };
    }
    await Promise.all([store.saveLevel(L.w.id, L.prog), store.saveCase(L.w.id, L.cs)]);
    return ok(c, res);
  });

  api.post('/hint', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const p = activePuzzles(L.level, L.cs).find((x) => x.id === str(b.puzzleId));
    if (!p) return fail(c, 400, 'bad_puzzle', 'Unknown puzzle.');
    const st = { ...(L.prog.puzzles[p.id] ?? freshPuzzle()) };
    if (resolved(st)) return fail(c, 409, 'resolved', 'Already resolved.');
    const tier = Math.min(3, st.hint + 1) as 1 | 2 | 3;
    st.hint = tier;
    const res: HintResult = { tier, text: tier === 3 ? p.solution.reveal : (p.solution.hints[tier - 1] ?? ''), state: st };
    if (tier === 3) {
      st.revealed = true;
      res.solution = p.solution.reveal;
      if (p.keystone) L.cs = mergeKeystone(L.cs, p.keystone, 'unverified');
    }
    res.state = st;
    L.prog.puzzles[p.id] = st;
    await Promise.all([store.saveLevel(L.w.id, L.prog), store.saveCase(L.w.id, L.cs)]);
    return ok(c, res);
  });

  api.post('/decision', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const d = L.level.decision;
    const opt = d?.options.find((o) => o.id === str(b.choice));
    if (!d || !opt) return fail(c, 400, 'bad_decision', 'Unknown decision.');
    const pending = activePuzzles(L.level, L.cs).some((p) => !resolved(L.prog.puzzles[p.id]));
    if (!requiredTracesFound(L.level, L.prog) || pending) return fail(c, 409, 'not_open', 'Finish the deductions first.');
    const prev = L.cs.decisions[d.id];
    L.cs.decisions[d.id] = opt.id;
    if (d.id === 'D1' && prev !== opt.id) L.cs.rel.maren += (opt.id === 'TRUST' ? 1 : -1) - (prev ? (prev === 'TRUST' ? 1 : -1) : 0);
    await store.saveCase(L.w.id, L.cs);
    return ok(c, { decisions: L.cs.decisions, reply: opt.reply });
  });

  api.post('/complete', async (c) => {
    const b = await readJson(c);
    const L = await load(c, b.day);
    if ('error' in L) return L.error;
    const ready = levelReady(L.level, L.prog, L.cs);
    if (!ready.ok) return fail(c, 409, 'not_ready', `Not finished yet: ${ready.missing.join(', ')}`);
    const { beams, insight } = scoreLevel(L.level, L.prog, L.cs);
    const first = !L.prog.complete;
    const profile = await store.profile(L.w.id);
    const prevBeams = L.prog.beams;
    const prevInsight = L.prog.insight;
    L.prog.complete = true;
    L.prog.beams = Math.max(prevBeams, beams) as 0 | 1 | 2 | 3;
    L.prog.insight = Math.max(prevInsight, insight);
    if (first) L.prog.completedAt = now();
    const date = utcDate(now());
    profile.streak = nextStreak(profile.streak, profile.lastDate, date);
    profile.bestStreak = Math.max(profile.bestStreak, profile.streak);
    profile.lastDate = date;
    profile.beamsTotal += L.prog.beams - prevBeams;
    profile.insightTotal += L.prog.insight - prevInsight;
    profile.rank = rankFor(profile.beamsTotal);
    if (L.w.loggedIn) profile.username = L.w.username;
    const result: CompleteResult = {
      beams: L.prog.beams, insight: L.prog.insight, streak: profile.streak, rank: profile.rank,
      shareText: '',
    };
    const ks = activePuzzles(L.level, L.cs).find((p) => p.keystone)?.keystone;
    result.shareText = shareText(L.day, L.level.title, L.prog.beams, ks ? L.cs.keystones[ks] : undefined, wrongAttempts(L.level, L.prog, L.cs), profile.streak);
    if (L.day === TOTAL_DAYS) {
      const e = resolveEnding(L.cs);
      if (L.cs.ending !== e) await store.endingStat(e);
      L.cs.ending = e;
      result.ending = { id: e, ...ENDINGS[e], score: endingScore(L.cs) };
    }
    await Promise.all([store.saveLevel(L.w.id, L.prog), store.saveCase(L.w.id, L.cs), store.saveProfile(L.w.id, profile)]);
    if (first) {
      await store.stat(L.day, 'completes');
      if (ks && L.cs.keystones[ks] === 'verified') await store.stat(L.day, 'keystoneVerified');
    }
    if (L.w.loggedIn) await store.recordScore(L.w.id, L.w.username, L.day, L.prog.insight, profile.beamsTotal, profile.insightTotal);
    return ok(c, result);
  });

  api.get('/case', async (c) => {
    const w = who(c);
    if (!w) return fail(c, 401, 'no_identity', 'Open this post on Reddit to play.');
    const cs = await store.caseState(w.id);
    return ok(c, {
      caseState: cs,
      score: endingScore(cs),
      ending: cs.ending ? { id: cs.ending, ...ENDINGS[cs.ending] } : null,
      endingCounts: await store.endingCounts(),
    });
  });

  api.get('/theory/:day', async (c) => {
    const w = who(c);
    const day = Number(c.req.param('day'));
    const level = getLevel(day);
    if (!level || !(await unlocked(day))) return fail(c, 403, 'locked', 'This day has not unlocked yet.');
    const myVote = w?.loggedIn ? await store.myVote(w.id, day) : null;
    const past = day < (await today());
    const data: TheoryData = {
      question: level.theory.question, options: level.theory.options, myVote,
      counts: myVote !== null || past ? await store.theoryCounts(day, level.theory.options.length) : null,
    };
    return ok(c, data);
  });

  api.post('/theory/vote', async (c) => {
    const w = who(c);
    if (!w?.loggedIn) return fail(c, 401, 'login_required', 'Log in to vote on the Theory Board.');
    const b = await readJson(c);
    const day = num(b.day);
    const level = day ? getLevel(day) : undefined;
    const option = num(b.option);
    if (!day || !level || !(await unlocked(day))) return fail(c, 403, 'locked', 'This day has not unlocked yet.');
    if (option === undefined || option < 0 || option >= level.theory.options.length) return fail(c, 400, 'bad_option', 'Unknown option.');
    await store.vote(w.id, day, option);
    const data: TheoryData = {
      question: level.theory.question, options: level.theory.options,
      myVote: await store.myVote(w.id, day), counts: await store.theoryCounts(day, level.theory.options.length),
    };
    return ok(c, data);
  });

  api.get('/leaderboard/:day', async (c) => {
    const w = who(c);
    const day = Number(c.req.param('day'));
    if (!getLevel(day)) return fail(c, 404, 'not_found', 'No such day.');
    return ok(c, await store.leaderboard(day, w?.loggedIn ? w.id : undefined));
  });

  api.post('/settings', async (c) => {
    const w = who(c);
    if (!w) return fail(c, 401, 'no_identity', 'Open this post on Reddit to play.');
    const b = await readJson(c);
    const s = (b.settings ?? {}) as Partial<Settings>;
    const p = await store.profile(w.id);
    const ts = [100, 125, 150].includes(Number(s.textSize)) ? (Number(s.textSize) as Settings['textSize']) : p.settings.textSize;
    p.settings = {
      ...DEFAULT_SETTINGS,
      textSize: ts,
      highContrast: !!s.highContrast,
      assisted: !!s.assisted,
      reducedMotion: !!s.reducedMotion,
      dyslexia: !!s.dyslexia,
      relaxedTimers: !!s.relaxedTimers,
    };
    await store.saveProfile(w.id, p);
    return ok(c, { settings: p.settings });
  });

  api.post('/delete-my-data', async (c) => {
    const w = who(c);
    if (!w) return fail(c, 401, 'no_identity', 'Open this post on Reddit to play.');
    await store.deletePlayer(w.id, TOTAL_DAYS);
    return ok(c, { deleted: true });
  });

  // ---------------- /internal (menu, forms, scheduler, triggers) ----------------
  const createDayPost = async (day: number) => {
    const existing = await store.dayPostId(day);
    if (existing) return { id: existing, created: false };
    const level = getLevel(day);
    if (!level || !deps.submitPost) throw new Error('Cannot create a post here.');
    const post = await deps.submitPost(day, `AFTERLIGHT · Day ${day}: ${level.title}`);
    await store.setPost(post.id, day);
    return { id: post.id, created: true };
  };

  internal.post('/triggers/on-app-install', async (c) => {
    await ensureSeason();
    try {
      await createDayPost(await today());
    } catch (e) {
      console.error('install post failed', e);
    }
    return c.json({ status: 'success' });
  });

  internal.post('/scheduler/daily-post', async (c) => {
    const t = await today();
    try {
      const p = await createDayPost(t);
      return c.json({ status: 'success', postId: p.id, created: p.created });
    } catch (e) {
      console.error('daily post failed', e);
      return c.json({ status: 'error' }, 400);
    }
  });

  internal.post('/scheduler/privacy-sweep', async (c) => {
    const removed = await store.privacySweep(TOTAL_DAYS);
    return c.json({ status: 'success', removed });
  });

  internal.post('/menu/post-today', async (c) => {
    try {
      const t = await today();
      const p = await createDayPost(t);
      const sub = deps.ctx(c).subredditName;
      return c.json({
        showToast: p.created ? `Created the post for day ${t}.` : `Day ${t} already has a post.`,
        ...(sub ? { navigateTo: `https://reddit.com/r/${sub}/comments/${p.id}` } : {}),
      });
    } catch (e) {
      console.error(e);
      return c.json({ showToast: 'Could not create the post.' }, 400);
    }
  });

  internal.post('/menu/season', async (c) => {
    const s = await ensureSeason();
    return c.json({
      showForm: {
        name: 'seasonForm',
        form: {
          title: 'AFTERLIGHT season settings',
          fields: [
            { name: 'startUtc', label: 'Season start date (YYYY-MM-DD, UTC). Day 1 unlocks on this date.', type: 'string', defaultValue: s.startUtc, required: true },
            { name: 'demoUnlockAll', label: 'Demo mode: unlock all 30 days now (for judges and testing)', type: 'boolean', defaultValue: s.demoUnlockAll },
          ],
          acceptLabel: 'Save',
        },
      },
    });
  });

  internal.post('/form/season-submit', async (c) => {
    const b = await readJson(c);
    const start = typeof b.startUtc === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.startUtc) ? b.startUtc : undefined;
    if (!start) return c.json({ showToast: 'Use the format YYYY-MM-DD.' });
    await store.setSeason({ startUtc: start, demoUnlockAll: b.demoUnlockAll === true });
    return c.json({ showToast: `Saved. Today is day ${await today()}.` });
  });

  internal.post('/menu/day-post', async (c) =>
    c.json({
      showForm: {
        name: 'dayPostForm',
        form: {
          title: 'Create the post for one day',
          fields: [{ name: 'day', label: 'Day (1-30). The day must be unlocked.', type: 'number', required: true }],
          acceptLabel: 'Create',
        },
      },
    }),
  );

  internal.post('/form/day-post-submit', async (c) => {
    const b = await readJson(c);
    const day = num(b.day);
    if (!day || !getLevel(day) || !(await unlocked(day))) return c.json({ showToast: 'That day is not unlocked.' });
    try {
      const p = await createDayPost(day);
      const sub = deps.ctx(c).subredditName;
      return c.json({ showToast: p.created ? `Created day ${day}.` : `Day ${day} already has a post.`, ...(sub ? { navigateTo: `https://reddit.com/r/${sub}/comments/${p.id}` } : {}) });
    } catch {
      return c.json({ showToast: 'Could not create the post.' });
    }
  });

  app.route('/api', api);
  app.route('/internal', internal);
  return app;
};

