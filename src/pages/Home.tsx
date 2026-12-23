import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { HeroChip } from '../anim/HeroChip';
import { FigSvg } from '../components/Figure';
import { Icon, type IconName } from '../components/Icon';
import { loadFigures } from '../figures';
import type { Fig } from '../figures/kit';
import { chapters } from '../lib/chapters';
import { cover } from '../lib/extra';
import { resumeAt, type Last } from '../lib/place';
import { describe, hrefOf, progress, share } from '../lib/progress';
import { useStored } from '../lib/store';
import { Rich } from '../lib/text';

const EXAM = new Date(2026, 11, 26);
const daysLeft = () => { const t = new Date(); return Math.round((EXAM.getTime() - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 864e5); };

/** Not a page change: only move down to the list. */
const toChapters = (e: MouseEvent) => { e.preventDefault(); document.getElementById('chapters')?.scrollIntoView(); };

function Cover({ id }: { id: string }) {
  const [f, setF] = useState<Fig>();
  useEffect(() => { let on = true; loadFigures(id).then(m => { if (on) setF(m[cover[id]]?.[0]); }); return () => { on = false; }; }, [id]);
  return <span className="cover hide-labels" aria-hidden="true">{f && <FigSvg fig={f} />}</span>;
}
const Way = ({ href, icon, name, ar, main, onClick, children }: { href: string; icon: IconName; name: string; ar?: string; main?: boolean; onClick?: (e: MouseEvent) => void; children?: ReactNode }) =>
  <a className={'way' + (main ? ' main' : '')} href={href} onClick={onClick}><span className="wpic"><Icon name={icon} /></span><span><strong>{name}</strong>{children && <small>{children}</small>}{ar && <small className="way-ar" dir="rtl" lang="ar">{ar}</small>}</span><Icon name="next" /></a>;

export function Home({ theme }: { theme: string }) {
  const d = daysLeft(), [last] = useStored<Last | null>('last', null), [exam] = useStored<{ done?: number } | null>('exam', null), at = chapters.find(c => c.id === last?.id);
  return <>
    <header className="field hero"><HeroChip theme={theme} /><div className="wrap">
      <h1>Theory of Metal Cutting</h1>
      <p className="final">{d >= 0 && <b>{d === 0 ? 'The final is today' : `${d} ${d === 1 ? 'day' : 'days'} left`}</b>}<span>Final exam: Saturday 26 December 2026</span></p>
      <p className="lead-ar" dir="rtl" lang="ar">ذاكر المادة خطوة خطوة: افهم، ارسم، حل، واختبر نفسك.</p>
      <nav className="starts3" aria-label="Start here">
        {at && last && <Way main href={hrefOf(last)} onClick={() => resumeAt(last.y)} icon="play" name={`Continue with ${at.id}`} ar="كمّل من مكان ما وقفت"><Rich>{describe(last)}</Rich></Way>}
        <Way main={!at} href={at ? '#home' : '#l1/learn/start'} onClick={at ? toChapters : undefined} icon="learn" name="Learn a chapter" ar={at ? 'اختار شابتر تاني' : 'عايز أفهم من الأول'}>{at ? 'Choose a chapter' : 'Start with L1, lesson 1'}</Way>
        <Way href="#sheets" icon="q" name="Sheet questions" ar="عايز أحل أسئلة الشيت" />
        <Way href="#exams" icon="check" name="Past exams, solved" ar="عايز امتحانات السنين اللي فاتت" />
        <Way href="#exam" icon="clock" name="Test yourself" ar="عايز أختبر نفسي">{exam && !exam.done ? 'Your exam is still open' : 'Mock exam and new problems'}</Way>
      </nav>
      {!at && <a className="other" href="#home" onClick={toChapters}>Choose another chapter<small dir="rtl" lang="ar">اختار شابتر تاني</small><Icon name="down" /></a>}
    </div></header>
    <section className="wrap block" id="chapters"><div className="titlerow"><h2>Chapters<small className="no3">There is no L3 in the lecture files.</small></h2><p lang="ar" dir="rtl" className="ar">أو اختار شابتر على طول</p></div>
      <ul className="chapters">{chapters.map(c => { const p = Math.round(share(progress(c.id)) * 100); return <li key={c.id}><a href={'#' + c.id.toLowerCase()}>
        <Cover id={c.id} /><span className="what"><strong><b>{c.id}</b> {c.title}</strong>
          <span className="weight">{c.final} questions in Final 2025</span>
          <span className="prog"><span className="bar2"><i style={{ width: p + '%' }} /></span>{p === 0 ? 'Not started' : p >= 100 ? 'Finished' : `${p}% done`}</span></span></a></li>; })}</ul>
    </section>
    <section className="tone"><div className="wrap saved"><Icon name="check" /><div><p>Your progress is saved on this device.</p><p className="ar" dir="rtl" lang="ar">تقدمك محفوظ على الجهاز ده.</p></div></div></section>
  </>;
}
