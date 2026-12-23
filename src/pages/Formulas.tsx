import { useEffect, useRef, useState } from 'react';
import { FigSvg } from '../components/Figure';
import { Icon } from '../components/Icon';
import { loadFigures } from '../figures';
import type { Fig } from '../figures/kit';
import { forcePath, groups, letters, meanings, needs, taylorPath, type Formula, type Group, type PathStep } from '../lib/formulas';
import { Ar, Cap, DataTable, Rich, Tex } from '../lib/text';

const wide = () => matchMedia('(min-width: 900px)').matches;
const jumps: [string, string][] = [['need', 'What do you need?'], ['problem', 'Exam problem'], ['taylor', 'Taylor problem'], ...groups.map(g => ['g-' + g.id, g.title] as [string, string]), ['letters', 'Same letter']];

function Need() {
  const [id, set] = useState('mu'), n = needs.find(x => x.id === id)!;
  return <section className="wrap block" id="need" data-ch={n.at}><h2>What do you need?</h2><p className="ar" dir="rtl" lang="ar">اختار المطلوب، وهتشوف الخطوات من المعطيات لحد الإجابة.</p>
    <div className="needs" role="group" aria-label="Choose a result">{needs.map(x => <button key={x.id} aria-pressed={x.id === id} aria-label={x.name} onClick={() => set(x.id)} data-nosym>{x.label.length > 3 ? x.label : <Tex>{x.label}</Tex>}</button>)}</div>
    <div className="chain" aria-live="polite"><h3>{n.name}</h3><p className="given"><b>Given:</b> {n.given.map((g, i) => <span key={g}>{i > 0 && ', '}<Tex>{g}</Tex></span>)}</p>
      <ol>{n.steps.map((s, i) => <li key={s.find}><b>{i + 1}</b><div><Tex display>{s.f}</Tex><p><Rich>{s.why}</Rich></p></div></li>)}</ol></div></section>;
}
const Path = ({ steps }: { steps: PathStep[] }) => <ol className="path">{steps.map((s, i) => <li key={s.id}><b>{i + 1}</b><div><h3>{s.name}{s.note && <small>{s.note}</small>}</h3><Tex display>{s.f}</Tex><Tex display>{s.n}</Tex></div></li>)}</ol>;

function Card({ x, at }: { x: Formula; at: string }) {
  const m = meanings(x, at);
  return <article className="fcard"><h4>{x.name}</h4><Tex display>{x.f}</Tex>
    {m.length > 0 && <dl>{m.map(s => <div key={s.key}><dt><Tex>{s.key}</Tex></dt><dd>{s.name}{s.unit !== '°' && s.unit !== 'no unit' ? ` (${s.unit})` : s.unit === '°' ? ' (°)' : ''}</dd></div>)}</dl>}
    <p><b>Use it when:</b> <Rich>{x.when}</Rich></p>{x.trap && <p className="ftrap"><b>Watch out.</b> <Rich>{x.trap[0]}</Rich></p>}<Ar>{x.trap ? `${x.ar} ${x.trap[1]}` : x.ar}</Ar>{x.note && <p className="fnote"><Rich>{x.note[0]}</Rich></p>}</article>;
}
function GroupBox({ g, open, onToggle }: { g: Group; open: boolean; onToggle: () => void }) {
  const [figs, setFigs] = useState<Fig[]>([]);
  useEffect(() => { if (open && !figs.length && g.fig.length) loadFigures(g.at).then(f => setFigs(g.fig.map(k => f[k][0])), () => {}); }, [open]);
  return <section className="fgroup" id={'g-' + g.id} data-ch={g.at}><h3><button aria-expanded={open} onClick={onToggle}><span>{g.title}<small>{g.items.length} formulas, {g.at}</small></span><Icon name="down" /></button></h3>
    {open && <div className="fopen">{g.fig.length > 0 && <div className={'fpics n' + g.fig.length}>{figs.map(f => <figure key={f.id}><div className="paper"><FigSvg fig={f} /></div><figcaption><Cap>{f.title}</Cap></figcaption></figure>)}</div>}
      <div className="fcards">{g.items.map(x => <Card key={x.id} x={x} at={g.at} />)}</div><p className="row"><a className="btn" href={'#' + g.at.toLowerCase()}>Open {g.at}<Icon name="next" /></a><button className="btn" data-symbols>All symbols in {g.at}</button></p></div>}</section>;
}

export default function Formulas() {
  const [open, setOpen] = useState<Set<string>>(() => new Set(wide() ? groups.map(g => g.id) : [])), [to, setTo] = useState<{ id: string }>(), [at, setAt] = useState('need'), bar = useRef<HTMLDivElement>(null);
  const flip = (id: string) => { const s = new Set(open); if (!s.delete(id)) s.add(id); setOpen(s); };
  const jump = (id: string) => { if (id.startsWith('g-')) setOpen(new Set(open).add(id.slice(2))); setTo({ id }); };
  useEffect(() => { if (to) document.getElementById(to.id)?.scrollIntoView(); }, [to]);
  // The button of the part on screen is marked, and stays in view.
  useEffect(() => {
    let wait = 0; const look = () => { wait = 0; const line = 150; let now = 'need'; for (const [id] of jumps) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().top <= line) now = id; } setAt(now); };
    const f = () => { wait ||= requestAnimationFrame(look); }; addEventListener('scroll', f, { passive: true }); return () => { removeEventListener('scroll', f); cancelAnimationFrame(wait); };
  }, []);
  useEffect(() => { const b = bar.current, e = b?.querySelector<HTMLElement>('[aria-current]'); if (b && e) b.scrollTo({ left: e.getBoundingClientRect().left - b.getBoundingClientRect().left + b.scrollLeft - 60 }); }, [at]);
  return <><header className="field head small"><div className="wrap"><h1>Formulas</h1><div className="row"><a className="btn" href="./pdf/formulas.pdf" download><Icon name="save" /><span>All formulas on one page (PDF)</span></a></div></div></header>
    <nav className="sjump" aria-label="Parts of this page"><div ref={bar}>{jumps.map(([id, t]) => <button key={id} aria-current={id === at ? 'true' : undefined} onClick={() => jump(id)}>{t}</button>)}</div></nav>
    <Need />
    <section className="wrap block" id="problem" data-ch="L4"><h2>The exam problem in order</h2><p>It came in all three past exams with the same steps. The numbers are Sheet 2, Problem 1.</p><Ar>جت في التلات امتحانات بنفس الخطوات. الأرقام هنا من Sheet 2 مسألة 1.</Ar>
      <p className="given"><b>Given:</b> <Tex>F_c = 950 lb</Tex>, <Tex>F_t = 315 lb</Tex>, <Tex>α = 10°</Tex> (rake angle), <Tex>L = 6 in</Tex>, <Tex>L_c = 5.2 in</Tex>, <Tex>t = 0.025 in</Tex>, <Tex>v_c = 70 ft/min</Tex></p>
      <Path steps={forcePath} /><div className="row mt"><a className="btn main" href="#l4/practise/forces"><span>Try a new problem<small dir="rtl" lang="ar">جرّب مسألة جديدة</small></span></a><a className="btn" href="#exams/midterm-2026/Q3-b">See it in Midterm 2026</a></div></section>
    <section className="wrap block" id="taylor" data-ch="L8"><h2>The Taylor problem in order</h2><p>Sheet 4, question 8. It came in Final 2025 with the same numbers.</p><Ar>جت في فاينل 2025 بنفس الأرقام.</Ar>
      <p className="given"><b>Given:</b> <Tex>V_1 = 103 m/min</Tex>, <Tex>T_1 = 60 min</Tex>, <Tex>V_2 = 213 m/min</Tex>, <Tex>T_2 = 8 min</Tex></p>
      <Path steps={taylorPath} /><div className="row mt"><a className="btn main" href="#l8/practise/taylor"><span>Try a new problem<small dir="rtl" lang="ar">جرّب مسألة جديدة</small></span></a><a className="btn" href="#exams/final-2025/Q5-1">See it in Final 2025</a></div></section>
    <section className="wrap block" id="all"><h2>All formulas</h2><p className="mut">Tap a symbol to read what it means.</p>{groups.map(g => <GroupBox key={g.id} g={g} open={open.has(g.id)} onToggle={() => flip(g.id)} />)}</section>
    <section className="wrap block" id="letters"><h2>Same letter, different meaning</h2><p>The symbols change from L4 to L5. Always write the name of the angle beside its symbol.</p><Ar>الرموز بتتغير من L4 لـ L5. اكتب اسم الزاوية جنب الرمز دايمًا.</Ar><DataTable rows={letters} /><a className="btn mt" href="#l5/learn/sections">See the L5 angles in a drawing<Icon name="next" /></a></section></>;
}
