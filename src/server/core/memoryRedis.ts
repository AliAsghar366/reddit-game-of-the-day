// In-memory implementation of RedisLike for unit tests and the local harness.
// It is never used on Reddit.
import type { RedisLike, ZMember } from './store';

type Entry = { v: string | Map<string, string> | Map<string, number>; exp?: number };

export class MemoryRedis implements RedisLike {
  private m = new Map<string, Entry>();

  private live(key: string): Entry | undefined {
    const e = this.m.get(key);
    if (e && e.exp !== undefined && e.exp <= Date.now()) {
      this.m.delete(key);
      return undefined;
    }
    return e;
  }
  private hash(key: string): Map<string, string> {
    const e = this.live(key);
    if (e && e.v instanceof Map) return e.v as Map<string, string>;
    const h = new Map<string, string>();
    this.m.set(key, { v: h });
    return h;
  }
  private zset(key: string): Map<string, number> {
    const e = this.live(key);
    if (e && e.v instanceof Map) return e.v as Map<string, number>;
    const z = new Map<string, number>();
    this.m.set(key, { v: z });
    return z;
  }

  async get(key: string) {
    const e = this.live(key);
    return typeof e?.v === 'string' ? e.v : undefined;
  }
  async set(key: string, value: string, options?: { expiration?: Date; nx?: boolean }) {
    if (options?.nx && this.live(key)) return '';
    this.m.set(key, { v: value, ...(options?.expiration ? { exp: options.expiration.getTime() } : {}) });
    return 'OK';
  }
  async del(...keys: string[]) {
    for (const k of keys) this.m.delete(k);
  }
  async expire(key: string, seconds: number) {
    const e = this.live(key);
    if (e) e.exp = Date.now() + seconds * 1000;
  }
  async hGet(key: string, field: string) {
    return this.hash(key).get(field);
  }
  async hGetAll(key: string) {
    return Object.fromEntries(this.hash(key));
  }
  async hSet(key: string, fieldValues: Record<string, string>) {
    const h = this.hash(key);
    for (const [k, v] of Object.entries(fieldValues)) h.set(k, v);
    return Object.keys(fieldValues).length;
  }
  async hIncrBy(key: string, field: string, value: number) {
    const h = this.hash(key);
    const n = Number(h.get(field) ?? 0) + value;
    h.set(field, String(n));
    return n;
  }
  async hDel(key: string, fields: string[]) {
    const h = this.hash(key);
    for (const f of fields) h.delete(f);
  }
  async incrBy(key: string, value: number) {
    const n = Number((await this.get(key)) ?? 0) + value;
    const e = this.live(key);
    this.m.set(key, { v: String(n), ...(e?.exp !== undefined ? { exp: e.exp } : {}) });
    return n;
  }
  async zAdd(key: string, ...members: ZMember[]) {
    const z = this.zset(key);
    for (const m of members) z.set(m.member, m.score);
    return members.length;
  }
  private sorted(key: string): ZMember[] {
    return [...this.zset(key).entries()]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => a.score - b.score || a.member.localeCompare(b.member));
  }
  async zRange(key: string, start: number, stop: number, options?: { by: 'rank' | 'score'; reverse?: boolean }) {
    let all = this.sorted(key);
    if (options?.reverse) all = all.reverse();
    const end = stop < 0 ? all.length + stop : stop;
    return all.slice(start, end + 1);
  }
  async zRank(key: string, member: string) {
    const i = this.sorted(key).findIndex((m) => m.member === member);
    return i < 0 ? undefined : i;
  }
  async zScore(key: string, member: string) {
    return this.zset(key).get(member);
  }
  async zCard(key: string) {
    return this.zset(key).size;
  }
  async zRem(key: string, members: string[]) {
    const z = this.zset(key);
    let n = 0;
    for (const m of members) if (z.delete(m)) n++;
    return n;
  }
}
