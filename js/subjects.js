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
// סדר הלימוד: תואר לפי שנים, יחידות התעמקות, ואז הכנה לבחינות הלשכה
const PROGRAM = [
  { name: 'שנה א׳', sub: 'השפה, הזכויות והיסודות', s: ['intro', 'skills', 'constitutional', 'contracts', 'torts', 'criminal', 'theory', 'hebrew'] },
  { name: 'שנה ב׳', sub: 'המדינה, הרכוש והעבודה', s: ['admin', 'property', 'jurisdiction', 'civil', 'corporate', 'labor', 'welfare', 'intl'] },
  { name: 'שנה ג׳', sub: 'ההליך, הכסף והמקצוע', s: ['crimproc', 'evidence', 'tax', 'insolvency', 'family', 'inherit', 'ethics'] },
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
// תוכנית אמיתית להשוואה: תואר ראשון במשפטים, שנתון תשפ״ז, עמ׳ 3–11 ותקצירי הקורסים בעמ׳ 80–87
// [שם, נ״ז, דרישת קדם בשנתון, מקצועות באפליקציה, כיסוי: 2 הנושאים קיימים / 1 חלקי / 0 אין, הערה]
const DEGREE = [
  ['שנה א׳', [['דיני חוזים', 6, '', ['contracts'], 2], ['דיני עונשין', 6, '', ['criminal'], 2], ['דיני חוקה', 6, '', ['constitutional'], 2], ['תורת המשפט', 4, '', ['theory'], 2], ['מבוא למשפט ישראלי', 2, '', ['intro'], 2], ['כתיבה וחשיבה במשפט', 2, '', ['skills'], 1, 'בלי משוב של מרצה'], ['מיומנויות משפטיות א׳', 2, '', ['skills'], 1, 'קורס אחד קצר מול שלושה'], ['אנגלית, מתקדמים ב׳', 2, '', [], 0]]],
  ['שנה ב׳', [['דיני קניין', 6, 'חוזים', ['property'], 2], ['דיני נזיקין', 6, 'חוזים', ['torts'], 2], ['דיני תאגידים', 6, 'חוזים', ['corporate'], 2], ['משפט מנהלי', 4, 'חוקה', ['admin'], 2], ['דיון פלילי', 4, 'עונשין', ['crimproc'], 2, 'באפליקציה בשנה ג׳'], ['משפט בינלאומי פומבי', 4, '', ['intl'], 2], ['מבוא למשפט עברי', 4, '', ['hebrew'], 2], ['אתיקה מקצועית', 2, '', ['ethics'], 2, 'באפליקציה בשנה ג׳'], ['מיומנויות משפטיות ב׳', 2, 'מיומנויות א׳', ['skills'], 1], ['כתיבה אקדמית', 2, 'כתיבה וחשיבה במשפט', ['skills'], 1, 'שיעור אחד, בלי הגשת עבודה']]],
  ['שנה ג׳', [['דיון אזרחי', 6, 'חוזים, נזיקין, קניין', ['civil', 'jurisdiction'], 2, 'באפליקציה בשנה ב׳'], ['דיני משפחה וירושה', 5, '', ['family', 'inherit'], 2], ['דיני ראיות', 4, 'עונשין', ['evidence'], 2], ['דיני עבודה', 4, 'חוזים', ['labor'], 2, 'באפליקציה בשנה ב׳'], ['מבוא לדיני מיסים', 4, '', ['tax'], 2], ['היבטים פרוצדורליים של המשפט הפרטי', 1, '', ['insolvency'], 2, 'הקורס עוסק בהוצאה לפועל'], ['משפט בינלאומי פרטי', 2, '', ['jurisdiction', 'intl'], 1, 'רק סמכות בינלאומית ומבוא לברירת דין'], ['מבוא לקניין רוחני', 2, '', ['corporate'], 1, 'שני שיעורים בתוך תאגידים'], ['מיומנויות משפטיות ג׳', 2, 'מיומנויות ב׳', ['skills'], 1]]],
  ['שנה ד׳', [['סדר דין אזרחי מהלכה למעשה', 3, 'דיון אזרחי', ['civil', 'barprep'], 2], ['ההליך הפלילי מהלכה למעשה', 3, 'דיון פלילי', ['crimproc', 'barprep'], 1, 'בלי התנסות מעשית'], ['ניסוח כתבי טענות', 2, '', ['skills', 'barprep'], 1, 'יש מטלות כתיבה, אין משוב'], ['דין מהותי מהלכה למעשה', 2, '', ['barprep'], 2]]],
];
// הרכב החלק בבחינה: [{ s, w, ok }], ok מסנן את השאלות ששייכות לחלק הזה
const examMix = p => SUBJECTS.filter(s => s.part === p || (p === 'B' && s.wb)).map(s => { const b = q => !!s.rb && q.refs.length > 0 && q.refs.every(r => s.rb.test(r)); return { s, w: p === 'B' ? s.wb || s.w : s.w, ok: q => p === 'B' ? !s.wb || b(q) : !b(q) }; });
if (typeof module !== 'undefined') { module.exports = SUBJECTS; module.exports.PROGRAM = PROGRAM; module.exports.examMix = examMix; Object.assign(module.exports, { PREREQ, MAP, DEGREE }); }
