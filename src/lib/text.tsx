import katex from 'katex';
import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import { markTex } from './symbols';
import type { AnswerItem } from './types';

const units = /(\d)\s*(ft\/min|m\/min|in³\/min|lb|hp|kW|rpm|mm|in|min|W)(?![a-zA-Z])/g;
/** Content formulas are plain text ("F_c cos α"); turn them into proper TeX. */
export const toTex = (s: string) => s
  .replace(units, (_, n, u) => `${n}\\,\\text{${u.replace('³', '\\textsuperscript{3}')}}`)
  .replace(/\\text\{in\\textsuperscript\{3\}\/min\}/g, '\\text{in}^3\\text{/min}')
  .replace(/%/g, '\\%').replace(/\b(cos|sin|tan|ln)\b/g, '\\$1 ').replace(/\bHP_/g, '\\mathrm{HP}_').replace(/\bVB/g, '\\mathit{VB}').replace(/\bKT\b/g, '\\mathit{KT}')
  .replace(/×/g, '\\times ').replace(/·/g, '\\cdot ').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/°/g, '^\\circ ');
const cache = new Map<string, string>();
const html = (s: string): string => {
  let h = cache.get(s);
  if (!h) { h = katex.renderToString(markTex(toTex(s)), { throwOnError: false, strict: false, trust: c => c.command === '\\htmlData' }); cache.set(s, h); }
  return h;
};
export const Tex = memo(({ children, display = false }: { children: string; display?: boolean }) =>
  display ? <div className="eq" dir="ltr" dangerouslySetInnerHTML={{ __html: html('\\displaystyle ' + children) }} /> : <span className={children.length < 30 ? 'm short' : 'm'} dir="ltr" dangerouslySetInnerHTML={{ __html: html(children) }} />);

/** English plain text: Fc → F with subscript c, VBB, tc and so on. */
const plain = (s: string, en: boolean): ReactNode[] => !en ? [s] : s.split(/(\b(?:F[csntfr]|HP[sm]|VB[BN]|VBBc|P[rfpson]|v[cfes])\b(?![a-z])|κr1?(?![a-z\d]))/).map((p, i) => {
  if (i % 2 === 0) return p;
  const n = p.startsWith('HP') || p.startsWith('VB') ? 2 : 1;
  return <span key={i} data-s={`${p.slice(0, n)}_${p.slice(n)}`}>{p.slice(0, n)}<sub>{p.slice(n)}</sub></span>;
});
const inline = (s: string, en: boolean): ReactNode[] => s.split(/(\*\*[^*]+\*\*|\$[^$]+\$)/).map((p, i) =>
  p.startsWith('**') ? <b key={i}>{inline(p.slice(2, -2), en)}</b> : p.startsWith('$') ? <Tex key={i}>{p.slice(1, -1)}</Tex> : <span key={i}>{plain(p, en)}</span>);
/** $...$ formulas and **bold**. Bold is found first, because a formula can stand inside it. "($x$)." stays on one line so brackets never split in Arabic. */
export const Rich = memo(({ children, en = true }: { children: string; en?: boolean }) => <>{children.split(/(\*\*[^*]+\*\*|\(\$[^$]+\$\)[.,،:]?|\$[^$]{1,24}\$[.,،:;])/).map((p, i) => i % 2 && !p.startsWith('**') ? <span key={i} className="nw">{inline(p, en)}</span> : <span key={i}>{inline(p, en)}</span>)}</>);
/** After an Arabic comma or a colon the direction starts again, so "Primary (v), Feed (v)" keeps its order from right to left. */
const keep = (s: string) => s.replace(/[،؛:](?=\s)/g, '$&\u200f');
export const Ar = ({ children, className = '' }: { children: string; className?: string }) => <p className={'ar ' + className} {...(/[\u0600-\u06ff]/.test(children) ? { dir: 'rtl', lang: 'ar' } : { dir: 'ltr' })}><Rich en={false}>{/[\u0600-\u06ff]/.test(children) ? keep(children) : children}</Rich></p>;
const only = /^\$[^$]+\$$/;
/** A list of explanation lines. A line that is only a formula is displayed on its own. */
export const Lines = ({ items, ar = false }: { items: string[]; ar?: boolean }) => <>{items.map((p, i) => only.test(p) ? <Tex key={i} display>{p.slice(1, -1)}</Tex> : ar ? <Ar key={i}>{p}</Ar> : <p key={i}><Rich>{p}</Rich></p>)}</>;
/** English with its Arabic: side by side on a wide screen, one under the other on a phone. */
export const Duo = ({ en, ar, className = '' }: { en: string; ar?: string; className?: string }) => <div className={'duo ' + className}><p className="en"><Rich>{en}</Rich></p>{ar && <Ar>{ar}</Ar>}</div>;
/** Figure captions and step text: F_c → italic F with subscript. */
export const Cap = ({ children }: { children: string }) => <>{children.split(/((?:[A-Za-z]+|[αβγκλ])_[A-Za-z0-9]+|(?<!-)\b[FNRV]\b(?!-)[″′]?|[αβγφηκΨ](?!_))/).map((p, i) => {
  if (i % 2 === 0) return p; const [b, s] = p.split('_');
  return s ? <span key={i} className="nw" data-s={p}><i>{b}</i><sub>{s}</sub></span> : <i key={i} data-s={p}>{p}</i>;
})}</>;

const isFormula = (x: AnswerItem): x is string => typeof x === 'string' && /^\$[^$]+\$$/.test(x);
/** A table wider than the screen says that it slides. */
export const DataTable = ({ rows }: { rows: string[][] }) => { const box = useRef<HTMLDivElement>(null), [over, setOver] = useState(false);
  useEffect(() => { const b = box.current!, o = new ResizeObserver(() => setOver(b.scrollWidth > b.clientWidth + 2)); o.observe(b); return () => o.disconnect(); }, []);
  return <>{over && <p className="slide">Slide the table sideways to see all of it. <span lang="ar" dir="rtl" className="ar1">حرّك الجدول بالعرض.</span></p>}
  <div ref={box} className="table-wrap" tabIndex={0} role="region" aria-label={'Table: ' + [...rows[0], rows[1]?.[0]].filter(Boolean).join(', ').replace(/[$*]/g, '')}>
    <table className={rows[0].length > 3 ? 'wide' : ''}><thead><tr>{rows[0].map((c, i) => c ? <th key={i} scope="col"><Rich>{c}</Rich></th> : <td key={i} />)}</tr></thead>
      <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j}><Rich>{c}</Rich></td> : <th key={j} scope="row"><Rich>{c}</Rich></th>)}</tr>)}</tbody></table>
  </div></>; };
/** Lays an answer out as it should look on the exam paper. */
export function Answer({ items }: { items: AnswerItem[] }) {
  const out: ReactNode[] = [], isText = (x?: AnswerItem): x is string => typeof x === 'string' && !isFormula(x);
  const texts = items.filter(isText).length, nested = items.filter(Array.isArray).length, calc = items.filter(x => typeof x === 'string' && x.startsWith('$')).length > texts / 2 && !items.some(x => isText(x) && x.startsWith('**'));
  const headings = nested > 0 && nested >= texts - 1; // every line introduces a list
  let n = 0;
  items.forEach((x, i) => {
    if (typeof x === 'object' && !Array.isArray(x)) out.push(<DataTable key={i} rows={x.t} />);
    else if (Array.isArray(x)) out.push(<ol key={i} className={headings ? 'num' : 'num sub'}>{x.map((y, j) => <li key={j} data-n={headings ? j + 1 : String.fromCharCode(97 + j)}><Rich>{y}</Rich></li>)}</ol>);
    else if (isFormula(x)) out.push(<Tex key={i} display>{x.slice(1, -1)}</Tex>);
    else if (headings || texts === 1 || (calc && String(x).startsWith('$'))) out.push(<p key={i} className={headings && Array.isArray(items[i + 1]) ? 'lead' : calc ? 'calc' : ''}><Rich>{x}</Rich></p>);
    else out.push(<div key={i} className="pt" data-n={++n}><Rich>{x}</Rich></div>);
  });
  return <div className="answer" lang="en">{out}</div>;
}
