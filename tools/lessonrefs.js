// מדפיס טענות משיעורים וכרטיסיות לצד הסעיף המצוטט. מדלג על סעיפים שכבר הוצגו בשאלות.
const fs=require('fs'),P=require('../js/parse.js');const L={};
const law=id=>L[id]??=JSON.parse(fs.readFileSync(__dirname+'/../laws/'+id+'.json'));
const max=+process.argv[3]||230;
for(const s of process.argv[2].split(',')){const d=P.parseSubject(s,fs.readFileSync(__dirname+'/../data/'+s+'.txt','utf8'));
const seen=new Set(d.questions.flatMap(q=>q.refs.map(String)));console.log('##',s);
const show=(txt,refs)=>{const n=refs.map(String).filter(r=>!seen.has(r));if(!n.length)return;console.log('• '+txt.replace(/\[[a-z]+:[^\]]+\]/g,'').trim());
for(const r of n){seen.add(r);const[i,k]=r.split(':');const x=law(i).items.find(a=>a.n===k);console.log('   '+r+' '+(x?x.p.map(p=>p[1]+p[2]).join(' ').slice(0,max):'MISSING'))}};
for(const l of d.lessons)for(const b of l.body.split('\n')){const refs=[...b.matchAll(/\[([a-z]+:[^\]]+)\]/g)].map(m=>m[1]);show(b,refs)}
for(const c of d.cards)show(c.f+' | '+c.b,c.refs||[])}
