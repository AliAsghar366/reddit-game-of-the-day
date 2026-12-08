// Persistence. Every Redis call goes through RedisLike so tests and the local harness can
// use MemoryRedis while Reddit uses the Devvit client. All keys are prefixed "al:".
import {
  DEFAULT_SETTINGS,
  type CaseState,
  type LevelProgress,
  type Profile,
  type Settings,
} from '../../shared/types';
import { freshCase, freshProgress } from './rules';

export type ZMember = { member: string; score: number };

/** The subset of the Devvit Redis client this game uses. */
export type RedisLike = {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string, options?: { expiration?: Date; nx?: boolean }): Promise<unknown>;
  del(...keys: string[]): Promise<unknown>;
  expire(key: string, seconds: number): Promise<unknown>;
  hGet(key: string, field: string): Promise<string | undefined>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<unknown>;
  hIncrBy(key: string, field: string, value: number): Promise<number>;
  hDel(key: string, fields: string[]): Promise<unknown>;
  incrBy(key: string, value: number): Promise<number>;
  zAdd(key: string, ...members: ZMember[]): Promise<unknown>;
  zRange(key: string, start: number, stop: number, options?: { by: 'rank' | 'score'; reverse?: boolean }): Promise<ZMember[]>;
  zRank(key: string, member: string): Promise<number | undefined>;
  zScore(key: string, member: string): Promise<number | undefined>;
  zCard(key: string): Promise<number>;
  zRem(key: string, members: string[]): Promise<unknown>;
};

export const TTL_DAYS = 30;
const ttl = (): Date => new Date(Date.now() + TTL_DAYS * 86_400_000);

export const K = {
  season: 'al:season',
  dayPost: (d: number) => `al:day:${d}:post`,
  post: (postId: string) => `al:post:${postId}`,
  profile: (u: string) => `al:u:${u}:profile`,
  level: (u: string, d: number) => `al:u:${u}:lvl:${d}`,
  caseState: (u: string) => `al:u:${u}:case`,
  lbDay: (d: number) => `al:lb:day:${d}`,
  lbSeason: 'al:lb:season',
  theory: (d: number) => `al:theory:${d}`,
  theoryVotes: (d: number) => `al:theory:${d}:votes`,
  statsDay: (d: number) => `al:stats:day:${d}`,
  statsEndings: 'al:stats:endings',
  rate: (u: string, minute: number) => `al:rl:${u}:${minute}`,
  usernames: 'al:usernames',
};

const parse = <T>(raw: string | undefined, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export type Season = { startUtc: string; demoUnlockAll: boolean };

export class Store {
  constructor(private readonly r: RedisLike) {}

  // ----- Season -----
  async season(): Promise<Season | undefined> {
    const h = await this.r.hGetAll(K.season);
    if (!h.startUtc) return undefined;
    return { startUtc: h.startUtc, demoUnlockAll: h.demoUnlockAll === '1' };
  }
  async setSeason(s: Season): Promise<void> {
    await this.r.hSet(K.season, { startUtc: s.startUtc, demoUnlockAll: s.demoUnlockAll ? '1' : '0' });
  }

  // ----- Posts -----
  async postDay(postId: string): Promise<number | undefined> {
    const d = await this.r.hGet(K.post(postId), 'day');
    return d ? Number(d) : undefined;
  }
  async setPost(postId: string, day: number): Promise<void> {
    await this.r.hSet(K.post(postId), { kind: 'daily', day: String(day) });
    await this.r.set(K.dayPost(day), postId);
  }
  async dayPostId(day: number): Promise<string | undefined> {
    return this.r.get(K.dayPost(day));
  }

  // ----- Player data (30-day TTL, refreshed on every write) -----
  async profile(u: string): Promise<Profile> {
    const p = parse<Partial<Profile>>(await this.r.get(K.profile(u)), {});
    return {
      username: p.username ?? 'guest',
      streak: p.streak ?? 0,
      bestStreak: p.bestStreak ?? 0,
      ...(p.lastDate ? { lastDate: p.lastDate } : {}),
      beamsTotal: p.beamsTotal ?? 0,
      insightTotal: p.insightTotal ?? 0,
      rank: p.rank ?? 'Novice',
      settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } satisfies Settings,
    };
  }
  async saveProfile(u: string, p: Profile): Promise<void> {
    await this.r.set(K.profile(u), JSON.stringify(p), { expiration: ttl() });
  }
  async hasProfile(u: string): Promise<boolean> {
    return (await this.r.get(K.profile(u))) !== undefined;
  }

  async level(u: string, day: number): Promise<LevelProgress> {
    return parse<LevelProgress>(await this.r.get(K.level(u, day)), freshProgress(day));
  }
  async saveLevel(u: string, p: LevelProgress): Promise<void> {
    await this.r.set(K.level(u, p.day), JSON.stringify(p), { expiration: ttl() });
  }
  async levels(u: string, days: number[]): Promise<LevelProgress[]> {
    return Promise.all(days.map((d) => this.level(u, d)));
  }

  async caseState(u: string): Promise<CaseState> {
    const cs = parse<CaseState>(await this.r.get(K.caseState(u)), freshCase());
    return { ...freshCase(), ...cs, rel: { ...freshCase().rel, ...cs.rel } };
  }
  async saveCase(u: string, cs: CaseState): Promise<void> {
    await this.r.set(K.caseState(u), JSON.stringify(cs), { expiration: ttl() });
  }

  /** Delete everything stored for a player (used by the "delete my data" setting). */
  async deletePlayer(u: string, days: number): Promise<void> {
    const keys = [K.profile(u), K.caseState(u)];
    for (let d = 1; d <= days; d++) keys.push(K.level(u, d));
    await this.r.del(...keys);
    await this.r.zRem(K.lbSeason, [u]);
    await this.r.hDel(K.usernames, [u]);
    for (let d = 1; d <= days; d++) {
      await this.r.zRem(K.lbDay(d), [u]);
      await this.r.hDel(K.theoryVotes(d), [u]);
    }
  }

  // ----- Leaderboards -----
  async recordScore(u: string, username: string, day: number, insight: number, beamsTotal: number, insightTotal: number): Promise<void> {
    const prev = await this.r.zScore(K.lbDay(day), u);
    if (prev === undefined || insight > prev) await this.r.zAdd(K.lbDay(day), { member: u, score: insight });
    await this.r.zAdd(K.lbSeason, { member: u, score: beamsTotal * 1_000_000 + insightTotal });
    await this.r.hSet(K.usernames, { [u]: username });
  }
  async leaderboard(day: number, u: string | undefined): Promise<{ top: { username: string; insight: number }[]; me: { rank: number; insight: number } | null }> {
    const key = K.lbDay(day);
    const top = await this.r.zRange(key, 0, 9, { by: 'rank', reverse: true });
    const names = await this.r.hGetAll(K.usernames);
    let me: { rank: number; insight: number } | null = null;
    if (u) {
      const score = await this.r.zScore(key, u);
      const rank = await this.r.zRank(key, u);
      const card = await this.r.zCard(key);
      if (score !== undefined && rank !== undefined) me = { rank: card - rank, insight: score };
    }
    return { top: top.map((m) => ({ username: names[m.member] ?? 'player', insight: m.score })), me };
  }

  // ----- Theory Board -----
  async vote(u: string, day: number, option: number): Promise<boolean> {
    const already = await this.r.hGet(K.theoryVotes(day), u);
    if (already !== undefined) return false;
    await this.r.hSet(K.theoryVotes(day), { [u]: String(option) });
    await this.r.expire(K.theoryVotes(day), TTL_DAYS * 86_400);
    await this.r.hIncrBy(K.theory(day), String(option), 1);
    return true;
  }
  async myVote(u: string, day: number): Promise<number | null> {
    const v = await this.r.hGet(K.theoryVotes(day), u);
    return v === undefined ? null : Number(v);
  }
  async theoryCounts(day: number, n: number): Promise<number[]> {
    const h = await this.r.hGetAll(K.theory(day));
    return Array.from({ length: n }, (_, i) => Number(h[String(i)] ?? 0));
  }

  // ----- Stats -----
  async stat(day: number, field: string, by = 1): Promise<void> {
    await this.r.hIncrBy(K.statsDay(day), field, by);
  }
  async endingStat(e: string): Promise<void> {
    await this.r.hIncrBy(K.statsEndings, e, 1);
  }
  async endingCounts(): Promise<Record<string, number>> {
    const h = await this.r.hGetAll(K.statsEndings);
    return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Number(v)]));
  }

  // ----- Rate limiting -----
  async allow(u: string, limitPerMinute: number): Promise<boolean> {
    const minute = Math.floor(Date.now() / 60_000);
    const k = K.rate(u, minute);
    const n = await this.r.incrBy(k, 1);
    if (n === 1) await this.r.expire(k, 120);
    return n <= limitPerMinute;
  }

  // ----- Privacy sweep: drop leaderboard members whose profile expired -----
  async privacySweep(days: number): Promise<number> {
    let removed = 0;
    const season = await this.r.zRange(K.lbSeason, 0, -1, { by: 'rank' });
    const gone: string[] = [];
    for (const m of season) if (!(await this.hasProfile(m.member))) gone.push(m.member);
    if (gone.length) {
      await this.r.zRem(K.lbSeason, gone);
      await this.r.hDel(K.usernames, gone);
      for (let d = 1; d <= days; d++) {
        await this.r.zRem(K.lbDay(d), gone);
        await this.r.hDel(K.theoryVotes(d), gone);
      }
      removed = gone.length;
    }
    return removed;
  }
}
