// Vergleich: App (ohne KI) gegen Gemini, auf denselben erfundenen Testblättern.
// Der Schlüssel kommt nur aus der Umgebung dieses einen Laufs und wird nirgends gespeichert.
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const HIER=import.meta.dirname,J=f=>import(pathToFileURL(path.join(HIER,'../../js',f)).href);
const {pruefe,pruefeFrage}=await J('pruefen.js'),{lernsaetze,satzArt}=await J('make.js'),{ganzerSatz}=await J('zeilen.js'),{BLAETTER}=await import('./blaetter.mjs');
const KEY=(process.env.GEMINI_API_KEY||'').trim(),BASIS=process.env.GEMINI_BASIS||'https://generativelanguage.googleapis.com',WUNSCH=(process.env.GEMINI_MODELLE||'gemini-3.8-flash,gemini-3.5-flash-lite').split(',');
const MAX=20;let anfragen=0;const warte=ms=>new Promise(r=>setTimeout(r,ms));
const liste=(o,n)=>({type:'array',items:{type:'object',properties:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v])),required:Object.keys(o)},minItems:n[0],maxItems:n[1]}),T={type:'string'};
const SCHEMA={type:'object',properties:{text:T,fach:T,thema:T,zusammenfassung:{type:'array',items:T,minItems:3,maxItems:6},karten:liste({frage:T,antwort:T,aussage:T,quelle:T},[4,8]),quiz:liste({frage:T,richtig:T,falsch:{type:'array',items:T,minItems:2,maxItems:2},aussage:T,quelle:T,erklaerung:T},[5,8])},required:['text','fach','thema','zusammenfassung','karten','quiz']};
const AUFTRAG=`Du bekommst das Foto eines Arbeitsblatts (9. Klasse, Bayern). Erstelle daraus Lernmaterial in sehr einfacher Sprache.
Regeln:
- "text": der ganze Text vom Blatt, wörtlich.
- Nutze nur Inhalte vom Blatt. Arbeitsanweisungen (zum Beispiel "Lies den Text") gehören nicht ins Lernmaterial.
- "aussage": ein vollständiger wahrer Satz, der die richtige Antwort wörtlich enthält.
- "quelle": der genaue Satz vom Blatt, der das belegt, wörtlich.
- "falsch": zwei Antworten, die zum Thema passen, aber nach dem Blatt eindeutig falsch sind.`;
let alt=false; // ältere Schreibweise der Ausgabevorgabe, falls nötig
async function frage(modell,b){
 for(let v=0;v<3;v++){if(++anfragen>MAX)throw Error('Obergrenze von 20 Anfragen erreicht');const t0=Date.now();
  const r=await fetch(`${BASIS}/v1beta/models/${modell}:generateContent`,{method:'POST',headers:{'x-goog-api-key':KEY,'content-type':'application/json'},signal:AbortSignal.timeout(120000),body:JSON.stringify({contents:[{role:'user',parts:[{inlineData:{mimeType:'image/jpeg',data:fs.readFileSync(path.join(HIER,b.bild)).toString('base64')}},{text:AUFTRAG}]}],generationConfig:alt?{responseMimeType:'application/json',responseJsonSchema:SCHEMA}:{responseFormat:{text:{mimeType:'application/json',schema:SCHEMA}}}})});
  const j=await r.json().catch(()=>({}));
  if(r.ok){const x=j.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')||'';return{d:JSON.parse(x.replace(/^```json\s*|```\s*$/g,'')),sek:(Date.now()-t0)/1000,tokens:j.usageMetadata?.totalTokenCount}}
  const m=String(j.error?.message||r.status).replaceAll(KEY,'***');
  if(r.status===400&&!alt&&/responseFormat|response_format|Unknown name/i.test(m)){alt=true;continue}
  if((r.status===503||r.status===429)&&v<2&&!/limit: 0|per day|PerDay/i.test(JSON.stringify(j))){await warte(20000*(v+1));continue}
  throw Object.assign(Error(`${r.status}: ${m.slice(0,240)}`),{status:r.status})}}
const woerter=s=>(s.toLowerCase().match(/[\p{L}\d]+/gu)||[]);
const lesequote=(a,soll)=>{const m=new Map();woerter(a).forEach(w=>m.set(w,(m.get(w)||0)+1));const s=woerter(soll);let n=0;for(const w of s)if(m.get(w)>0){n++;m.set(w,m.get(w)-1)}return n/s.length};
// Beide Seiten werden mit genau denselben Regeln bewertet, gegen den bekannten Originaltext
export function bewerte(d,b){const S=lernsaetze(b.text),rest=[],z={belegt:0,widerspruch:0,unklar:0,unvollstaendig:0,anweisung:0},add=(art,aussage,r)=>{let k=r.s;if(!ganzerSatz(aussage.replace(/[^.!]$/,'$&.')))k='unvollstaendig';if(satzArt(aussage).art!=='info')k='anweisung';z[k]++;if(k!=='belegt')rest.push({art,k,aussage,grund:r.g||''})};
 d.zusammenfassung.forEach(x=>add('Zusammenfassung',x,pruefe(x,S)));d.karten.forEach(k=>add('Karte',k.aussage||k.antwort,pruefe(k.aussage||k.antwort,S,k.quelle||'')));d.quiz.forEach(q=>add('Quiz',q.aussage,pruefeFrage(q,S)));
 const alles=woerter([...d.zusammenfassung,...d.karten.map(k=>k.frage+' '+k.antwort),...d.quiz.map(q=>q.frage+' '+q.richtig+' '+q.aussage)].join(' ')).join(' '),kern=b.kern.filter(k=>k.split('+').every(w=>alles.includes(w.toLowerCase())));
 return{lesen:lesequote(d.text,b.text),anzahl:Object.values(z).reduce((a,x)=>a+x,0),karten:d.karten.length,quiz:d.quiz.length,...z,abdeckung:kern.length/b.kern.length,rest}}
const erg={datum:new Date().toISOString(),hinweis:'Nur erfundene Testblätter, keine Schulunterlagen',seiten:{}};
const lokal=JSON.parse(fs.readFileSync(path.join(HIER,'app-ergebnis.json'),'utf8'));
erg.seiten['App ohne KI']={blaetter:Object.fromEntries(BLAETTER.map(b=>[b.id,{...bewerte(lokal[b.id],b),sek:lokal[b.id].sek}]))};
if(KEY){for(const m of WUNSCH){const s={blaetter:{}};erg.seiten[m]=s;for(const b of BLAETTER){process.stdout.write(`${m}: ${b.titel} ... `);try{const r=await frage(m,b);s.blaetter[b.id]={...bewerte(r.d,b),sek:r.sek,tokens:r.tokens,roh:r.d};console.log('fertig')}catch(e){s.fehler=e.message;console.log('nicht möglich: '+e.message);if([400,401,403,404,429].includes(e.status))break}if(!process.env.GEMINI_BASIS)await warte(7000)}}}
else console.log('Kein Schlüssel angegeben. Nur die App wird bewertet.');
fs.writeFileSync(path.join(HIER,'ergebnis.json'),JSON.stringify(erg,null,1));
const p=x=>Math.round(x*100)+' %',sum=(s,k)=>Object.values(s.blaetter).reduce((a,x)=>a+(x[k]||0),0),mit=(s,k)=>sum(s,k)/Math.max(1,Object.keys(s.blaetter).length);
const e=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const zeilen=Object.entries(erg.seiten).filter(([,s])=>Object.keys(s.blaetter).length).map(([n,s])=>[n,Object.keys(s.blaetter).length,p(mit(s,'lesen')),sum(s,'anzahl'),p(sum(s,'belegt')/sum(s,'anzahl')),sum(s,'widerspruch'),sum(s,'unklar'),sum(s,'unvollstaendig')+sum(s,'anweisung'),p(mit(s,'abdeckung')),mit(s,'sek').toFixed(1)+' s']);
const kopf=['','Blätter','Text richtig gelesen','Inhalte','belegt','falsch','unklar','unbrauchbar','Kernwissen abgedeckt','Zeit je Blatt'];
fs.writeFileSync(path.join(HIER,'ergebnis.html'),`<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Vergleich</title><style>body{font:16px/1.5 system-ui;max-width:1000px;margin:30px auto;padding:0 16px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ccc;padding:8px;text-align:left}</style><h1>App gegen Gemini</h1><p>${erg.hinweis}. „Unklar“ heißt: von Hand prüfen, oft nur umformuliert. Die App übernimmt Sätze wörtlich vom Blatt, deshalb ist ihr „belegt“ fast immer hoch. Wichtig ist auch, wie gut Gemini erklärt: Das zeigen die Antworten in ergebnis.json.</p><table><tr>${kopf.map(k=>`<th>${k}</th>`).join('')}</tr>${zeilen.map(z=>`<tr>${z.map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</table>${Object.entries(erg.seiten).map(([n,s])=>`<h2>${e(n)}</h2>${s.fehler?`<p>Abgebrochen: ${e(s.fehler)}</p>`:''}<ul>${Object.entries(s.blaetter).flatMap(([b,x])=>x.rest.map(r=>`<li>${e(b)}, ${r.art}, <b>${r.k}</b>: ${e(r.aussage)} <i>${e(r.grund)}</i></li>`)).join('')}</ul>`).join('')}</html>`);
console.log('\n'+[kopf,...zeilen].map(z=>z.join(' | ')).join('\n')+`\n\nAnfragen: ${anfragen}. Bericht: ergebnis.html`);
