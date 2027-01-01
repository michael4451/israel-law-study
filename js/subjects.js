// part: 'C' = דין מהותי, 'B' = דין דיוני. w = מספר השאלות מתוך 40, לפי מיון של 240 השאלות במועדים 12.2025, 6.2026 ו־12.2026 (המיון שלנו, לא נתון רשמי)
// wb = כמה שאלות מהמקצוע מופיעות גם בדין הדיוני, rb = אילו הפניות שייכות לשם
// part: 'D' = קורס תואר שאינו בבחינות המדומות, 'X' = יחידת התעמקות
// part: 'E' = הכנה לבחינה עצמה, אינו נכלל בבחינות המדומות
// part: 'I' = מבוא, אינו נכלל בבחינות המדומות
const SUBJECTS = [
  { id: 'intro', name: 'מבוא למשפט ישראלי', part: 'I', w: 0 },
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
  { id: 'compar', name: 'מבוא למשפט השוואתי', part: 'D', w: 0 },
  { id: 'methods', name: 'שיטות מחקר במשפטים', part: 'D', w: 0 },
  { id: 'pil', name: 'משפט בין־לאומי פרטי', part: 'D', w: 0 },
  { id: 'ip', name: 'דיני קניין רוחני', part: 'D', w: 0 },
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
  { name: 'שנה א׳', sub: 'קורסי החובה הראשונים', s: ['intro', 'skills', 'theory', 'contracts', 'criminal', 'constitutional', 'compar', 'hebrew'] },
  { name: 'שנה ב׳', sub: 'חובות שנה ב׳, ותחילת האשכול הראשי', s: ['torts', 'property', 'methods', 'jurisdiction', 'civil', 'admin', 'corporate', 'intl'] },
  { name: 'שנה ג׳', sub: 'האשכול הראשי וקורסים משלימים', s: ['crimproc', 'evidence', 'labor', 'tax', 'insolvency', 'family', 'inherit', 'pil', 'ip', 'welfare', 'ethics'] },
  { name: 'התעמקות', sub: 'מדינה, חברות, כלכלה וחברה', s: ['xstate', 'xmarket', 'xfirm', 'xreg', 'xmoney', 'xsociety'] },
  { name: 'הכנה ללשכה', sub: 'מתכונת, חזרה לפי מקצוע, סדנאות כתיבה ותוכנית', s: ['barprep'] },
];
// מה כדאי ללמוד לפני כל קורס: המלצה שלנו, בתוך סדר השנים של העברית. רשימה רשמית של דרישות הקדם שם לא נמצאה
const PREREQ = {
  intro: [], skills: ['intro'], theory: ['intro'], hebrew: ['intro'], compar: ['intro'], methods: ['skills'], criminal: ['intro'], contracts: ['intro'], constitutional: ['intro'],
  torts: ['contracts'], property: ['contracts'], jurisdiction: ['intro'], civil: ['contracts', 'jurisdiction'],
  admin: ['constitutional'], corporate: ['contracts'], intl: ['constitutional'], crimproc: ['criminal'], evidence: ['criminal'], labor: ['contracts'], tax: ['property', 'corporate'], family: ['property'],
  insolvency: ['corporate'], inherit: ['family'], pil: ['civil', 'family'], ip: ['property'], welfare: ['admin'], ethics: ['intro'],
  xstate: ['admin'], xmarket: ['contracts', 'theory'], xfirm: ['corporate'], xreg: ['admin', 'corporate'], xmoney: ['tax'], xsociety: ['constitutional', 'theory'],
  barprep: PROGRAM.slice(0, 3).flatMap(y => y.s),
};
// מפת הלימוד, לפי השנים בעברית: [שורה, עמודה מימין, רוחב, שם קצר]
const MAP_ROWS = ['שנה א׳', 'שנה א׳', 'שנה א׳', 'שנה ב׳', 'האשכול הראשי'];
const MAP = { intro: [0, 0, 8, 'מבוא למשפט ישראלי'], skills: [1, 0, 2, 'כתיבה ומחקר'], theory: [1, 2, 2, 'תורת המשפט'], compar: [1, 4, 2, 'משפט השוואתי'], hebrew: [1, 6, 2, 'משפט עברי'],
  criminal: [2, 0, 2, 'עונשין'], contracts: [2, 2, 4, 'חוזים'], constitutional: [2, 6, 2, 'חוקה'],
  methods: [3, 2, 1, 'שיטות מחקר'], torts: [3, 3, 1, 'נזיקין'], property: [3, 4, 1, 'קניין'], civil: [3, 5, 1, 'דיון אזרחי'],
  crimproc: [4, 0, 1, 'דיון פלילי'], evidence: [4, 1, 1, 'ראיות'], corporate: [4, 2, 1, 'תאגידים'], labor: [4, 3, 1, 'עבודה'], family: [4, 4, 1, 'משפחה'], tax: [4, 5, 1, 'מיסים'], admin: [4, 6, 1, 'מינהלי'], intl: [4, 7, 1, 'בינלאומי'] };
// פסקי דין שמספרם או תוצאתם לא נמצאו בחלק שקראנו מן המקור המקושר
const NOCHECK = ['ע״א 246/66', 'בר״ע 305/80', 'בג״ץ 1181/03', 'בג״ץ 3071/05'];
// תוכנית אמיתית להשוואה: בוגר במשפטים, האוניברסיטה העברית, תכנית חד־חוגית (תקנון 2023, תקנון יוני 2024, מידע לתלמידי שנה א׳ תשפ״ה)
// [שם, נ״ז או null כשלא אומת, מקצועות באפליקציה, עומק: 3 קורס מלא / 2 תמציתי / 1 חלקי / 0 אין, הערה]
const DEGREE = [
  ['שנה א׳, חובה', 36, [['דיני חוזים', 6, ['contracts'], 3], ['דיני עונשין', 6, ['criminal'], 3], ['דיני חוקה', 6, ['constitutional'], 3], ['מבוא למשפט עברי', 6, ['hebrew'], 3, 'אפשר גם 4 נ״ז, בתנאים'], ['תורת המשפט א׳', 3, ['theory'], 3], ['תורת המשפט ב׳', 3, ['theory'], 3], ['מבוא למשפט ישראלי', 2, ['intro'], 3], ['כתיבה ומחקר במשפט', 2, ['skills'], 3, 'בלי משוב של מרצה'], ['מבוא למשפט השוואתי', 2, ['compar'], 3]]],
  ['שנה ב׳, חובה', 19, [['דיני נזיקין', 6, ['torts'], 3], ['דיני קניין', 6, ['property'], 3], ['דיון אזרחי', 5, ['jurisdiction', 'civil'], 3], ['שיטות מחקר במשפטים', 2, ['methods'], 3]]],
  ['האשכול הראשי', null, [['משפט מינהלי', null, ['admin'], 3], ['דיני תאגידים', null, ['corporate'], 3], ['משפט בינלאומי פומבי', null, ['intl'], 3], ['דיון פלילי', null, ['crimproc'], 3], ['דיני ראיות', null, ['evidence'], 3], ['דיני עבודה', null, ['labor'], 3], ['דיני מיסים', null, ['tax'], 3], ['דיני משפחה וירושה', null, ['family', 'inherit'], 3], ['משפט בינלאומי פרטי', null, ['pil'], 3], ['דיני קניין רוחני', null, ['ip'], 3]]],
];
// הרכב החלק בבחינה: [{ s, w, ok }], ok מסנן את השאלות ששייכות לחלק הזה
const examMix = p => SUBJECTS.filter(s => s.part === p || (p === 'B' && s.wb)).map(s => { const b = q => !!s.rb && q.refs.length > 0 && q.refs.every(r => s.rb.test(r)); return { s, w: p === 'B' ? s.wb || s.w : s.w, ok: q => p === 'B' ? !s.wb || b(q) : !b(q) }; });
if (typeof module !== 'undefined') { module.exports = SUBJECTS; module.exports.PROGRAM = PROGRAM; module.exports.examMix = examMix; Object.assign(module.exports, { PREREQ, MAP, DEGREE }); }
