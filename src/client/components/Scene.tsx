// The scene: SVG props, the strata dial and the Lens.
// Coordinates in content are percentages (0-100); the scene is drawn 4:3, so y is scaled by 0.75.
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { LevelPublic, LevelProgress, Mood, Prop, TracePublic } from '../../shared/types';

const H = 75;
const LENS_R = 11;
/** Content gives every level a 'present' stratum; the others are past moments. */
const PRESENT = 'present';

const MOOD: Record<Mood, [string, string]> = {
  interior: ['#2a2320', '#120f0d'],
  night: ['#16223a', '#070b14'],
  coast: ['#3c5a73', '#142231'],
  storm: ['#263241', '#0a0e14'],
  dark: ['#0d0d10', '#020203'],
  dawn: ['#d08a5a', '#2b3550'],
};

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

type Props = {
  level: LevelPublic;
  progress: LevelProgress;
  assisted: boolean;
  onTrace: (t: TracePublic) => void;
  onProp: (p: Prop) => void;
};

export const Scene = ({ level, progress, assisted, onTrace, onProp }: Props) => {
  const [stratum, setStratum] = useState<string>(level.strata[0]?.id ?? PRESENT);
  const [lens, setLens] = useState({ x: 50, y: 50 });
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const [c1, c2] = MOOD[level.mood];
  const past = stratum !== PRESENT;
  const lensOn = true;
  const here = useMemo(() => level.traces.filter((t) => t.stratum === stratum), [level.traces, stratum]);
  const visible = here.filter((t) => progress.traces.includes(t.id) || dist(t, lens) <= LENS_R);
  const under = here.find((t) => dist(t, lens) <= LENS_R && !progress.traces.includes(t.id));

  const toScene = (e: PointerEvent<SVGSVGElement>) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setLens({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = e.shiftKey ? 8 : 3;
    const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = move[e.key];
    if (m) {
      e.preventDefault();
      setLens((l) => ({ x: Math.max(0, Math.min(100, l.x + m[0])), y: Math.max(0, Math.min(100, l.y + m[1])) }));
    } else if ((e.key === 'Enter' || e.key === ' ') && under) {
      e.preventDefault();
      onTrace(under);
    }
  };

  const foundHere = here.filter((t) => progress.traces.includes(t.id)).length;
  const label = level.strata.find((s) => s.id === stratum)?.label ?? 'Present day';

  return (
    <section className="col" aria-label="Scene">
      <div className="dial" role="radiogroup" aria-label="Strata dial: choose a time to view">
        {level.strata.map((s) => (
          <button
            key={s.id}
            role="radio"
            aria-checked={stratum === s.id}
            className={`small ${stratum === s.id ? 'sel' : ''}`}
            onClick={() => setStratum(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="scene-wrap">
        <svg
          ref={svg}
          className="scene"
          viewBox={`0 0 100 ${H}`}
          tabIndex={0}
          role="application"
          aria-label={`Viewing ${label}. Move the Lens with the arrow keys; press Enter to record a trace.`}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            toScene(e);
          }}
          onPointerMove={(e) => {
            if (dragging.current || e.pointerType === 'mouse') toScene(e);
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
        >
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c1} />
              <stop offset="1" stopColor={c2} />
            </linearGradient>
            <radialGradient id="glow">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#7fd6e8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="100" height={H} fill="url(#bg)" />
          {past && <rect x="0" y="0" width="100" height={H} fill="#7fd6e8" opacity="0.06" />}
          {level.props.map((p) => (
            <g key={p.id} className={`prop ${p.afterlight ? 'al' : ''}`} style={{ cursor: 'crosshair' }}>
              <rect
                x={p.x}
                y={p.y * 0.75}
                width={p.w}
                height={p.h * 0.75}
                rx="1"
                fill={p.afterlight ? (past ? 'rgba(127,214,232,0.22)' : 'rgba(160,170,190,0.28)') : 'rgba(255,255,255,0.10)'}
                opacity={past && !p.afterlight ? 0.35 : 1}
              />
              <text x={p.x + 1} y={p.y * 0.75 + 3.2}>
                {p.label}
              </text>
            </g>
          ))}
          {assisted && here.filter((t) => !progress.traces.includes(t.id)).map((t) => (
            <circle key={`h-${t.id}`} className="hintdot" cx={t.x} cy={t.y * 0.75} r="4" />
          ))}
          {lensOn &&
            visible.map((t) => {
              const found = progress.traces.includes(t.id);
              return (
                <g key={t.id} className={`trace ${found ? 'found' : ''}`} onClick={() => !found && onTrace(t)} role="button" aria-label={found ? 'Recorded trace' : 'Record this trace'}>
                  <circle className="glow pulse" cx={t.x} cy={t.y * 0.75} r="2.6" opacity="0.9" />
                  <circle cx={t.x} cy={t.y * 0.75} r="6" fill="url(#glow)" opacity="0.5" />
                </g>
              );
            })}
          {lensOn && <circle className="lens" cx={lens.x} cy={lens.y * 0.75} r={LENS_R * 0.75} />}
        </svg>
      </div>
      <div className="spread">
        <span className="muted" aria-live="polite">
          {under
            ? 'Something glows under the Lens. Tap it (or press Enter) to record it.'
            : `${label}: ${foundHere} of ${here.length} traces recorded here. Drag the Lens over the merrowite.`}
        </span>
        {under && (
          <button className="primary small" onClick={() => onTrace(under)}>
            Record trace
          </button>
        )}
      </div>
      {assisted && here.length > 0 && (
        <div className="row" aria-label="Assisted search">
          {here.map((t) => (
            <button key={t.id} className="small" disabled={progress.traces.includes(t.id)} onClick={() => setLens({ x: t.x, y: t.y })}>
              {progress.traces.includes(t.id) ? '✓ ' : 'Search '}
              {t.where}
            </button>
          ))}
        </div>
      )}
      <div className="row" aria-label="Examine objects">
        <span className="muted">Examine:</span>
        {level.props.map((p) => (
          <button key={p.id} className="small ghost" onClick={() => onProp(p)}>
            {p.label}
          </button>
        ))}
      </div>
    </section>
  );
};
