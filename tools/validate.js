// בודק את קובצי התוכן: מבנה השאלות והפניות לסעיפים. --refs מדפיס כל שאלה לצד לשון החוק.
const fs = require('fs'), P = __dirname + '/../'; const { parseSubject } = require('../js/parse.js'); const S = require('../js/subjects.js');
const laws = {}; const sec = (id, n) => { laws[id] ??= fs.existsSync(P + 'laws/' + id + '.json') ? JSON.parse(fs.readFileSync(P + 'laws/' + id + '.json')) : null; return laws[id]?.items.find(x => x.n && !x.x && x.n.replace(/\.$/, '') === n); };
const NOREF = ['theory', 'compar', 'methods', 'intl', 'hebrew']; // קורסים שאינם נשענים על חקיקה ישראלית
let bad = 0, tot = 0, c = {}, seen = new Set(), longest = 0;
for (const s of S) { const d = parseSubject(s.id, fs.readFileSync(P + 'data/' + s.id + '.txt', 'utf8')); const err = m => { bad++; console.log('✗', s.id, m); };
  const chk = (r, w) => { const [l, n] = r.split(':'), x = sec(l, n); if (!x) err(`הפניה חסרה ${r} (${w})`); else if (!x.p.length || x.p.every(p => /^\(?(בוטל|נמחק|פקע)/.test(p[2]))) err(`סעיף ריק או בטל ${r} (${w})`); return x; };
  for (const l of d.lessons) for (const m of l.body.matchAll(/\[(\w+:[^\]\s]+)\]/g)) chk(m[1], l.title);
  for (const x of d.cases) if (!x.src || !x.ask) err('פסק דין: ' + x.name);
  for (const l of d.lessons) for (const t of l.body.split('\n')) if (t.startsWith('^ ') && t.split(' | ').length !== 2) err('שאלה פתוחה: ' + t.slice(0, 50));
    else if (t.startsWith('& ')) { const x = t.slice(2).split(/\s*\|\s*/); if (x.length !== 3 || !x[2] || !/^(https:\/\/\S+|#\/law\/\S+)?$/.test(x[1])) err('מקור: ' + t.slice(0, 60)); }
  for (const k of d.cards) { if (!k.f || !k.b) err('כרטיסייה ' + k.f); k.refs.forEach(r => chk(r, k.f)); }
  for (const q of d.questions) { tot++; if (q.a.length !== 4 || new Set(q.a).size !== 4) err('מסיחים: ' + q.q); if (!q.ex || !q.refs.length && !NOREF.includes(s.id)) err('חסר הסבר: ' + q.q); if (seen.has(q.q)) err('כפול: ' + q.q); seen.add(q.q);
    if (q.a[0].length === Math.max(...q.a.map(x => x.length))) longest++;
    const xs = q.refs.map(r => [r, chk(r, q.q.slice(0, 40))]);
    if (process.argv[2] === '--refs' && (!process.argv[3] || process.argv[3].split(',').includes(s.id))) { console.log(`\n? ${q.q.slice(0,170)}\n+ ${q.a[0]}\n= ${q.ex}`); for (const [r, x] of xs) x && console.log(`  §${r}: ` + x.p.map(p => p[1] + p[2]).join(' ').slice(0, +process.argv[4] || 500)); } }
  c[s.id] = [d.lessons.length, d.cards.length, d.questions.length, d.cases.length].join('/'); }
{ const { PROGRAM } = S, ids = PROGRAM.flatMap(y => y.s); if (ids.length !== S.length || new Set(ids).size !== S.length) { bad++; console.log('✗ התוכנית אינה כוללת כל מקצוע פעם אחת'); } }
{ const { PROGRAM, PREREQ, DEGREE, MAP } = S, o = PROGRAM.flatMap(y => y.s), e = m => { bad++; console.log('✗', m); };
  for (const s of S) { const p = PREREQ[s.id]; if (!p) { e('חסרות דרישות קדם: ' + s.id); continue; } for (const x of p) if (!o.includes(x) || o.indexOf(x) >= o.indexOf(s.id)) e(`דרישת קדם אחרי הקורס: ${x} → ${s.id}`); }
  for (const [y, z, L] of DEGREE) { if (z && L.reduce((a, x) => a + x[1], 0) !== z) e('סכום נ״ז לא מתאים: ' + y); for (const x of L) for (const i of x[2]) if (!o.includes(i)) e('מקצוע לא קיים בהשוואה: ' + i); } for (const i in MAP) if (!o.includes(i)) e('תרשים: ' + i); }
console.log(c, 'שאלות:', tot, 'שגיאות:', bad, 'התשובה הנכונה היא הארוכה ביותר ב־', longest); process.exit(bad ? 1 : 0);
