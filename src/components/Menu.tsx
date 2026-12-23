import { useState } from 'react';
import { clearProgress, setTheme, useStored } from '../lib/store';
import { Icon } from './Icon';
import { canPop, usePop } from './usePop';

/** The small menu in the header: the mock exam, Arabic, colours, and clearing the progress. */
export function Menu({ theme, onTheme }: { theme: string; onTheme: (t: string) => void }) {
  const [arabic, setArabic] = useStored('arabic', true), [ask, setAsk] = useState<'' | 'ask' | 'done'>(''), dark = theme === 'dark', pop = usePop(() => setAsk(''));
  const flip = () => { const t = dark ? 'light' : 'dark'; document.documentElement.dataset.theme = t; setTheme(t); onTheme(t); };
  return <><button ref={pop.button} className="sw sq" {...(canPop ? { popoverTarget: 'menu' } : { onClick: pop.toggle })} aria-label="Menu"><Icon name="menu" /></button>
    <div id="menu" ref={pop.box} {...pop.props} className="menu" role="dialog" aria-label="Menu" data-nosym>
      <a href="#exam" onClick={pop.hide}><span>Mock exam<small dir="rtl" lang="ar">امتحن نفسك</small></span><Icon name="next" /></a>
      <button role="switch" aria-checked={arabic} onClick={() => setArabic(!arabic)}><span>Arabic explanation: {arabic ? 'on' : 'off'}<small dir="rtl" lang="ar">الشرح بالعربي</small></span><i aria-hidden="true" /></button>
      <button role="switch" aria-checked={dark} onClick={flip}><span>Dark colours: {dark ? 'on' : 'off'}<small dir="rtl" lang="ar">ألوان غامقة</small></span><i aria-hidden="true" /></button>
      {ask === 'ask' ? <div className="mask" role="alert"><p>Clear all your progress? Finished lessons, reviewed questions and results will be removed. You cannot undo this.</p><p className="ar" dir="rtl" lang="ar">هتمسح كل تقدمك؟ مش هتعرف ترجعه.</p><div className="row"><button className="btn" autoFocus onClick={() => setAsk('')}>Keep it</button><button className="btn danger" onClick={() => { clearProgress(); setAsk('done'); location.hash = '#home'; }}>Clear it</button></div></div>
        : ask === 'done' ? <p className="mask" role="status">Your progress is cleared.</p>
        : <button onClick={() => setAsk('ask')}><span>Clear my progress<small dir="rtl" lang="ar">امسح تقدمي</small></span></button>}
    </div></>;
}
