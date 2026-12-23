import { useEffect, useMemo, useRef, useState } from 'react';
import exam from '../../content/exam-2025.json';
import { AnswerSheet } from '../components/Question';
import { Icon } from '../components/Icon';
import { LoadFailed } from '../components/LoadFailed';
import { QuizCard } from '../components/Quiz';
import { Choice } from '../components/Slider';
import { loadFigures } from '../figures';
import type { Fig } from '../figures/kit';
import { activities, problems } from '../lib/activities';
import { chapters, loadAll } from '../lib/chapters';
import { answerFinal, finalWritten as written, type FinalWritten } from '../lib/past';
import { link } from '../lib/route';
import { get, set, useStored } from '../lib/store';
import { Ar, Duo, Rich } from '../lib/text';
import type { Chapter, QuizItem } from '../lib/types';

type Mark = 'yes' | 'part' | 'no';
interface State { mode: 'final' | 'quick'; keys: string[]; start: number; done?: number; a: Record<string, number>; self: Record<string, Mark> }
/** w: points for the written questions, how many are marked, how many there are. Results saved before 23 December 2026 do not have it. */
interface Past { mode: State['mode']; at: number; right: number; all: number; w?: [got: number, marked: number, all: number] }
const LIMIT = exam.minutes * 60e3;
const chapterOf = (w: FinalWritten) => w.answerFrom ? w.answerFrom.slice(0, 2).toUpperCase() : 'L4'; // Q4-4 is the L4 force problem
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)), p = (n: number) => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
const value = { yes: 1, part: .5, no: 0 };

/** The self-marked part of a result. */
const marks = (self: State['self']): Past['w'] => { const m = written.filter(w => self[w.id]); return [m.reduce((t, w) => t + value[self[w.id]], 0), m.length, written.length]; };
const writtenText = ([got, n, all]: NonNullable<Past['w']>) => n ? `${got} of ${all} written${n < all ? ` (${n} marked)` : ''}` : 'written not marked';

function WrittenAnswer({ w, all, mark, onMark }: { w: FinalWritten; all: Chapter[]; mark?: Mark; onMark: (m: Mark) => void }) {
  const [open, setOpen] = useState(false), a = useMemo(() => answerFinal(w, all), [w, all]), [figs, setFigs] = useState<Fig[]>([]), [failed, setFailed] = useState(false);
  const load = () => { setFailed(false); loadFigures(a.ch).then(f => setFigs(a.figs.flatMap(k => f[k] ?? [])), () => setFailed(true)); };
  useEffect(() => { if (open && !figs.length) load(); }, [open]);
  return <article data-ch={a.ch} className={'q' + (mark ? ' done' : '')}><h3><button className="qh" aria-expanded={open} onClick={() => setOpen(!open)}><span className="qn">{w.id}</span><span><Rich>{w.questionEn}</Rich></span><Icon name={mark && !open ? 'check' : 'down'} /></button></h3>
    {open && <div className="qb"><AnswerSheet items={a.blocks[0]} figs={figs} />{failed && <LoadFailed onRetry={load} />}{a.en && <Duo className="why" en={a.en} ar={a.ar} />}
      <p className="ask">Did you write this on paper?</p><Choice label="Mark yourself" value={(mark ?? '') as Mark} options={[['yes', 'Yes, all of it'], ['part', 'Part of it'], ['no', 'No']]} onChange={onMark} /></div>}</article>;
}
/** The question before the exam ends, right under the button that was pressed. */
function Sure({ children, stay, go, label }: { children: string; stay: () => void; go: () => void; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollIntoView({ block: 'nearest' }); }, []);
  return <div className="sure" role="alert" ref={box}><p>{children}</p><div className="row"><button className="btn" onClick={stay}>Keep working</button><button className="btn" onClick={go}>{label}</button></div></div>;
}

export default function Exam() {
  const [s, setS] = useStored<State | null>('exam', null), [all, setAll] = useState<Chapter[]>(), [now, setNow] = useState(Date.now()), [ask, setAsk] = useState<{ what: 'finish' | 'leave'; at: 'top' | 'end' }>(), [failed, setFailed] = useState(false), [log] = useStored<Past[]>('exams', []);
  const load = () => { setFailed(false); loadAll().then(setAll, () => setFailed(true)); };
  useEffect(load, []);
  const running = !!s && !s.done;
  useEffect(() => { if (!running) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [running]);
  const bank = useMemo(() => { const m = new Map<string, QuizItem & { ch: string }>(); all?.forEach(c => c.quiz.forEach((q, i) => m.set(`${c.id}-${i}`, { ...q, ch: c.id }))); return m; }, [all]);
  const left = s ? s.start + LIMIT - now : 0, final = s?.mode === 'final';
  /** Ends the exam and keeps its result in the list of past results. */
  const close = (at: number) => { const p = get<State>('exam', s!); if (!p || p.done) return; const ks = p.keys.filter(k => bank.has(k)); set('exam', { ...p, done: at }); set('exams', [...get<Past[]>('exams', []), { mode: p.mode, at, right: ks.filter(k => p.a[k] === bank.get(k)!.correctIndex).length, all: ks.length, ...(p.mode === 'final' && { w: marks(p.self) }) }]); };
  useEffect(() => { if (s && all && running && final && left <= 0) close(s.start + LIMIT); }, [left <= 0, !all]);
  if (failed) return <LoadFailed onRetry={load} />;
  if (!all) return <p className="loading">Loading…</p>;
  const past = [...bank].filter(([, q]) => q.source === 'Final 2025').map(([k]) => k), isTF = (k: string) => bank.get(k)!.optionsEn.length === 2;
  const begin = (mode: State['mode']) => { const pool = [...bank.keys()]; for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } setNow(Date.now()); setS({ mode, keys: mode === 'final' ? past : pool.slice(0, 20), start: Date.now(), a: {}, self: {} }); scrollTo(0, 0); };
  if (!s) return <><header className="field head"><div className="wrap"><h1>Mock exam</h1><p>Sit the 2025 final, answer 20 random questions, or solve new problems.</p><Ar>امتحن نفسك في فاينل 2025، أو 20 سؤال عشوائي، أو مسائل جديدة.</Ar><div className="jump"><button onClick={() => document.getElementById('problems')?.scrollIntoView()}>New problems</button></div></div></header>
    <div className="wrap block starts"><section><h2>Final 2025</h2><p>{past.filter(k => !isTF(k)).length} multiple choice, {past.filter(isTF).length} true or false and {written.length} written questions. {exam.minutes / 60} hours, {exam.points} points. Take paper, a pen and a calculator, and write the long answers by hand as in the exam. The model answers open when you finish. <a className="link" href="#exams/final-2025">Read this exam with its answers</a></p>
      <Ar>هات ورقة وقلم وآلة حاسبة، واكتب الأسئلة المقالية بإيدك زي الامتحان بالظبط.</Ar><p className="mut mt">One true or false question is left out. It compares the rust prevention of semi-synthetic fluid and soluble oil, and the lecture does not settle it.</p><button className="go" onClick={() => begin('final')}>Start the exam</button></section>
    <section><h2>20 random questions</h2><p>Multiple choice from all chapters, with no time limit. You get different questions every time.</p><button className="go" onClick={() => begin('quick')}>Start 20 questions</button>
      <h2 className="mt3" id="problems">New problems</h2><p>New numbers every time, with a step-by-step solution.</p><Ar>مسائل بأرقام جديدة كل مرة، ومعاها الحل خطوة خطوة.</Ar><p className="mut mt">Each chapter also has a quick quiz, in its Practise step.</p><ul className="plinks">{problems.map(([ch, k]) => { const a = activities[ch].find(x => x.id === k)!; return <li key={k}><a href={link(ch, 'practise', k)}><b>{ch}</b><span>{a.name}</span><Icon name="next" /></a></li>; })}</ul></section>
    {log.length > 0 && <section><h2>Your past results</h2><ul className="plinks">{[...log].reverse().slice(0, 10).map(x => <li key={x.at}><div><span>{x.mode === 'final' ? 'Final 2025' : '20 random questions'}, {new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span><strong>{x.right} of {x.all}{x.w && <small>{writtenText(x.w)}</small>}</strong></div></li>)}</ul></section>}</div></>;

  const keys = s.keys.filter(k => bank.has(k)), answered = keys.filter(k => k in s.a).length, right = keys.filter(k => s.a[k] === bank.get(k)!.correctIndex).length;
  const patch = (f: (p: State) => Partial<State>) => { const p = get<State>('exam', s); setS({ ...p, ...f(p) }); };
  /** Marking comes after the end, so the saved result follows it. */
  const mark = (id: string, m: Mark) => { patch(p => ({ self: { ...p.self, [id]: m } })); const p = get<State>('exam', s); set('exams', get<Past[]>('exams', []).map(x => x.at === p.done && x.mode === 'final' ? { ...x, w: marks(p.self) } : x)); };
  const finish = () => { close(Date.now()); setAsk(undefined); scrollTo(0, 0); }, leave = () => { set('exam', null); setAsk(undefined); scrollTo(0, 0); }, none = keys.length - answered;
  const press = (what: 'finish' | 'leave', at: 'top' | 'end') => what === 'finish' && !none ? finish() : setAsk(ask?.what === what && ask.at === at ? undefined : { what, at });
  const sure = (at: 'top' | 'end') => ask?.at === at && <Sure key={ask.what} stay={() => setAsk(undefined)} go={ask.what === 'finish' ? finish : leave} label={ask.what === 'finish' ? 'Finish anyway' : 'Leave, save nothing'}>{ask.what === 'finish' ? `${none} ${none === 1 ? 'question has' : 'questions have'} no answer yet. After you finish you cannot change your answers.` : 'Leave this exam? Your answers and the time are deleted, and no result is saved.'}</Sure>;
  const per = chapters.map(c => { const q = keys.filter(k => bank.get(k)!.ch === c.id), w = final ? written.filter(x => chapterOf(x) === c.id && s.self[x.id]) : []; const n = q.length + w.length;
    return { ...c, n, got: q.filter(k => s.a[k] === bank.get(k)!.correctIndex).length + w.reduce((t, x) => t + value[s.self[x.id]], 0) }; }).filter(c => c.n);
  const weak = per.filter(c => c.got / c.n < .7).sort((a, b) => a.got / a.n - b.got / b.n);
  const list = (ks: string[], from = 0) => ks.map((k, i) => <QuizCard key={k} q={bank.get(k)!} n={from + i + 1} tag={s.done ? bank.get(k)!.ch : ''} picked={s.a[k]} reveal={!!s.done} onPick={i => patch(p => ({ a: { ...p.a, [k]: i } }))} />);
  const mc = keys.filter(k => !isTF(k)), tf = keys.filter(isTF), marked = written.filter(w => s.self[w.id]).length;
  return <><header className="field head"><div className="wrap"><h1>{final ? 'Final 2025' : '20 random questions'}</h1></div></header>
    {running && <div className="timer"><span role={final && left < 6e5 ? 'status' : undefined}>{final ? clock(left) + ' left' : `${answered} of ${keys.length} answered`}</span><span className="tbtns"><button className="btn two-line" aria-expanded={ask?.what === 'leave' && ask.at === 'top'} onClick={() => press('leave', 'top')}><span>Leave <small>without saving</small></span></button><button className="btn" onClick={() => press('finish', 'top')}>Finish</button></span>{sure('top')}</div>}
    {s.done && <section className="wrap block"><h2>Result</h2><p className="result"><b>{right} of {keys.length}</b> correct{final ? ' in the multiple choice and true or false.' : '.'}{final && ` Time used: ${Math.max(1, Math.round((s.done - s.start) / 6e4))} min.`}</p>
      {final && marked > 0 && <p className="result"><b>{writtenText(marks(s.self)!).replace(' written', '')}</b> in the written questions, marked by you.</p>}
      {final && <p className="mut">{marked < written.length ? `Now open each written question below, compare it with your paper and mark yourself. ${marked} of ${written.length} marked.` : 'All written questions are marked. The chapter results below include them.'}</p>}
      <ul className="bars">{per.map(c => <li key={c.id}><a href={'#' + c.id.toLowerCase()}><b>{c.id}</b><span>{c.title}</span></a><span className="bar2"><i style={{ width: `${c.got / c.n * 100}%` }} /></span><span>{c.got} of {c.n}</span></li>)}</ul>
      {weak.length > 0 ? <div className="note first"><p><b>Revise first:</b> {weak.slice(0, 3).map((c, i) => <span key={c.id}>{i > 0 && ', '}<a className="link" href={'#' + c.id.toLowerCase()}>{c.id} {c.title}</a></span>)}.</p></div> : <div className="note"><p>No weak chapter. Every chapter is at 70% or more.</p></div>}
      <button className="go" onClick={() => { set('exam', null); scrollTo(0, 0); }}>Back to the start</button></section>}
    <section className="wrap block">{final ? <><h2>Question 1: multiple choice</h2>{list(mc)}<h2 className="mt2">Question 2: true or false</h2>{list(tf)}</> : list(keys)}</section>
    {final && <section className="wrap block"><h2>Questions 3 to 5: written</h2>{running ? <><p className="mut">Write these on paper. The answers open after you finish.</p><ol className="paperq">{written.map(w => <li key={w.id}><b>{w.id}</b><span><Rich>{w.questionEn}</Rich></span></li>)}</ol></> : written.map(w => <WrittenAnswer key={w.id} w={w} all={all} mark={s.self[w.id]} onMark={m => mark(w.id, m)} />)}</section>}
    {running && <div className="wrap endrow"><button className="go" onClick={() => press('finish', 'end')}>Finish and see the result</button><button className="btn" onClick={() => press('leave', 'end')}>Leave without saving</button>{sure('end')}</div>}</>;
}
