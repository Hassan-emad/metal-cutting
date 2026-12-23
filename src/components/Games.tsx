import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Anim } from '../anim/motion';
import { calm } from '../anim/useCanvas';
import { chipCases, chipSteps, fluidFacts, fluidNames, moves, type Fluid } from '../lib/games';
import { useStored } from '../lib/store';
import { Ar } from '../lib/text';
import { Icon } from './Icon';

interface Done { onDone?: () => void }
const shuffle = <T,>(a: readonly T[]) => a.map(x => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const Box = ({ title, lead, ar, children }: { title: string; lead: string; ar: string; children: ReactNode }) => <section className="game"><h2>{title}</h2><p>{lead}</p><Ar>{ar}</Ar>{children}</section>;
/** One group of answers. After the choice it shows which one was right. */
function Answers({ label, options, right, picked, onPick }: { label: string; options: readonly (readonly [string, string])[]; right: string; picked?: string; onPick: (k: string) => void }) {
  return <div className="choice" role="group" aria-label={label}>{options.map(([k, t]) => <button key={k} aria-disabled={picked !== undefined} className={picked === undefined ? '' : k === right ? 'yes' : k === picked ? 'no' : 'rest'} onClick={() => picked === undefined && onPick(k)}>{t}</button>)}</div>;
}
interface Run { order: number[]; i: number; good: number; /** the choice on the open question */ p?: string; q?: string }
export interface Best { best: number; n: number; runs: number }
/** Goes through a shuffled list, one item at a time, and counts the right answers. The open round and the best result are saved. */
function useRounds<T>(key: string, items: readonly T[], onDone?: () => void) {
  const mix = () => ({ order: shuffle(items.map((_, k) => k)), i: 0, good: 0 }) as Run, [now] = useState(mix), [saved, put] = useStored<Run>('run.' + key, now), [best, setBest] = useStored<Best | null>('game.' + key, null);
  const s = saved.order.length === items.length ? saved : now, n = items.length;
  useEffect(() => { if (s === now) put(now); }, []);
  return { item: items[s.order[s.i]] as T | undefined, i: s.i, n, good: s.good, p: s.p, q: s.q, best, pick: (c: { p?: string; q?: string }, hit: boolean) => put({ ...s, ...c, good: s.good + (hit ? 1 : 0) }),
    next: () => { put({ order: s.order, i: s.i + 1, good: s.good }); if (s.i + 1 === n) { setBest({ best: Math.max(s.good, best?.best ?? 0), n, runs: (best?.runs ?? 0) + 1 }); onDone?.(); } }, again: () => put(mix()) };
}
const Bar = ({ i, n, good }: { i: number; n: number; good: number }) => <p className="count">{i + 1} of {n}<span>{good} right</span></p>;
const End = ({ n, good, best, again }: { n: number; good: number; best: Best | null; again: () => void }) => <div className="verdict big" role="status"><Icon name="check" /><span>{good} of {n} right.{best && best.runs > 1 && <small> Your best: {best.best}.</small>}</span><button className="btn" onClick={again}>Again</button></div>;
const Verdict = ({ ok, en, ar, next, last }: { ok: boolean; en: string; ar: string; next: () => void; last: boolean }) => <div className="after-pick" role="status"><p className="verdict"><Icon name={ok ? 'check' : 'x'} /><b>{ok ? 'Right.' : 'Not this one.'}</b></p><p>{en}</p><Ar>{ar}</Ar><button className="btn" onClick={next}>{last ? 'See the result' : 'Next'}</button></div>;

/** L6: tap the steps of chip formation in order. */
export function OrderSteps({ onDone }: Done) {
  const [seed, again] = useState(0), pool = useMemo(() => shuffle(chipSteps), [seed]), [s, put] = useStored<{ n: number; miss: number }>('run.order', { n: 0, miss: 0 }), [bad, setBad] = useState(''), done = chipSteps.slice(0, s.n).map(x => x.name) as string[], miss = s.miss, [best, setBest] = useStored<Best | null>('game.order', null);
  const tap = (n: string) => { if (chipSteps[s.n].name !== n) { setBad(n); put({ ...s, miss: miss + 1 }); return; } setBad(''); put({ ...s, n: s.n + 1 }); if (s.n + 1 === chipSteps.length) { const right = Math.max(0, chipSteps.length - miss); setBest({ best: Math.max(right, best?.best ?? 0), n: chipSteps.length, runs: (best?.runs ?? 0) + 1 }); onDone?.(); } };
  return <Box title="Put the steps in order" lead="Tap the seven steps of chip formation from the first to the last." ar="اضغط على الخطوات السبعة بالترتيب، من الأولى للأخيرة."><ol className="order">{chipSteps.map((s, i) => <li key={s.name} className={i < done.length ? 'in' : ''}>{i < done.length ? <><b>{s.name}</b><span>{s.en}</span></> : <span className="sr-only">empty</span>}</li>)}</ol>
    <p className="hint" role="status">{done.length === 7 ? <><Icon name="check" />All seven are in order{miss ? `, with ${miss} wrong ${miss === 1 ? 'try' : 'tries'}` : ', with no mistakes'}.</> : bad ? <><Icon name="x" /><span><b>{bad}</b> comes later. What is step {done.length + 1}?</span></> : <span>What is step {done.length + 1}?</span>}</p>
    {done.length < 7 ? <div className="choice" role="group" aria-label="Steps">{pool.filter(s => !done.includes(s.name)).map(s => <button key={s.name} className={bad === s.name ? 'no' : ''} onClick={() => tap(s.name)}>{s.name}</button>)}</div> : <button className="btn" onClick={() => { put({ n: 0, miss: 0 }); again(seed + 1); }}>Again</button>}</Box>;
}

/** A small moving picture without its captions. */
function Loop({ a, clean }: { a: Anim; clean?: (s: string) => string }) {
  const svg = useRef<SVGSVGElement>(null), [on, setOn] = useState(!calm()), t = useRef(a.say[0].key);
  useEffect(() => { t.current = a.say[0].key; }, [a]);
  useEffect(() => {
    let raf = 0, last = 0, seen = true; const f = clean ?? (s => s), paint = () => { if (svg.current) svg.current.innerHTML = f(a.draw(t.current, {})); }; paint(); if (!on) return;
    const tick = (n: number) => { raf = requestAnimationFrame(tick); const d = last ? Math.min(.05, (n - last) / 1000) : 0; last = n; if (!seen) return; t.current = (t.current + d / a.time) % 1; paint(); };
    const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); if (svg.current) io.observe(svg.current); raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [a, on, clean]);
  return <div className="loop"><div className="sheet"><button className="paper" onClick={() => setOn(!on)} aria-label={on ? 'Pause the picture' : 'Play the picture'}><svg ref={svg} className="fig" viewBox={`0 0 ${a.w} ${a.h}`} aria-hidden="true" /></button></div><button className="pp" onClick={() => setOn(!on)}><Icon name={on ? 'pause' : 'play'} />{on ? 'Pause' : 'Play'}</button></div>;
}

/** L6: read the conditions, predict the chip, then see it form. */
export function PredictChip({ anims, onDone }: { anims: Anim[] } & Done) {
  const r = useRounds('predict', chipCases, onDone), p = r.p, c = r.item, opts = [['cont', 'Continuous'], ['bue', 'Continuous with BUE'], ['disc', 'Discontinuous']] as const;
  return <Box title="Predict the chip" lead="Read the cutting conditions and choose the chip type before you see it." ar="اقرا ظروف القطع واختار نوع الـ chip قبل ما تشوفه.">{!c ? <End n={r.n} good={r.good} best={r.best} again={r.again} /> : <><Bar i={r.i} n={r.n} good={r.good} /><div className="lab even2"><div>{p ? <Loop a={anims.find(a => a.id === 'move-' + c.chip)!} /> : <div className="veil"><Icon name="q" />Your choice shows the chip.</div>}</div>
    <div><dl className="facts">{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><Answers label="Chip type" options={opts} right={c.chip} picked={p} onPick={k => r.pick({ p: k }, k === c.chip)} />{p && <Verdict ok={p === c.chip} en={c.en} ar={c.ar} last={r.i === r.n - 1} next={r.next} />}</div></div></>}</Box>;
}

// The arrows and the two lines at the top give the answer away, so they stay hidden until the student has answered.
const quiet = (s: string) => s.replace(/<g class="v [^"]*">.*?<\/g>/g, '').replace(/<text[^>]* y="24"[^>]*>.*?<\/text>/g, '');
/** L1: watch the operation, then say what makes each movement. */
export function WhatMoves({ anims, onDone }: { anims: Anim[] } & Done) {
  const r = useRounds('moves', moves, onDone), a = r.p, b = r.q, m = r.item, both = a !== undefined && b !== undefined, opts = [['tool', 'Tool'], ['work', 'Workpiece']] as const;
  const hit = (x?: string, y?: string) => !!m && x === m.cut && y === m.feed;
  return <Box title="What moves?" lead="Watch the operation. Which part makes the cutting movement, and which one makes the feed?" ar="اتفرج على العملية: مين بيعمل حركة القطع، ومين بيعمل الـ feed؟">{!m ? <End n={r.n} good={r.good} best={r.best} again={r.again} /> : <><Bar i={r.i} n={r.n} good={r.good} /><div className="lab even2"><Loop a={anims.find(x => x.id === 'move-' + m.id)!} clean={both ? undefined : quiet} />
    <div><h3>{m.name}</h3><p className="ask2">Cutting movement</p><Answers label="Cutting movement" options={opts} right={m.cut} picked={a} onPick={k => r.pick({ p: k }, hit(k, b))} /><p className="ask2">Feed movement</p><Answers label="Feed movement" options={opts} right={m.feed} picked={b} onPick={k => r.pick({ q: k }, hit(a, k))} />
      {both && <Verdict ok={a === m.cut && b === m.feed} en={m.en} ar={m.ar} last={r.i === r.n - 1} next={r.next} />}</div></div></>}</Box>;
}

/** L9: which fluid has this property? */
export function SortFluids({ onDone }: Done) {
  const r = useRounds('sort', fluidFacts, onDone), p = r.p, f = r.item;
  return <Box title="Whose property is it?" lead="Send each property to the right fluid." ar="كل خاصية بتاعة أنهي سائل؟">{!f ? <End n={r.n} good={r.good} best={r.best} again={r.again} /> : <><Bar i={r.i} n={r.n} good={r.good} /><p className="card1"><small>{f.row}</small>{f.text}</p><Answers label="Fluid" options={Object.entries(fluidNames)} right={f.fluid} picked={p} onPick={k => r.pick({ p: k }, k === f.fluid)} />
    {p && <Verdict ok={p === f.fluid} en={`${f.row}: ${f.text}. This is ${fluidNames[f.fluid as Fluid].toLowerCase()}.`} ar={`الخاصية دي بتاعة الـ ${fluidNames[f.fluid as Fluid].toLowerCase()}.`} last={r.i === r.n - 1} next={r.next} />}</>}</Box>;
}
