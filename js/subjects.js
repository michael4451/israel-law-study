// part: 'C' = דין מהותי, 'B' = דין דיוני. w = משקל יחסי בהרכבת בחינה (הערכה לימודית, לא נתון רשמי)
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
];
if (typeof module !== 'undefined') module.exports = SUBJECTS;
