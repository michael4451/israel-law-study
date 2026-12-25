// פורמט התוכן: "#0 שיעור פתיחה" (מזהה נפרד, כדי שמספור השאר לא יזוז), "# שיעור", "~ דוגמה", "! לבחינה", "> חזית | גב @ חוק:סעיף", "^ שאלה פתוחה | תשובה מוצעת", "% פסק דין | מספר | מה נפסק | שאלה מנחה | ערך בוויקיפדיה או כתובת", "? שאלה / + נכון / - שגוי / = הסבר / @ הפניות"
(function (root) {
  const refs = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function parseSubject(id, text) {
    const out = { id, lessons: [], cards: [], questions: [], cases: [] }; let L = null, Q = null, n = 0;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim(); if (!line) continue; const t = line.slice(2).trim();
      if (line.startsWith('#0 ')) { L = { id: id + '.p', title: line.slice(3).trim(), body: '' }; out.lessons.push(L); Q = null; }
      else if (line.startsWith('# ')) { L = { id: id + '.' + n++, title: t, body: '' }; out.lessons.push(L); Q = null; }
      else if (line.startsWith('% ')) { const [name, cite, held, ask, src] = t.split(' | '); out.cases.push({ name, cite, held, ask, src }); L = null; }
      else if (line.startsWith('> ')) { const i = t.lastIndexOf(' @ '), [f, b] = t.slice(0, i < 0 ? undefined : i).split(' | '); out.cards.push({ id: 'c' + hash(f + id), s: id, f, b, refs: i < 0 ? [] : refs(t.slice(i + 3)) }); L = null; }
      else if (line.startsWith('? ')) { Q = { id: 'q' + hash(t), s: id, q: t, a: [], ex: '', refs: [] }; out.questions.push(Q); L = null; }
      else if (Q && line.startsWith('+ ')) Q.a.unshift(t);
      else if (Q && line.startsWith('- ')) Q.a.push(t);
      else if (Q && line.startsWith('= ')) Q.ex = t;
      else if (Q && line.startsWith('@ ')) Q.refs = refs(t);
      else if (L) L.body += line + '\n';
    }
    return out;
  }
  function parseWriting(text) {
    return text.split(/^# /m).slice(1).map((b, i) => { const [head, rub, sol] = b.split(/^== .*$/m), nl = head.indexOf('\n');
      return { id: 'w' + i, title: head.slice(0, nl).trim(), facts: head.slice(nl).trim(), rubric: rub.trim().split('\n').map(x => x.replace(/^- /, '')), solution: sol.trim() }; });
  }
  const api = { parseSubject, parseWriting, hash };
  if (typeof module !== 'undefined') module.exports = api; else root.Parse = api;
})(typeof self !== 'undefined' ? self : this);
