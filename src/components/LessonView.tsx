import { useEffect, useRef, useState } from 'react';
import type { Anim } from '../anim/motion';
import type { Fig } from '../figures/kit';
import wearTypes from '../../content/wear-types.json';
import { activities } from '../lib/activities';
import type { Meta } from '../lib/chapters';
import { extraFigures, learn, motions } from '../lib/extra';
import { can, type Lesson } from '../lib/lessons';
import { link } from '../lib/route';
import { symbols } from '../lib/symbols';
import { Answer, Ar, DataTable, Duo, Lines, Rich } from '../lib/text';
import type { Chapter } from '../lib/types';
import { FigureGrid, FigureSet } from './FigureSet';
import { Hint, useHint } from './Hint';
import { Icon } from './Icon';
import { Motion } from './Motion';

const cut = <T,>(a: T[], r?: [number, number]) => r ? a.slice(r[0], r[1] + 1) : a;
export const wearFigs = extraFigures.L7[0].ids;
export interface Data { c: Chapter; figs: Record<string, Fig[]>; anims: Record<string, Anim[]>; meta: Meta }
/** One lesson: one idea, its figure or animation, the English, and the Arabic that explains it. */
export function LessonView({ l, d }: { l: Lesson; d: Data }) {
  const { c, figs, anims, meta } = d, id = meta.id, box = useRef<HTMLElement>(null), [sym, setSym] = useState(false), [tip, used] = useHint('symbol');
  useEffect(() => { setSym(!!box.current?.querySelector('.ltext [data-s]')); }, [l]);
  const kp = (l.kp ?? []).map(i => c.keyPoints[i]), sec = l.s && c.sections[l.s.i], guide = l.guide === undefined ? undefined : learn[id].guide![l.guide], q = l.q && c.sheetQuestions.find(x => x.id === l.q);
  const pics = (l.fig ?? '').split(',').flatMap(x => { const [key, n] = x.split(':'); return n ? [figs[key][+n]] : figs[key] ?? []; }), one = pics.length > 0;
  const en = sec ? cut(sec.explanationEn, l.s!.e) : [], ar = sec ? cut(sec.explanationAr, l.s!.a) : [];
  const show = l.motion ? (anims[l.motion] ?? []).filter(a => !l.only || l.only.includes(a.id)) : [];
  if (l.id === 'summary') return <section className="lesson" id={'lesson-' + l.id}><div className="titlerow"><h2><Rich>{l.t}</Rich><Under>{l.ar}</Under></h2>{symbols[id] && <button className="btn" data-symbols>Symbols in {id}</button>}</div><ul className="points">{c.keyPoints.map((k, i) => <li key={i}><Duo en={k.en} ar={k.ar} /></li>)}</ul></section>;
  if (l.id === 'start') return <section className="lesson" id={'lesson-' + l.id}><h2><Rich>{l.t}</Rich><Under>{l.ar}</Under></h2><ul className="points">{can[id].map(([e, a]) => <li key={e}><Duo en={e} ar={a} /></li>)}</ul></section>;
  return <section className="lesson" id={'lesson-' + l.id} ref={box}><h2><Rich>{l.t}</Rich><Under>{l.ar}</Under></h2>
    <div className={'lgrid' + (one ? ' withpic' : '')}>
      {(guide || kp.length > 0) && <div className="ltext lkp">{l.words && <Duo className={one ? 'stackd' : ''} en={l.words[0]} ar={l.words[1]} />}{guide && <Duo className={one ? 'stackd' : ''} en={guide.en} ar={guide.ar} />}{kp.map((k, i) => <Duo key={i} className={one ? 'stackd' : ''} en={k.en} ar={k.ar} />)}{sym && tip && <Hint id="symbol" onClose={used} />}</div>}
      {pics.length > 0 && <div className="lpic"><FigureSet figs={pics} /></div>}
      {(q || en.length + ar.length > 0) && <div className={'ltext lsec' + (one ? '' : ' wide')}>{!guide && !kp.length && sym && tip && <Hint id="symbol" onClose={used} />}{!q ? <><div className="say"><Lines items={en} /></div>{ar.length > 0 && <div className="arb"><Lines ar items={ar} /></div>}</> : <><Answer items={q.answerEn} /><div className="arb"><Ar>{q.explanationAr}</Ar></div></>}</div>}
    </div>
    {l.mechs && <div className="lmechs">{l.mechs.map(k => { const m = sec?.mechanisms?.find(x => x.id === k) ?? c.sections.flatMap(s => s.mechanisms ?? []).find(x => x.id === k)!; return <Duo key={k} en={`**${m.nameEn}.** ${m.answerEn}`} ar={m.explanationAr} />; })}</div>}
    {show.length > 0 && <div className="motions"><Motion title={motions[id].find(m => m.id === l.motion)!.title} anims={show} /></div>}
    {sec?.table && l.s!.table && <DataTable rows={sec.table} />}
    {l.wear && <><p>{wearTypes.length} types. Tap one to open it.</p><Ar>اضغط على أي نوع يفتح قدامك.</Ar><FigureGrid figs={wearFigs.flatMap(k => figs[k] ?? [])} /></>}
    {sec?.trapEn && l.s!.trap && <Duo className="trap" en={'**Watch out.** ' + sec.trapEn} ar={sec.trapAr && '**خد بالك.** ' + sec.trapAr} />}
    {l.go && activities[id].some(a => a.id === l.go![0]) && <a className="btn lgo" href={link(id, 'practise', l.go[0])}><Icon name="tool" />{l.go[1]}</a>}
  </section>;
}
const Under = ({ children }: { children: string }) => <small className="h-ar" dir="rtl" lang="ar">{children}</small>;
