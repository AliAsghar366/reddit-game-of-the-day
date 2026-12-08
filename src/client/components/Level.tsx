// One day's case: opening, scene, evidence, conversations, deductions, decision, result.
import { useEffect, useMemo, useState } from 'react';
import type {
  Card,
  CaseState,
  CompleteResult,
  DeduceResult,
  HintResult,
  LevelData,
  Line,
  Prop,
  PuzzlePublic,
  Talk,
  TracePublic,
} from '../../shared/types';
import { ApiError, get, post } from '../api';
import { share, toast } from '../platform';
import { PuzzleInput } from './Puzzles';
import { Scene } from './Scene';
import { Beams, Dialog, Leaderboard, Lines, TheoryBoard } from './ui';

type Msg = { verdict: string; message: string; solution?: string | undefined; hint?: string | undefined };
type Overlay =
  | { kind: 'card'; card: Card; fresh: boolean }
  | { kind: 'prop'; prop: Prop }
  | { kind: 'talk'; talk: Talk }
  | { kind: 'lines'; title: string; lines: Line[] }
  | { kind: 'reveal'; puzzle: PuzzlePublic }
  | null;

const resolved = (s: { solved: boolean; revealed: boolean } | undefined) => !!s && (s.solved || s.revealed);

export const Level = ({ day, assisted, loggedIn, onHome, onNext, onInit }: {
  day: number;
  assisted: boolean;
  loggedIn: boolean;
  onHome: () => void;
  onNext: (() => void) | null;
  onInit: () => void;
}) => {
  const [data, setData] = useState<LevelData | null>(null);
  const [error, setError] = useState('');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [msgs, setMsgs] = useState<Record<string, Msg>>({});
  const [answer, setAnswer] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [talkReply, setTalkReply] = useState('');
  const [decisionReply, setDecisionReply] = useState('');

  // The parent keys this component by day, so state starts fresh for each day.
  useEffect(() => {
    get<LevelData>(`/level/${day}`)
      .then((d) => {
        setData(d);
        const fresh = d.progress.traces.length === 0 && Object.keys(d.progress.puzzles).length === 0 && !d.progress.complete;
        if (fresh && d.level.opening.length) setOverlay({ kind: 'lines', title: d.level.title, lines: d.level.opening });
      })
      .catch((e: Error) => setError(e.message));
  }, [day]);

  const cardsById = useMemo(() => new Map((data?.level.cards ?? []).map((c) => [c.id, c])), [data]);
  if (error) return <div className="panel">{error} <button onClick={onHome}>Back</button></div>;
  if (!data) return <div className="panel muted">Loading day {day}…</div>;

  const { level, progress, caseState } = data;
  const foundCards = level.traces.filter((t) => progress.traces.includes(t.id)).map((t) => t.card);
  const evidence = [...new Set([...level.given, ...foundCards])].map((id) => cardsById.get(id)).filter((c): c is Card => !!c);
  const required = level.traces.filter((t) => t.required);
  const reqFound = required.filter((t) => progress.traces.includes(t.id)).length;
  const tracesReady = reqFound === required.length;
  const current = level.puzzles.find((p) => !resolved(progress.puzzles[p.id]));
  const allResolved = !current;
  const needsDecision = !!level.decision && !caseState.decisions[level.decision.id];
  const ready = tracesReady && allResolved && !needsDecision;

  const update = (fn: (d: LevelData) => LevelData) => setData((d) => (d ? fn(d) : d));
  const run = async <T,>(f: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true);
    try {
      return await f();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : 'Something went wrong.');
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  const onTrace = async (t: TracePublic) => {
    const r = await run(() => post<{ traces: string[]; ready: boolean }>('/trace', { day, traceId: t.id }));
    if (!r) return;
    update((d) => ({ ...d, progress: { ...d.progress, traces: r.traces } }));
    const card = cardsById.get(t.card);
    if (card) setOverlay({ kind: 'card', card, fresh: true });
  };

  const onTalk = async (talk: Talk, choiceId: string) => {
    const r = await run(() => post<{ talks: Record<string, string>; rel: CaseState['rel']; reply: string }>('/talk', { day, talkId: talk.id, choiceId }));
    if (!r) return;
    update((d) => ({ ...d, progress: { ...d.progress, talks: r.talks }, caseState: { ...d.caseState, rel: r.rel } }));
    setTalkReply(r.reply);
  };

  const onDeduce = async (p: PuzzlePublic) => {
    if (!answer) return;
    const r = await run(() => post<DeduceResult>('/deduce', { day, puzzleId: p.id, answer }));
    if (!r) return;
    update((d) => ({
      ...d,
      progress: { ...d.progress, puzzles: { ...d.progress.puzzles, [p.id]: r.state } },
      caseState: r.keystone ? { ...d.caseState, keystones: { ...d.caseState.keystones, [r.keystone.id]: r.keystone.status } } : d.caseState,
    }));
    const left = r.attemptsLeft !== null && r.verdict !== 'correct' && !r.solution ? ` ${r.attemptsLeft} attempt${r.attemptsLeft === 1 ? '' : 's'} left.` : '';
    setMsgs((m) => ({ ...m, [p.id]: { verdict: r.verdict, message: r.message + left, solution: r.solution } }));
    if (r.keystone) toast(`Keystone ${r.keystone.id} ${r.keystone.status === 'verified' ? 'verified' : 'recorded as unverified'}.`);
  };

  const onHint = async (p: PuzzlePublic, confirmed = false) => {
    const next = (progress.puzzles[p.id]?.hint ?? 0) + 1;
    // Sandboxed post views may block window.confirm, so the warning is an in-game dialog.
    if (next === 3 && !confirmed) return setOverlay({ kind: 'reveal', puzzle: p });
    const r = await run(() => post<HintResult>('/hint', { day, puzzleId: p.id }));
    if (!r) return;
    update((d) => ({ ...d, progress: { ...d.progress, puzzles: { ...d.progress.puzzles, [p.id]: r.state } } }));
    setMsgs((m) => ({ ...m, [p.id]: { verdict: r.tier === 3 ? 'revealed' : 'hint', message: '', hint: `Hint ${r.tier}: ${r.text}`, solution: r.solution } }));
  };

  const onDecision = async (choice: string) => {
    const r = await run(() => post<{ decisions: CaseState['decisions']; reply: string }>('/decision', { day, choice }));
    if (!r) return;
    update((d) => ({ ...d, caseState: { ...d.caseState, decisions: r.decisions } }));
    setDecisionReply(r.reply);
  };

  const onComplete = async () => {
    const r = await run(() => post<CompleteResult>('/complete', { day }));
    if (!r) return;
    setResult(r);
    update((d) => ({ ...d, progress: { ...d.progress, complete: true, beams: r.beams, insight: r.insight } }));
    onInit();
    if (level.closing.length) setOverlay({ kind: 'lines', title: 'Afterwards', lines: level.closing });
  };

  return (
    <div className="col">
      <header className="panel">
        <div className="spread">
          <button className="small ghost" onClick={onHome}>
            ← Case index
          </button>
          <span className="tag">{level.act}</span>
        </div>
        <h1>
          Day {level.day}: {level.title}
        </h1>
        <p className="muted">
          {level.date} · {level.location}
        </p>
        <p>
          <b>Objective:</b> {level.objective}
        </p>
        {progress.complete && <Beams n={progress.beams} />}
      </header>

      <div className="panel">
        <Scene level={level} progress={progress} assisted={assisted} onTrace={onTrace} onProp={(prop) => setOverlay({ kind: 'prop', prop })} />
        <p className="muted">
          Required traces: {reqFound} of {required.length}
          {level.traces.length > required.length && ` · optional: ${level.traces.filter((t) => !t.required && progress.traces.includes(t.id)).length} of ${level.traces.length - required.length}`}
        </p>
      </div>

      <section className="panel col" aria-label="Evidence">
        <h2>Evidence ({evidence.length})</h2>
        <div className="cards">
          {evidence.map((c) => (
            <button key={c.id} className={`card ${c.kind}`} onClick={() => setOverlay({ kind: 'card', card: c, fresh: false })}>
              <span className="k">
                {c.kind}
                {c.keystone ? ` · keystone ${c.keystone}` : ''}
              </span>
              <b>{c.title}</b>
            </button>
          ))}
        </div>
      </section>

      {level.talks.length > 0 && (
        <section className="panel col" aria-label="Conversations">
          <h2>Conversations</h2>
          <div className="row">
            {level.talks.map((t) => (
              <button key={t.id} onClick={() => { setTalkReply(''); setOverlay({ kind: 'talk', talk: t }); }}>
                {progress.talks[t.id] ? '✓ ' : ''}Talk: {t.lines[0]?.who ?? 'Someone'}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="panel col" aria-label="Deductions">
        <h2>Deductions</h2>
        {!tracesReady && <p className="msg">Find the evidence first: {reqFound} of {required.length} required traces recorded. Turn the dial and sweep the merrowite with the Lens.</p>}
        {level.puzzles.map((p) => {
          const st = progress.puzzles[p.id];
          const m = msgs[p.id];
          const isCurrent = current?.id === p.id && tracesReady;
          const done = resolved(st);
          return (
            <article key={p.id} data-puzzle={p.id} className="puzzle panel" style={{ background: 'var(--panel-2)' }} aria-label={p.title}>
              <div className="spread">
                <h3>
                  {p.title}
                  {p.keystone && <span className="tag key" style={{ marginLeft: 8 }}>Keystone {p.keystone}</span>}
                </h3>
                {done && <span className={`tag ${st?.solved ? 'ok' : 'bad'}`}>{st?.solved ? 'Solved' : 'Revealed'}</span>}
                {!done && !isCurrent && <span className="tag">Locked</span>}
              </div>
              {isCurrent && (
                <>
                  <PuzzleInput key={p.id} p={p} level={level} cards={evidence} setAnswer={setAnswer} />
                  <div className="row">
                    <button className="primary" disabled={!answer || busy} onClick={() => onDeduce(p)}>
                      Deduce
                    </button>
                    <button className="ghost" disabled={busy} onClick={() => onHint(p)}>
                      Hint {st?.hint ? `(${st.hint}/3 used)` : ''}
                    </button>
                    <span className="muted">
                      {p.maxAttempts === null ? 'Unlimited attempts' : `${Math.max(0, p.maxAttempts - (st?.attempts ?? 0))} of ${p.maxAttempts} attempts left`}
                    </span>
                  </div>
                </>
              )}
              {m && (
                <div aria-live="polite" className="col">
                  {m.hint && <p className="msg near">{m.hint}</p>}
                  {m.message && <p className={`msg ${m.verdict === 'correct' ? 'ok' : m.verdict === 'near' || m.verdict === 'partial' ? 'near' : 'bad'}`}>{m.message}</p>}
                  {m.solution && <p className="msg ok">{m.solution}</p>}
                </div>
              )}
            </article>
          );
        })}
      </section>

      {level.decision && tracesReady && allResolved && (
        <section className="panel col" aria-label="Decision">
          <h2>Decision</h2>
          <p>{level.decision.prompt}</p>
          {caseState.decisions[level.decision.id] ? (
            <p className="msg ok">
              You chose: {level.decision.options.find((o) => o.id === caseState.decisions[level.decision!.id])?.label}
              {decisionReply && <><br />{decisionReply}</>}
            </p>
          ) : (
            <div className="col">
              {level.decision.options.map((o) => (
                <button key={o.id} disabled={busy} onClick={() => onDecision(o.id)}>
                  {o.label}
                </button>
              ))}
              <p className="muted">This choice changes later days and the ending. It cannot be undone.</p>
            </div>
          )}
        </section>
      )}

      {!result && (
        <div className="row">
          <button className="primary" disabled={!ready || busy} onClick={onComplete}>
            {progress.complete ? 'Show result again' : 'Close the day'}
          </button>
          {!ready && <span className="muted">Finish the traces, deductions{level.decision ? ' and the decision' : ''} to close the day.</span>}
        </div>
      )}

      {result && (
        <section className="panel col result" aria-label="Result">
          <h2>Day {level.day} closed</h2>
          <div className="big">
            <Beams n={result.beams} />
          </div>
          <p>
            Insight {result.insight} · Streak {result.streak} · Rank {result.rank}
          </p>
          {result.ending && (
            <div className="panel col" style={{ textAlign: 'left' }}>
              <h2>
                Ending {result.ending.id}: {result.ending.title}
              </h2>
              <p>{result.ending.text}</p>
              <p className="muted">Case score {result.ending.score} (verified keystones plus trust).</p>
            </div>
          )}
          <div className="row" style={{ justifyContent: 'center' }}>
            <button onClick={() => share(result.shareText)}>Share result</button>
            {onNext && (
              <button className="primary" onClick={onNext}>
                Next day →
              </button>
            )}
            <button className="ghost" onClick={onHome}>
              Case index
            </button>
          </div>
          <TheoryBoard day={day} loggedIn={loggedIn} />
          <Leaderboard day={day} />
        </section>
      )}

      {overlay?.kind === 'lines' && (
        <Dialog title={overlay.title} onClose={() => setOverlay(null)}>
          <Lines lines={overlay.lines} />
          <button className="primary" onClick={() => setOverlay(null)}>
            Continue
          </button>
        </Dialog>
      )}
      {overlay?.kind === 'card' && (
        <Dialog title={overlay.fresh ? 'Trace recorded' : overlay.card.title} onClose={() => setOverlay(null)}>
          <span className="tag">
            {overlay.card.kind}
            {overlay.card.keystone ? ` · keystone ${overlay.card.keystone}` : ''}
          </span>
          {overlay.fresh && <h3>{overlay.card.title}</h3>}
          <p>{overlay.card.body}</p>
          <button className="primary" onClick={() => setOverlay(null)}>
            Add to evidence
          </button>
        </Dialog>
      )}
      {overlay?.kind === 'reveal' && (
        <Dialog title="Reveal the answer?" onClose={() => setOverlay(null)}>
          <p>The third hint shows the answer. {overlay.puzzle.keystone ? 'This keystone will stay unverified, which weakens your case at the council.' : 'It costs insight and beams.'}</p>
          <div className="row">
            <button className="primary" onClick={() => { const p = overlay.puzzle; setOverlay(null); void onHint(p, true); }}>
              Reveal
            </button>
            <button onClick={() => setOverlay(null)}>Keep thinking</button>
          </div>
        </Dialog>
      )}
      {overlay?.kind === 'prop' && (
        <Dialog title={overlay.prop.label} onClose={() => setOverlay(null)}>
          <p>{overlay.prop.note ?? 'Nothing unusual in the present day.'}</p>
          <button onClick={() => setOverlay(null)}>Close</button>
        </Dialog>
      )}
      {overlay?.kind === 'talk' && (
        <Dialog title="Conversation" onClose={() => setOverlay(null)}>
          <Lines lines={overlay.talk.lines} />
          {progress.talks[overlay.talk.id] ? (
            <p className="msg ok">
              You said: {overlay.talk.choices.find((c) => c.id === progress.talks[overlay.talk.id])?.label}
              {talkReply && <><br />{talkReply}</>}
            </p>
          ) : (
            <div className="col">
              {overlay.talk.choices.map((c) => (
                <button key={c.id} disabled={busy} onClick={() => onTalk(overlay.talk, c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
          <button className="ghost" onClick={() => setOverlay(null)}>
            Close
          </button>
        </Dialog>
      )}
    </div>
  );
};
