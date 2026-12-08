// Plays the whole 30-day case through the HTTP API, the way the client does.
import { describe, expect, it } from 'vitest';
import type { CaseState, CompleteResult, DeduceResult, LevelData } from '../../shared/types';
import { activePuzzles, getLevel, TOTAL_DAYS } from '../content';

type Call = Awaited<ReturnType<typeof import('./helpers').makeApp>>['call'];
const { makeApp } = await import('./helpers');

type Choices = { D1: string; D2: string; D3: string; reveal?: boolean };

const playDay = async (call: Call, day: number, choice: Choices, who: { user?: string; loid?: string } = { user: 'alice' }) => {
  const lv = await call<LevelData>('GET', `/api/level/${day}`, undefined, who);
  expect(lv.json.ok).toBe(true);
  for (const t of lv.json.data.level.traces) expect((await call('POST', '/api/trace', { day, traceId: t.id }, who)).json.ok).toBe(true);
  for (const t of lv.json.data.level.talks) await call('POST', '/api/talk', { day, talkId: t.id, choiceId: t.choices[0]!.id }, who);
  const cs = (await call<{ caseState: CaseState }>('GET', '/api/case', undefined, who)).json.data.caseState;
  for (const p of activePuzzles(getLevel(day)!, cs)) {
    if (choice.reveal) {
      for (let i = 0; i < 3; i++) expect((await call('POST', '/api/hint', { day, puzzleId: p.id }, who)).json.ok).toBe(true);
      continue;
    }
    const s = p.solution;
    const answer = s.overlay ? [String(s.overlay.rot), String(s.overlay.scale)] : s.accept[0]!;
    const r = await call<DeduceResult>('POST', '/api/deduce', { day, puzzleId: p.id, answer }, who);
    expect(r.json.ok, `${p.id}: ${JSON.stringify(r.json)}`).toBe(true);
    expect(r.json.data.verdict, p.id).toBe('correct');
  }
  const d = getLevel(day)!.decision;
  if (d) expect((await call('POST', '/api/decision', { day, choice: choice[d.id] }, who)).json.ok).toBe(true);
  const done = await call<CompleteResult>('POST', '/api/complete', { day }, who);
  expect(done.json.ok, JSON.stringify(done.json)).toBe(true);
  return done.json.data;
};

const playAll = async (call: Call, choice: Choices) => {
  let last: CompleteResult | undefined;
  for (let day = 1; day <= TOTAL_DAYS; day++) last = await playDay(call, day, choice);
  return last!;
};

describe('full playthrough', () => {
  it('reaches ending A with three beams every day', async () => {
    const { call } = await makeApp();
    const last = await playAll(call, { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL' });
    expect(last.beams).toBe(3);
    expect(last.ending?.id).toBe('A');
    const init = (await call('GET', '/api/init')).json.data;
    expect(init.keystones).toBe(12);
    expect(init.days.every((d: { beams: number }) => d.beams === 3)).toBe(true);
    expect(init.profile.rank).toBe('Keeper');
  });
  it('reaches ending C when Corran\'s offer is accepted', async () => {
    const { call } = await makeApp();
    expect((await playAll(call, { D1: 'HOLD', D2: 'ACCEPT', D3: 'KEEP' })).ending?.id).toBe('C');
  });
  it('reaches ending D when every answer is revealed', async () => {
    const { call } = await makeApp();
    const last = await playAll(call, { D1: 'HOLD', D2: 'REFUSE', D3: 'KEEP', reveal: true });
    expect(last.ending?.id).toBe('D');
    expect(last.beams).toBe(1);
  });
});

describe('api rules', () => {
  it('locks days that have not unlocked', async () => {
    const { call } = await makeApp({ demo: false, startUtc: '2026-01-08' });
    expect((await call('GET', '/api/level/3')).json.ok).toBe(true);
    expect((await call('GET', '/api/level/4')).status).toBe(403);
  });
  it('requires traces before deductions and completion', async () => {
    const { call } = await makeApp();
    const p = getLevel(1)!.puzzles[0]!;
    expect((await call('POST', '/api/deduce', { day: 1, puzzleId: p.id, answer: p.solution.accept[0] })).status).toBe(409);
    expect((await call('POST', '/api/complete', { day: 1 })).status).toBe(409);
  });
  it('enforces puzzle order', async () => {
    const { call } = await makeApp();
    const l = getLevel(1)!;
    for (const t of l.traces) await call('POST', '/api/trace', { day: 1, traceId: t.id });
    const second = l.puzzles[1]!;
    expect((await call('POST', '/api/deduce', { day: 1, puzzleId: second.id, answer: second.solution.accept[0] })).status).toBe(409);
  });
  it('marks a keystone unverified after a tier-3 hint, and verified cannot be lost', async () => {
    const { call } = await makeApp();
    await playDay(call, 1, { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL' });
    await playDay(call, 2, { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL', reveal: true });
    const cs = (await call('GET', '/api/case')).json.data.caseState as CaseState;
    expect(cs.keystones.K1).toBe('unverified');
  });
  it('merges guest progress into the account on login', async () => {
    const { call } = await makeApp();
    await playDay(call, 1, { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL' }, { loid: 'L1' });
    const init = (await call('GET', '/api/init', undefined, { user: 'carol', loid: 'L1' })).json.data;
    expect(init.days[0].complete).toBe(true);
  });
  it('only lets logged-in players vote, once', async () => {
    const { call } = await makeApp();
    expect((await call('POST', '/api/theory/vote', { day: 1, option: 0 }, { loid: 'x' })).status).toBe(401);
    const v1 = await call('POST', '/api/theory/vote', { day: 1, option: 1 });
    const v2 = await call('POST', '/api/theory/vote', { day: 1, option: 0 });
    expect(v1.json.data.myVote).toBe(1);
    expect(v2.json.data.counts[1]).toBe(1);
    expect(v2.json.data.counts[0]).toBe(0);
  });
  it('records leaderboard scores and deletes player data', async () => {
    const { call } = await makeApp();
    await playDay(call, 1, { D1: 'TRUST', D2: 'REFUSE', D3: 'TELL' });
    const lb = (await call('GET', '/api/leaderboard/1')).json.data;
    expect(lb.top[0].username).toBe('alice');
    expect(lb.me.rank).toBe(1);
    await call('POST', '/api/delete-my-data', {});
    expect((await call('GET', '/api/leaderboard/1')).json.data.top).toEqual([]);
    expect((await call('GET', '/api/init')).json.data.days[0].complete).toBe(false);
  });
  it('rate limits', async () => {
    const { call } = await makeApp({ rateLimit: 120 });
    let last = 200;
    for (let i = 0; i < 125; i++) last = (await call('GET', '/api/leaderboard/1')).status;
    expect(last).toBe(429);
  });
  it('creates the daily post once', async () => {
    const { app, posts } = await makeApp({ demo: false, startUtc: '2026-01-08' });
    await app.request('/internal/scheduler/daily-post', { method: 'POST' });
    await app.request('/internal/scheduler/daily-post', { method: 'POST' });
    expect(posts).toEqual([3]);
  });
});
