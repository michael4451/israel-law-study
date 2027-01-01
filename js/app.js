// מסכי האפליקציה. ניתוב לפי hash, ופעולות לפי data-act.
const $ = (s, r = document) => r.querySelector(s), E = Laws.esc, D = {}, ALL = { q: {}, c: {} }; let WR = [];
const SUB = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
const PART = { I: { name: 'יסודות' }, D: { name: 'קורסי התואר' }, X: { name: 'התעמקות' }, E: { name: 'הכנה ללשכה' }, A: { name: 'מטלת כתיבה', min: 45, w: 20 }, B: { name: 'דין דיוני', min: 100, w: 40 }, C: { name: 'דין מהותי', min: 160, w: 40 } };
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KEY4 = ['א', 'ב', 'ג', 'ד'], pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const main = $('#main'), sheet = $('#sheet'), dlg = $('#dlg'); let act = {}, timer = 0, quiz = null;
const md = s => E(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[(\w+:[^\]\s]+)\]/g, (_, r) => Laws.chip(r));
const row = (m, body, sub) => `<section class="row"><h2 class="m">${m}${sub ? `<small>${sub}</small>` : ''}</h2><div class="stack">${body}</div></section>`;
const page = (t, sub, body, back) => `<div class="wrap"><header class="phead">${back ? `<a class="back" href="${back[0]}">› ${back[1]}</a>` : ''}<h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</header>${body}</div>`;
const put = h => { main.innerHTML = h; };
window.toast = (t, label, fn) => { const b = $('#toast'); b.innerHTML = `<div><span>${E(t)}</span>${label ? `<button>${E(label)}</button>` : ''}</div>`; if (label) b.querySelector('button').onclick = fn; clearTimeout(toast.t); if (label === undefined) toast.t = setTimeout(() => b.innerHTML = '', 4200); };
const ask = (t, p, yes, no = 'ביטול', danger) => new Promise(r => { dlg.innerHTML = `<h2>${E(t)}</h2><p>${E(p)}</p><div class="line"><button class="btn${danger ? ' d' : ''}" value="1">${E(yes)}</button><button class="btn g" value="">${E(no)}</button></div>`; dlg.onclose = () => r(dlg.returnValue === '1'); dlg.returnValue = ''; dlg.querySelectorAll('button').forEach(b => b.onclick = () => dlg.close(b.value)); dlg.showModal(); });

// ---------- חלונית חקיקה ----------
async function openSheet(ref) { // בלי ref: רשימת החוקים
  sheet.innerHTML = `<div class="sheethead"><button class="btn g" data-act="sheetlist">כל החוקים</button><button class="btn" data-act="sheetclose">סגירה</button></div><div class="sheetbody"></div>`;
  if (!sheet.open) sheet.showModal(); const box = $('.sheetbody', sheet);
  if (ref) { const [l, n] = ref.split(':'); await Laws.view(box, l, n); } else box.innerHTML = `<h1>קובץ החקיקה</h1><div class="stack" style="margin-top:12px"><input type="search" id="sf" placeholder="שם החוק" aria-label="סינון חוקים"><div id="sl">${lawList('')}</div></div>`;
}
const lawList = f => { const L = Laws.index.filter(l => l.name.includes(f.trim())); return L.length ? `<ul class="list">${L.map(l => `<li><button class="item" data-act="sheetlaw" data-id="${l.id}"><b>${E(l.name)}</b></button></li>`).join('')}</ul>` : '<p class="empty">אין חוק בשם הזה בספרייה.</p>'; };
document.addEventListener('input', e => { if (e.target.id === 'sf') $('#sl').innerHTML = lawList(e.target.value); });
const G = { theme: () => Theme.toggle(), update: () => update(), ref: b => openSheet(b.dataset.ref), sheetclose: () => sheet.close(), sheetlist: () => openSheet(), sheetlaw: b => openSheet(b.dataset.id + ':') };
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const f = G[b.dataset.act] || act[b.dataset.act]; if (f) f(b, e); });

// ---------- נתונים ----------
const qs = f => Object.values(ALL.q).filter(f || (() => 1)), seenQ = q => DB.d.q[q.id];
const dueCards = s => Object.values(ALL.c).filter(c => (!s || c.s === s) && DB.d.cards[c.id] && DB.d.cards[c.id].due <= Date.now());
// בלי בחירת מקצוע מגישים חומר חדש רק ממקצועות שהלימוד בהם התחיל
const begun = s => D[s].lessons.some(l => DB.d.lessons[l.id]) || D[s].questions.some(q => seenQ(q));
const newCards = s => Object.values(ALL.c).filter(c => (s ? c.s === s : begun(c.s)) && !DB.d.cards[c.id]);
const mistakes = () => qs(q => seenQ(q)?.w);
function mastery(s) { const d = D[s], q = d.questions, L = d.lessons; const a = q.reduce((n, x) => n + Math.min(2, seenQ(x)?.s || 0) / 2, 0) / q.length, b = L.filter(l => DB.d.lessons[l.id]).length / L.length, c = d.cards.filter(x => (DB.d.cards[x.id]?.i || 0) >= 3).length / d.cards.length; return Math.round((a * .6 + b * .25 + c * .15) * 100); }
const daysTo = () => DB.d.set.exam ? Math.round((new Date(DB.d.set.exam + 'T00:00') - new Date(DB.today() + 'T00:00')) / DB.DAY) : null;
const DEEP = /^לעומק: /, FULL = /^פרק \d+: /; // קבוצות נפרדות בעמוד המקצוע
// מצב האימות של פסק דין: מול ערך ויקיפדיה, מול תרגום פסק הדין ב־Versa, או שעוד לא אומת
const checked = c => NOCHECK.includes(c.cite) ? '' : /^https:\/\/versa/.test(c.src) ? 'הושווה לתרגום פסק הדין' : !/^https:/.test(c.src) ? 'הושווה לוויקיפדיה' : '';
const nextLesson = () => { for (const s of ORDER) { const l = D[s.id].lessons.find(l => !DB.d.lessons[l.id]); if (l) return [s, l]; } };
// סדר הלימוד הוא סדר התוכנית שב-subjects.js
const ORDER = PROGRAM.flatMap(y => y.s).map(x => SUB[x]), YEARS = PROGRAM.slice(0, 3);
const lessonsOf = ids => ids.flatMap(x => D[x].lessons), doneOf = L => L.filter(l => DB.d.lessons[l.id]).length;
const heDate = t => new Date(t).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- בית ----------
function home() {
  const n = daysTo(), nl = nextLesson(), due = dueCards().length + Math.min(10, newCards().length), mis = mistakes().length, run = DB.d.run, degree = YEARS.flatMap(y => y.s), unseen = qs(q => !seenQ(q) && degree.includes(q.s)).length, fresh = Math.min(10, qs(q => !seenQ(q) && begun(q.s)).length);
  const DL = lessonsOf(degree), left = DL.length - doneOf(DL), yr = nl && PROGRAM.find(y => y.s.includes(nl[0].id)), study = Math.max(1, (n ?? 0) - 21);
  const plan = n == null ? 'אין צורך למהר. כשתקבעו תאריך, האפליקציה תחשב קצב לסיום התואר ולחזרה לפני הבחינה.' : n < 0 ? 'התאריך שנקבע כבר עבר. עדכנו למועד הבא.' : n === 0 ? 'הבחינה היום. בהצלחה!' : n <= 21 ? 'שלושת השבועות האחרונים: בחינה מדומה כל יומיים־שלושה, וביניהן תיקון טעויות.' : `קצב מומלץ: ${Math.max(1, Math.ceil(left / study * 7))} שיעורים בשבוע ו־${Math.max(5, Math.ceil(unseen / study))} שאלות חדשות ביום. 21 הימים האחרונים שמורים לבחינות מדומות.`;
  const it = (h, b, s, e) => `<li><a class="item" href="${h}"><b>${b}</b><span class="sm mut">${s}</span><span class="end">${e}</span></a></li>`;
  put(page('הלימוד להיום', '', (run ? row('בחינה פתוחה', `<p>${PART[run.part].name}: ענית על ${Object.keys(run.a).length} מתוך ${run.qs.length} שאלות.</p><div><a class="btn" href="#/exam/run">חזרה לבחינה</a></div>`) : '') +
    row('היום', `<ul class="list">${nl ? it('#/lesson/' + nl[1].id, E(nl[1].title), `השיעור הבא · ${yr.name} · ${nl[0].name}`, 'שיעור') : ''}${it('#/cards', 'כרטיסיות', due ? 'חזרה מרווחת על מונחים ומועדים' : 'כרטיסיות חדשות ייפתחו עם השיעור הראשון בכל מקצוע', due || '✓')}${fresh ? it('#/practice/go/new', 'שאלות חדשות', 'מהמקצועות שכבר התחלתם', fresh) : ''}${mis ? it('#/practice/go/mistakes', 'תיקון טעויות', 'שאלה יוצאת מהרשימה אחרי שתי תשובות נכונות ברצף', mis) : ''}</ul>`) +
    row('התואר', `<ul class="list">${YEARS.map(y => { const L = lessonsOf(y.s), k = doneOf(L), m = pct(k, L.length); return `<li><a class="item" href="#/learn"><b>${y.name}</b><span class="sm mut">${y.sub}</span><span class="end">${k} מתוך ${L.length} שיעורים</span><span class="bar"><i style="width:${m}%"></i></span></a></li>`; }).join('')}</ul>`) +
    row('עד בחינת הלשכה', `<div class="line" style="gap:22px">${n > 0 ? `<div><span class="big">${n}</span> ימים</div>` : ''}<label class="f">תאריך הבחינה שלך<input type="date" id="xd" value="${DB.d.set.exam}"></label></div><p class="mut">${plan}</p>`, 'מועדים רשמיים רק באתר הלשכה') +
    row('מוכנות לבחינה', `<ul class="list">${['C', 'B'].map(p => { const S = examMix(p), m = Math.round(S.reduce((a, x) => a + mastery(x.s.id) * x.w, 0) / 40); return `<li><a class="item" href="#/learn"><b>${PART[p].name}</b><span class="sm mut">${S.length} מקצועות</span><span class="end">${m}%</span><span class="bar"><i style="width:${m}%"></i></span></a></li>`; }).join('')}</ul>`) +
    row('כדאי להכיר', `<ul class="list">${it('#/path', 'הדרך לרישיון עורך דין', 'תואר, התמחות, בחינות וקבלה ללשכה', '')}${it('#/drill', 'איפה זה כתוב?', 'תרגול התמצאות מהירה בחקיקה', '')}</ul><p class="sm mut" id="off"></p>`)));
  $('#xd').onchange = e => { DB.d.set.exam = e.target.value; DB.save(); home(); }; offline.show();
}

// ---------- לימוד ----------
function learn() {
  const it = (h, b, s) => `<li><a class="item" href="${h}"><b>${b}</b><span class="sm mut">${s}</span></a></li>`, tag = { I: 'כאן מתחילים', C: 'נבחן בלשכה, עם חקיקה', B: 'נבחן בלשכה, בלי חקיקה', D: 'קורס תואר', X: '', E: 'המתכונת, השיטה והתוכנית' };
  put(page('תוכנית הלימודים', 'לומדים לפי הסדר: שלוש שנות תואר, ובסופן הכנה לבחינת הלשכה. את יחידות ההתעמקות אפשר לפתוח בכל שלב.', row('איך זה בנוי', `<ul class="list">${it('#/map', 'מפת הלימוד', 'השנים והקורסים לפי העברית, ומה ללמוד לפני מה')}${it('#/degree', 'התאמה לאוניברסיטה העברית', 'קורס מול קורס, ומה עדיין תמציתי')}</ul>`) + PROGRAM.map(y => row(y.name, `<ul class="list">${y.s.map(x => { const s = SUB[x], d = D[x], k = doneOf(d.lessons), n = d.lessons.length; return `<li><a class="item${k === n ? ' done' : ''}" href="#/learn/${x}"><b>${s.name}</b><span class="sm mut">${[tag[s.part], n + ' שיעורים', d.questions.length + ' שאלות'].filter(Boolean).join(' · ')}</span><span class="end">${k}/${n}</span><span class="bar"><i style="width:${pct(k, n)}%"></i></span></a></li>`; }).join('')}</ul>`, y.sub)).join('') +
    row('תרגול לבחינה', `<ul class="list">${it('#/practice/go/mistakes', 'תיקון טעויות', 'חזרה על כל מה שטעיתם בו')}${it('#/drill', 'איפה זה כתוב?', 'התמצאות מהירה בחקיקה')}${it('#/writing', 'מטלות כתיבה', WR.length + ' מטלות עם מחוון ופתרון לדוגמה')}${it('#/exam', 'בחינה מדומה', 'עם שעון, לפי מתכונת הבחינה')}${it('#/path', 'הדרך לרישיון', 'מה נדרש מעבר לידע')}</ul>`, 'אחרי שלוש השנים')));
}
function subject(id) {
  const s = SUB[id], d = D[id]; if (!s) return learn();
  put(page(s.name, `${PROGRAM.find(y => y.s.includes(id)).name} · ${{ I: 'כאן מתחילים, בלי שום ידע קודם', D: 'קורס תואר, לא נכלל בבחינות המדומות', X: 'יחידת התעמקות, לא נכללת בבחינות המדומות', E: 'מתאים אחרי שלוש השנים' }[s.part] || 'חלק מ' + PART[s.part].name}`, row('לפני הקורס', preReq(id) + `<div><a href="#/map/${id}">במפת הלימוד</a></div>`) + [['שיעורים', l => !DEEP.test(l.title) && !FULL.test(l.title), d.lessons.some(l => FULL.test(l.title)) ? (id === 'barprep' ? 'המתכונת והשיטה. מתחילים כאן.' : 'מפה קצרה של המקצוע. מתחילים כאן.') : ''], ['לעומק', l => DEEP.test(l.title), 'שיעורים ארוכים יותר, עם ניתוח, ויכוחים ושאלות כתיבה. מתאימים אחרי הבסיס.'], [id === 'barprep' ? 'חזרה מהירה וסדנאות' : 'הקורס המלא', l => FULL.test(l.title), id === 'barprep' ? 'פרק לכל מקצוע, שתי מטלות כתיבה עם תשובה מלאה, ופתרון שאלות בקול.' : 'ברמת התואר: כללים, פסיקה, מחלוקות ופתרון קייסים, עם מקורות בסוף כל פרק.']].map(([h, f, sub]) => { const L = d.lessons.filter(f); return L.length ? row(h, `<ul class="list">${L.map(l => `<li><a class="item${DB.d.lessons[l.id] ? ' done' : ''}" href="#/lesson/${l.id}"><b>${E(l.title.replace(DEEP, ''))}</b></a></li>`).join('')}</ul>`, sub) : ''; }).join('') +
    row('תרגול', `<div class="line"><a class="btn" href="#/practice/go/subj/${id}">תרגול ${d.questions.length} שאלות</a><a class="btn g" href="#/cards/${id}">${d.cards.length} כרטיסיות</a></div>`) +
    (d.cases.length ? row('פסקי דין לקריאה', `<ul class="list">${d.cases.map(c => { const k = id + ':' + c.name; return `<li class="pad"><b>${E(c.name)}</b><span class="sm mut">${E(c.cite)}</span><span class="tag ${checked(c) ? 'yes' : 'no'}">${checked(c) || 'עוד לא הושווה'}</span><p>${E(c.held)}</p><p><b>לחשוב תוך כדי קריאה: </b>${E(c.ask)}</p><div class="line sp"><a href="${E(/^https:/.test(c.src) ? c.src : 'https://he.wikipedia.org/wiki/' + encodeURIComponent(c.src.replace(/ /g, '_')))}" target="_blank" rel="noopener">רקע לפסק הדין ↗</a><label class="rd"><input type="checkbox" data-act="read" data-k="${E(k)}" ${DB.d.reads[k] ? 'checked' : ''}> קראתי</label></div></li>`; }).join('')}</ul>`, '״הושווה״: בדקנו את התיאור מול תקציר המקור המקושר, ולא מול כל פסק הדין. לפני שמצטטים, קוראים את פסק הדין עצמו.') : '') +
    row('חקיקה', `<ul class="list">${Laws.index.filter(l => l.subj === id || d.used.has(l.id)).map(l => `<li><a class="item" href="#/law/${l.id}"><b>${E(l.name)}</b><span class="end">${l.secs} סעיפים</span></a></li>`).join('')}</ul>`), ['#/learn', 'תוכנית הלימודים']));
  act = { read(b) { if (b.checked) DB.d.reads[b.dataset.k] = 1; else delete DB.d.reads[b.dataset.k]; DB.save(); } };
}
// ---------- מפת הלימוד ----------
const preOf = id => PREREQ[id], nextOf = id => SUBJECTS.map(s => s.id).filter(x => x !== 'barprep' && preOf(x).includes(id));
const allPre = id => { const S = new Set(), go = x => preOf(x).forEach(p => { if (!S.has(p)) { S.add(p); go(p); } }); go(id); return S; };
const learned = id => D[id].lessons.every(l => DB.d.lessons[l.id]);
const preLinks = L => `<div class="refs">${L.map(p => `<a class="ref" href="#/learn/${p}">${learned(p) ? '✓ ' : ''}${SUB[p].name}</a>`).join('')}</div>`;
const preReq = id => id === 'barprep' ? '<p>כדאי לסיים קודם את שלוש שנות התואר.</p>' : preOf(id).length ? `<p>מומלץ ללמוד לפני כן:</p>${preLinks(preOf(id))}` : '<p>אין. כאן מתחילים.</p>';
let mapSel = '';
function map(id) {
  if (SUB[id]) mapSel = id; if (!mapSel) mapSel = nextLesson()?.[0].id || 'intro';
  const RH = 92, NH = 60, x = c => 800 - (c + .5) * 100, P = allPre(mapSel), N = new Set(nextOf(mapSel)), st = i => i === mapSel ? ' sel' : P.has(i) ? ' pre' : N.has(i) ? ' nxt' : '';
  const nd = (i, name, css = '') => `<button type="button" class="nd${st(i)}" ${css} data-act="node" data-id="${i}" aria-pressed="${i === mapSel}"><b>${learned(i) ? '✓ ' : ''}${name}</b>${P.has(i) ? '<small>ללמוד קודם</small>' : N.has(i) ? '<small>מתאים אחריו</small>' : ''}</button>`;
  // קו נמתח רק כשאין קורס אחר בדרך
  const blocked = (c, a, b) => Object.values(MAP).some(([r, k, w]) => r > a && r < b && c > k - 1 && c < k + w);
  const lines = Object.entries(MAP).flatMap(([i, [r, c, w]]) => preOf(i).filter(p => MAP[p] && MAP[p][0] < r).map(p => { const [pr, pc, pw] = MAP[p], cx = c + (w - 1) / 2, px = Math.min(Math.max(cx, pc), pc + pw - 1), y1 = pr * RH + NH, y2 = r * RH, on = i === mapSel || p === mapSel || P.has(i) && P.has(p); return blocked(cx, pr, r) ? '' : `<path class="${on ? 'on' : ''}" d="M${x(px)} ${y1}C${x(px)} ${y1 + 18} ${x(cx)} ${y2 - 18} ${x(cx)} ${y2}"/>`; }));
  const chips = L => `<div class="chips">${L.map(i => nd(i, SUB[i].name)).join('')}</div>`, H = (MAP_ROWS.length - 1) * RH + NH, nx = nextOf(mapSel);
  put(page('מפת הלימוד', 'השנים והקורסים לפי התואר באוניברסיטה העברית. הקישו על קורס כדי לראות מה ללמוד לפניו ומה מתאים אחריו.', `<div class="scroll"><div class="map" style="height:${H}px"><svg viewBox="0 0 800 ${H}" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>${MAP_ROWS.map((t, r) => `<span class="yr" style="top:${r * RH}px;height:${NH}px">${t}</span>`).join('')}${Object.entries(MAP).map(([i, [r, c, w, n]]) => nd(i, n, `style="top:${r * RH}px;inset-inline-start:calc(${c * 12.5}% + 3px);width:calc(${w * 12.5}% - 6px);height:${NH}px"`)).join('')}</div></div>` +
    row(SUB[mapSel].name, `<div aria-live="polite" class="stack">${preReq(mapSel)}${mapSel !== 'barprep' && nx.length ? `<p>מתאים אחריו:</p>${preLinks(nx)}` : ''}</div><div><a class="btn" href="#/learn/${mapSel}">לקורס</a></div>`, 'הקורס שנבחר') +
    row('חלק מקורסים בעברית', chips(['jurisdiction', 'inherit']), 'סמכויות: בתוך דיון אזרחי. ירושה: יחד עם משפחה') + row('עוד באשכול בעברית', chips(['pil', 'ip'])) + row('תוספת שלנו', chips(['insolvency', 'welfare', 'ethics'])) + row('התעמקות', chips(PROGRAM[3].s)) + row('בסוף', chips(['barprep'])) +
    row('מאיפה זה', '<p>החלוקה לשנים ולאשכול היא של האוניברסיטה העברית. הקווים הם המלצה שלנו מה ללמוד קודם, כי רשימה מלאה של דרישות הקדם בעברית לא מצאנו. שום קורס אינו נעול.</p><div><a class="btn g" href="#/degree">התאמה לאוניברסיטה העברית</a></div>'), ['#/learn', 'תוכנית הלימודים']));
  act = { node(b) { const s = $('.scroll').scrollLeft, t = main.scrollTop; map(b.dataset.id); $('.scroll').scrollLeft = s; main.scrollTop = t; $(`[data-id="${mapSel}"]`).focus({ preventScroll: true }); } };
}
// ---------- השוואה לתואר ----------
function degree() {
  const T = ['אין', 'חלקי', 'תמציתי', '✓ קורס מלא'], CL = ['no', 'part', 'mid', 'yes'], all = DEGREE.flatMap(y => y[2]), cnt = k => all.filter(c => c[3] === k).length;
  const U = 'https://law.huji.ac.il/sites/default/files/law/files/', x = (u, t, d) => `<li><a class="item" href="${u}" target="_blank" rel="noopener"><b>${t}</b><span class="sm mut">${d}</span><span class="end">↗</span></a></li>`;
  put(page('התאמה לאוניברסיטה העברית', 'הסדר באפליקציה בנוי לפי התואר החד־חוגי במשפטים בעברית. כאן רואים מה כבר מלא, ומה עדיין תמציתי.', row('איפה אנחנו', `<div class="line" style="gap:30px">${[3, 2, 1, 0].map(k => `<div><span class="big">${cnt(k)}</span><br><span class="mut">${T[k].replace('✓ ', '')}</span></div>`).join('')}</div><p><b>קורס מלא</b>: פרקים ארוכים, עם פסיקה ומקורות לכל פרק. <b>תמציתי</b>: שיעורים קצרים שמכסים את הנושאים, אבל לא מספיקים לבקיאות. הדירוג הוא שלנו.</p>`, all.length + ' קורסים') +
    DEGREE.map(([y, z, L]) => row(y, `<ul class="list">${L.map(([n, c, ids, k, note]) => `<li class="deg"><b>${n}</b><span class="tag ${CL[k]}">${T[k]}</span>${c || note ? `<span class="sm mut">${[c && c + ' נ״ז', note].filter(Boolean).join(' · ')}</span>` : ''}${ids.length ? `<span class="refs">${ids.map(i => `<a class="ref" href="#/learn/${i}">${SUB[i].name}</a>`).join('')}</span>` : ''}</li>`).join('')}</ul>`, z ? z + ' נ״ז' : 'לפחות 6 קורסים')).join('') +
    row('שאר התואר', '<ul><li>אשכול בין־תחומי, 4 נ״ז.</li><li>שני סמינריונים, 4 נ״ז כל אחד.</li><li>״אבני פינה״ מחוץ למשפטים, 8 נ״ז.</li><li>קורסי בחירה, עד 142 נ״ז בסך הכול.</li></ul><p>אין לאפליקציה תחליף לסמינריון עם מנחה, לדיון בכיתה ולמבחן שמרצה בודק.</p>', '142 נ״ז בסך הכול') +
    row('מה עוד חשוב', '<ul><li>בעברית יש פחות קורסי חובה, ובוחרים לפחות שישה מן האשכול הראשי. כאן מופיעים כולם, כי רובם נדרשים גם לבחינת הלשכה.</li><li>חדלות פירעון, רווחה, אתיקה ויחידות ההתעמקות הם תוספת שלנו.</li><li>הקווים במפת הלימוד הם המלצה שלנו מה ללמוד קודם. לא מצאנו רשימה מלאה של דרישות הקדם בעברית.</li><li>לימוד באפליקציה אינו מקנה תואר, ואינו מאפשר לגשת לבחינת הלשכה.</li></ul>') +
    row('המקורות', `<ul class="list">${x(U + 'law_graduate_regulations_-_june_2024.pdf', 'תקנון הלימודים, יוני 2024', 'חובות שנה ב׳ והיקף התואר')}${x(U + 'tqnvn_bvgr_mshptym_-_yvny_2023.pdf', 'תקנון הלימודים, 2023', 'חובות שנים א׳ ו־ב׳ והאשכולות')}${x(U + 'grt_lmtqblym_shnhl_tshph_2024-25.pdf', 'מידע לתלמידי שנה א׳, תשפ״ה', 'הקורסים והנ״ז של שנה א׳')}</ul><p class="tip"><b>איך נבדק: </b>אתר הפקולטה חוסם הורדה אוטומטית, ולכן קראנו את המסמכים דרך מנוע חיפוש. הסכומים של שנה א׳ (36) ושנה ב׳ (19) מתאימים לרשימות. את הנ״ז של קורסי האשכול לא הצלחנו לאמת, ולכן הן לא מופיעות. לפני החלטה על לימודים בדקו באתר הפקולטה.</p><div><a class="btn g" href="#/map">מפת הלימוד</a></div>`), ['#/learn', 'תוכנית הלימודים']));
}
// שאלה פתוחה: כותבים תשובה, ורק אז משווים. הטקסט נשמר במכשיר
function openQ(id, t) { const [q, a] = t.split(' | '), k = id + ':' + Parse.hash(q); return `<div class="open"><p><b>חשבו וכתבו: </b>${md(q)}</p><textarea data-note="${k}" aria-label="התשובה שלי" placeholder="התשובה שלי…">${E(DB.d.notes[k] || '')}</textarea><details><summary>השוואה לתשובה מוצעת</summary><p>${md(a)}</p></details></div>`; }
document.addEventListener('input', e => { const k = e.target.dataset?.note; if (!k) return; if (e.target.value.trim()) DB.d.notes[k] = e.target.value; else delete DB.d.notes[k]; DB.save(); });
// מקורות הפרק: "& שם | כתובת | מה המקור ומה נבדק בו"
const srcList = L => L.length ? row('מקורות', `<ul class="list">${L.map(t => { const [n, u, w] = t.split(/\s*\|\s*/); return `<li>${u ? `<a class="item" href="${E(u)}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>` : '<div class="item">'}<b>${E(n)}</b><span class="sm mut">${E(w || '')}</span>${u ? `<span class="end">${u[0] === '#' ? '' : '↗'}</span></a>` : '</div>'}</li>`; }).join('')}</ul>`, 'לקריאה ולאימות') : '';
function lesson(id) {
  const [s] = id.split('.'), d = D[s], i = d?.lessons.findIndex(l => l.id === id) ?? -1; if (i < 0) return learn(); const l = d.lessons[i], nx = d.lessons[i + 1]; let h = '', ul = false;
  const LN = l.body.trim().split('\n'), src = LN.filter(t => t.startsWith('& ')).map(t => t.slice(2));
  for (const t of LN) { if (t.startsWith('& ')) continue; const li = t.startsWith('- '); if (li && !ul) h += '<ul>'; if (!li && ul) h += '</ul>'; ul = li; h += li ? `<li>${md(t.slice(2))}</li>` : t.startsWith('## ') ? `<h3>${md(t.slice(3))}</h3>` : t.startsWith('~ ') ? `<p class="case"><b>דוגמה: </b>${md(t.slice(2))}</p>` : t.startsWith('^ ') ? openQ(id, t.slice(2)) : t.startsWith('! ') ? `<p class="tip"><b>לבחינה: </b>${md(t.slice(2))}</p>` : `<p>${md(t)}</p>`; } if (ul) h += '</ul>';
  put(page(E(l.title), '', row(`שיעור ${i + 1} מתוך ${d.lessons.length}`, `<div class="lesson">${h}</div>`) + srcList(src) + row('המשך', `<div class="line"><button class="btn" data-act="fin">${nx ? 'סיימתי, לשיעור הבא' : 'סיימתי, לתרגול המקצוע'}</button>${DB.d.lessons[id] ? '<span class="mut">השיעור כבר סומן כנלמד</span>' : ''}</div>`), ['#/learn/' + s, SUB[s].name]));
  act = { fin() { DB.d.lessons[id] = 1; DB.d.days[DB.today()] = (DB.d.days[DB.today()] || 0) + 1; DB.save(); location.hash = nx ? '#/lesson/' + nx.id : '#/practice/go/subj/' + s; } };
}

// ---------- תרגול ----------
function practice() {
  const mis = mistakes().length;
  put(page('תרגול', 'משוב והפניה לחוק אחרי כל שאלה.', `<form id="pf">` + row('מה לתרגל', `<div class="seg">${[['all', 'הכול'], ['D', 'קורסי תואר'], ['X', 'התעמקות'], ['C', 'דין מהותי'], ['B', 'דין דיוני']].map(([v, t], i) => `<label><input type="radio" name="p" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div><label class="f">או מקצוע אחד<select name="s"><option value="">כל המקצועות שבחרתי למעלה</option>${ORDER.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label>`) +
    row('אילו שאלות', `<div class="seg">${[['mix', 'קודם חדשות'], ['mistakes', `טעויות (${mis})`], ['rand', 'אקראי']].map(([v, t], i) => `<label><input type="radio" name="m" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div><div class="seg">${[10, 20, 40].map((n, i) => `<label><input type="radio" name="n" value="${n}" ${i ? '' : 'checked'}><span>${n} שאלות</span></label>`).join('')}</div><div><button class="btn">התחלה</button></div>`) + '</form>' +
    row('עוד תרגול', `<ul class="list"><li><a class="item" href="#/cards"><b>כרטיסיות</b><span class="sm mut">מונחים, מועדים ומבחנים</span></a></li><li><a class="item" href="#/drill"><b>איפה זה כתוב?</b><span class="sm mut">מזהים את החוק והסעיף לפי הנושא</span></a></li><li><a class="item" href="#/writing"><b>מטלת כתיבה</b><span class="sm mut">${WR.length} מטלות עם מחוון ופתרון לדוגמה</span></a></li></ul>`)));
  $('#pf').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), s = f.get('s'), p = f.get('p'), m = f.get('m'); let L = qs(q => s ? q.s === s : p === 'all' || SUB[q.s].part === p); if (m === 'mistakes') L = L.filter(q => seenQ(q)?.w); if (!L.length) return toast('אין שאלות מתאימות. נסו בחירה אחרת.'); start(pick(L, +f.get('n'), m === 'rand')); };
}
const pick = (L, n, rand) => { L = shuf(L); if (!rand) L.sort((a, b) => (seenQ(a)?.t || 0) - (seenQ(b)?.t || 0)); return L.slice(0, n); };
const mkQ = q => ({ id: q.id, o: shuf([0, 1, 2, 3]) });
function start(list) { quiz = { qs: list.map(mkQ), i: 0, a: {} }; if (location.hash === '#/quiz') quizView(); else location.replace('#/quiz'); }
function go(mode, id) {
  let L; if (mode === 'mistakes') L = shuf(mistakes()).slice(0, 20); else if (mode === 'subj' && SUB[id]) L = pick(D[id].questions, 99); else { let S = SUBJECTS.filter(s => begun(s.id)); if (!S.length) S = [SUB.intro]; const bySub = S.map(s => pick(D[s.id].questions, Math.max(3, Math.ceil(10 / S.length)))).flat(); L = pick(bySub.filter(q => !seenQ(q)), 10); if (!L.length) L = pick(qs(q => S.some(s => s.id === q.s)), 10); }
  if (!L.length) { location.replace('#/practice'); return toast('אין כרגע טעויות פתוחות.'); } start(L);
}
const opts = (q, r, chosen, reveal) => `<div class="opts">${r.o.map((k, i) => `<button class="opt${reveal ? k === 0 ? ' r' : k === chosen ? ' w' : '' : ''}" data-act="opt" data-k="${k}" aria-pressed="${chosen === k}" ${reveal ? 'disabled' : ''}><span class="k">${reveal && k === 0 ? '✓' : reveal && k === chosen ? '✗' : KEY4[i]}</span><span>${E(q.a[k])}</span></button>`).join('')}</div>`;
const expl = q => `<div class="expl"><p>${E(q.ex)}</p>${q.refs.length ? `<div class="refs">${q.refs.map(Laws.chip).join('')}</div>` : ''}</div>`;
function quizView() {
  if (!quiz) return location.replace('#/practice'); const { i } = quiz, n = quiz.qs.length;
  if (i >= n) { const ok = quiz.qs.filter(r => quiz.a[r.id] === 0).length, bad = quiz.qs.filter(r => quiz.a[r.id] !== 0); put(page(`${ok} מתוך ${n}`, ok === n ? 'הכול נכון.' : 'הטעויות נשמרו לתרגול חוזר.', (bad.length ? row('לחזור עליהן', `<ul class="list">${bad.map(r => `<li class="item"><b>${E(ALL.q[r.id].q)}</b><span class="sm">${E(ALL.q[r.id].a[0])}</span></li>`).join('')}</ul>`) : '') + row('המשך', `<div class="line"><a class="btn" href="#/practice">תרגול נוסף</a><a class="btn g" href="#/">לדף הבית</a></div>`))); act = {}; main.scrollTop = 0; return; }
  const r = quiz.qs[i], q = ALL.q[r.id], c = quiz.a[r.id], done = c !== undefined;
  put(`<div class="wrap"><div class="top"><a class="back" href="#/practice">› יציאה</a><div class="grow bar"><i style="width:${pct(i + (done ? 1 : 0), n)}%"></i></div><span class="num0 mut">${i + 1} מתוך ${n}</span></div>${row(SUB[q.s].name, `<p class="qtext">${E(q.q)}</p>${opts(q, r, c, done)}${done ? expl(q) + `<div><button class="btn" data-act="next">${i + 1 < n ? 'לשאלה הבאה' : 'לסיכום'}</button></div>` : ''}`)}</div>`);
  act = { opt(b) { quiz.a[r.id] = +b.dataset.k; DB.answer(q.id, +b.dataset.k === 0); const y = main.scrollTop; quizView(); main.scrollTop = y; $('[data-act=next]')?.scrollIntoView({ block: 'nearest' }); }, next() { quiz.i++; quizView(); main.scrollTop = 0; } };
}

// ---------- כרטיסיות ----------
function cards(s) {
  const Q = [...shuf(dueCards(s)), ...shuf(newCards(s)).slice(0, s ? 30 : 10)], total = Q.length; let n = 0, open = false;
  const extra = s && !total ? D[s].cards : []; const show = () => {
    const c = Q[0]; if (!c) { put(page('כרטיסיות', n ? 'סיימתם את החזרה להיום.' : 'אין כרטיסיות לחזרה כרגע. הן יופיעו שוב לפי קצב הזכירה שלכם.', row('המשך', `<div class="line">${extra.length ? '<button class="btn" data-act="again">חזרה על הכול בכל זאת</button>' : ''}<a class="btn g" href="${s ? '#/learn/' + s : '#/'}">חזרה</a></div>`))); act = { again() { Q.push(...shuf(extra)); show(); } }; return; }
    put(`<div class="wrap"><div class="top"><a class="back" href="${s ? '#/learn/' + s : '#/'}">› יציאה</a><span class="grow"></span><span class="mut num0">נותרו ${Q.length}</span></div>${row(SUB[c.s].name, `<button class="card" data-act="flip" ${open ? 'disabled' : ''}><span class="f">${E(c.f)}</span>${open ? `<span class="b">${E(c.b)}</span>` : '<span class="mut">הקישו כדי לראות את התשובה</span>'}</button>${open ? `<div class="g3"><button class="btn g" data-act="g" data-g="0">לא ידעתי</button><button class="btn g" data-act="g" data-g="1">בקושי</button><button class="btn" data-act="g" data-g="2">ידעתי</button></div><div class="refs">${c.refs.map(Laws.chip).join('')}</div>` : ''}`)}</div>`);
    act = { flip() { open = true; show(); }, g(b) { const g = +b.dataset.g; DB.grade(c.id, g); Q.shift(); if (!g) Q.splice(Math.min(3, Q.length), 0, c); n++; open = false; show(); } };
  }; show();
}

// ---------- איפה זה כתוב? ----------
let POOL;
async function drill() {
  put(page('איפה זה כתוב?', '', '<p class="boot">מכין שאלות…</p>'));
  if (!POOL) { POOL = []; const ids = new Set(SUBJECTS.filter(s => 'ICB'.includes(s.part)).flatMap(s => [...D[s.id].used])); for (const id of ids) { try { const l = await Laws.load(id); for (const x of l.items) if (x.n && !x.x && x.t && x.t.length > 5 && x.p.length && !/^\(?(בוטל|נמחק|פקע)/.test(x.p[0][2]) && !/הגדרות|פרשנות|תחילה|תחולה|ביצוע|תקנות|תיקון|ביטול חוק|שמירת|הוראות מעבר|אגרות|עונשין$/.test(x.t)) POOL.push({ id, n: x.n.replace(/\.$/, ''), t: x.t, k: Laws.byId[id].subj }); } catch {} } }
  if (POOL.length < 20) return put(page('איפה זה כתוב?', 'החקיקה עדיין לא הורדה למכשיר. התחברו לאינטרנט ונסו שוב.', '')); let i = 0, ok = 0; const N = 10;
  const next = () => {
    if (location.hash !== '#/drill') return; if (i >= N) { put(page(`${ok} מתוך ${N}`, 'התמצאות מהירה בקובץ החקיקה חוסכת זמן בחלק המהותי.', row('המשך', '<div class="line"><button class="btn" data-act="re">עוד סיבוב</button><a class="btn g" href="#/practice">חזרה לתרגול</a></div>'))); act = { re: drill }; return; }
    // נושא אקראי ממקצוע אקראי, כדי שחוקים ארוכים לא ישתלטו
    const ks = [...new Set(POOL.map(x => x.id))], id = ks[Math.random() * ks.length | 0], a = shuf(POOL.filter(x => x.id === id))[0], near = shuf(POOL.filter(x => x.t !== a.t && x.k === a.k)), far = shuf(POOL.filter(x => x.t !== a.t && !POOL.some(y => y.t === a.t && y.id === x.id && y.n === x.n))), o = [a]; for (const x of [...near.slice(0, 2), ...far]) if (o.length < 4 && !o.some(y => y.id === x.id && y.n === x.n)) o.push(x); const O = shuf(o); let c = null;
    const draw = () => { put(`<div class="wrap"><div class="top"><a class="back" href="#/practice">› יציאה</a><span class="grow"></span><span class="mut num0">${i + 1} מתוך ${N}</span></div>${row('נושא הסעיף', `<p class="qtext">${E(a.t)}</p><div class="opts">${O.map((x, j) => `<button class="opt${c != null ? x === a ? ' r' : x === O[c] ? ' w' : '' : ''}" data-act="o" data-j="${j}" ${c != null ? 'disabled' : ''}><span class="k">${KEY4[j]}</span><span>${E(Laws.refLabel(x.id + ':' + x.n))}</span></button>`).join('')}</div>${c != null ? `<div class="line"><button class="btn" data-act="n">הבא</button><button class="btn g" data-act="ref" data-ref="${a.id}:${a.n}">פתיחת הסעיף</button></div>` : ''}`)}</div>`); act = { o(b) { c = +b.dataset.j; if (O[c] === a) ok++; draw(); }, n() { i++; next(); } }; }; draw();
  }; next();
}

// ---------- בחינה מדומה ----------
const BAR = 'https://www.israelbar.biz/mitmachim_tochen/', OFFICIAL = [['winter_2025', 'דצמבר 2025'], ['summer_2026', 'יוני 2026'], ['bar_exams_winter_2026', 'דצמבר 2026']].map(([k, t]) => [`${BAR}bchinot/qualification/${k}_solution.aspx`, 'שאלון ופתרון, ' + t]);
function exam() {
  const run = DB.d.run, H = DB.d.exams.slice(-8).reverse(), last = p => [...DB.d.exams].reverse().find(x => x.part === p && x.n >= 20), a = last('A'), b = last('B'), c = last('C');
  const o = (p, d) => `<li class="item"><b>${PART[p].name}</b><span class="sm mut">${d}</span><span class="end line">${p === 'A' ? '<a class="btn" href="#/writing">לבחירת מטלה</a>' : `<button class="btn g" data-act="st" data-p="${p}" data-n="20">20 שאלות</button><button class="btn" data-act="st" data-p="${p}" data-n="40">40 שאלות</button>`}</span></li>`;
  put(page('בחינה מדומה', 'שעון, בלי משוב עד ההגשה, וחלוקת נושאים לפי מה שנשאל בשלושת המועדים האחרונים.', (run ? row('בחינה פתוחה', `<div class="line"><a class="btn" href="#/exam/run">המשך: ${PART[run.part].name}</a></div>`) : '') +
    row('חלקי הבחינה', `<ul class="list">${o('A', '45 דקות · 20% מהציון')}${o('B', '100 דקות · 40% · בלי חקיקה')}${o('C', '160 דקות · 40% · עם קובץ חקיקה')}</ul><p class="sm mut">20 שאלות הן חצי בחינה בחצי מהזמן. מאגר השאלות מקורי ונכתב ללימוד; אלה אינן שאלות רשמיות של הלשכה.</p>`) +
    row('בחינות רשמיות קודמות', `<ul class="list">${OFFICIAL.map(([u, t]) => `<li><a class="item" href="${u}" target="_blank" rel="noopener"><b>${t}</b><span class="end">↗</span></a></li>`).join('')}</ul><p class="sm mut">השאלונים והפתרונות נמצאים באתר הלשכה ושייכים לה. כדאי לפתור כל מועד בתנאי אמת, ולשמור את האחרון לסוף.</p>`, 'דורש אינטרנט') +
    (b && c ? row('ציון משוער', `<div><span class="big">${Math.round(a ? a.pct * .2 + b.pct * .4 + c.pct * .4 : (b.pct + c.pct) / 2)}</span></div><p class="mut">לפי הבחינה האחרונה בכל חלק${a ? '' : ', בלי מטלת הכתיבה'}. ציון המעבר המקובל בפרסומים הוא 60; בדקו את התנאים למועד שלכם.</p>`) : '') +
    (H.length ? row('היסטוריה', `<div class="scroll"><table class="tbl"><tr><th>תאריך<th>חלק<th>ציון<th>זמן</tr>${H.map(x => `<tr><td>${heDate(x.t)}<td>${PART[x.part].name}<td class="num0"><b>${x.pct}</b><td class="num0">${x.min} דק׳`).join('')}</table></div>`) : '')));
  act = { async st(b) { if (DB.d.run && !await ask('להתחיל בחינה חדשה?', 'הבחינה הפתוחה תימחק בלי ציון.', 'התחלה חדשה')) return; const p = b.dataset.p, n = +b.dataset.n, S = examMix(p); let need = S.map(m => ({ ...m, x: m.w * n / 40 })); need.forEach(x => x.n = Math.floor(x.x)); let r = n - need.reduce((q, x) => q + x.n, 0); [...need].sort((q, w) => (w.x - w.n) - (q.x - q.n)).slice(0, r).forEach(x => x.n++); const L = need.flatMap(x => pick(D[x.s.id].questions.filter(x.ok), x.n)); DB.d.run = { part: p, qs: L.map(mkQ), a: {}, f: {}, i: 0, t0: Date.now(), end: Date.now() + PART[p].min * n / 40 * 6e4 }; DB.save(); location.hash = '#/exam/run'; } };
}
function clock(end, onEnd) { clearInterval(timer); const f = () => { const e = $('#clk'); if (!e) return clearInterval(timer); const s = Math.max(0, Math.round((end - Date.now()) / 1000)); e.textContent = `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('low', s < 600); if (!s) { clearInterval(timer); onEnd(); } }; f(); timer = setInterval(f, 1000); }
function examRun() {
  const R = DB.d.run; if (!R) return location.replace('#/exam'); if (Date.now() >= R.end) return submit(true);
  const r = R.qs[R.i], q = ALL.q[r.id]; if (!q) { DB.d.run = null; DB.save(); return location.replace('#/exam'); }
  put(`<div class="wrap"><div class="top"><span class="clock" id="clk" role="timer"></span><span class="mut">${PART[R.part].name}</span><span class="grow"></span>${R.part === 'C' ? '<button class="btn g" data-act="sheetlist">קובץ חקיקה</button>' : ''}<button class="btn" data-act="sub">הגשה</button></div>
  ${row(`שאלה ${R.i + 1} מתוך ${R.qs.length}`, `<p class="qtext">${E(q.q)}</p>${opts(q, r, R.a[r.id])}<div class="line sp"><button class="btn g" data-act="mv" data-d="-1" ${R.i ? '' : 'disabled'}>הקודמת</button><button class="btn g" data-act="flag" aria-pressed="${!!R.f[r.id]}">${R.f[r.id] ? 'הסרת הסימון' : 'סימון לבדיקה'}</button><button class="btn g" data-act="mv" data-d="1" ${R.i < R.qs.length - 1 ? '' : 'disabled'}>הבאה</button></div>`)}
  ${row('כל השאלות', `<div class="grid">${R.qs.map((x, j) => `<button data-act="to" data-j="${j}" aria-label="שאלה ${j + 1}${R.a[x.id] !== undefined ? ', נענתה' : ''}${R.f[x.id] ? ', מסומנת' : ''}" class="${R.a[x.id] !== undefined ? 'a ' : ''}${R.f[x.id] ? 'fl ' : ''}${j === R.i ? 'cur' : ''}">${j + 1}</button>`).join('')}</div>`, `נענו ${Object.keys(R.a).length}`)}</div>`);
  const re = (keep) => { DB.save(); const y = main.scrollTop; examRun(); main.scrollTop = keep ? y : 0; };
  act = { opt(b) { R.a[r.id] = +b.dataset.k; re(1); }, mv(b) { R.i += +b.dataset.d; re(); }, to(b) { R.i = +b.dataset.j; re(); }, flag() { R.f[r.id] ? delete R.f[r.id] : R.f[r.id] = 1; re(1); }, async sub() { const m = R.qs.length - Object.keys(R.a).length; if (await ask('להגיש את הבחינה?', m ? `נותרו ${m} שאלות בלי תשובה.` : 'כל השאלות נענו.', 'הגשה', 'חזרה לבחינה')) submit(); } };
  clock(R.end, () => { if (DB.d.run === R) { dlg.open && dlg.close(); submit(true); } });
}
function submit(late) {
  const R = DB.d.run; if (!R) return; clearInterval(timer); let ok = 0; for (const r of R.qs) { const g = R.a[r.id] === 0; ok += g; DB.answer(r.id, g); }
  DB.d.exams.push({ part: R.part, n: R.qs.length, pct: pct(ok, R.qs.length), t: Date.now(), min: Math.round((Math.min(Date.now(), R.end) - R.t0) / 6e4), qs: R.qs, a: R.a }); DB.d.exams.slice(0, -5).forEach(x => { delete x.qs; delete x.a; }); DB.d.run = null; DB.save(); if (late) toast('הזמן תם והבחינה הוגשה.'); location.replace('#/exam/done');
}
function examDone() {
  const X = [...DB.d.exams].reverse().find(x => x.qs); if (!X) return location.replace('#/exam'); const S = {}; X.qs.forEach(r => { const s = ALL.q[r.id]?.s; if (s) { (S[s] ||= [0, 0])[1]++; if (X.a[r.id] === 0) S[s][0]++; } });
  const rv = r => { const q = ALL.q[r.id]; if (!q) return ''; return row(SUB[q.s].name, `<p class="qtext">${E(q.q)}</p>${opts(q, r, X.a[r.id], true)}${X.a[r.id] === undefined ? '<p class="mut">לא נענתה</p>' : ''}${expl(q)}`); }, bad = X.qs.filter(r => X.a[r.id] !== 0);
  put(page(`ציון ${X.pct}`, `${PART[X.part].name} · ${X.qs.length - bad.length} נכונות מתוך ${X.qs.length} · ${X.min} דקות`, row('לפי מקצוע', `<ul class="list">${Object.entries(S).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([s, [a, b]]) => `<li><a class="item" href="#/learn/${s}"><b>${SUB[s].name}</b><span class="end">${a} מתוך ${b}</span><span class="bar"><i style="width:${pct(a, b)}%"></i></span></a></li>`).join('')}</ul>`, 'מהחלש לחזק') + (bad.length ? bad.map(rv).join('') : row('סיכום', '<p>כל התשובות נכונות.</p>')), ['#/exam', 'בחינות']));
}

// ---------- כתיבה ----------
function writing(id) {
  const w = WR.find(x => x.id === id), T = DB.d.writing;
  if (!w) return put(page('מטלת כתיבה', 'בבחינה: 45 דקות ו־20% מהציון. כותבים, ואז בודקים את עצמכם מול מחוון.', row('מטלות', `<ul class="list">${WR.map(x => `<li><a class="item" href="#/writing/${x.id}"><b>${E(x.title)}</b><span class="end">${T[x.id]?.pct != null ? T[x.id].pct : T[x.id]?.text ? 'טיוטה' : ''}</span></a></li>`).join('')}</ul>`), ['#/exam', 'בחינות']));
  const s = T[id] ||= { text: '' }, facts = w.facts.split('\n').map(x => `<p>${md(x)}</p>`).join('');
  if (s.done) {
    s.r ||= []; put(page(E(w.title), '', row('העובדות', `<div class="lesson">${facts}</div>`) + row('מה שכתבתי', `<p style="white-space:pre-wrap">${E(s.text) || '<span class="mut">לא נכתב טקסט</span>'}</p>`) + row('מחוון', `<ul class="list">${w.rubric.map((x, i) => `<li><label class="chk"><input type="checkbox" data-i="${i}" ${s.r[i] ? 'checked' : ''}><span>${md(x)}</span></label></li>`).join('')}</ul><p>ציון עצמי: <b id="ws" class="num0"></b></p>`, 'סמנו מה שהופיע בתשובה שלכם') + row('פתרון לדוגמה', `<div class="lesson">${w.solution.split('\n').filter(Boolean).map(x => `<p>${md(x)}</p>`).join('')}</div>`) + row('המשך', '<div class="line"><button class="btn" data-act="keep">שמירת הציון</button><button class="btn g" data-act="again">כתיבה מחדש</button></div>'), ['#/writing', 'כל המטלות']));
    const score = () => { s.pct = pct(s.r.filter(Boolean).length, w.rubric.length); $('#ws').textContent = s.pct; DB.save(); }; score(); main.querySelectorAll('.chk input').forEach(c => c.onchange = () => { s.r[+c.dataset.i] = c.checked; score(); });
    act = { keep() { DB.d.exams.push({ part: 'A', n: 20, pct: s.pct, t: Date.now(), min: s.min || 45 }); DB.save(); location.hash = '#/exam'; toast('הציון נשמר.'); }, async again() { if (await ask('לכתוב מחדש?', 'הטקסט והציון של המטלה הזו יימחקו.', 'מחיקה וכתיבה מחדש', 'ביטול', 1)) { T[id] = { text: '' }; DB.save(); writing(id); main.scrollTop = 0; } } }; return;
  }
  const end = () => { s.done = 1; s.min = s.t0 ? Math.min(45, Math.round((Date.now() - s.t0) / 6e4)) : 0; DB.save(); clearInterval(timer); writing(id); main.scrollTop = 0; };
  put(`<div class="wrap"><div class="top"><a class="back" href="#/writing">› יציאה</a><span class="grow"></span>${s.t0 ? '<span class="clock" id="clk" role="timer"></span><button class="btn" data-act="end">סיום ובדיקה</button>' : ''}</div>${row(E(w.title), `<div class="lesson">${facts}</div>`)}${row('התשובה', s.t0 ? `<textarea id="wt" aria-label="התשובה שלי" placeholder="כתבו כאן, או השתמשו ב־Apple Pencil">${E(s.text)}</textarea><p class="sm mut">הטיוטה נשמרת תוך כדי כתיבה.</p>` : '<p class="mut">השעון יתחיל בלחיצה ויימשך 45 דקות.</p><div><button class="btn" data-act="begin">התחלת כתיבה</button></div>')}</div>`);
  act = { begin() { s.t0 = Date.now(); DB.save(); writing(id); $('#wt').focus(); }, async end() { if (await ask('לסיים?', 'לאחר מכן יוצגו המחוון והפתרון.', 'סיום ובדיקה', 'להמשיך לכתוב')) end(); } };
  if (s.t0) { let t; const save = () => { s.text = $('#wt')?.value ?? s.text; DB.save(); }; $('#wt').oninput = e => { s.text = e.target.value; clearTimeout(t); t = setTimeout(save, 400); }; clock(s.t0 + 45 * 6e4, () => { end(); toast('45 הדקות תמו. אפשר לבדוק מול המחוון.'); }); }
}

// ---------- ספריית חוקים ----------
let sid = 0, lastQ = '';
function laws() {
  put(page('ספריית החוקים', `${Laws.index.length} חוקים ותקנות בנוסח מלא, מתוך ויקיטקסט. לשימוש לימודי; הנוסח המחייב הוא זה שברשומות.`, row('חיפוש', `<input type="search" id="lq" placeholder="למשל: תום לב, הפרה יסודית" aria-label="חיפוש בכל החוקים" value="${E(lastQ)}" enterkeyhint="search"><p class="sm mut" id="ln" role="status"></p><div id="lr" class="stack"></div>`, 'בכל החוקים, בלי תלות בניקוד') + `<div id="lall">${SUBJECTS.map(s => { const L = Laws.index.filter(l => l.subj === s.id); return L.length ? row(s.name, `<ul class="list">${L.map(l => `<li><a class="item" href="#/law/${l.id}"><b>${E(l.name)}</b><span class="end">${l.secs} סעיפים</span></a></li>`).join('')}</ul>`) : ''; }).join('')}</div>`));
  const q = $('#lq'), out = $('#lr'), note = $('#ln'); let t; const runS = async () => {
    const v = lastQ = q.value.trim(), my = ++sid; out.innerHTML = ''; $('#lall').hidden = !!v; if (v.length < 2) { note.textContent = v ? 'הקלידו לפחות שני תווים.' : ''; $('#lall').hidden = false; return; } note.textContent = 'מחפש…';
    const r = await Laws.search(v, (l, hits, m) => { const d = document.createElement('div'); d.innerHTML = `<details ${hits[0].s ? '' : 'open'}><summary class="item list"><b>${Laws.mark(l.name, m)}</b><span class="end">${hits.length}</span></summary><ul class="list">${hits.slice(0, 25).map(({ x }) => { const s = x.p.map(p => p[1] + ' ' + p[2]).join(' '), at = Math.max(0, s.search(m.hl) - 60); return `<li><button class="item" data-act="ref" data-ref="${l.id}:${E(x.n.replace(/\.$/, ''))}"><b>${E(x.n)} ${Laws.mark(x.t || '', m)}</b><span class="sm mut">${at ? '…' : ''}${Laws.mark(s.slice(at, at + 170), m)}…</span></button></li>`; }).join('')}</ul>${hits.length > 25 ? `<p class="sm mut">מוצגים 25 הראשונים. לכל התוצאות חפשו בתוך <a href="#/law/${l.id}">החוק</a>.</p>` : ''}</details>`; hits[0].s ? out.append(d) : out.prepend(d); }, () => my === sid && out.isConnected);
    if (r) note.textContent = (r.n ? `${r.n} סעיפים. חוקים שכותרת סעיף בהם תואמת מופיעים ראשונים.` : 'לא נמצאו סעיפים. נסו מילה אחת או צורה אחרת שלה.') + (r.missing ? ` ${r.missing} חוקים עדיין לא הורדו למכשיר.` : ''); };
  q.oninput = () => { clearTimeout(t); t = setTimeout(runS, 350); }; if (lastQ) runS();
}
function law(id, sec) { if (!Laws.byId[id]) return laws(); put('<div class="wrap" id="lawbox"></div>'); Laws.view($('#lawbox'), id, sec && decodeURIComponent(sec), '<a class="back" href="#/laws">› כל החוקים</a>'); }

// ---------- הדרך לרישיון ----------
function path() {
  const x = (u, t) => `<li><a class="item" href="${u}" target="_blank" rel="noopener"><b>${t}</b><span class="end">↗</span></a></li>`;
  put(page('הדרך לרישיון עורך דין', 'את החומר אפשר ללמוד לבד, גם בלי תואר. כדי לגשת לבחינות ולקבל רישיון נדרשים תואר מוכר והתמחות.', [
    ['1. תואר במשפטים', 'השכלה משפטית גבוהה ממוסד מוכר בישראל, או ממוסד בחו״ל שהוכר בהליך הקבוע בחוק [bar:25].'], ['2. התמחות', 'תקופת ההתמחות היא 12 חודשים, אצל מאמן כשיר. יש כללים אחרים למי שהוסמך ועבד כעורך דין בחו״ל [bar:35].'],
    ['3. בחינות ההסמכה', 'בתום ההתמחות נבחנים, בין השאר, בדין המהותי ובסדרי דין. החוק פוטר מהבחינה חלק מעורכי הדין הוותיקים שהוסמכו בחו״ל [bar:38].'], ['4. קבלה ללשכה', 'בגיר, תושב ישראל, הכשיר לכך נעשה עורך דין עם קבלתו כחבר הלשכה [bar:42]. הלשכה רשאית לסרב, למשל בשל עבירה שיש עמה קלון [bar:44].']].map(([a, b]) => row(a, `<p class="lesson">${md(b)}</p>`)).join('') +
    row('מתכונת הבחינה', `<div class="scroll"><table class="tbl"><tr><th>חלק<th>היקף<th>זמן<th>משקל<th>חקיקה</tr><tr><td>מטלת כתיבה<td>מטלה אחת<td>45 דק׳<td>20%<td>רק המקורות שבשאלון<tr><td>דין דיוני<td>40 שאלות<td>100 דק׳<td>40%<td>אין<tr><td>דין מהותי<td>40 שאלות<td>160 דק׳<td>40%<td>קובץ מצורף</table></div><p>שני מועדים בשנה, לרוב סביב יוני ודצמבר. יש מתכונת מקוצרת לזכאים. חקיקה נבחנת בנוסח שבתוקף כחודש לפני הבחינה, ופסיקה עד כשלושה חודשים לפניה.</p><p class="tip"><b>לאימות: </b>המתכונת נלקחה מהודעת הלשכה למועד דצמבר 2026. ציון המעבר (60) נאסף מפרסומים לא רשמיים. לפני ההרשמה בדקו מועד, חומר וציון מעבר באתר הלשכה.</p>`) +
    row('מקורות רשמיים', `<ul class="list">${x('https://www.israelbar.biz/mitmachim_tochen/bchinot/qualification/', 'בחינות הסמכה: הרשמה ובחינות קודמות')}${x('https://www.israelbar.biz/mitmachim_tochen/hodaot_vehadoshot32/bar_exams_winter_2026_law_list.aspx', 'רשימת החקיקה, מועד חורף 2026')}${OFFICIAL.map(o => x(...o)).join('')}${x(BAR + 'bchinot/qualification/bar_exam_instructions_dec_2026.aspx', 'הוראות לנבחנים, דצמבר 2026')}${x('https://www.israelbar.org.il/', 'לשכת עורכי הדין')}</ul><p class="sm mut">דורש חיבור לאינטרנט. תרגול בבחינות רשמיות קודמות חיוני, לצד האפליקציה.</p>`), ['#/', 'בית']));
}

// ---------- התקדמות וגיבוי ----------
function stats() {
  const A = Object.values(DB.d.q), n = A.reduce((a, x) => a + x.n, 0), ok = A.reduce((a, x) => a + x.ok, 0), W = Array.from({ length: 14 }, (_, i) => DB.today(Date.now() - (13 - i) * DB.DAY)), mx = Math.max(1, ...W.map(k => DB.d.days[k] || 0)), ST = DB.streak();
  put(page('ההתקדמות שלי', '', row('סיכום', `<div class="line" style="gap:34px"><div><span class="big">${n}</span><br><span class="mut">תשובות</span></div><div><span class="big">${n ? pct(ok, n) + '%' : '–'}</span><br><span class="mut">נכונות</span></div><div><span class="big">${ST}</span><br><span class="mut">ימי לימוד ברצף</span></div></div>`) +
    row('שבועיים אחרונים', `<div class="week" role="img" aria-label="פעילות יומית: ${W.map(k => DB.d.days[k] || 0).join(', ')}">${W.map(k => { const v = DB.d.days[k] || 0; return `<i class="${v ? '' : 'z'}" style="height:${Math.max(3, v / mx * 100)}%" title="${k}: ${v}"></i>`; }).join('')}</div><p class="sm mut">פעולות ביום: שאלות, כרטיסיות ושיעורים. היום משמאל, השיא ${mx === 1 && !DB.d.days[W[13]] ? 0 : mx}.</p>`) +
    row('לפי מקצוע', `<ul class="list">${SUBJECTS.map(s => [s, mastery(s.id)]).sort((a, b) => a[1] - b[1]).map(([s, m]) => `<li><a class="item" href="#/learn/${s.id}"><b>${s.name}</b><span class="end">${m}%</span><span class="bar"><i style="width:${m}%"></i></span></a></li>`).join('')}</ul>`, 'מהחלש לחזק') +
    row('גיבוי', `<p>ההתקדמות שמורה רק במכשיר הזה. ייצאו גיבוי מדי פעם, ולפני מחיקת נתוני Safari.</p><div class="line"><button class="btn" data-act="exp">ייצוא גיבוי</button><button class="btn g" data-act="imp">שחזור מגיבוי</button><input type="file" id="fi" accept=".json,application/json" hidden></div>`) +
    row('גרסה', '<p id="ver"></p><div><button class="btn g" data-act="update">בדיקת עדכון</button></div>') +
    row('שימוש אופליין', `<p id="off"></p><div class="bar" id="offb" hidden><i></i></div><div class="line"><button class="btn g" data-act="dl">בדיקה והשלמת הורדה</button></div>`) +
    row('איפוס', '<div><button class="btn d" data-act="rs">מחיקת כל ההתקדמות</button></div>')));
  act = { async exp() { const f = new File([JSON.stringify(DB.d)], `law-study-${DB.today()}.json`, { type: 'application/json' }); if (navigator.canShare?.({ files: [f] }) && navigator.maxTouchPoints) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') dl(f); } } else dl(f); }, imp: () => $('#fi').click(), dl: () => offline.fail ? sw().then(() => toast('ההורדה התחילה.'), () => toast('ההכנה לאופליין נכשלה שוב. נסו לסגור ולפתוח את האפליקציה.')) : offline.fill(true),
    async rs() { if (await ask('למחוק את כל ההתקדמות?', 'תשובות, כרטיסיות, ציונים וטיוטות יימחקו. אי אפשר לבטל, אלא מגיבוי.', 'מחיקה', 'ביטול', 1)) { DB.reset(); stats(); toast('ההתקדמות נמחקה.'); } } };
  $('#fi').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (!o || o.v !== 1) throw 0; if (await ask('לשחזר מהגיבוי?', 'ההתקדמות הנוכחית במכשיר תוחלף.', 'שחזור')) { DB.restore(o); stats(); toast('הגיבוי שוחזר.'); } } catch { toast('הקובץ אינו גיבוי תקין של האפליקציה.'); } e.target.value = ''; }; offline.show(); swVersion();
}
const dl = f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); };

// ---------- אופליין ----------
const offline = { have: null, total: 0, busy: false, fail: false,
  ask: () => new Promise(r => { const c = navigator.serviceWorker?.controller; if (!c) return r(null); const m = new MessageChannel(); m.port1.onmessage = e => r(e.data); c.postMessage('status', [m.port2]); setTimeout(() => r(null), 4000); }),
  show() { const e = $('#off'); if (!e) return; const { have: h, total: t } = this; e.textContent = h == null ? (this.fail ? 'ההכנה לשימוש אופליין נכשלה. בדקו את החיבור, ואז לחצו על ״בדיקה והשלמת הורדה״ במסך ההתקדמות.' : navigator.serviceWorker ? 'בודק את ההורדה למכשיר…' : 'הדפדפן הזה אינו תומך בשימוש אופליין.') : h >= t ? 'הכול שמור במכשיר. אפשר ללמוד גם בלי אינטרנט.' : `מוריד לשימוש אופליין: ${h} מתוך ${t} קבצים. השאירו את האפליקציה פתוחה.`; const b = $('#offb'); if (b) { b.hidden = h == null || h >= t; b.firstChild.style.width = pct(h, t) + '%'; } },
  async fill(loud) { if (this.busy) return; this.busy = true; try { let s = await this.ask(); if (!s) { this.show(); return; } this.total = s.total; this.have = s.total - s.missing.length; this.show(); const Q = [...s.missing]; await Promise.all([1, 2, 3].map(async () => { while (Q.length) { const u = Q.shift(); try { const r = await fetch(u); if (r.ok) { this.have++; this.show(); } } catch {} } })); s = await this.ask(); if (s) { this.have = s.total - s.missing.length; this.show(); if (loud) toast(s.missing.length ? 'חלק מהקבצים לא ירדו. בדקו את החיבור ונסו שוב.' : 'הכול שמור במכשיר.'); } } finally { this.busy = false; } } };
let swReg = null, swUp = false; // swUp: ביקשו לעדכן, ולכן הגרסה החדשה נכנסת מיד
const swApply = w => { swUp = true; try { sessionStorage.setItem('updated', '1'); } catch {} w.postMessage('skip'); };
const swVersion = () => offline.ask().then(s => { const e = $('#ver'); if (e) e.textContent = s?.version ? 'הגרסה במכשיר: ' + s.version : 'מספר הגרסה יופיע אחרי שההורדה למכשיר תסתיים.'; });
async function sw() {
  if (!navigator.serviceWorker) return; try { swReg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); offline.fail = false; } catch (e) { offline.fail = !navigator.serviceWorker.controller; offline.show(); throw e; }
  const reg = swReg, live = () => navigator.serviceWorker.controller, ready = w => live() && (swUp ? swApply(w) : toast('יש גרסה חדשה של האפליקציה.', 'עדכון', () => swApply(w)));
  const track = w => { let ok = false; w.addEventListener('statechange', () => { if (w.state === 'installed') { ok = true; ready(w); } if (w.state === 'redundant' && !ok && swUp) { swUp = false; toast('העדכון לא ירד. בדקו את החיבור ונסו שוב.'); } }); };
  if (reg.waiting) ready(reg.waiting); if (reg.installing) track(reg.installing);
  reg.addEventListener('updatefound', () => track(reg.installing));
  navigator.serviceWorker.addEventListener('controllerchange', () => swUp ? location.reload() : (offline.fill(), swVersion())); addEventListener('online', () => offline.fill()); if (live()) offline.fill(); swVersion();
  // באייפד ובאייפון האפליקציה חוזרת מהרקע בלי להיטען מחדש, ולכן בודקים גם אז
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
}
async function update() {
  if (!swReg) return toast('אי אפשר לבדוק עדכון כרגע. סגרו את האפליקציה ופתחו שוב.');
  if (swReg.waiting) return swApply(swReg.waiting);
  if (!navigator.onLine) return toast('הבדיקה נכשלה. צריך חיבור לאינטרנט.');
  toast('בודק אם יש גרסה חדשה…');
  try { await swReg.update(); } catch { return toast('הבדיקה נכשלה. צריך חיבור לאינטרנט.'); }
  if (swReg.waiting) return swApply(swReg.waiting);
  if (swReg.installing) { swUp = true; return toast('יש גרסה חדשה. מוריד, והאפליקציה תיטען מחדש.', null); }
  toast('זו הגרסה העדכנית ביותר.');
}

// ---------- ניתוב ----------
const I = { home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', learn: '<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>', practice: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>', exam: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', laws: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>', stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' };
// הכפתור מציג את המצב שאליו עוברים
const themeBtn = () => { const b = $('#nav [data-act=theme]'); if (!b) return; const d = Theme.dark; b.setAttribute('aria-label', d ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' : '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'}</svg>${d ? 'בהיר' : 'כהה'}`; };
addEventListener('themechange', themeBtn);
const NAV = [['', 'home', 'בית'], ['learn', 'learn', 'לימוד'], ['practice', 'practice', 'תרגול'], ['exam', 'exam', 'בחינה'], ['laws', 'laws', 'חוקים'], ['stats', 'stats', 'התקדמות']];
const TAB = { '': '', path: '', learn: 'learn', lesson: 'learn', map: 'learn', degree: 'learn', practice: 'practice', quiz: 'practice', cards: 'practice', drill: 'practice', exam: 'exam', writing: 'exam', laws: 'laws', law: 'laws', stats: 'stats' };
function route() {
  const [, a = '', b, c, d] = location.hash.split('/'); act = {}; clearInterval(timer); if (sheet.open) sheet.close(); if (dlg.open) dlg.close();
  $('#nav').innerHTML = NAV.map(([h, i, t]) => `<a href="#/${h}" ${TAB[a] === h ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg>${t}</a>`).join('') + '<button type="button" data-act="update"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-4.500L3 9M3 4v5h5M4 13a8 8 0 0 0 14.500 4.500L21 15M21 20v-5h-5"/></svg>עדכון</button><button type="button" data-act="theme"></button>'; themeBtn();
  const R = { '': home, learn: () => b ? subject(b) : learn(), lesson: () => lesson(b), practice: () => b === 'go' ? go(c, d) : practice(), quiz: quizView, cards: () => cards(SUB[b] ? b : ''), drill, exam: () => b === 'run' ? examRun() : b === 'done' ? examDone() : exam(), writing: () => writing(b), laws, law: () => law(b, c), map: () => map(b), degree, path, stats };
  main.scrollTop = 0; (R[a] || home)(); main.focus({ preventScroll: true });
}
(async () => {
  try {
    const get = async f => { const r = await fetch('data/' + f + '.txt'); if (!r.ok) throw new Error(f); return r.text(); };
    const [T, w] = await Promise.all([Promise.all(SUBJECTS.map(s => get(s.id))), get('writing'), Laws.init()]);
    SUBJECTS.forEach((s, i) => { const d = D[s.id] = Parse.parseSubject(s.id, T[i]); d.used = new Set([...d.questions, ...d.cards].flatMap(x => x.refs.map(r => r.split(':')[0]))); if ('DXE'.includes(s.part)) for (const l of d.lessons) for (const m of l.body.matchAll(/\[(\w+):/g)) d.used.add(m[1]); d.questions.forEach(q => ALL.q[q.id] = q); d.cards.forEach(c => ALL.c[c.id] = c); }); WR = Parse.parseWriting(w);
  } catch (e) { console.error(e); main.innerHTML = '<p class="empty">חומר הלימוד לא נטען. בדקו את החיבור לאינטרנט ופתחו שוב.</p>'; return; }
  addEventListener('hashchange', route); route(); navigator.storage?.persist?.().catch(() => {}); sw().catch(e => console.warn(e)); try { if (sessionStorage.getItem('updated')) { sessionStorage.removeItem('updated'); toast('האפליקציה עודכנה.'); } } catch {}
})();
