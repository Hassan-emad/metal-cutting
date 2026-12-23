import { useMemo, useState } from 'react';
import content from '../../content/L5.json';
import { FigSvg } from '../components/Figure';
import { Icon } from '../components/Icon';
import { Choice, Slider } from '../components/Slider';
import { inclineFig, refFig, sectionFig } from '../figures/L5';
import { arrow, word } from '../figures/kit';
import { derived, start, withAngle, type AngleKey, type Cut } from '../lib/tool3d';
import { useStored } from '../lib/store';
import { Ar, Cap, Duo, Rich } from '../lib/text';
import { Stage } from './Stage';
import { anchor, angleView, angles, make, marks, numbers, partOf, parts, planes, planeView, still, surfaces, views, type Part, type Plane, type Surface, type Words } from './tool';
import { near, pickFace, type Camera } from './view';

const effects = content.sections.map(s => s.table as string[][] | null | undefined).find(t => t?.[0][0] === 'Change')!;
const partKeys = Object.keys(parts) as Part[], planeKeys = Object.keys(planes) as Plane[], surfaceKeys = Object.keys(surfaces) as Surface[];
const Told = ({ w, extra }: { w: Words; extra?: string }) => <div className="told" aria-live="polite"><h3>{w.name}{extra && <small>{extra}</small>}</h3><p><Rich>{w.en}</Rich></p><Ar>{w.ar}</Ar></div>;
const name = (c: Camera, p: [number, number, number], t: string) => { const q = c.to(p); return word(q[0], q[1] + 5, t, 'middle', 'cf', 17); };
/** What was touched: the nose and the edges first, because they are thin, then the face under the finger. */
const touched = (m: ReturnType<typeof make>, c: Camera, p: [number, number]): Part | Surface | '' => {
  const t = m.tool, a = c.to(t.p1), b = c.to(t.p2), d = c.to(t.p3); if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 15) return 'nose';
  const e = near(p, a, b), f = near(p, a, d); if (Math.min(e, f) < 11) return e < f ? 'edge1' : 'edge2'; return partOf(pickFace(m.scene, c, p));
};

function PartsMode() {
  const [sel, set] = useState<Part | Surface>('rake'), [work, setWork] = useState(false), m = useMemo(() => make(start, { sel, work }), [sel, work]), w = sel in parts ? parts[sel as Part] : surfaces[sel as Surface];
  return <div className="lab"><Stage scene={m.scene} view={work ? views.work : views.parts} label="The single-point tool in 3D" hint="Drag to turn. Tap a part." still={still(m)} onTap={(p, c) => { const k = touched(m, c, p); if (k) set(k); }} over={c => (work ? '' : numbers(m, c)) + name(c, anchor(m, sel), w.name)} />
    <div className="side"><Choice label="Part of the tool" value={sel as Part} options={partKeys.map(k => [k, parts[k].name] as const)} onChange={set} />
      <button className="btn" aria-pressed={work} onClick={() => { setWork(!work); if (work && sel in surfaces) set('rake'); if (!work) set('transient'); }}>{work ? 'Show the tool alone' : 'Show the tool on the workpiece'}</button>
      {work && <Choice label="Surface of the workpiece" value={sel as Surface} options={surfaceKeys.map(k => [k, surfaces[k].name] as const)} onChange={set} />}<Told w={w} /></div></div>;
}
function PlanesMode() {
  const [p, set] = useState<Plane>('Pr'), [top, setTop] = useState(false), m = useMemo(() => make(start, { plane: p }), [p]), w = planes[p], plan = useMemo(() => refFig(start.kr, start.k1), []);
  return <><div className="lab"><Stage scene={m.scene} view={top ? views.above : planeView(p)} label={`The tool with the ${w.name}`} still={still(m)} over={c => numbers(m, c) + ((a, b, q) => arrow(a, b, 'fr', .8) + word((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 10, 'Feed', 'middle', 'fr', 14) + `<text class="s cf" x="${q[0]}" y="${q[1]}" style="font-size:22px">P<tspan dy="5" style="font-size:15px">${p[1]}</tspan></text>`)(c.to([-62, 30, 0]), c.to([-112, 30, 0]), c.to(p === 'Pr' ? [-112, -136, 0] : p === 'Pf' ? [150, 0, 72] : p === 'Pp' ? [0, 76, 70] : p === 'Ps' ? [74, 88, 70] : [120, -100, 74]))} />
    <div className="side"><Choice label="Plane" value={p} options={planeKeys.map(k => [k, `${planes[k].sym} ${planes[k].name.toLowerCase()}`] as const)} onChange={set} />
      <button className="btn" aria-pressed={top} onClick={() => setTop(!top)}>{top ? 'Back to the 3D view' : 'Look from above'}</button><Told w={w} extra={w.sec} /></div></div>
    {top && <div className="pair"><div className="sheet"><div className="paper"><FigSvg fig={plan} /></div></div><Duo className="stackd" en="From above, every plane except $P_r$ becomes a line. This is the drawing for the exam: F-F is $P_f$, P-P is $P_p$, O-O is $P_o$, and the line through 1-2 is $P_s$." ar="من فوق كل المستويات ما عدا $P_r$ بتبان خطوط. دي الرسمة بتاعة الامتحان: F-F هو $P_f$، و P-P هو $P_p$، و O-O هو $P_o$، والخط اللي على 1-2 هو $P_s$." /></div>}</>;
}
function AnglesMode() {
  const [a, set] = useState(start), [k, setK] = useState<AngleKey>('gf'), g = angles.find(x => x.k === k)!, d = derived(a), cut = g.plane === 'Pr' || g.plane === 'Ps' ? undefined : g.plane as Cut, m = useMemo(() => make(a, { cut, plane: g.plane === 'Pr' ? undefined : g.plane }), [a, cut, g.plane]);
  const s = g.plane[1] as 'f' | 'p' | 'o', G = d[`g${s}` as 'gf'], A = d[`a${s}` as 'af'], B = d[`b${s}` as 'bf'], n = (x: number) => (Math.round(x * 10) / 10).toString().replace('-', '−'), row = g.row === undefined ? null : effects[g.row + 1];
  const fig = useMemo(() => g.plane === 'Pr' ? refFig(a.kr, a.k1, true) : g.plane === 'Ps' ? inclineFig(d.ls) : sectionFig('live', `Section ${s.toUpperCase()}-${s.toUpperCase()}`, s, G, A, s === 'p'), [a, g.plane]);
  return <><div className="choice angs" role="group" aria-label="Angle">{angles.map(x => <button key={x.k} aria-pressed={x.k === k} aria-label={x.name} onClick={() => setK(x.k)}><Cap>{x.sym}</Cap><span className="nm"> {x.name.replace(/ angle$/, '').toLowerCase()}</span></button>)}</div>
    <div className="lab"><div><Stage scene={m.scene} view={angleView(g.plane, a.kr)} label={`${g.name}, ${planes[g.plane].sec}`} hint={cut ? 'Cut at this plane. Drag to turn.' : 'Drag to turn.'} still={still(m)} over={c => marks(m, c, g.plane, k)} />
      <Slider label={`${g.name} ${g.sym}`} value={d[k]} min={g.min} max={g.max} unit="°" digits={1} step={.5} onChange={v => set(withAngle(a, k, v))} />
      <p className="sum">{cut ? <><Cap>{`α_${s} + β_${s} + γ_${s}`}</Cap> = {n(A)}° + {n(B)}° {G < 0 ? '−' : '+'} {n(Math.abs(G))}° = <b>90°</b></> : g.plane === 'Pr' ? <><Cap>κ_r + Ψ</Cap> = {n(d.kr)}° + {n(d.psi)}° = <b>90°</b></> : <><Cap>λ_s</Cap> = {n(d.ls)}°: {d.ls > .05 ? 'the nose is the highest point of the edge' : d.ls < -.05 ? 'the nose is the lowest point of the edge' : 'the edge is parallel to Pr'}</>}</p></div>
      <div><div className="sheet"><div className="paper"><FigSvg fig={fig} /></div><figcaption>{g.plane === 'Pr' ? 'The same view as a flat drawing' : g.plane === 'Ps' ? 'Looking at the edge, in plane Ps' : <Cap>{`Section ${s.toUpperCase()}-${s.toUpperCase()}, plane P_${s}`}</Cap>}</figcaption></div>
        <Told w={g} extra={`seen in ${planes[g.plane].sym.replace('_', '')}, ${planes[g.plane].sec}`} />
        {row && <dl className="facts"><div><dt><Rich>{row[0]}</Rich>: advantage</dt><dd><Rich>{row[1]}</Rich></dd></div><div><dt><Rich>{row[0]}</Rich>: disadvantage</dt><dd><Rich>{row[2]}</Rich></dd></div></dl>}</div></div>
    <button className="btn" onClick={() => set(start)}>Reset the angles</button>
    {k[0] === 'a' && <Duo className="why" en="$α_f$, $α_p$ and $α_o$ are three cuts through the same flank face, so they change together." ar="$α_f$ و $α_p$ و $α_o$ تلات قطاعات في نفس الـ flank face، علشان كده بيتغيروا مع بعض." />}</>;
}

type Ask = { kind: 'part'; part: Part } | { kind: 'plane'; i: number };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const paper = (): Ask[] => { const p = shuffle(partKeys).slice(0, 5).map(part => ({ kind: 'part', part }) as Ask), q = shuffle(angles.map((_, i) => i)).slice(0, 5).map(i => ({ kind: 'plane', i }) as Ask); return p.flatMap((x, i) => [x, q[i]]); };
const letters: [string, Part][] = [['A', 'rake'], ['B', 'major'], ['C', 'minor'], ['D', 'edge1'], ['E', 'edge2'], ['F', 'nose'], ['G', 'shank']];
interface Test { qs: Ask[]; i: number; got?: string; score: number }
function TestMode() {
  const [fresh] = useState<Test>(() => ({ qs: paper(), i: 0, score: 0 })), [t, put] = useStored<Test>('run.tool3d', fresh), [best, setBest] = useStored<{ best: number; n: number; runs: number } | null>('game.tool3d', null), { qs, i, got, score } = t, q = qs[i], end = i >= qs.length;
  const right = !q ? '' : q.kind === 'part' ? q.part : angles[q.i].plane, m = useMemo(() => make(start, got && q ? q.kind === 'part' ? { sel: q.part } : { plane: angles[q.i].plane } : {}), [got, q]);
  const answer = (x: string) => { if (got || !x) return; put({ ...t, got: x, score: score + (x === right ? 1 : 0) }); };
  const next = () => { put({ qs, score, i: i + 1 }); if (i + 1 === qs.length) setBest({ best: Math.max(score, best?.best ?? 0), n: qs.length, runs: (best?.runs ?? 0) + 1 }); };
  if (end) return <div className="score end"><p role="status"><b>{score} of {qs.length}</b><span>{score === qs.length ? 'All correct.' : score > 6 ? 'Good. Read the ones you missed, then try again.' : 'Go through Parts and Angles once more, then try again.'}</span></p><button className="btn" onClick={() => put({ qs: paper(), i: 0, score: 0 })}>New test</button></div>;
  const w = q.kind === 'part' ? parts[q.part] : null, g = q.kind === 'plane' ? angles[q.i] : null;
  return <><p className="mut">Question {i + 1} of {qs.length}, score {score}</p><p className="big ask2">{w ? `Tap the ${w.name.replace(/ \(.*/, '').toLowerCase()}.` : <>Which plane shows the {g!.name.toLowerCase()} <Cap>{g!.sym}</Cap>?</>}</p>
    <div className="lab"><Stage scene={m.scene} view={g && got ? planeView(g.plane) : views.parts} label="The tool without names" hint={q.kind === 'part' ? 'Tap the part on the tool, or use the letters.' : 'Drag to turn.'} still={still(m)} onTap={(p, c) => q.kind === 'part' && answer(touched(m, c, p) as string)}
    over={c => q.kind === 'part' ? letters.map(([l, p]) => { const a = c.to(anchor(m, p)); return `<circle class="l wf" cx="${a[0]}" cy="${a[1]}" r="12" style="stroke-width:1.4"/>` + word(a[0], a[1] + 5, l, 'middle', got && p === right ? 'cf' : '', 14); }).join('') : numbers(m, c)} />
    <div>      <div className="choice" role="group" aria-label="Answer">{(w ? letters.map(([l, p]) => [p, l] as const) : planeKeys.map(p => [p, planes[p].sym] as const)).map(([v, t]) => <button key={v} disabled={!!got} className={got ? v === right ? 'yes' : v === got ? 'no' : '' : ''} onClick={() => answer(v)}>{w ? t : <Cap>{t}</Cap>}</button>)}</div>
      {got && <div className="told" role="status"><h3 className="verdict"><Icon name={got === right ? 'check' : 'x'} />{got === right ? 'Correct' : `No. ${w ? `You chose the ${parts[got as Part].name.replace(/ \(.*/, '').toLowerCase()}.` : `It is ${planes[right as Plane].sec}.`}`}</h3><p><Rich>{w ? w.en : `${g!.name}: ${g!.en}`}</Rich></p><Ar>{w ? w.ar : g!.ar}</Ar><button className="btn mt" onClick={next}>{i === qs.length - 1 ? 'See the score' : 'Next question'}<Icon name="next" /></button></div>}</div></div></>;
}
const modes = [['parts', 'Parts'], ['planes', 'Planes'], ['angles', 'Angles'], ['test', 'Test me']] as const;
export function Explorer() {
  const [mode, set] = useStored<(typeof modes)[number][0]>('run.mode3d', 'parts');
  return <section className="explorer"><h2>The tool in 3D</h2><p>Learn the parts, then the planes, then the angles. The model is built from the angles, so it changes when you change them.</p><Ar>الأجزاء الأول، وبعدها المستويات، وبعدها الزوايا.</Ar>
    <div className="seg" role="group" aria-label="Mode">{modes.map(([k, t]) => <button key={k} aria-pressed={k === mode} onClick={() => set(k)}>{t}</button>)}</div>
    {mode === 'parts' ? <PartsMode /> : mode === 'planes' ? <PlanesMode /> : mode === 'angles' ? <AnglesMode /> : <TestMode />}</section>;
}
