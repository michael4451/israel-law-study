// ספריית החוקים: טעינה, תצוגה עם כותרות שוליים, חיפוש
const Laws = (() => {
  const cache = {}; let index = [], byId = {};
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SHORT = { remedies: 'חוק התרופות', contracts: 'חוק החוזים', standard: 'חוק החוזים האחידים', saleaptsec: 'חוק הבטחת השקעות', road: 'חוק הפלת״ד', arrests: 'חוק המעצרים', bodysearch: 'חוק החיפוש בגוף', searchord: 'פקודת המעצר והחיפוש', crimproc: 'חסד״פ', interrog: 'חוק חקירת חשודים', ethics: 'כללי האתיקה', bar: 'חוק הלשכה', civreg: 'תקנות סד״א', insolvency: 'חוק חדלות פירעון', execution: 'חוק ההוצאה לפועל', landtax: 'חוק מיסוי מקרקעין', childev: 'חוק הגנת ילדים', famsettle: 'חוק הסדר התדיינויות', rabbinical: 'חוק שיפוט בתי דין רבניים', admincourts: 'חוק בתי משפט לעניינים מינהליים', labor: 'חוק בית הדין לעבודה', blnation: 'חוק־יסוד: הלאום' };
  const short = id => SHORT[id] || (byId[id]?.name || id).replace(/ \(.*/, '').replace('חוק-יסוד', 'חוק־יסוד');
  const url = id => `laws/${id}.json`;
  async function init() { index = await (await fetch('laws/index.json')).json(); index.forEach(l => byId[l.id] = l); }
  async function load(id) { if (!cache[id]) { const r = await fetch(url(id)); if (!r.ok) throw new Error(r.status); cache[id] = await r.json(); } return cache[id]; }
  const find = (law, n) => law.items.findIndex(x => x.n && !x.x && x.n.replace(/\.$/, '') === n);
  const refLabel = r => { const [l, n] = r.split(':'); return `${short(l)} ${l === 'civreg' || l === 'famreg' || l === 'inheritreg' ? 'תק׳' : l === 'ethics' ? 'כלל' : 'ס׳'} ${n}`; };
  const chip = r => `<button class="ref" data-act="ref" data-ref="${esc(r)}">${esc(refLabel(r))}</button>`;
  // ביטוי חיפוש שמתעלם מניקוד, מסוגי גרשיים וממקפים
  function rx(word) { const N = '[\\u0591-\\u05BD\\u05BF-\\u05C7]*'; return [...word].map(c => /["״”“„]/.test(c) ? '["״”“„]' : /['׳’]/.test(c) ? "['׳’]" : /[-־–]/.test(c) ? '[-־– ]' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(N) + N; }
  const words = q => q.trim().split(/\s+/).filter(Boolean);
  const mk = q => { const w = words(q); return w.length ? { tests: w.map(x => new RegExp(rx(x))), hl: new RegExp('(' + [w.map(rx).join('[\\s־]+'), ...w.filter(x => x.length > 1).map(rx)].join('|') + ')', 'g') } : null; };
  // סימון על טקסט גולמי, ורק אחר כך בריחה מתווי HTML
  const mark = (s, m) => { if (!m) return esc(s); let out = '', at = 0; for (const x of s.matchAll(m.hl)) { if (!x[0]) continue; out += esc(s.slice(at, x.index)) + '<mark>' + esc(x[0]) + '</mark>'; at = x.index + x[0].length; } return out + esc(s.slice(at)); };
  const txt = it => (it.t || '') + ' ' + it.p.map(p => p[1] + ' ' + p[2]).join(' ');
  function secHTML(it, i, m) {
    if (it.h) return `<h${it.h > 2 ? 4 : 3} class="lh" id="L${i}">${mark(it.t, m)}</h${it.h > 2 ? 4 : 3}>`;
    return `<section class="sec${it.x ? ' sched' : ''}" id="L${i}">${it.n || it.t ? `<h5 class="marg">${mark(it.t || '', m)}</h5>` : '<span></span>'}<div class="stat">${it.n ? `<b class="num">${esc(it.n.replace(/\.$/, ''))}.</b>` : ''}${it.p.map(p => `<p class="l${Math.min(p[0], 4)}">${p[1] ? `<span class="lab">${esc(p[1])}</span> ` : ''}${mark(p[2], m)}</p>`).join('')}</div></section>`;
  }
  const wiki = l => 'https://he.wikisource.org/wiki/' + encodeURIComponent(l.name.replace(/ /g, '_'));
  // מציג חוק בתוך מכל (עמוד או חלונית)
  async function view(box, id, sec, back) {
    box.innerHTML = '<p class="boot">טוען…</p>'; let law;
    try { law = await load(id); } catch { box.innerHTML = `${back || ''}<p class="empty">החוק עדיין לא הורד למכשיר. התחברו לאינטרנט פעם אחת כדי להשלים את ההורדה.</p>`; return; }
    const heads = law.items.map((x, i) => x.h ? `<li><button data-go="${i}">${esc(x.t)}</button></li>` : '').join('');
    box.innerHTML = `<header class="lawhead">${back || ''}<h1>${esc(law.name)}</h1><p class="meta">נוסח מ־${new Date(law.date).toLocaleDateString('he-IL')} · <a href="${wiki(law)}" target="_blank" rel="noopener">המקור בוויקיטקסט</a></p>
      <div class="lawtools"><input type="search" class="lq" placeholder="מספר סעיף או מילים בחוק" aria-label="חיפוש בחוק" enterkeyhint="search">${heads ? `<details class="toc"><summary>תוכן</summary><ul>${heads}</ul></details>` : ''}</div><p class="lqn" role="status"></p></header><div class="lawbody"></div>`;
    const body = box.querySelector('.lawbody'), q = box.querySelector('.lq'), note = box.querySelector('.lqn');
    const all = () => { body.innerHTML = law.items.map((x, i) => secHTML(x, i)).join(''); };
    const go = (i, flash = true) => { if (body.dataset.f) { delete body.dataset.f; all(); note.textContent = ''; } const el = body.querySelector('#L' + i); if (!el) return; const jump = () => el.scrollIntoView({ block: 'start' }); jump(); requestAnimationFrame(() => { jump(); setTimeout(jump, 80); }); if (flash) { el.classList.add('hit'); } };
    all();
    let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => {
      const v = q.value.trim(); body.querySelectorAll('.hit').forEach(e => e.classList.remove('hit'));
      if (!v) { if (body.dataset.f) { delete body.dataset.f; all(); } note.textContent = ''; return; }
      const num = v.replace(/^(סעיף|ס[׳']|תקנה|כלל)\s*/, ''), at = find(law, num);
      if (/^\d+[א-ת\d]*$/.test(num) && at >= 0) { go(at); note.textContent = ''; return; }
      const m = mk(v), hits = law.items.map((x, i) => [x, i]).filter(([x]) => !x.h && m.tests.every(r => r.test(txt(x))));
      body.dataset.f = 1; note.textContent = hits.length ? `${hits.length} סעיפים` : 'לא נמצאו סעיפים. נסו מילה אחת או צורה אחרת שלה.'; body.innerHTML = hits.map(([x, i]) => secHTML(x, i, m)).join('');
    }, 180); };
    box.onclick = e => { const b = e.target.closest('[data-go]'); if (b) { box.querySelector('.toc').open = false; q.value = ''; go(+b.dataset.go, false); } };
    if (sec) { const i = find(law, sec); if (i >= 0) go(i); } else box.scrollTop = 0;
  }
  async function search(q, onHit, alive) {
    const m = mk(q); let n = 0, missing = 0; if (!m) return { n, missing };
    for (const l of index) {
      if (!alive()) return null; let law; try { law = await load(l.id); } catch { missing++; continue; }
      const hits = law.items.filter(x => x.n && !x.x && m.tests.every(r => r.test(txt(x)))).map(x => ({ x, s: m.tests.every(r => r.test(x.t || '')) ? 0 : 1 })).sort((a, b) => a.s - b.s);
      if (hits.length) { n += hits.length; onHit(l, hits, m); } await new Promise(r => setTimeout(r));
    }
    return { n, missing };
  }
  return { init, load, view, search, chip, refLabel, short, esc, mark, find, url, get index() { return index; }, byId };
})();
