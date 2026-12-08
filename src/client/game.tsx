// The expanded game view: case index, a day's case, Case File and settings.
import './styles.css';
import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { CaseState, EndingId, InitData, KeystoneId, Settings } from '../shared/types';
import { DEFAULT_SETTINGS } from '../shared/types';
import { ApiError, get, post } from './api';
import { login, toast } from './platform';
import { Level } from './components/Level';
import { Beams, Dialog } from './components/ui';

type Screen = { name: 'home' } | { name: 'level'; day: number } | { name: 'case' } | { name: 'settings' };
type CaseData = {
  caseState: CaseState;
  score: number;
  ending: { id: EndingId; title: string; text: string } | null;
  endingCounts: Record<string, number>;
};

const KEYSTONES: KeystoneId[] = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10', 'K11', 'K12'];
const DECISIONS: Record<string, string> = { D1: 'Trust Maren (day 12)', D2: "Corran's offer (day 20)", D3: 'Tell Rose (day 27)' };

const Home = ({ init, open, go }: { init: InitData; open: (d: number) => void; go: (s: Screen) => void }) => (
  <div className="col">
    <header className="panel">
      <h1>AFTERLIGHT</h1>
      <p className="muted">Merrow Island. A keeper vanished in 1979. The merrowite walls still hold what they saw.</p>
      {init.user.guest && (
        <div className="msg row">
          <span style={{ flex: 1 }}>You are playing as a guest. Log in to save your case file and streak to your account, vote, and join the leaderboard. Your progress so far comes with you.</span>
          <button className="small" onClick={login}>Log in</button>
        </div>
      )}
      <div className="stats">
        <div><b>{init.profile.streak}</b>Streak</div>
        <div><b>{init.profile.beamsTotal}</b>Beams</div>
        <div><b>{init.keystones}/12</b>Keystones</div>
        <div><b>{init.profile.rank}</b>Rank</div>
      </div>
      <div className="row" style={{ marginTop: '0.6em' }}>
        <button className="primary" onClick={() => open(init.today)}>Today: day {init.today}</button>
        <button onClick={() => go({ name: 'case' })}>Case File</button>
        <button onClick={() => go({ name: 'settings' })}>Settings</button>
      </div>
    </header>
    <section className="panel">
      <h2>Case index</h2>
      <div className="days">
        {init.days.map((d) => (
          <button key={d.day} className="daybtn" disabled={!d.unlocked} onClick={() => open(d.day)} aria-label={`Day ${d.day}: ${d.unlocked ? d.title : 'locked'}`}>
            <span className="n">Day {d.day}</span>
            <span>{d.unlocked ? d.title : 'Locked'}</span>
            {d.complete ? <Beams n={d.beams} /> : <span className="muted">{d.unlocked ? 'Unsolved' : ''}</span>}
          </button>
        ))}
      </div>
    </section>
  </div>
);

const CaseFile = ({ back }: { back: () => void }) => {
  const [d, setD] = useState<CaseData | null>(null);
  useEffect(() => {
    get<CaseData>('/case').then(setD).catch((e: Error) => toast(e.message));
  }, []);
  if (!d) return <div className="panel muted">Opening the Case File…</div>;
  const counts = Object.values(d.endingCounts).reduce((a, b) => a + b, 0);
  return (
    <div className="col">
      <div className="panel">
        <button className="small ghost" onClick={back}>← Back</button>
        <h1>Case File</h1>
        <p>Case score: <b>{d.score}</b>. Eleven or more lights the best ending; seven or more saves the tower.</p>
      </div>
      <section className="panel">
        <h2>Keystones</h2>
        <div className="row">
          {KEYSTONES.map((k) => {
            const s = d.caseState.keystones[k];
            return (
              <span key={k} className={`tag ${s === 'verified' ? 'ok' : s ? 'bad' : ''}`}>
                {k}: {s ?? 'not found'}
              </span>
            );
          })}
        </div>
        <p className="muted">A keystone revealed by the third hint or by running out of attempts is unverified: the council will dispute it.</p>
      </section>
      <section className="panel">
        <h2>Decisions</h2>
        {Object.entries(DECISIONS).map(([id, label]) => (
          <p key={id}>
            {label}: <b>{d.caseState.decisions[id as keyof CaseState['decisions']] ?? 'not made yet'}</b>
          </p>
        ))}
        <h3>Trust</h3>
        <p className="muted">
          Maren {d.caseState.rel.maren} · Agnes {d.caseState.rel.agnes} · Rose {d.caseState.rel.rose} · Bram {d.caseState.rel.bram}
        </p>
      </section>
      {d.ending && (
        <section className="panel">
          <h2>Ending {d.ending.id}: {d.ending.title}</h2>
          <p>{d.ending.text}</p>
          {counts > 0 && (
            <p className="muted">
              Endings reached by all players: {(['A', 'B', 'C', 'D'] as const).map((e) => `${e} ${Math.round(((d.endingCounts[e] ?? 0) / counts) * 100)}%`).join(' · ')}
            </p>
          )}
        </section>
      )}
    </div>
  );
};

const SettingsScreen = ({ settings, save, back, onDeleted }: { settings: Settings; save: (s: Settings) => void; back: () => void; onDeleted: () => void }) => {
  const [confirming, setConfirming] = useState(false);
  const flag = (k: Exclude<keyof Settings, 'textSize'>, label: string, help: string) => (
    <label className="toggle">
      <input type="checkbox" checked={settings[k]} onChange={(e) => save({ ...settings, [k]: e.target.checked })} />
      <span>
        {label}
        <br />
        <span className="muted">{help}</span>
      </span>
    </label>
  );
  return (
    <div className="col">
      <div className="panel col">
        <button className="small ghost" onClick={back}>← Back</button>
        <h1>Settings</h1>
        <label className="row">
          Text size
          <select value={settings.textSize} onChange={(e) => save({ ...settings, textSize: Number(e.target.value) as Settings['textSize'] })}>
            <option value={100}>100%</option>
            <option value={125}>125%</option>
            <option value={150}>150%</option>
          </select>
        </label>
        {flag('highContrast', 'High contrast', 'Black background, brighter lines.')}
        {flag('assisted', 'Assisted search', 'Marks where traces are and lists them as buttons. No penalty.')}
        {flag('reducedMotion', 'Reduce motion', 'Stops glowing and pulsing.')}
        {flag('dyslexia', 'Dyslexia-friendly text', 'A more legible font with wider spacing.')}
        {flag('relaxedTimers', 'Relaxed timing', 'Toasts and messages stay on screen longer.')}
      </div>
      <div className="panel col">
        <h2>Your data</h2>
        <p className="muted">
          AFTERLIGHT stores your progress, streak and Case File for 30 days after you last play. Leaderboards store your username and score. Nothing else is
          collected.
        </p>
        <button onClick={() => setConfirming(true)}>Delete my data</button>
      </div>
      {confirming && (
        <Dialog title="Delete everything?" onClose={() => setConfirming(false)}>
          <p>This removes your progress, streak, Case File, votes and leaderboard entries. It cannot be undone.</p>
          <div className="row">
            <button className="primary" onClick={async () => {
              try {
                await post('/delete-my-data', {});
                toast('Your data was deleted.');
                setConfirming(false);
                onDeleted();
              } catch (e) {
                toast(e instanceof ApiError ? e.message : 'Could not delete.');
              }
            }}>Delete</button>
            <button onClick={() => setConfirming(false)}>Cancel</button>
          </div>
        </Dialog>
      )}
    </div>
  );
};

const App = () => {
  const [init, setInit] = useState<InitData | null>(null);
  const [error, setError] = useState('');
  const [screen, setScreen] = useState<Screen | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const load = useCallback(
    (first = false) =>
      get<InitData>('/init')
        .then((d) => {
          setInit(d);
          setSettings(d.profile.settings);
          if (first) setScreen({ name: 'level', day: d.postDay });
        })
        .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load.')),
    [],
  );
  useEffect(() => {
    get<InitData>('/init')
      .then((d) => {
        setInit(d);
        setSettings(d.profile.settings);
        setScreen({ name: 'level', day: d.postDay });
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load.'));
  }, []);

  const saveSettings = (s: Settings) => {
    setSettings(s);
    post('/settings', { settings: s }).catch(() => toast('Settings not saved.'));
  };

  const cls = ['app', settings.highContrast && 'hc', settings.dyslexia && 'dys', settings.textSize !== 100 && `ts${settings.textSize}`, !settings.reducedMotion && 'anim']
    .filter(Boolean)
    .join(' ');

  let body;
  if (error) body = <div className="panel">{error}</div>;
  else if (!init || !screen) body = <div className="panel muted">Lighting the lamp…</div>;
  else if (screen.name === 'home') body = <Home init={init} open={(day) => setScreen({ name: 'level', day })} go={setScreen} />;
  else if (screen.name === 'case') body = <CaseFile back={() => setScreen({ name: 'home' })} />;
  else if (screen.name === 'settings')
    body = <SettingsScreen settings={settings} save={saveSettings} back={() => setScreen({ name: 'home' })} onDeleted={() => void load()} />;
  else {
    const next = screen.day + 1;
    const nextOpen = init.days.find((d) => d.day === next)?.unlocked;
    body = (
      <Level
        key={screen.day}
        day={screen.day}
        assisted={settings.assisted}
        loggedIn={init.user.loggedIn}
        onHome={() => setScreen({ name: 'home' })}
        onNext={nextOpen ? () => setScreen({ name: 'level', day: next }) : null}
        onInit={() => void load()}
      />
    );
  }
  return (
    <div className={cls}>
      <main className="wrap">{body}</main>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
