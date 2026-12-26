// מצב בהיר או כהה. נטען לפני העיצוב, כדי שלא יהיה הבזק. בלי בחירה הולכים לפי המכשיר
const Theme = (() => {
  const KEY = 'law-study-theme', mq = matchMedia('(prefers-color-scheme: dark)'), saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  let cur;
  function set(t) { cur = t; document.documentElement.dataset.theme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#10191c' : '#eef2f3'; dispatchEvent(new Event('themechange')); }
  const auto = () => { const s = saved(); set(s === 'dark' || s === 'light' ? s : mq.matches ? 'dark' : 'light'); };
  auto(); mq.addEventListener('change', auto);
  return { get dark() { return cur === 'dark'; }, toggle() { const t = cur === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch {} set(t); } };
})();
