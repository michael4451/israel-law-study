module.exports = `
contracts|חוק החוזים (חלק כללי)|contracts
remedies|חוק החוזים (תרופות בשל הפרת חוזה)|contracts
standard|חוק החוזים האחידים|contracts
sale|חוק המכר|contracts
saleapt|חוק המכר (דירות)|contracts
saleaptsec|חוק המכר (דירות) (הבטחת השקעות של רוכשי דירות)|contracts
gift|חוק המתנה|contracts
lease|חוק השכירות והשאילה|contracts
contractor|חוק חוזה קבלנות|contracts
agency|חוק השליחות|contracts
guarantee|חוק הערבות|contracts
assign|חוק המחאת חיובים|contracts
unjust|חוק עשיית עושר ולא במשפט|contracts
consumer|חוק הגנת הצרכן|contracts
bailees|חוק השומרים|contracts
insurance|חוק חוזה הביטוח|contracts
torts|פקודת הנזיקין|torts
road|חוק פיצויים לנפגעי תאונות דרכים|torts
products|חוק האחריות למוצרים פגומים|torts
defamation|חוק איסור לשון הרע|torts
privacy|חוק הגנת הפרטיות|torts
relief|חוק לתיקון דיני הנזיקין האזרחיים (הטבת נזקי גוף)|torts
limitation|חוק ההתיישנות|torts
land|חוק המקרקעין|property
movable|חוק המיטלטלין|property
pledge|חוק המשכון|property
inherit|חוק הירושה|property
tenants|חוק הגנת הדייר|property
landtax|חוק מיסוי מקרקעין (שבח ורכישה)|property
inheritreg|תקנות הירושה|property
penal|חוק העונשין|criminal
youth|חוק הנוער (שפיטה, ענישה ודרכי טיפול)|criminal
companies|חוק החברות|corporate
companiesord|פקודת החברות|corporate
securities|חוק ניירות ערך|corporate
bills|פקודת השטרות|corporate
competition|חוק התחרות הכלכלית|corporate
commtorts|חוק עוולות מסחריות|corporate
copyright|חוק זכות יוצרים|corporate
insolvency|חוק חדלות פירעון ושיקום כלכלי|insolvency
execution|חוק ההוצאה לפועל|insolvency
bar|חוק לשכת עורכי הדין|ethics
ethics|כללי לשכת עורכי הדין (אתיקה מקצועית)|ethics
bldignity|חוק-יסוד: כבוד האדם וחירותו|constitutional
bloccupation|חוק-יסוד: חופש העיסוק|constitutional
bljudiciary|חוק-יסוד: השפיטה|constitutional
blknesset|חוק-יסוד: הכנסת|constitutional
blgov|חוק-יסוד: הממשלה|constitutional
blpresident|חוק-יסוד: נשיא המדינה|constitutional
bllands|חוק-יסוד: מקרקעי ישראל|constitutional
blnation|חוק-יסוד: ישראל – מדינת הלאום של העם היהודי|constitutional
foundations|חוק יסודות המשפט|constitutional
admin|פקודת סדרי השלטון והמשפט|constitutional
interpret|חוק הפרשנות|constitutional
interpretord|פקודת הפרשנות|constitutional
civreg|תקנות סדר הדין האזרחי|civil
courts|חוק בתי המשפט|civil
admincourts|חוק בתי משפט לענינים מינהליים|civil
arbitration|חוק הבוררות|civil
classaction|חוק תובענות ייצוגיות|civil
foreign|חוק אכיפת פסקי-חוץ|civil
labor|חוק בית הדין לעבודה|civil
contempt|פקודת בזיון בית המשפט|civil
legalaid|חוק הסיוע המשפטי|civil
crimproc|חוק סדר הדין הפלילי|crimproc
arrests|חוק סדר הדין הפלילי (סמכויות אכיפה – מעצרים)|crimproc
bodysearch|חוק סדר הדין הפלילי (סמכויות אכיפה – חיפוש בגוף ונטילת אמצעי זיהוי)|crimproc
searchord|פקודת סדר הדין הפלילי (מעצר וחיפוש)|crimproc
interrog|חוק סדר הדין הפלילי (חקירת חשודים)|crimproc
victims|חוק זכויות נפגעי עבירה|crimproc
wiretap|חוק האזנת סתר|crimproc
defender|חוק הסניגוריה הציבורית|crimproc
crimrecord|חוק המידע הפלילי ותקנת השבים|crimproc
evidence|פקודת הראיות|evidence
witness|חוק לתיקון סדרי הדין (חקירת עדים)|evidence
childev|חוק לתיקון דיני הראיות (הגנת ילדים)|evidence
famcourt|חוק בית המשפט לעניני משפחה|family
famsettle|חוק להסדר התדיינויות בסכסוכי משפחה|family
rabbinical|חוק שיפוט בתי דין רבניים (נישואין וגירושין)|family
spouses|חוק יחסי ממון בין בני זוג|family
capacity|חוק הכשרות המשפטית והאפוטרופסות|family
violence|חוק למניעת אלימות במשפחה|family
famreg|תקנות בית המשפט לענייני משפחה (סדרי דין)|family
`.trim().split('\n').map(l => l.split('|'));
