// node tools/show.js contracts 1-20,25   הצגת סעיפים מהספרייה, לצורך בדיקת תוכן
const [,, id, r] = process.argv; const L = JSON.parse(require('fs').readFileSync(__dirname + '/../laws/' + id + '.json', 'utf8'));
const S = L.items.filter(x => x.n && !x.x), want = r === 'toc' ? null : r.split(',');
if (!want) for (const i of L.items) i.h ? console.log('#', i.t) : i.x || console.log(i.n, i.t); else {
  const idx = n => S.findIndex(s => s.n.replace(/\.$/, '') === n);
  for (const w of want) { const [a, b] = w.split('-'), i = idx(a), j = b ? idx(b) : i; if (i < 0 || j < 0) { console.log('??', w); continue; }
    for (const s of S.slice(i, j + 1)) console.log(`§${s.n} ${s.t}: ` + s.p.map(p => p[1] + ' ' + p[2]).join(' ').slice(0, (+process.argv[4]||1400))); } }
