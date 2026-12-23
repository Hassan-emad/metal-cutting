import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { LoadFailed } from '../components/LoadFailed';
import { groupLine, ObjectiveList, WrittenItem, type Groups } from '../components/PastPaper';
import { loadFigures } from '../figures';
import { chapters, loadAll } from '../lib/chapters';
import { again, counts, pastExams, pdfOf, solve, type PastExam } from '../lib/past';
import { restored } from '../lib/place';
import { useStored } from '../lib/store';
import type { Chapter } from '../lib/types';

const hours = (m: number) => m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} hours`;
const Honest = () => <div className="honest"><p>Model answers written by students from the lectures. Not an official solution.</p><p className="ar" dir="rtl" lang="ar">إجابات نموذجية من المحاضرات، مش الحل الرسمي للدكتورة.</p></div>;
/** Figures of all chapters in one list. The group ids are different in every chapter. */
export const loadAllFigures = async (): Promise<Groups> => Object.assign({}, ...await Promise.all(chapters.map(c => loadFigures(c.id))));

export default function Exams({ item, at }: { item?: string; at?: string }) {
  const e = pastExams.find(x => x.id === item);
  return e ? <Exam e={e} at={at} /> : <List />;
}

function List() {
  const [more, setMore] = useState(false), shown = more ? again : again.slice(0, 3);
  return <><header className="field head small"><div className="wrap"><h1>Past exams, solved</h1><p className="ar" dir="rtl" lang="ar">امتحانات السنين اللي فاتت بإجاباتها، وملفات PDF للتحميل.</p></div></header>
    <section className="wrap block agains"><h2>What comes again and again</h2><ul className="plinks">{shown.map(q => <li key={q.id}><a href={'#' + q.id}><span>{q.name}<small>{q.exams.join(', ')}</small></span><b className="times">{q.exams.length} times</b><Icon name="next" /></a></li>)}</ul>
      {again.length > 3 && <button className="quiet" onClick={() => setMore(!more)}>{more ? 'Show less' : `Show all ${again.length}`}</button>}</section>
    <section className="wrap block"><h2>The three exams</h2><ul className="papers">{pastExams.map(e => { const n = counts(e); return <li key={e.id}><h3>{e.title}</h3><p>{e.date}, {hours(e.minutes)}, {e.points} points</p><p className="mut">{n.objective} multiple choice and true or false, {n.written} written</p>
      <div className="row"><a className="btn main" href={'#exams/' + e.id}><span>Open<small dir="rtl" lang="ar">افتح</small></span></a><a className="btn" href={pdfOf(e.id, 'solved')} download><Icon name="save" /><span>Download PDF<small dir="rtl" lang="ar">بالإجابات</small></span></a></div>
      <a className="quiet" href={pdfOf(e.id, 'questions')} download>Questions only, no answers (PDF)</a></li>; })}</ul><Honest />
      <a className="btn nextact" href="#exam"><span>Sit Final 2025 with a timer<small dir="rtl" lang="ar">امتحن نفسك بالوقت</small></span><Icon name="next" /></a></section></>;
}

function Exam({ e, at }: { e: PastExam; at?: string }) {
  const [d, setD] = useState<{ all: Chapter[]; figs: Groups }>(), [failed, setFailed] = useState(false), [hide, setHide] = useStored('past.hide', false), [open, setOpen] = useState<Set<string>>(new Set(at ? [at] : []));
  const load = () => { setFailed(false); Promise.all([loadAll(), loadAllFigures()]).then(([all, figs]) => setD({ all, figs }), () => setFailed(true)); };
  useEffect(load, []);
  const p = useMemo(() => d && solve(e, d.all), [e, d]);
  useEffect(() => { if (!p || !at) return; setOpen(o => new Set(o).add(at)); requestAnimationFrame(() => { if (!restored()) document.getElementById(`${e.id}-${at}`)?.scrollIntoView(); }); }, [!p, at]);
  const flip = (id: string) => { const s = new Set(open); if (!s.delete(id)) s.add(id); setOpen(s); };
  return <><header className="field head small"><div className="wrap"><a className="upback" href="#exams"><Icon name="prev" />All exams</a><h1>{e.title}</h1><p>{e.date}, {hours(e.minutes)}, {e.points} points</p>
      <div className="row"><a className="btn" href={pdfOf(e.id, 'solved')} download><Icon name="save" />Solved PDF</a><a className="btn" href={pdfOf(e.id, 'questions')} download><Icon name="save" />Questions PDF</a></div></div></header>
    <nav className="sjump" aria-label="Questions"><div>{e.parts.map((x, i) => <button key={x.title} onClick={() => document.getElementById('part-' + i)?.scrollIntoView()}>{x.title.split(':')[0]}</button>)}</div></nav>
    <div className="wrap block xtop"><Honest /><button className="switch" role="switch" aria-checked={hide} onClick={() => { setHide(!hide); setOpen(new Set()); }}><span>Hide answers<small>Try the paper first. Then tap to see one answer.</small><small dir="rtl" lang="ar">جرّب تحل الأول، وبعدين اضغط تشوف الإجابة.</small></span><i aria-hidden="true" /></button></div>
    {failed ? <LoadFailed onRetry={load} /> : !p ? <div className="wrap skel" role="status" aria-label="Loading"><i /><i /><i /><i /></div> : p.parts.map((x, i) => { const ids = x.written.map(w => w.id), every = ids.length > 0 && ids.every(k => open.has(k));
      return <section className="wrap block xpart" id={'part-' + i} key={x.title}><div className="qtop"><h2>{x.title}<small>{x.points} points</small></h2>{ids.length > 0 && <button className="btn" onClick={() => { const s = new Set(open); ids.forEach(k => every ? s.delete(k) : s.add(k)); setOpen(s); }}>{every ? 'Close all' : 'Open all'}</button>}</div>
        {x.objective.length > 0 && <ObjectiveList key={String(hide)} items={x.objective} unsettled={x.unsettled} hide={hide} />}
        {x.written.map((w, k) => { const g = groupLine(x.written, k, x.groupPoints); return <div key={w.id}>{g && <p className="gline">{g}</p>}<WrittenItem w={w} id={`${e.id}-${w.id}`} figs={d!.figs} open={open.has(w.id)} onToggle={() => flip(w.id)} /></div>; })}</section>; })}
    {p && <div className="wrap"><a className="btn nextact" href="#exams"><Icon name="prev" /><span>All exams</span></a></div>}</>;
}
