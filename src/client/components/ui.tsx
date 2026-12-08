// Small shared pieces: dialog, beams, dialogue lines, Theory Board, leaderboard.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { LeaderboardData, Line, TheoryData } from '../../shared/types';
import { ApiError, get, post } from '../api';
import { login, toast } from '../platform';

export const Beams = ({ n }: { n: number }) => (
  <span className="beams" aria-label={`${n} of 3 beams`}>
    {'✦'.repeat(n)}
    {'✧'.repeat(Math.max(0, 3 - n))}
  </span>
);

export const Dialog = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, []);
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
};

export const Lines = ({ lines }: { lines: Line[] }) => (
  <div className="col">
    {lines.map((l, i) => (
      <p key={i} className={`line ${l.who === 'Notebook' ? 'notebook' : ''}`}>
        {l.who !== 'Notebook' && <span className="who">{l.who}</span>}
        {l.text}
      </p>
    ))}
  </div>
);

export const TheoryBoard = ({ day, loggedIn }: { day: number; loggedIn: boolean }) => {
  const [t, setT] = useState<TheoryData | null>(null);
  useEffect(() => {
    get<TheoryData>(`/theory/${day}`).then(setT).catch(() => setT(null));
  }, [day]);
  if (!t) return null;
  const total = (t.counts ?? []).reduce((a, b) => a + b, 0);
  const vote = async (option: number) => {
    try {
      setT(await post<TheoryData>('/theory/vote', { day, option }));
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Could not vote.');
    }
  };
  return (
    <div className="panel col" style={{ textAlign: 'left' }}>
      <h3>Theory Board</h3>
      <p>{t.question}</p>
      <div className="bars">
        {t.options.map((o, i) => {
          const n = t.counts?.[i] ?? 0;
          const pct = total ? Math.round((n / total) * 100) : 0;
          return t.counts ? (
            <div key={o} className="bar">
              <span style={{ width: `${pct}%` }} />
              <div>
                <span>
                  {t.myVote === i ? '● ' : ''}
                  {o}
                </span>
                <span>{pct}%</span>
              </div>
            </div>
          ) : (
            <button key={o} disabled={!loggedIn} onClick={() => vote(i)}>
              {o}
            </button>
          );
        })}
      </div>
      {!loggedIn && !t.counts && (
        <p className="muted">
          Log in to vote; your game data is saved to your account. Results open once you vote or the day passes.{' '}
          <button className="small" onClick={login}>Log in</button>
        </p>
      )}
    </div>
  );
};

export const Leaderboard = ({ day }: { day: number }) => {
  const [lb, setLb] = useState<LeaderboardData | null>(null);
  useEffect(() => {
    get<LeaderboardData>(`/leaderboard/${day}`).then(setLb).catch(() => setLb(null));
  }, [day]);
  if (!lb) return null;
  return (
    <div className="panel col" style={{ textAlign: 'left' }}>
      <h3>Day {day} leaderboard</h3>
      {lb.top.length === 0 && <p className="muted">No logged-in solvers yet.</p>}
      <ol>
        {lb.top.map((r, i) => (
          <li key={i}>
            u/{r.username} · {r.insight}
          </li>
        ))}
      </ol>
      {lb.me && <p className="muted">You: #{lb.me.rank} with {lb.me.insight} insight.</p>}
    </div>
  );
};
