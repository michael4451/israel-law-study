// part: 'C' = דין מהותי, 'B' = דין דיוני. w = מספר השאלות מתוך 40, לפי מיון של 240 השאלות במועדים 12.2025, 6.2026 ו־12.2026 (המיון שלנו, לא נתון רשמי)
// wb = כמה שאלות מהמקצוע מופיעות גם בדין הדיוני, rb = אילו הפניות שייכות לשם
// part: 'D' = קורס תואר שאינו בבחינות המדומות, 'X' = יחידת התעמקות
// part: 'E' = הכנה לבחינה עצמה, אינו נכלל בבחינות המדומות
// part: 'I' = יסודות למתחילים, אינו נכלל בבחינות המדומות
const SUBJECTS = [
  { id: 'intro', name: 'יסודות למתחילים', part: 'I', w: 0 },
  { id: 'contracts', name: 'דיני חוזים', part: 'C', w: 7 },
  { id: 'torts', name: 'דיני נזיקין', part: 'C', w: 7 },
  { id: 'property', name: 'קניין ומיסוי מקרקעין', part: 'C', w: 5 },
  { id: 'inherit', name: 'ירושה', part: 'C', w: 3 },
  { id: 'criminal', name: 'דיני עונשין', part: 'C', w: 6 },
  { id: 'corporate', name: 'תאגידים ומשפט מסחרי', part: 'C', w: 6 },
  { id: 'ethics', name: 'אתיקה ודין משמעתי', part: 'C', w: 5, wb: 1, rb: /^bar:(59|[67]\d|80)/ },
  { id: 'constitutional', name: 'משפט חוקתי ומינהלי', part: 'C', w: 1, wb: 2, rb: /^(blknesset|blgov|blpresident|bljudiciary|bleconomy|knesset):/ },
  { id: 'jurisdiction', name: 'סמכויות בתי המשפט', part: 'B', w: 9 },
  { id: 'civil', name: 'סדר דין אזרחי', part: 'B', w: 10 },
  { id: 'crimproc', name: 'סדר דין פלילי', part: 'B', w: 9 },
  { id: 'evidence', name: 'דיני ראיות', part: 'B', w: 2 },
  { id: 'insolvency', name: 'חדלות פירעון והוצאה לפועל', part: 'B', w: 5 },
  { id: 'family', name: 'משפחה', part: 'B', w: 2 },
  { id: 'skills', name: 'מיומנויות המשפטן', part: 'D', w: 0 },
  { id: 'theory', name: 'תורת המשפט, כלכלה וחברה', part: 'D', w: 0 },
  { id: 'hebrew', name: 'משפט עברי ומוסלמי', part: 'D', w: 0 },
  { id: 'admin', name: 'משפט מינהלי', part: 'D', w: 0 },
  { id: 'labor', name: 'דיני עבודה', part: 'D', w: 0 },
  { id: 'welfare', name: 'דיני רווחה', part: 'D', w: 0 },
  { id: 'intl', name: 'משפט בינלאומי', part: 'D', w: 0 },
  { id: 'tax', name: 'דיני מיסים', part: 'D', w: 0 },
  { id: 'xstate', name: 'מי מגביל את השלטון?', part: 'X', w: 0 },
  { id: 'xmarket', name: 'הכללים שהשוק עומד עליהם', part: 'X', w: 0 },
  { id: 'xfirm', name: 'מי שולט בחברה, ולטובת מי?', part: 'X', w: 0 },
  { id: 'xreg', name: 'מתי המדינה מתערבת בשוק?', part: 'X', w: 0 },
  { id: 'xmoney', name: 'הכסף של כולם', part: 'X', w: 0 },
  { id: 'xsociety', name: 'כשערכים מתנגשים', part: 'X', w: 0 },
  { id: 'barprep', name: 'איך עוברים את הבחינה', part: 'E', w: 0 },
];
// סדר הלימוד: לפי התואר באוניברסיטה העברית. שנה א׳, אחר כך חובות שנה ב׳, ואז האשכול הראשי. בסוף התעמקות והכנה ללשכה
const PROGRAM = [
  { name: 'שנה א׳', sub: 'קורסי החובה הראשונים', s: ['intro', 'skills', 'theory', 'contracts', 'criminal', 'constitutional', 'hebrew'] },
  { name: 'שנה ב׳', sub: 'חובות שנה ב׳, ותחילת האשכול הראשי', s: ['torts', 'property', 'jurisdiction', 'civil', 'admin', 'corporate', 'intl'] },
  { name: 'שנה ג׳', sub: 'האשכול הראשי וקורסים משלימים', s: ['crimproc', 'evidence', 'labor', 'tax', 'insolvency', 'family', 'inherit', 'welfare', 'ethics'] },
  { name: 'התעמקות', sub: 'מדינה, חברות, כלכלה וחברה', s: ['xstate', 'xmarket', 'xfirm', 'xreg', 'xmoney', 'xsociety'] },
  { name: 'הכנה ללשכה', sub: 'מתכונת, שיטה ותוכנית של 12 שבועות', s: ['barprep'] },
];
// דרישות קדם: must = כמו בשנתון המרכז האקדמי למשפט ולעסקים, תשפ״ז, עמ׳ 44. rec = המלצה שלנו, לפי מה שהשיעורים נשענים עליו
const PREREQ = {
  intro: {}, skills: { rec: ['intro'] }, theory: { rec: ['intro'] }, hebrew: { rec: ['intro'] }, jurisdiction: { rec: ['intro'] }, ethics: { rec: ['intro'] },
  criminal: { rec: ['intro'] }, contracts: { rec: ['intro'] }, constitutional: { rec: ['intro'] },
  torts: { must: ['contracts'] }, property: { must: ['contracts'] }, corporate: { must: ['contracts'] }, labor: { must: ['contracts'] },
  crimproc: { must: ['criminal'] }, evidence: { must: ['criminal'] }, admin: { must: ['constitutional'] }, intl: { rec: ['constitutional'] },
  civil: { must: ['contracts', 'torts', 'property'] }, family: { rec: ['property'] }, tax: { rec: ['property', 'corporate'] }, insolvency: { rec: ['corporate'] }, welfare: { rec: ['admin'] }, inherit: { rec: ['family'] },
  xstate: { rec: ['admin'] }, xmarket: { rec: ['contracts', 'theory'] }, xfirm: { rec: ['corporate'] }, xreg: { rec: ['admin', 'corporate'] }, xmoney: { rec: ['tax'] }, xsociety: { rec: ['constitutional', 'theory'] },
  barprep: { rec: PROGRAM.slice(0, 3).flatMap(y => y.s) },
};
// מיקום בתרשים: [שורה, עמודה מימין, רוחב, שם קצר]
const MAP = { intro: [0, 0, 8, 'יסודות למתחילים'], criminal: [1, 0, 2, 'עונשין'], contracts: [1, 2, 4, 'חוזים'], constitutional: [1, 6, 2, 'חוקתי'],
  crimproc: [2, 0, 1, 'סדר דין פלילי'], evidence: [2, 1, 1, 'ראיות'], torts: [2, 2, 1, 'נזיקין'], property: [2, 3, 1, 'קניין'], corporate: [2, 4, 1, 'תאגידים'], labor: [2, 5, 1, 'עבודה'], admin: [2, 6, 1, 'מינהלי'], intl: [2, 7, 1, 'בינלאומי'],
  civil: [3, 2, 1, 'סדר דין אזרחי'], family: [3, 3, 1, 'משפחה'], tax: [3, 4, 1, 'מיסים'], insolvency: [3, 5, 1, 'חדלות פירעון'], welfare: [3, 6, 1, 'רווחה'], inherit: [4, 3, 1, 'ירושה'] };
// פסקי דין שמספרם או תוצאתם לא נמצאו בחלק שקראנו מן המקור המקושר
const NOCHECK = ['ע״א 246/66', 'בר״ע 305/80', 'ע״א 140/00', 'בג״ץ 1181/03', 'בג״ץ 3071/05'];
// תוכנית אמיתית להשוואה: בוגר במשפטים, האוניברסיטה העברית, תכנית חד־חוגית (תקנון 2023, תקנון יוני 2024, מידע לתלמידי שנה א׳ תשפ״ה)
// [שם, נ״ז או null כשלא אומת, מקצועות באפליקציה, עומק: 3 קורס מלא / 2 תמציתי / 1 חלקי / 0 אין, הערה]
const DEGREE = [
  ['שנה א׳, חובה', 36, [['דיני חוזים', 6, ['contracts'], 3], ['דיני עונשין', 6, ['criminal'], 2], ['דיני חוקה', 6, ['constitutional'], 2], ['מבוא למשפט עברי', 6, ['hebrew'], 2, 'אפשר גם 4 נ״ז, בתנאים'], ['תורת המשפט א׳', 3, ['theory'], 2], ['תורת המשפט ב׳', 3, ['theory'], 2], ['מבוא למשפט ישראלי', 2, ['intro'], 2], ['כתיבה ומחקר במשפט', 2, ['skills'], 1, 'בלי משוב של מרצה'], ['מבוא למשפט משווה', 2, [], 0]]],
  ['שנה ב׳, חובה', 19, [['דיני נזיקין', 6, ['torts'], 2], ['דיני קניין', 6, ['property'], 2], ['דיון אזרחי', 5, ['jurisdiction', 'civil'], 2], ['שיטות מחקר במשפטים', 2, [], 0]]],
  ['האשכול הראשי', null, [['משפט מינהלי', null, ['admin'], 2], ['דיני תאגידים', null, ['corporate'], 2], ['משפט בינלאומי פומבי', null, ['intl'], 2], ['דיון פלילי', null, ['crimproc'], 2], ['דיני ראיות', null, ['evidence'], 2], ['דיני עבודה', null, ['labor'], 2], ['דיני מיסים', null, ['tax'], 2], ['דיני משפחה וירושה', null, ['family', 'inherit'], 2], ['משפט בינלאומי פרטי', null, ['jurisdiction', 'intl'], 1], ['דיני קניין רוחני', null, ['corporate'], 1, 'שני שיעורים בתוך תאגידים']]],
];
// הרכב החלק בבחינה: [{ s, w, ok }], ok מסנן את השאלות ששייכות לחלק הזה
const examMix = p => SUBJECTS.filter(s => s.part === p || (p === 'B' && s.wb)).map(s => { const b = q => !!s.rb && q.refs.length > 0 && q.refs.every(r => s.rb.test(r)); return { s, w: p === 'B' ? s.wb || s.w : s.w, ok: q => p === 'B' ? !s.wb || b(q) : !b(q) }; });
if (typeof module !== 'undefined') { module.exports = SUBJECTS; module.exports.PROGRAM = PROGRAM; module.exports.examMix = examMix; Object.assign(module.exports, { PREREQ, MAP, DEGREE }); }
