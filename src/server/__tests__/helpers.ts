// Test helpers: an app instance on MemoryRedis with identity from headers.
import { createApp } from '../app';
import { MemoryRedis } from '../core/memoryRedis';
import { Store } from '../core/store';

export const makeApp = async (opts: { rateLimit?: number; demo?: boolean; startUtc?: string; now?: () => number } = {}) => {
  const redis = new MemoryRedis();
  const now = opts.now ?? (() => Date.parse('2026-01-10T12:00:00Z'));
  await new Store(redis).setSeason({ startUtc: opts.startUtc ?? '2026-01-01', demoUnlockAll: opts.demo ?? true });
  const posts: number[] = [];
  const app = createApp({
    redis,
    now,
    rateLimit: opts.rateLimit ?? 100_000,
    ctx: (c) => {
      const user = c.req.header('x-user');
      const loid = c.req.header('x-loid');
      return { ...(user ? { userId: `t2_${user}`, username: user } : {}), ...(loid ? { loid } : {}) };
    },
    submitPost: async (day) => {
      posts.push(day);
      return { id: `t3_${day}` };
    },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- tests read loosely typed JSON
  const call = async <T = any>(method: 'GET' | 'POST', path: string, body?: unknown, who: { user?: string; loid?: string } = { user: 'alice' }) => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (who.user) headers['x-user'] = who.user;
    if (who.loid) headers['x-loid'] = who.loid;
    const res = await app.request(path, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
    return { status: res.status, json: (await res.json()) as { ok: boolean; data: T; error: { code: string; message: string } } };
  };
  return { app, redis, call, posts };
};
