import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { LoadFailed } from '../components/LoadFailed';
import { chapters, loadAll, sheetNo } from '../lib/chapters';
import { badge } from '../lib/past';
import { get } from '../lib/store';
import { Rich } from '../lib/text';
import type { Chapter } from '../lib/types';

const sheets = [1, 2, 3, 4].map(n => ({ n, of: chapters.filter(c => c.sheet.startsWith('Sheet ' + n)) }));
/** The four sheets with the numbers printed on them. Tap a question to read its model answer. */
export default function Sheets() {
  const [all, setAll] = useState<Chapter[]>(), [failed, setFailed] = useState(false), load = () => { setFailed(false); loadAll().then(setAll, () => setFailed(true)); };
  useEffect(load, []);
  const jump = (n: number) => document.getElementById('sheet-' + n)?.scrollIntoView();
  return <><header className="field head"><div className="wrap"><h1>Sheet questions</h1><p>Tap a question to read its model answer.</p><p className="ar" dir="rtl" lang="ar">اضغط على السؤال تفتح إجابته النموذجية.</p>
    <div className="jump four">{sheets.map(s => <button key={s.n} onClick={() => jump(s.n)}><span>Sheet {s.n}<small>{s.of.map(c => c.id).join(', ')}</small></span></button>)}</div></div></header>
    {failed ? <LoadFailed onRetry={load} /> : <div className="wrap">{!all ? <div className="skel" role="status" aria-label="Loading"><i /><i /><i /><i /></div> : sheets.map(s => <section className="block" id={'sheet-' + s.n} key={s.n}><h2>Sheet {s.n}</h2>
      {s.of.map(c => <div className="sheetpart" key={c.id}><h3><b>{c.id}</b> {c.title}</h3><ol className="qlist">{all.find(x => x.id === c.id)!.sheetQuestions.map((q, i) => { const done = get('rev.' + q.id, false); return <li key={q.id}><a href={'#' + q.id}><span className="qn">{sheetNo(c.id, i + 1)}</span><span><span className="qt"><Rich>{q.questionEn}</Rich></span>{badge(q.id) && <span className="came">{badge(q.id)}</span>}</span><Icon name={done ? 'check' : 'next'} />{done && <span className="sr-only">Reviewed</span>}</a></li>; })}</ol></div>)}</section>)}</div>}</>;
}
