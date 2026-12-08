// The inline post view. Shows today's case and opens the game in expanded mode.
import './styles.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitData } from '../shared/types';
import { get } from './api';
import { openGame } from './platform';
import lighthouse from './lighthouse.jpg';

const Tower = () => (
  <svg className="tower" viewBox="0 0 64 96" aria-hidden="true">
    <path d="M32 6 L6 0 L6 12 Z" fill="rgba(246,196,83,0.5)" />
    <path d="M32 6 L58 0 L58 12 Z" fill="rgba(246,196,83,0.5)" />
    <rect x="24" y="2" width="16" height="10" rx="2" fill="#f6c453" />
    <path d="M22 14 H42 L46 92 H18 Z" fill="#e9eef7" />
    <rect x="22" y="34" width="22" height="7" fill="#c44a3c" />
    <rect x="20" y="62" width="25" height="7" fill="#c44a3c" />
  </svg>
);

const Splash = () => {
  const [data, setData] = useState<InitData | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    get<InitData>('/init').then(setData).catch((e: Error) => setError(e.message));
  }, []);
  const day = data?.days.find((d) => d.day === data.postDay);
  return (
    <main className="splash" style={{ backgroundImage: `linear-gradient(rgba(8,12,22,0.25), rgba(8,12,22,0.7)), url(${lighthouse})` }}>
      <Tower />
      <h1 className="title">AFTERLIGHT</h1>
      {error && <p className="muted">{error}</p>}
      {!data && !error && <p className="muted">Lighting the lamp…</p>}
      {data && day && (
        <>
          <p className="day">
            Day {day.day} of 30 · {day.title}
          </p>
          <p className="muted">{day.date}</p>
          <p className="muted">
            {day.complete ? `Solved · ${'✦'.repeat(day.beams)}${'✧'.repeat(3 - day.beams)}` : 'A lighthouse keeper vanished in 1979. The walls remember.'}
          </p>
          {data.profile.streak > 0 && <p className="muted">Streak {data.profile.streak}</p>}
          <button className="primary" onClick={(e) => openGame(e.nativeEvent, day.day)}>
            {day.complete ? 'Open the case' : day.day === 1 ? 'Begin the case' : 'Play today'}
          </button>
        </>
      )}
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>,
);
