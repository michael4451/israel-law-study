// יוצר את sw.js עם רשימת כל קובצי האפליקציה וטביעת תוכן לכל קובץ. להריץ אחרי כל שינוי.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..');
const shell = ['index.html', 'manifest.webmanifest', 'css/app.css', 'js/theme.js', 'js/parse.js', 'js/subjects.js', 'js/store.js', 'js/laws.js', 'js/app.js', ...fs.readdirSync(R + '/icons').map(f => 'icons/' + f), ...fs.readdirSync(R + '/data').map(f => 'data/' + f), 'laws/index.json'];
const laws = fs.readdirSync(R + '/laws').filter(f => f !== 'index.json').map(f => 'laws/' + f);
// הטביעה מתעלמת מסוג סוף השורה, כדי להתאים גם ל-checkout ב-Windows
const h = f => { let b = fs.readFileSync(path.join(R, f)); if (!/\.png$/.test(f)) b = Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n')); return crypto.createHash('sha1').update(b).digest('hex').slice(0, 10); };
const map = l => Object.fromEntries(l.map(f => [f, h(f)]));
const S = map(shell), L = map(laws), id = crypto.createHash('sha1').update(JSON.stringify([S, L])).digest('hex').slice(0, 6);
// התאריך מתחלף רק כשהתוכן השתנה
const old = fs.existsSync(R + '/sw.js') && fs.readFileSync(R + '/sw.js', 'utf8').match(/VERSION = '(.*? · (\w+))'/), ver = old?.[2] === id ? old[1] : new Date().toLocaleDateString('he-IL') + ' · ' + id;
fs.writeFileSync(R + '/sw.js', `// נוצר אוטומטית בידי tools/build-sw.js
const VERSION = '${ver}';
const SHELL = ${JSON.stringify(S)};
const LAWS = ${JSON.stringify(L)};
${fs.readFileSync(__dirname + '/sw-body.js', 'utf8')}`);
console.log(shell.length + laws.length, 'קבצים');
