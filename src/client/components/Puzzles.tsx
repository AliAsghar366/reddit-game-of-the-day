// One input component per puzzle type. Each builds the answer array the server's
// checkAnswer() expects (see src/server/core/rules.ts) and reports it with setAnswer.
import { useEffect, useState } from 'react';
import type { Card, LevelPublic, PuzzlePublic } from '../../shared/types';

type Answer = string[] | null;
type InputProps<C> = { c: C; level: LevelPublic; cards: Card[]; setAnswer: (a: Answer) => void };

/** Rotate and scale points around (50, 50). Mirrors transformPoints on the server. */
const transform = (pts: [number, number][], rotDeg: number, scale: number): [number, number][] => {
  const r = (rotDeg * Math.PI) / 180;
  return pts.map(([x, y]) => {
    const dx = (x - 50) * scale;
    const dy = (y - 50) * scale;
    return [50 + dx * Math.cos(r) - dy * Math.sin(r), 50 + dx * Math.sin(r) + dy * Math.cos(r)];
  });
};

const Dial = ({ c, level, setAnswer }: InputProps<{ question: string; multi?: boolean }>) => {
  const [sel, setSel] = useState<string[]>([]);
  useEffect(() => setAnswer(sel.length ? sel : null), [sel, setAnswer]);
  return (
    <div className="col">
      <p>{c.question}</p>
      <div className="row" role={c.multi ? 'group' : 'radiogroup'}>
        {level.strata.map((s) => {
          const on = sel.includes(s.id);
          return (
            <button
              key={s.id}
              className={`small ${on ? 'sel' : ''}`}
              aria-pressed={on}
              onClick={() => setSel(c.multi ? (on ? sel.filter((x) => x !== s.id) : [...sel, s.id]) : [s.id])}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Recon = ({ c, setAnswer }: InputProps<{ text: string; blanks: string[][] }>) => {
  const [vals, setVals] = useState<string[]>(() => c.blanks.map(() => ''));
  useEffect(() => setAnswer(vals.every((v) => v) ? vals : null), [vals, setAnswer]);
  const parts = c.text.split(/(\{\d+\})/);
  return (
    <p className="recon">
      {parts.map((part, i) => {
        const m = /^\{(\d+)\}$/.exec(part);
        if (!m) return <span key={i}>{part}</span>;
        const b = Number(m[1]);
        return (
          <select
            key={i}
            aria-label={`Blank ${b + 1}`}
            value={vals[b] ?? ''}
            onChange={(e) => setVals((v) => v.map((x, j) => (j === b ? e.target.value : x)))}
          >
            <option value="">— choose —</option>
            {(c.blanks[b] ?? []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        );
      })}
    </p>
  );
};

const CardPick = ({ prompt, pick, allowNone, cards, setAnswer }: { prompt: string; pick: number; allowNone?: boolean | undefined; cards: Card[]; setAnswer: (a: Answer) => void }) => {
  const [sel, setSel] = useState<string[]>([]);
  useEffect(() => setAnswer(sel.length === pick || (sel[0] === 'NONE' && sel.length === 1) ? sel : null), [sel, pick, setAnswer]);
  const toggle = (id: string) => {
    if (id === 'NONE') return setSel(['NONE']);
    const cur = sel.filter((x) => x !== 'NONE');
    if (cur.includes(id)) return setSel(cur.filter((x) => x !== id));
    setSel(pick === 1 ? [id] : [...cur, id].slice(-pick));
  };
  return (
    <div className="col">
      <p>{prompt}</p>
      <p className="muted">Present {pick === 1 ? 'one card' : `${pick} cards`} from your evidence.</p>
      <div className="cards">
        {cards.map((cd) => (
          <button key={cd.id} className={`card ${cd.kind} ${sel.includes(cd.id) ? 'sel' : ''}`} aria-pressed={sel.includes(cd.id)} onClick={() => toggle(cd.id)}>
            <span className="k">{cd.kind}</span>
            <b>{cd.title}</b>
            <span className="muted">{cd.body}</span>
          </button>
        ))}
        {allowNone && (
          <button className={`card ${sel[0] === 'NONE' ? 'sel' : ''}`} aria-pressed={sel[0] === 'NONE'} onClick={() => toggle('NONE')}>
            <span className="k">no card</span>
            <b>Nothing disproves this yet</b>
          </button>
        )}
      </div>
    </div>
  );
};

const Seq = ({ c, setAnswer }: InputProps<{ instruction: string; items: { id: string; label: string }[]; slots?: string[] }>) => {
  const [order, setOrder] = useState(c.items);
  const [touched, setTouched] = useState(false);
  useEffect(() => setAnswer(touched ? order.map((i) => i.id) : null), [order, touched, setAnswer]);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j]!, next[i]!];
    setOrder(next);
    setTouched(true);
  };
  return (
    <div className="col seq">
      <p>{c.instruction}</p>
      <ol>
        {order.map((it, i) => (
          <li key={it.id}>
            <span className="tag">{c.slots?.[i] ?? i + 1}</span>
            <span style={{ flex: 1 }}>{it.label}</span>
            <button className="small" aria-label={`Move ${it.label} up`} disabled={i === 0} onClick={() => move(i, -1)}>
              ↑
            </button>
            <button className="small" aria-label={`Move ${it.label} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>
              ↓
            </button>
          </li>
        ))}
      </ol>
      {!touched && (
        <button className="small ghost" onClick={() => setTouched(true)}>
          This order is right as it is
        </button>
      )}
    </div>
  );
};

const Overlay = ({ c, setAnswer }: InputProps<{ instruction: string; base: [number, number][]; layer: [number, number][]; labels?: string[]; scale: boolean }>) => {
  const [rot, setRot] = useState(0);
  const [scale, setScale] = useState(1);
  useEffect(() => setAnswer([String(rot), String(scale)]), [rot, scale, setAnswer]);
  const pts = transform(c.layer, rot, scale);
  return (
    <div className="col">
      <p>{c.instruction}</p>
      <svg className="overlay-svg" viewBox="0 0 100 100" role="img" aria-label="Overlay: hollow rings are the scene, filled dots are the layer you turn">
        {c.base.map(([x, y], i) => (
          <g key={`b${i}`}>
            <circle cx={x} cy={y} r="4" fill="none" stroke="#f6c453" strokeWidth="0.8" />
            {c.labels?.[i] && (
              <text x={x + 5} y={y + 1} fontSize="3.5" fill="#a4b0c4">
                {c.labels[i]}
              </text>
            )}
          </g>
        ))}
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#7fd6e8" strokeWidth="0.4" strokeDasharray="1 1" />
        {pts.map(([x, y], i) => (
          <circle key={`l${i}`} cx={x} cy={y} r="2" fill="#7fd6e8" />
        ))}
      </svg>
      <label className="col">
        Rotation: {rot}°
        <input type="range" min={-180} max={180} step={1} value={rot} onChange={(e) => setRot(Number(e.target.value))} />
      </label>
      {c.scale && (
        <label className="col">
          Scale: {scale.toFixed(2)}
          <input type="range" min={0.5} max={1.5} step={0.01} value={scale} onChange={(e) => setScale(Number(e.target.value))} />
        </label>
      )}
    </div>
  );
};

const Cipher = ({ c, setAnswer }: InputProps<{ prompt: string; display?: string; mirrored?: boolean; placeholder?: string }>) => {
  const [text, setText] = useState('');
  const [flipped, setFlipped] = useState(false);
  useEffect(() => setAnswer(text.trim() ? [text] : null), [text, setAnswer]);
  return (
    <div className="col">
      <p>{c.prompt}</p>
      {c.display && (
        <div className="row">
          <span className={`cipher ${c.mirrored && !flipped ? 'mirror' : ''}`}>{c.display}</span>
          {c.mirrored && (
            <button className="small" onClick={() => setFlipped(!flipped)}>
              Flip
            </button>
          )}
        </div>
      )}
      <input type="text" aria-label="Your reading" placeholder={c.placeholder ?? 'Type your answer'} value={text} onChange={(e) => setText(e.target.value)} />
    </div>
  );
};

const Ledger = ({ c, setAnswer }: InputProps<{ prompt: string; columns: string[]; rows: { id: string; cells: string[] }[]; mode: 'row' | 'choice' | 'number'; choices?: string[] }>) => {
  const [val, setVal] = useState('');
  useEffect(() => setAnswer(val.trim() ? [val.trim()] : null), [val, setAnswer]);
  return (
    <div className="col">
      <p>{c.prompt}</p>
      <table className="ledger">
        <thead>
          <tr>
            {c.columns.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.rows.map((r) => (
            <tr
              key={r.id}
              className={c.mode === 'row' ? `pick ${val === r.id ? 'sel' : ''}` : ''}
              onClick={() => c.mode === 'row' && setVal(r.id)}
              tabIndex={c.mode === 'row' ? 0 : -1}
              aria-selected={c.mode === 'row' ? val === r.id : undefined}
              onKeyDown={(e) => c.mode === 'row' && (e.key === 'Enter' || e.key === ' ') && setVal(r.id)}
            >
              {r.cells.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {c.mode === 'choice' && (
        <div className="col">
          {(c.choices ?? []).map((ch) => (
            <button key={ch} className={val === ch ? 'sel' : ''} aria-pressed={val === ch} onClick={() => setVal(ch)}>
              {ch}
            </button>
          ))}
        </div>
      )}
      {c.mode === 'number' && <input type="number" aria-label="Number" value={val} onChange={(e) => setVal(e.target.value)} />}
    </div>
  );
};

const Prism = ({ c, setAnswer }: InputProps<{ prompt: string; prisms: string[]; positions: number[]; target: string }>) => {
  const [idx, setIdx] = useState<number[]>(() => c.prisms.map(() => 0));
  useEffect(() => setAnswer(idx.map((i) => String(c.positions[i] ?? 0))), [idx, c.positions, setAnswer]);
  return (
    <div className="col">
      <p>{c.prompt}</p>
      <div className="row">
        {c.prisms.map((p, i) => {
          const angle = c.positions[idx[i] ?? 0] ?? 0;
          return (
            <button key={p} onClick={() => setIdx((v) => v.map((x, j) => (j === i ? (x + 1) % c.positions.length : x)))} aria-label={`${p}: ${angle} degrees. Tap to rotate.`}>
              <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="18" fill="none" stroke="#2c3c57" />
                <line x1="22" y1="22" x2={22 + 16 * Math.cos((-angle * Math.PI) / 180)} y2={22 + 16 * Math.sin((-angle * Math.PI) / 180)} stroke="#f6c453" strokeWidth="3" />
              </svg>
              <div>
                {p}: {angle}°
              </div>
            </button>
          );
        })}
      </div>
      <p className="muted">Target: {c.target}</p>
    </div>
  );
};

const Signal = ({ c, setAnswer }: InputProps<{ prompt: string; cue?: string }>) => {
  const [seq, setSeq] = useState('');
  useEffect(() => setAnswer(seq ? [seq] : null), [seq, setAnswer]);
  return (
    <div className="col">
      <p>{c.prompt}</p>
      {c.cue && <p className="muted">{c.cue}</p>}
      <div className="signal" aria-live="polite" aria-label="Your signal">
        {seq.split('').map((s) => (s === 'x' ? '●' : '·')).join(' ') || '—'}
      </div>
      <div className="row">
        <button onClick={() => setSeq((s) => (s + 'x').slice(0, 16))}>Flash</button>
        <button onClick={() => setSeq((s) => (s + '_').slice(0, 16))}>Pause</button>
        <button className="ghost" onClick={() => setSeq('')}>
          Clear
        </button>
      </div>
    </div>
  );
};

const Sweep = ({ c, setAnswer }: InputProps<{ prompt: string; rows: number; cols: number; pattern: string }>) => {
  const [cell, setCell] = useState('');
  useEffect(() => setAnswer(cell ? [cell] : null), [cell, setAnswer]);
  return (
    <div className="col">
      <p>{c.prompt}</p>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${c.cols}, 1fr)` }} role="grid" aria-label={`${c.pattern} stones`}>
        {Array.from({ length: c.rows }, (_, r) =>
          Array.from({ length: c.cols }, (_, k) => {
            const id = `r${r + 1}c${k + 1}`;
            return (
              <button key={id} className={cell === id ? 'sel' : ''} aria-label={`Row ${r + 1}, column ${k + 1}`} aria-pressed={cell === id} onClick={() => setCell(id)}>
                {cell === id ? '◆' : ''}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
};

const LinePick = ({ options, setAnswer }: { options: string[]; setAnswer: (a: Answer) => void }) => {
  const [sel, setSel] = useState('');
  useEffect(() => setAnswer(sel ? [sel] : null), [sel, setAnswer]);
  return (
    <div className="col">
      {options.map((o) => (
        <button key={o} className={sel === o ? 'sel' : ''} aria-pressed={sel === o} onClick={() => setSel(o)}>
          {o}
        </button>
      ))}
    </div>
  );
};

/** Renders the right input for a puzzle. */
export const PuzzleInput = ({ p, level, cards, setAnswer }: { p: PuzzlePublic; level: LevelPublic; cards: Card[]; setAnswer: (a: Answer) => void }) => {
  const cfg = p.config;
  switch (cfg.type) {
    case 'DIAL':
      return <Dial c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'RECON':
      return <Recon c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'CONTRA':
      return <CardPick prompt={cfg.c.claim} pick={cfg.c.pick} allowNone={cfg.c.allowNone} cards={cards} setAnswer={setAnswer} />;
    case 'DIALOGUE':
      return (
        <div className="col">
          <p>
            <b>{cfg.c.speaker}:</b> {cfg.c.line}
          </p>
          {cfg.c.lineOptions ? <LinePick options={cfg.c.lineOptions} setAnswer={setAnswer} /> : <CardPick prompt="Answer with evidence." pick={1} cards={cards} setAnswer={setAnswer} />}
        </div>
      );
    case 'SEQ':
      return <Seq c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'OVERLAY':
      return <Overlay c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'CIPHER':
      return <Cipher c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'LEDGER':
      return <Ledger c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'PRISM':
      return <Prism c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'SIGNAL':
      return <Signal c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
    case 'SWEEP':
      return <Sweep c={cfg.c} level={level} cards={cards} setAnswer={setAnswer} />;
  }
};
