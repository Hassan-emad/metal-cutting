// Not in the menu. scripts/make-pdfs.mjs prints these pages: #print/midterm-2026-solved, #print/midterm-2026-questions, #print/formulas.
import { useEffect, useState, type ReactNode } from 'react';
import { PrintPaper, type Groups } from '../components/PastPaper';
import { loadAll } from '../lib/chapters';
import { groups, meanings } from '../lib/formulas';
import { pastExams, solve, type Paper } from '../lib/past';
import { Rich, Tex } from '../lib/text';
import { loadAllFigures } from './Exams';

/** The teal header of the site, across the full width of the first page. */
const PrintHead = ({ title, kind, facts, note }: { title: string; kind: string; facts: string[]; note: ReactNode }) => <header className="phero"><p className="pbrand"><img src="./icon.svg" alt="" />Theory of Metal Cutting (DPE 321)</p><h1>{title}<span>{kind}</span></h1><p className="pfacts">{facts.map(f => <span key={f}>{f}</span>)}</p><p className="pnote">{note}</p></header>;
/** The site address, once, at the end of the last page. */
const PrintEnd = () => <p className="psite">More at <b>hassan-emad.github.io/metal-cutting</b></p>;

export default function Print({ what }: { what: string }) {
  useEffect(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.classList.add('print', 'no-ar'); }, []);
  if (what === 'formulas') return <PrintFormulas />;
  const m = /^(.*)-(solved|questions)$/.exec(what), e = pastExams.find(x => x.id === m?.[1]);
  return e ? <PrintExam id={e.id} answers={m![2] === 'solved'} /> : <p>There is nothing to print here.</p>;
}
function PrintExam({ id, answers }: { id: string; answers: boolean }) {
  const [d, setD] = useState<{ p: Paper; figs: Groups }>(), e = pastExams.find(x => x.id === id)!;
  useEffect(() => { document.title = `${e.title}, ${answers ? 'solved' : 'questions'}: ${e.course}`; Promise.all([loadAll(), loadAllFigures()]).then(([all, figs]) => setD({ p: solve(e, all), figs })); }, []);
  return d ? <article className="pdoc" lang="en" data-ready><PrintHead title={e.title} kind={answers ? 'Solved' : 'Questions only'} facts={[e.date, `${e.minutes} minutes`, `${e.points} points`]} note={answers ? 'Model answers written by students from the lectures. Not an official solution.' : 'Typed again by students. Try it on paper, then check the solved version.'} /><PrintPaper p={d.p} figs={d.figs} answers={answers} />{answers && <PrintEnd />}</article> : null;
}
function PrintFormulas() {
  useEffect(() => { document.title = 'All formulas: Theory of Metal Cutting (DPE 321)'; }, []);
  return <article className="pdoc pform" lang="en" data-ready><PrintHead title="All formulas" kind="One page" facts={['L4', 'L5', 'L8']} note={<>Symbols change between lectures. L4: α = rake angle, β = friction angle, v<sub>f</sub> = chip velocity. L5: γ = rake angle, α = flank angle, β = wedge angle, v<sub>f</sub> = feed velocity.</>} />
    <div className="pcols">{groups.map(g => <section key={g.id}><h2>{g.title}<span>{g.at}</span></h2>{g.items.map(x => <div className="pf" key={x.id}><p>{x.name}</p><Tex display>{x.f}</Tex>
      <small>{meanings(x, g.at).map((s, i) => <span key={s.key}>{i > 0 && ', '}<Tex>{s.key}</Tex> {s.name.toLowerCase()}{s.unit === 'no unit' ? '' : ` (${s.unit})`}</span>)}{x.trap && <b> <Rich>{x.trap[0]}</Rich></b>}{x.id === 'VB' && <> <Rich>{x.when}</Rich></>}</small></div>)}</section>)}</div></article>;
}
