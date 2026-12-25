// part: 'C' = דין מהותי, 'B' = דין דיוני. w = משקל יחסי בהרכבת בחינה (הערכה לימודית, לא נתון רשמי)
// part: 'D' = קורס תואר שאינו בבחינות המדומות, 'X' = יחידת התעמקות
// part: 'I' = יסודות למתחילים, אינו נכלל בבחינות המדומות
const SUBJECTS = [
  { id: 'intro', name: 'יסודות למתחילים', part: 'I', w: 0 },
  { id: 'contracts', name: 'דיני חוזים', part: 'C', w: 8 },
  { id: 'torts', name: 'דיני נזיקין', part: 'C', w: 6 },
  { id: 'property', name: 'קניין ומיסוי מקרקעין', part: 'C', w: 6 },
  { id: 'inherit', name: 'ירושה', part: 'C', w: 3 },
  { id: 'criminal', name: 'דיני עונשין', part: 'C', w: 6 },
  { id: 'corporate', name: 'תאגידים ומשפט מסחרי', part: 'C', w: 5 },
  { id: 'ethics', name: 'אתיקה ודין משמעתי', part: 'C', w: 4 },
  { id: 'constitutional', name: 'משפט חוקתי ומינהלי', part: 'C', w: 2 },
  { id: 'jurisdiction', name: 'סמכויות בתי המשפט', part: 'B', w: 7 },
  { id: 'civil', name: 'סדר דין אזרחי', part: 'B', w: 10 },
  { id: 'crimproc', name: 'סדר דין פלילי', part: 'B', w: 8 },
  { id: 'evidence', name: 'דיני ראיות', part: 'B', w: 6 },
  { id: 'insolvency', name: 'חדלות פירעון והוצאה לפועל', part: 'B', w: 6 },
  { id: 'family', name: 'משפחה', part: 'B', w: 3 },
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
];
// סדר הלימוד: תואר לפי שנים, יחידות התעמקות, ואז הכנה לבחינות הלשכה
const PROGRAM = [
  { name: 'שנה א׳', sub: 'השפה, הזכויות והיסודות', s: ['intro', 'skills', 'constitutional', 'contracts', 'torts', 'criminal', 'theory', 'hebrew'] },
  { name: 'שנה ב׳', sub: 'המדינה, הרכוש והעבודה', s: ['admin', 'property', 'jurisdiction', 'civil', 'corporate', 'labor', 'welfare', 'intl'] },
  { name: 'שנה ג׳', sub: 'ההליך, הכסף והמקצוע', s: ['crimproc', 'evidence', 'tax', 'insolvency', 'family', 'inherit', 'ethics'] },
  { name: 'התעמקות', sub: 'מדינה, חברות, כלכלה וחברה', s: ['xstate', 'xmarket', 'xfirm', 'xreg', 'xmoney', 'xsociety'] },
];
if (typeof module !== 'undefined') { module.exports = SUBJECTS; module.exports.PROGRAM = PROGRAM; }
