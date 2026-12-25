// שמירת ההתקדמות במכשיר. הכול נשאר באייפד; אין שרת.
const DB = (() => {
  const KEY = 'israel-law-study.v1', DAY = 864e5;
  const blank = () => ({ v: 1, q: {}, cards: {}, lessons: {}, days: {}, exams: [], writing: {}, notes: {}, reads: {}, set: { exam: '', fs: 0 }, run: null });
  let d;
  try { d = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { d = blank(); }
  const today = (t = Date.now()) => new Date(t).toLocaleDateString('sv');
  let failed = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(d)); failed = false; } catch { if (!failed) { failed = true; window.toast?.('השמירה במכשיר נכשלה. ייצאו גיבוי ופנו מקום אחסון.'); } } }
  const tick = () => { const k = today(); d.days[k] = (d.days[k] || 0) + 1; };
  // שאלה: n ניסיונות, ok הצלחות, s רצף נוכחי, t זמן אחרון
  function answer(id, ok) { const r = d.q[id] ||= { n: 0, ok: 0, s: 0 }; r.n++; if (ok) { r.ok++; r.s++; } else { r.s = 0; r.w = 1; } if (r.s >= 2) delete r.w; r.t = Date.now(); tick(); save(); }
  // חזרה מרווחת: g = 0 לא ידעתי, 1 בקושי, 2 ידעתי
  function grade(id, g) { const c = d.cards[id] ||= { i: 0, e: 2.3 }; if (!g) { c.i = 0; c.e = Math.max(1.4, c.e - .2); c.due = Date.now() + 6e5; } else { c.i = c.i < 1 ? (g === 2 ? 3 : 1) : c.i * (g === 2 ? c.e : 1.3); if (g === 2) c.e = Math.min(2.8, c.e + .05); c.i = Math.min(c.i, 120); c.due = new Date().setHours(4, 0, 0, 0) + Math.round(c.i) * DAY; } tick(); save(); }
  function streak() { let n = 0, t = Date.now(); if (!d.days[today(t)]) t -= DAY; while (d.days[today(t)]) { n++; t -= DAY; } return n; }
  function restore(o) { if (!o || o.v !== 1 || typeof o.q !== 'object' || typeof o.cards !== 'object') throw new Error('bad'); d = Object.assign(blank(), o); save(); }
  return { get d() { return d; }, save, answer, grade, streak, today, restore, reset() { d = blank(); save(); }, DAY };
})();
