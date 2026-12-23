import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { PageGuard } from './components/LoadFailed';
import { Menu } from './components/Menu';
import { Symbols } from './components/Symbols';
import { chapters } from './lib/chapters';
import { lessons } from './lib/lessons';
import { goToPlace } from './lib/place';
import { link, parse } from './lib/route';
import { get, useSaving, useStored } from './lib/store';
import { Home } from './pages/Home';

const Chapter = lazy(() => import('./pages/Chapter')), Sheets = lazy(() => import('./pages/Sheets')), Formulas = lazy(() => import('./pages/Formulas')), Exam = lazy(() => import('./pages/Exam')), Exams = lazy(() => import('./pages/Exams')), Print = lazy(() => import('./pages/Print')), Gallery = lazy(() => import('./pages/Gallery'));
/** "#l4" and "#l4/learn" open the last lesson of the chapter. The address is completed, so Back returns to the right lesson. */
const current = () => {
  const r = parse(location.hash);
  if (r.page === 'chapter' && r.step === 'learn' && r.item !== 'all' && !lessons[r.id].some(l => l.id === r.item)) {
    const at = get('at.' + r.id, 'start'), item = lessons[r.id].some(l => l.id === at) ? at : 'start'; history.replaceState(history.state, '', link(r.id, 'learn', item)); return { ...r, item };
  }
  return r;
};
const useRoute = () => { const [r, set] = useState(current); useEffect(() => { const f = () => set(current()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return r; };
const titles: Record<string, string> = { sheets: 'Sheet questions', formulas: 'Formulas', exam: 'Mock exam', exams: 'Past exams' };

export function App() {
  const r = useRoute(), [arabic] = useStored('arabic', true), saving = useSaving(), [theme, setTheme] = useState(document.documentElement.dataset.theme ?? 'light');
  useEffect(() => { document.documentElement.classList.toggle('no-ar', !arabic); }, [arabic]);
  useEffect(() => { document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--field').trim()); }, [theme]);
  const moved = useRef(false);
  // Screen readers and the keyboard start at the new page, not at the link that opened it.
  useEffect(() => { if (moved.current) document.getElementById('main')?.focus({ preventScroll: true }); moved.current = true; }, [r]);
  useEffect(() => { goToPlace(); document.title = r.page === 'chapter' ? `${r.id} ${chapters.find(c => c.id === r.id)!.title}` : titles[r.page] ?? 'Metal Cutting'; }, [r]);
  const nav = (page: string, t: string) => <a href={'#' + page} aria-current={r.page === page ? 'page' : undefined}>{t}</a>;
  if (r.page === 'print') return <Suspense><Print what={r.item ?? ''} /></Suspense>;
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    <header className="field bar"><div className="wrap"><a className="brand" href="#home" tabIndex={-1} aria-hidden="true"><img src="./icon.svg" alt="" width="32" height="32" /><span>Metal Cutting</span></a><nav aria-label="Site">{nav('home', 'Home')}{nav('sheets', 'Sheets')}{nav('exams', 'Exams')}{nav('formulas', 'Formulas')}{nav('exam', 'Mock exam')}</nav><Menu theme={theme} onTheme={setTheme} /></div></header>
    {!saving && <div className="nosave" role="status"><p>This browser does not save your progress. It will be lost when you close the page.</p><p className="ar" dir="rtl" lang="ar">المتصفح ده مش بيحفظ تقدمك، وهيضيع لما تقفل الصفحة.</p></div>}
    <main id="main" tabIndex={-1} data-ch={r.id}><PageGuard key={r.page + r.id}><Suspense fallback={<p className="loading wrap">Loading…</p>}>
      {r.page === 'chapter' ? <Chapter key={r.id} id={r.id} step={r.step} item={r.item} /> : r.page === 'sheets' ? <Sheets /> : r.page === 'formulas' ? <Formulas /> : r.page === 'exam' ? <Exam /> : r.page === 'exams' ? <Exams key={r.item} item={r.item} at={r.at} /> : r.page === 'gallery' ? <Gallery which={r.item ?? ''} /> : <Home theme={theme} />}
    </Suspense></PageGuard></main><Symbols />
  </>;
}
