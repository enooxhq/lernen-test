// KI-Qualitätsvergleich. Nur mit unpersönlichen Beispielblättern benutzen.
// Aufruf:  node ki-test/run.mjs --mock                                  (ohne Netz, prüft nur Auswertung)
//          node ki-test/run.mjs --dry --blatt wasser (sendet nichts)
// Live nur mit Freigabe, explizitem Anbieter und Modell. Schlüssel nur in Umgebungsvariablen.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import * as M from '../js/make.js';
import {pruefeKarte,pruefeFrage,pruefe,zitatDa} from '../js/pruefen.js';
import {lernsaetze} from '../js/saetze.js';
const D=path.dirname(fileURLToPath(import.meta.url)),arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?null:(process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true)};
const prov=arg('provider')||'offline',model=arg('model')||'nicht gewählt';
const BL=typeof arg('blatt')==='string'?arg('blatt'):'blut',BD=`${D}/blaetter/${BL}`;if(!fs.existsSync(BD+'/text.json')){console.error('Blatt nicht gefunden: '+BL+' (vorhanden: '+fs.readdirSync(D+'/blaetter').join(', ')+')');process.exit(1)}
const blatt=JSON.parse(fs.readFileSync(BD+'/text.json','utf8')),seiten=blatt.seiten;
const bilder=seiten.map((_,i)=>fs.readFileSync(`${BD}/seite${i+1}.jpg`).toString('base64'));
const prompt=fs.readFileSync(D+'/prompt.txt','utf8'),PROMPT=prompt,BILDER=bilder;
const norm=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function kosten(i,o){return null} // Preise vor freigegebenem Live-Test prüfen
async function frage(prompt=PROMPT,bilder=BILDER){
 if(prov==='openai'){const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+process.env.OPENAI_API_KEY},body:JSON.stringify({model,input:[{role:'user',content:[{type:'input_text',text:prompt},...bilder.map(b=>({type:'input_image',image_url:'data:image/jpeg;base64,'+b}))]}],text:{format:{type:'json_object'}}})});
  const j=await r.json();if(!r.ok)throw new Error(JSON.stringify(j).slice(0,400));
  return{text:j.output.flatMap(o=>o.content||[]).map(c=>c.text||'').join(''),ein:j.usage?.input_tokens,aus:j.usage?.output_tokens}}
 if(prov==='anthropic'){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model,max_tokens:8000,temperature:0.2,messages:[{role:'user',content:[...bilder.map(b=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b}})),{type:'text',text:prompt}]}]})});
  const j=await r.json();if(!r.ok)throw new Error(JSON.stringify(j).slice(0,400));
  return{text:j.content.map(c=>c.text||'').join(''),ein:j.usage?.input_tokens,aus:j.usage?.output_tokens}}
 throw new Error('Unbekannter Anbieter: '+prov)}
// Prüfung gegen den Originaltext. Ein richtiges Zitat reicht NICHT: die Antwort selbst muss vom Zitat getragen werden.
// 1) Zitat steht wörtlich auf der genannten Seite  2) Zahlen der Antwort stehen im Zitat  3) die Inhaltswörter der Antwort stehen (mindestens 80 %) im Zitat oder in der Frage
// 4) Quiz: keine falsche Antwort darf ebenfalls vom Zitat getragen werden (sonst mehrdeutig)  5) Verneinung darf nicht kippen
const STOPP=new Set('und oder aber auch wird werden wurde sind ist war hat haben kann können dass sich eine einer einem einen eines dieser diese dieses dem den der die das des von mit für auf aus bei nach über unter nicht noch nur wie wer was wann wo warum sie ihr ihre ihrem ihren sein seine man dann dort hier viele etwa'.split(' '));
const woerter=t=>norm(t).split(' ').filter(w=>w.length>=4&&!STOPP.has(w)&&!/^\d+$/.test(w));
const ZAHLW={ein:1,eins:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12,hundert:100,tausend:1000};
const zahlen=t=>{const n=norm(t).split(' '),r=new Set();for(const w of n){if(/^\d+$/.test(w))r.add(+w);else if(ZAHLW[w])r.add(ZAHLW[w])}return r};
const traegt=(a,pool)=>{const ws=woerter(a);if(!ws.length)return{ok:true,anteil:1,fehlt:[]};const pw=norm(pool).split(' '),fehlt=ws.filter(w=>{const st=w.slice(0,Math.max(4,w.length-3));return!pw.some(p=>p.startsWith(st)||(p.length>=5&&w.startsWith(p.slice(0,Math.max(4,p.length-3)))))});return{ok:(ws.length-fehlt.length)/ws.length>=0.8,anteil:(ws.length-fehlt.length)/ws.length,fehlt}};
const VERN=/\b(nicht|kein|keine|keinen|keinem|niemals|nie|ohne)\b/;
function pruefen(e,text){
 const pg=Number(e.seite),z=String(e.zitat||'').trim();
 if(!Number.isInteger(pg)||pg<1||pg>seiten.length)return'Seite fehlt';
 if(!zitatDa(z,seiten[pg-1]))return'Zitat nicht auf genannter Seite';
 const S=lernsaetze(seiten[pg-1]);
 let r;
 if(e.art==='Quiz'){
  const op=e.optionen||[];
  if(!Array.isArray(op)||op.length<2||!Number.isInteger(e.richtig)||e.richtig<0||e.richtig>=op.length)return'Quiz ohne gültige richtige Option';
  if(new Set(op.map(norm)).size!==op.length)return'Doppelte Antworten';
  r=pruefeFrage({frage:e.q,richtig:text,falsch:op.filter((_,k)=>k!==e.richtig),quelle:z},S);
 }else r=pruefeKarte({frage:e.q,antwort:text,quelle:z},S);
 return r.s==='belegt'?null:(r.g||r.s);
}
function warnung(e,text){const w=[];if(VERN.test(norm(e.zitat||''))!==VERN.test(norm(text)))w.push('Verneinung im Zitat und in der Antwort unterschiedlich');if(/___|…|\.\.\./.test(e.frage||'')||/^ergänze/i.test(e.frage||''))w.push('Lückentext');if(norm(e.frage||'').split(' ').length<4)w.push('Frage sehr kurz');return w}
// Hörlektion: jeder Satz muss vom Blatt getragen werden (Inhaltswörter), sonst Warnung; Länge wird gemeldet
const URTEIL={},GRUND={};
function hoerpruefen(t){if(!t||t.length<60)return{woerter:0,saetze:0,ungedeckt:[]};const S=lernsaetze(seiten.join('\n\n')),ss=M.sentences(M.punkt(t)),un=ss.filter(x=>pruefe(x,S).s!=='belegt');return{woerter:t.split(/\s+/).length,saetze:ss.length,ungedeckt:un}}
function auswerten(erg,quelle){
 const alle=[...(erg.karten||[]).map(k=>({art:'Karte',q:k.frage,a:k.antwort,...k})),...(erg.quiz||[]).map(k=>({art:'Quiz',q:k.frage,a:(k.optionen||[])[k.richtig]||'',...k})),...(erg.offene_fragen||[]).map(k=>({art:'Offen',q:k.frage,a:k.antwort,...k}))];
 const res=alle.map(e=>({...e,fehler:pruefen(e,e.a)||(URTEIL[e.art+'|'+e.q]===false?'KI-Gegenprüfung: Antwort vom Zitat nicht getragen ('+(GRUND[e.art+'|'+e.q]||'')+')':null),warn:warnung(e,e.a)}));const ok=res.filter(r=>!r.fehler);
 // Vollständigkeit: wie viele Aussagen des Blatts werden von mindestens einer geprüften Karte belegt?
 const sents=M.sentences(M.punkt(seiten.join('\n'))).map(s=>({s,...M.satzArt(s)})).filter(x=>x.art==='info'&&/[.!]$/.test(x.s)&&x.s.length>14&&M.sauber(x.s)).map(x=>norm(x.s));
 const karten=ok.filter(r=>r.art==='Karte').map(r=>norm(r.zitat+' '+r.a)),gedeckt=sents.filter(s=>karten.some(k=>k.includes(s.split(' ').slice(-4).join(' '))||s.includes(norm(k).slice(0,30)))).length;
 return{quelle,anzahl:res.length,karten:res.filter(r=>r.art==='Karte').length,quiz:res.filter(r=>r.art==='Quiz').length,offen:res.filter(r=>r.art==='Offen').length,geprueft:ok.length,verworfen:res.filter(r=>r.fehler).map(r=>`${r.q} → ${r.fehler}`),warnungen:res.filter(r=>!r.fehler&&r.warn.length).map(r=>`${r.q} → ${r.warn.join('; ')}`),luecken:res.filter(r=>r.art==='Karte'&&r.warn.includes('Lückentext')).length,hoer:hoerpruefen(erg.hoerlektion),aussagen:sents.length,gedeckt,res}}
function regelbasiert(){const r=M.makeItems(seiten.join('\n\n'),'Natur und Technik');
 const res=r.items.filter(i=>i.type!=='task').map(i=>({art:i.type==='card'?'Karte':'Quiz',q:i.q,a:i.a,zitat:(i.ex||'').replace(/^.*?„|“.*$/g,''),seite:i.pg||0,fehler:null}));
 const sents=M.sentences(M.punkt(seiten.join('\n'))).map(s=>({s,...M.satzArt(s)})).filter(x=>x.art==='info'&&/[.!]$/.test(x.s)&&x.s.length>14&&M.sauber(x.s)).map(x=>norm(x.s));
 const k=res.filter(r=>r.art==='Karte').map(r=>norm(r.zitat+' '+r.a)),g=sents.filter(s=>k.some(x=>x.includes(s.split(' ').slice(-4).join(' '))||s.includes(x.slice(0,30)))).length;
 return{quelle:'Bisherige Methode (Regeln, ohne KI)',anzahl:res.length,karten:res.filter(r=>r.art==='Karte').length,quiz:res.filter(r=>r.art==='Quiz').length,offen:0,geprueft:null,verworfen:[],warnungen:[],luecken:res.filter(r=>r.art==='Karte'&&/^Ergänze|___|…/.test(r.q)).length,hoer:{woerter:0,saetze:0,ungedeckt:[]},aussagen:sents.length,gedeckt:g,res}}
const MOCK={titel:'Das Blut',fach:'Natur und Technik',zusammenfassung:['Blut besteht aus Plasma und Zellen.'],karten:[
 {frage:'Woraus besteht Blut?',antwort:'Aus Blutplasma und Blutzellen.',zitat:'Blut besteht aus Blutplasma und Blutzellen',seite:1}, // soll bestehen
 {frage:'Welche Aufgabe haben die roten Blutkörperchen?',antwort:'Sie transportieren Sauerstoff.',zitat:'Die roten Blutkörperchen transportieren Sauerstoff',seite:1}, // soll bestehen
 {frage:'Welche Aufgabe haben die roten Blutkörperchen?',antwort:'Sie bekämpfen Krankheitserreger.',zitat:'Die roten Blutkörperchen transportieren Sauerstoff',seite:1}, // RICHTIGES Zitat, FALSCHE Antwort → muss verworfen werden
 {frage:'Wie viel Blut hat ein Erwachsener?',antwort:'Etwa fünf Liter.',zitat:'Ein Erwachsener hat etwa fünf Liter Blut',seite:3}, // soll bestehen
 {frage:'Wie viel Blut hat ein Erwachsener?',antwort:'Etwa sechs Liter.',zitat:'Ein Erwachsener hat etwa fünf Liter Blut',seite:3}, // richtiges Zitat, falsche Zahl → verwerfen
 {frage:'Wie heißt das Organ, das Blut pumpt, und wie schwer ist es?',antwort:'Das Herz, es wiegt 300 Gramm.',zitat:'Das Herz wiegt dreihundert Gramm',seite:3}], // erfunden → verwerfen
 quiz:[{frage:'Wie viel Blut wird bei einer Blutspende entnommen?',optionen:['500 Milliliter','5 Liter','50 Milliliter'],richtig:0,erklaerung:'Das steht auf Seite 2.',zitat:'Bei einer Blutspende werden etwa 500 Milliliter Blut entnommen',seite:2}, // soll bestehen
 {frage:'Was transportieren die roten Blutkörperchen?',optionen:['Sauerstoff','Sauerstoff im Blut','Kohlendioxid'],richtig:0,erklaerung:'x',zitat:'Die roten Blutkörperchen transportieren Sauerstoff',seite:1}, // zwei Optionen vom Zitat gedeckt → mehrdeutig
 {frage:'Was bekämpfen die weißen Blutkörperchen?',optionen:['Sauerstoff','Krankheitserreger','Zucker'],richtig:0,erklaerung:'x',zitat:'Die weißen Blutkörperchen bekämpfen Krankheitserreger',seite:1}], // richtiges Zitat, falsch markierte Option → verwerfen
 offene_fragen:[],hoerlektion:'Blut besteht aus Blutplasma und Blutzellen. Die roten Blutkörperchen transportieren Sauerstoff. Das Herz wiegt dreihundert Gramm und pumpt das Blut durch den Körper. Ein Erwachsener hat etwa fünf Liter Blut.',fehlende_loesungen:[]};
const dry=arg('dry'),mock=arg('mock');
if(mock&&BL!=='blut'){console.error('Die Mock-Antwort gehört zum Blatt blut.');process.exit(1)}
const eingabeTok=bilder.length*1500+Math.round(prompt.length/3.5);
if(dry){const k=kosten(eingabeTok,4000+(prov==='gemini'&&/flash(?!-lite)/.test(model)?2000:0));console.log(`TROCKENLAUF: ${prov}/${model}, ${bilder.length} Seiten, geschätzt ${eingabeTok} Eingabe-Token, 4000 Ausgabe-Token → ca. ${k==null?'? (Preis unbekannt)':k.toFixed(4)+' $'}. Es wurde NICHTS gesendet.`);process.exit(0)}
let erg,info={};
if(mock){erg=MOCK;info={quelle:'MOCK (erfundene Beispielantwort, KEIN echtes Modell, nur Test der Auswertung)'}}
else{if(prov==='gemini'){console.error('Gemini ist für diese Lern-App nicht vorgesehen. Wähle einen zulässigen Anbieter nach Prüfung.');process.exit(1)}if(arg('live')!==true){console.error('Echte API-Aufrufe erst nach Freigabe mit --live starten.');process.exit(1)}if(!['openai','anthropic'].includes(prov)||typeof arg('model')!=='string'){console.error('Live-Test benötigt explizit --provider openai oder anthropic und --model MODELLKENNUNG.');process.exit(1)}const key={openai:'OPENAI_API_KEY',anthropic:'ANTHROPIC_API_KEY'}[prov];if(!process.env[key]){console.error(`Umgebungsvariable ${key} fehlt. Siehe ki-test/README.md.`);process.exit(1)}
 const t0=Date.now(),a=await frage();let txt=a.text.trim().replace(/^```json\s*|```$/g,'');try{erg=JSON.parse(txt)}catch(e){console.error('Antwort ist kein gültiges JSON:\n'+txt.slice(0,500));process.exit(2)}
 info={quelle:`${prov}/${model}`,sekunden:((Date.now()-t0)/1000).toFixed(1),ein:a.ein,aus:a.aus,kosten:kosten(a.ein,a.aus)}}
if(arg('verify-ai')&&!mock){ // zweiter, reiner Textaufruf: unabhängige Gegenprüfung "folgt die Antwort aus dem Zitat?" (kostet ein paar Cent-Bruchteile zusätzlich)
 const liste=[...(erg.karten||[]).map(k=>['Karte',k.frage,k.antwort,k.zitat]),...(erg.quiz||[]).map(k=>['Quiz',k.frage,(k.optionen||[])[k.richtig]||'',k.zitat])];
 const p='Prüfe streng. Zu jedem Eintrag steht eine Frage, eine behauptete Antwort und ein Zitat aus einem Arbeitsblatt. Entscheide NUR anhand des Zitats, ob die Antwort die Frage richtig beantwortet UND vom Zitat getragen wird. Wenn die Antwort etwas behauptet, das nicht im Zitat steht, oder dem Zitat widerspricht, ist ok=false. Antworte nur mit JSON: {"urteile":[{"nr":1,"ok":true,"grund":"kurz"}]}\n\n'+liste.map((l,i)=>`${i+1}. Frage: ${l[1]}\nAntwort: ${l[2]}\nZitat: ${l[3]}`).join('\n\n');
 const v=await frage(p,[]);try{for(const u of JSON.parse(v.text.trim().replace(/^```json\s*|```$/g,'')).urteile){const l=liste[u.nr-1];if(l){URTEIL[l[0]+'|'+l[1]]=!!u.ok;GRUND[l[0]+'|'+l[1]]=u.grund}}}catch(e){console.error('Gegenprüfung nicht lesbar, übersprungen')}
 info.ein+=v.ein||0;info.aus+=v.aus||0;info.kosten=kosten(info.ein,info.aus)}
const KI=auswerten(erg,info.quelle),RB=regelbasiert();
const zeile=x=>`| ${x.quelle} | ${x.karten} (davon Lückentext ${x.luecken}) | ${x.quiz} | ${x.offen} | ${x.geprueft===null?'nicht geprüft':x.geprueft+'/'+x.anzahl} | ${x.gedeckt}/${x.aussagen} |`;
let md=`# Vergleich ${blatt.blatt}\n\n| Methode | Karten | Quiz | Offene Fragen | Inhalt geprüft | Aussagen des Blatts als Karte |\n| --- | --- | --- | --- | --- | --- |\n${zeile(RB)}\n${zeile(KI)}\n\n`;
if(info.ein)md+=`Verbrauch: ${info.ein} Token ein, ${info.aus} Token aus, ${info.sekunden} s, Kosten ca. ${info.kosten==null?'?':info.kosten.toFixed(4)+' $'}.\n\n`;
if(KI.verworfen.length)md+=`## Von der Quellenprüfung verworfen\n${KI.verworfen.map(x=>'- '+x).join('\n')}\n\n`;
if(KI.warnungen.length)md+=`## Warnungen (nicht verworfen, bitte ansehen)\n${KI.warnungen.map(x=>'- '+x).join('\n')}\n\n`;
md+=`## Hörlektion\n${KI.hoer.woerter} Wörter, ${KI.hoer.saetze} Sätze; nicht vom Blatt gedeckte Sätze: ${KI.hoer.ungedeckt.length}${KI.hoer.ungedeckt.length?'\n'+KI.hoer.ungedeckt.map(x=>'- '+x).join('\n'):''}\n\n`;
if(erg.fehlende_loesungen?.length)md+=`## Fehlende Lösungen (vom Modell gemeldet)\n${erg.fehlende_loesungen.map(x=>'- '+x).join('\n')}\n\n`;
md+=`## Karten und Fragen im Vergleich\n### ${RB.quelle}\n${RB.res.map(r=>`- [${r.art}] ${r.q} → ${r.a}`).join('\n')}\n\n### ${KI.quelle}\n${KI.res.map(r=>`- [${r.art}] ${r.q} → ${r.a}  (Seite ${r.seite}${r.fehler?' · VERWORFEN: '+r.fehler:''})`).join('\n')}\n`;
const name=((mock?'mock':`${prov}-${model}`)+'-'+BL).replace(/[^\w.-]+/g,'_');fs.mkdirSync(D+'/ergebnisse',{recursive:true});
fs.writeFileSync(`${D}/ergebnisse/${name}.json`,JSON.stringify({info,erg},null,1));fs.writeFileSync(`${D}/ergebnisse/${name}.md`,md);console.log(md.split('\n## ')[0]);console.log('Gespeichert: ki-test/ergebnisse/'+name+'.md')
