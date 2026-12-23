import { lazy, Suspense, useEffect, useState } from 'react';
import { loadMotion, type Anim } from '../anim/motion';
import { DrawPractice } from '../components/DrawPractice';
import { FigSvg, FigureCard } from '../components/Figure';
import { FigureGrid } from '../components/FigureSet';
import { Icon } from '../components/Icon';
import { LoadFailed } from '../components/LoadFailed';
import { LessonView, type Data } from '../components/LessonView';
import { Question } from '../components/Question';
import { Quiz } from '../components/Quiz';
import { loadFigures } from '../figures';
import type { Fig } from '../figures/kit';
import { activities } from '../lib/activities';
import { chapters, loadChapter, sheetNo } from '../lib/chapters';
import { extraFigures, learn } from '../lib/extra';
import { lessons } from '../lib/lessons';
import { restored, setLast } from '../lib/place';
import { finishActivity, finishLesson, full, progress } from '../lib/progress';
import { link, steps, type StepId } from '../lib/route';
import { get, set, useStored } from '../lib/store';
import { Ar, Rich } from '../lib/text';
import type { Chapter as C } from '../lib/types';
import type { ToolProps } from '../tools/props';

const toolFiles = import.meta.glob<{ default: (p: ToolProps) => React.ReactNode }>('../tools/L*.tsx');
const tools = Object.fromEntries(Object.entries(toolFiles).map(([p, f]) => [p.slice(9, 11), lazy(f)]));
/** Activities with an end count when they are finished. The others count when they are opened. */
const ends = new Set(['moves', 'forces', 'power', 'predict', 'order', 'taylor', 'sort', 'quiz']);

export default function Chapter({ id, step, item }: { id: string; step: StepId; item?: string }) {
  const meta = chapters.find(c => c.id === id)!, i = chapters.indexOf(meta), next = chapters[i + 1], Tool = tools[id];
  const [c, setC] = useState<C>(), [figs, setFigs] = useState<Record<string, Fig[]>>({}), [anims, setAnims] = useState<Record<string, Anim[]>>({}), [failed, setFailed] = useState(false), [menu, setMenu] = useState(false);
  const load = () => { setFailed(false); Promise.all([loadChapter(id), loadFigures(id), loadMotion(id)]).then(([a, b, m]) => { setFigs(b); setAnims(m); setC(a); }, () => setFailed(true)); };
  useEffect(load, [id]);
  useEffect(() => { setLast({ id, tab: step, ...(item && { item }) }); if (step === 'learn' && item && item !== 'all') set('at.' + id, item); setMenu(false); }, [id, step, item]);
  useStored('seen.' + id, []); useStored('did.' + id, []); useStored('quiz.' + id, null);
  const p = progress(id), n = steps.findIndex(s => s.id === step), after = steps[n + 1], start = step === 'learn' && item === 'start', act = step === 'practise' ? activities[id].find(a => a.id === item) : undefined;
  const group = step === 'draw' && item ? Object.keys(figs).find(k => figs[k].some(f => f.id === item)) : undefined;
  if (c && group) return <DrawPractice key={item} fig={figs[group].find(f => f.id === item)!} group={group} back={link(id, 'draw')} />;
  const go = after && step !== 'questions' && <a className="go" href={link(id, after.id)}><span>Next step: {after.name}<small dir="rtl" lang="ar">{after.ar}</small></span><Icon name="next" /></a>;
  return <>
    <header className={'field head' + (start ? ' big' : ' small')}><div className="wrap"><div className="intro"><div className="pick"><button aria-expanded={menu} onClick={() => setMenu(!menu)}><span>{id}</span>Change chapter<Icon name="down" /></button>
      {menu && <nav aria-label="Chapters">{chapters.map(x => <a key={x.id} href={'#' + x.id.toLowerCase()} aria-current={x.id === id ? 'page' : undefined} onClick={() => setMenu(false)}><b>{x.id}</b>{x.title}</a>)}</nav>}</div>
      <h1>{meta.title}</h1>{start && <div className="exam"><p>{meta.examEn}</p>{c && <Ar>{c.examNoteAr}</Ar>}</div>}</div>
      {start && <div className="lead1">{(figs[learn[id].main] ?? []).slice(0, 1).map(f => <FigureCard key={f.id} fig={f} quiet />)}</div>}</div></header>
    <nav className="tabs" aria-label="Chapter steps"><div>{steps.map((s, k) => <a key={s.id} href={link(id, s.id)} aria-current={s.id === step ? 'page' : undefined}><b className={full(p[s.id]) ? 'ok' : ''}>{full(p[s.id]) ? <Icon name="check" /> : k + 1}</b><span>{s.name}<small dir="rtl" lang="ar">{s.ar}</small></span>{full(p[s.id]) && <span className="sr-only">, done</span>}</a>)}</div></nav>
    {failed ? <LoadFailed onRetry={load} />
    : !c ? <div className="wrap skel" role="status" aria-label="Loading"><i /><i /><i /><i /></div>
    : step === 'learn' ? <LearnStep id={id} at={item!} d={{ c, figs, anims, meta }} />
    : step === 'draw' ? <Draw c={c} figs={figs} id={id}>{go}</Draw>
    : step === 'practise' ? act ? <Activity key={act.id} id={id} a={act.id}>{act.id === 'quiz' ? <><h2>{act.name}</h2><Quiz items={c.quiz} save={'quizrun.' + id} onDone={s => { const b = get<[number, number] | null>('quiz.' + id, null); if (!b || s > b[0]) set('quiz.' + id, [s, c.quiz.length]); }} /></> : Tool && <Suspense fallback={<p className="loading">Loading…</p>}><Tool a={act.id} onDone={() => finishActivity(id, act.id)} /></Suspense>}</Activity>
      : <section className="wrap block"><StepHead title="Practise" en="Choose one activity." ar="اختار نشاط واحد وابدأ." /><ActivityMenu id={id} figs={figs} />{go}</section>
    : <Questions c={c} figs={figs} id={id} open1={item}>{next ? <a className="go" href={'#' + next.id.toLowerCase()}><span>Next chapter: {next.id} {next.title}</span><Icon name="next" /></a> : <a className="go" href="#exam"><span>Open the mock exam</span><Icon name="next" /></a>}</Questions>}
  </>;
}
const StepHead = ({ title, en, ar }: { title: string; en: string; ar: string }) => <div className="stephead"><h2>{title}</h2><p>{en}</p><Ar>{ar}</Ar></div>;

function LearnStep({ id, at, d }: { id: string; at: string; d: Data }) {
  const list = lessons[id], total = list.length, [seen] = useStored<string[]>('seen.' + id, []), [open, setOpen] = useState(false), every = at === 'all', i = Math.max(0, list.findIndex(l => l.id === at)), l = list[i], next = list[i + 1];
  useEffect(() => setOpen(false), [at]);
  const to = (x: string) => link(id, 'learn', x), done = () => finishLesson(id, ...(every ? list.map(x => x.id) : [l.id]));
  return <div className="wrap learnpage">
    <div className="lbar"><button aria-expanded={open} aria-controls="lessons" onClick={() => setOpen(!open)}><span>{every ? 'All lessons on one page' : <><b>Lesson {i + 1}</b> of {total}</>}</span><span className="see">All lessons<Icon name="down" /></span></button>
      <span className="line" aria-hidden="true"><span style={{ transform: `scaleX(${every ? 1 : (i + 1) / total})` }} /></span>
      {open && <nav id="lessons" aria-label="Lessons"><ol>{list.map((x, k) => <li key={x.id}><a href={to(x.id)} aria-current={x.id === at ? 'page' : undefined}><b>{seen.includes(x.id) ? <Icon name="check" /> : k + 1}</b><span><Rich>{x.t}</Rich><small dir="rtl" lang="ar">{x.ar}</small></span></a></li>)}</ol><a className="quiet" href={to('all')}>Show all on one page</a></nav>}</div>
    {every ? list.map(x => <LessonView key={x.id} l={x} d={d} />) : <LessonView key={l.id} l={l} d={d} />}
    <div className="lnav">{!every && i > 0 && <a className="btn" href={to(list[i - 1].id)}><Icon name="prev" />Back</a>}
      {every || !next ? <a className="go" href={link(id, 'draw')} onClick={done}><span>Next step: Draw<small dir="rtl" lang="ar">ارسم</small></span><Icon name="next" /></a> : <a className="go" href={to(next.id)} onClick={done}><span>Next<small><Rich>{next.t}</Rich></small></span><Icon name="next" /></a>}</div>
    {every && <a className="quiet" href={to(get('at.' + id, 'start'))}>Show one lesson at a time</a>}
  </div>;
}

function Draw({ c, figs, id, children }: { c: C; figs: Record<string, Fig[]>; id: string; children: React.ReactNode }) {
  const more = (extraFigures[id] ?? []);
  return <section className="wrap block"><StepHead title="Draw" en="Watch how each drawing is made, then practise it on paper." ar="اتفرج على الرسمة بتترسم إزاي، وبعدين اتدرب عليها على ورقة." />
    {c.figures.map(f => <div className="figblock" key={f.id}><h3>{f.titleEn}{get('drawn.' + f.id, false) && <span className="donetag"><Icon name="check" />Practised</span>}</h3><div className={'figs f' + Math.min(figs[f.id]?.length ?? 1, 3)}>{(figs[f.id] ?? []).map(g => <FigureCard key={g.id} fig={g} />)}</div></div>)}
    {more.map(x => <div className="figblock" key={x.title}><h3>{x.title}</h3><p className="mut">Tap a drawing to open it.</p><FigureGrid figs={x.ids.flatMap(k => figs[k] ?? [])} /></div>)}{children}</section>;
}

function ActivityMenu({ id, figs }: { id: string; figs: Record<string, Fig[]> }) {
  const did = get<string[]>('did.' + id, []), open = Object.keys(get('quizrun.' + id, {})).length, best = get<[number, number] | null>('quiz.' + id, null);
  return <ul className="acts2">{activities[id].map(a => { const f = figs[a.pic]?.[0], ok = a.id === 'quiz' ? !!best : did.includes(a.id); return <li key={a.id}><a href={link(id, 'practise', a.id)}><span className="cover hide-labels" aria-hidden="true">{f && <FigSvg fig={f} />}</span>
    <span className="what"><strong>{a.name}</strong><span>{a.en}</span><span className="ar" dir="rtl" lang="ar">{a.ar}</span><span className="mins"><Icon name="clock" />{a.min} min{a.id === 'quiz' && open > 0 && !best && <b>{open} answered</b>}{ok && <b><Icon name="check" />{a.id === 'quiz' ? `Best: ${best![0]} of ${best![1]}` : 'Done'}</b>}</span></span></a></li>; })}</ul>;
}
function Activity({ id, a, children }: { id: string; a: string; children: React.ReactNode }) {
  useEffect(() => { if (!ends.has(a)) finishActivity(id, a); }, [id, a]);
  const l = activities[id], next = l[l.findIndex(x => x.id === a) + 1];
  return <section className="wrap block activity"><a className="btn back" href={link(id, 'practise')}><Icon name="prev" />All activities</a>{children}
    {next ? <a className="btn nextact" href={link(id, 'practise', next.id)}><span>Next activity: {next.name}</span><Icon name="next" /></a> : <a className="go" href={link(id, 'questions')}><span>Next step: Questions<small dir="rtl" lang="ar">أسئلة الشيت</small></span><Icon name="next" /></a>}</section>;
}
function Questions({ c, figs, id, open1, children }: { c: C; figs: Record<string, Fig[]>; id: string; open1?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState<Set<string>>(new Set(open1 ? [open1] : [])), all = c.sheetQuestions.every(q => open.has(q.id)), sheet = chapters.find(x => x.id === id)!.sheet;
  useEffect(() => { if (!open1) return; setOpen(o => new Set(o).add(open1)); requestAnimationFrame(() => { if (!restored()) document.getElementById(open1)?.scrollIntoView(); }); }, [open1]);
  const toggle = (q: string) => { const s = new Set(open); if (!s.delete(q)) { s.add(q); setLast({ id, tab: 'questions', item: q }); } setOpen(s); };
  return <section className="wrap block"><StepHead title="Sheet questions" en={`${sheet}. Tap a question to read its model answer.`} ar="اضغط على السؤال تفتح إجابته." /><button className="btn openall" onClick={() => setOpen(all ? new Set() : new Set(c.sheetQuestions.map(q => q.id)))}>{all ? 'Close all' : 'Open all'}</button>
    {c.sheetQuestions.map((q, j) => <Question key={q.id} q={q} no={sheetNo(id, j + 1)} open={open.has(q.id)} onToggle={() => toggle(q.id)} figs={[...q.figures, ...(extraFigures[q.id]?.flatMap(x => x.ids) ?? [])].flatMap(k => figs[k] ?? [])} />)}{children}</section>;
}
