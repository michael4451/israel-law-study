// ממיר את נוסחי החוקים מוויקיטקסט לקובצי JSON קלים עבור האפליקציה.
//   node tools/build-laws.js --fetch   הורדת הנוסח העדכני והמרה
//   node tools/build-laws.js --new     הורדה רק של חוקים חדשים, שאין להם עדיין קובץ ב-laws או ב-.cache
//   node tools/build-laws.js           המרה בלבד מתוך tools/.cache
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), CACHE = path.join(__dirname, '.cache'), OUT = path.join(ROOT, 'laws');
const LAWS = require('./laws-list.js'); // [id, title, subject, טווח סעיפים אם נדרש רק חלק]
const fname = t => t.replace(/[:"]/g, '_') + '.json';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchAll(LAWS) {
  fs.mkdirSync(CACHE, { recursive: true });
  for (let i = 0; i < LAWS.length; i += 12) {
    let cont = {};
    do {
      const q = new URLSearchParams({ format: 'json', action: 'query', prop: 'revisions', rvprop: 'content|ids|timestamp', rvslots: 'main', titles: LAWS.slice(i, i + 12).map(l => l[1]).join('|'), ...cont });
      const r = await fetch('https://he.wikisource.org/w/api.php?' + q, { headers: { 'User-Agent': 'LawStudyBuild/1.0' } });
      if (r.status === 429) { await sleep((+r.headers.get('retry-after') || 30) * 1000 + 2000); continue; }
      const j = await r.json();
      for (const p of Object.values(j.query.pages)) if (p.revisions) {
        const v = p.revisions[0];
        fs.writeFileSync(path.join(CACHE, fname(p.title)), JSON.stringify({ title: p.title, rev: v.revid, ts: v.timestamp, text: v.slots.main['*'] }));
      } else console.warn('חסר:', p.title);
      cont = j.continue; await sleep(5000);
    } while (cont);
  }
}

// פירוק תבניות מקוננות, מבפנים החוצה
function inline(s) {
  s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/<wbr\s*\/?>/g, '').replace(/<br\s*\/?>/g, ' ').replace(/'''?/g, '')
    .replace(/<\/?(s|u|sup|sub|span|div|table|tr|th|td|tbody|small|b|i)\b[^>]*>/g, ' ');
  for (let k = 0; k < 8 && s.includes('{{'); k++) s = s.replace(/\{\{([^{}]*)\}\}/g, (_, b) => {
    const a = b.split('|'), n = a[0].trim(), pos = a.slice(1).filter(x => !/^[\u05d0-\u05ea]+=/.test(x));
    if (n === 'ח:פנימי' || n === 'ח:חיצוני') return pos[1] ?? pos[0] ?? '';
    if (n === 'ח:תיבה' || n === 'ח:הערה' || n === 'מוקטן' || n === 'דוכיווני') return pos[0] ?? '';
    if (n === '=') return '=';
    if (n === 'ש') return ' ';
    if (n === 'טורים שווים' || n === 'עמודות') return pos.join(' ');
    return /^ח:|חוקי|מיזמים/.test(n) ? '' : (pos[0] ?? '');
  });
  return s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[https?:\S+ ([^\]]*)\]/g, '$1').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').trim();
}
// ארגומנטים של תבנית הפותחת את השורה
function head(line) {
  let d = 0, i = 0;
  for (; i < line.length; i++) {
    if (line.startsWith('{{', i)) { d++; i++; } else if (line.startsWith('}}', i)) { d--; i++; if (!d) { i++; break; } }
  }
  const body = line.slice(2, i - 2), args = []; let cur = ''; d = 0;
  for (let k = 0; k < body.length; k++) {
    if (body.startsWith('{{', k)) { d++; cur += '{{'; k++; } else if (body.startsWith('}}', k)) { d--; cur += '}}'; k++; }
    else if (body[k] === '|' && !d) { args.push(cur); cur = ''; } else cur += body[k];
  }
  args.push(cur);
  return { name: args[0].trim(), args: args.slice(1), rest: line.slice(i) };
}
function convert(raw) {
  const items = []; let sec = null, title = '', started = false;
  const text = raw.text.replace(/\{\{טורים שווים \|\n([\s\S]*?)\s\|\s([^|{}\n]*)\}\}/g, '$1 – $2').replace(/\{\{ח:חתימות[\s\S]*$/, '').replace(/\{\{ח:פתיח-התחלה\}\}[\s\S]*?\{\{ח:סוגר\}\}/, '').replace(/<div class="law-toc">[\s\S]*?\n<\/div>/g, '');
  const push = (lvl, lab, txt) => { txt = inline(txt).replace(/\{\{[^|{}]*\|\s*|\}\}/g, ''); lab = inline(lab || ''); if (!txt && !lab) return; if (!sec) { sec = { p: [] }; items.push(sec); } sec.p.push([lvl, lab, txt]); };
  for (let line of text.split('\n')) {
    line = line.trim(); if (!line || /^\[\[קטגוריה/.test(line)) continue;
    if (!line.startsWith('{{')) { if (started) push(1, '', line.replace(/^[*:#]+/, '')); continue; }
    const h = head(line), n = h.name;
    if (n === 'ח:כותרת') { title = inline(h.args[0]); started = true; continue; }
    if (/^ח:קטע/.test(n)) { const t = inline(h.args[1] || h.args[0]); if (t && t !== 'תוכן עניינים') { items.push({ h: +n.slice(-1) || 2, t }); sec = null; } continue; }
    if (/^ח:סעיף\*?$/.test(n)) {
      const pos = h.args.filter(x => !/^\s*(תיקון|אחר|עוגן|סוג)\s*[:=]/.test(x));
      const am = h.args.find(x => /^\s*תיקון\s*:/.test(x));
      if (n.endsWith('*') && !inline(pos[0] || '') && sec && sec.n) { const st = inline(pos[1] || ''); if (st) push(1, '', '[' + st + ']'); if (h.rest.trim()) push(1, '', h.rest); continue; } // המשך של אותו סעיף
      sec = { n: inline(pos[0] || ''), t: inline(pos[1] || ''), p: [] };
      if (n.endsWith('*')) sec.x = 1; // פרט בתוספת, לא סעיף
      if (am) sec.a = inline(am.replace(/^\s*תיקון\s*:/, ''));
      items.push(sec); if (h.rest.trim()) push(0, '', h.rest); continue;
    }
    const m = n.match(/^ח:(ת+)$/);
    if (m) { push(m[1].length - 1, h.args.find(x => !/=/.test(x)) || '', h.rest); continue; }
    if (/^ח:(סוגר|מפריד|התחלה|סוף|מבוא|מאגר)$/.test(n)) continue;
    push(1, '', line);
  }
  return { title: title || raw.title, items };
}
// מסמך בלי סעיפים ממוספרים: כל פסקה הופכת לפריט
function plain(t) { return t.replace(/\[\[קובץ:[^\n]*\n/g, '').split(/\n\s*\n/).map(x => inline(x.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')).replace(/<[^>]*>/g, '').trim()).filter(x => x.length > 40 && !/^(\{\{|\[\[|קטגוריה|\*|=)/.test(x)).map((x, i) => ({ n: String(i + 1), t: 'פסקה', p: [[0, '', x]] })); }
(async () => {
  if (process.argv.includes('--fetch')) await fetchAll(LAWS);
  if (process.argv.includes('--new')) await fetchAll(LAWS.filter(l => !fs.existsSync(path.join(CACHE, fname(l[1]))) && !fs.existsSync(path.join(OUT, l[0] + '.json'))));
  fs.mkdirSync(OUT, { recursive: true });
  const index = [];
  const add = (id, name, subj, o, kb) => index.push({ id, name, subj, date: o.date, secs: o.items.filter(x => x.n && !x.x).length, kb });
  for (const [id, t, subj, range] of LAWS) {
    const name = range ? `${t} (סעיפים ${range.replace('-', '–')})` : t, have = path.join(OUT, id + '.json');
    const f = path.join(CACHE, fname(t));
    if (!fs.existsSync(f)) { // אין עותק מקור מקומי: משאירים את ההמרה הקיימת
      if (!fs.existsSync(have)) { console.warn('אין מקור:', t); continue; }
      const b = fs.readFileSync(have); add(id, name, subj, JSON.parse(b), Math.round(b.length / 1024)); continue;
    }
    const raw = JSON.parse(fs.readFileSync(f, 'utf8')), c = convert(raw); if (id === 'independence') c.items = plain(raw.text);
    if (range) { const [a, b] = range.split('-'), k = n => c.items.findIndex(x => x.n && !x.x && x.n.replace(/\.$/, '') === n); if (k(a) < 0 || k(b) < 0) throw new Error('טווח: ' + t); c.items = c.items.slice(k(a), k(b) + 1); }
    const json = JSON.stringify({ id, name, title: c.title, rev: raw.rev, date: raw.ts.slice(0, 10), items: c.items });
    if (/\{\{|\}\}/.test(json)) console.warn('שאריות תבנית:', t, (json.match(/.{30}(\{\{|\}\}).{30}/) || [])[0]);
    fs.writeFileSync(have, json);
    add(id, name, subj, { date: raw.ts.slice(0, 10), items: c.items }, Math.round(Buffer.byteLength(json) / 1024));
  }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
  console.log(index.length + ' חוקים, ' + index.reduce((a, x) => a + x.kb, 0) + 'KB');
})();
