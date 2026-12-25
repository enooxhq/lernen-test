// Prüft Aussagen gegen das Arbeitsblatt: 'belegt' | 'widerspruch' | 'unklar'. Im Zweifel nie 'belegt'.
import {BANK} from './pruefwissen.js';
import {VERBFORM} from './zeilen.js';
const MEHR=BANK.flat().map(x=>x.w).filter(w=>w.includes(' ')).sort((a,b)=>b.length-a.length);
const LEER=new Set('der die das des dem den ein eine einen einem einer eines ist sind war waren wird werden wurde wurden und auch also dann dabei es er sie sich man so dort hier da dass etwa ungefähr rund circa ca jeweils deshalb darum'.split(' '));
const GEGEN=[['weg','fort','zurück','hin'],['vom','von','zum','zur','ins'],['zu','ab'],['auf','ab'],['steigt','sinkt','fällt'],['steigen','sinken','fallen'],['zunehmen','abnehmen'],['erwärmt','kühlt'],['erwärmen','abkühlen','kühlen'],['warm','kalt'],['warme','kalte'],['wärmer','kälter'],['mehr','weniger'],['größer','kleiner'],['groß','klein'],['hoch','niedrig','tief'],['höher','niedriger','tiefer'],['lang','kurz'],['länger','kürzer'],['vor','nach'],['innen','außen'],['positiv','negativ'],['immer','nie','manchmal','selten'],['viel','wenig'],['viele','wenige'],['alle','keine','einige'],['nimmt','gibt'],['aufnehmen','abgeben'],['schnell','langsam'],['oben','unten'],['links','rechts'],['erste','zweite','letzte'],['ersten','zweiten','letzten'],['gewinnt','verliert'],['gewann','verlor'],['hell','dunkel'],['fest','flüssig','gasförmig'],['leicht','schwer'],['stark','schwach'],['ja','nein'],['erlaubt','verboten'],['aktiv','passiv'],['richtig','falsch'],['mit','ohne'],['nah','weit'],['früher','später'],['anfang','ende'],['nord','süd'],['verdunstet','kondensiert','gefriert'],['schmilzt','erstarrt','gefriert','verdampft'],['wegführen','hinführen'],['eng','frei']];
const NEG=/^(nicht|kein|keine|keinen|keinem|keiner|nie|niemals|weder|nichts)$/;
const ZW={null:0,ein:null,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12};
const stamm=w=>{w=w.toLowerCase();if(/^\p{L}{3,}(en|t)$/u.test(w)&&w.length>=4&&!/(ment|heit|keit|schaft)$/.test(w)){const k=w.replace(/(?:et|en|t)$/,'');if(k.length>=3)w=k;if(w.length<5)return w}if(w.length<5)return w;return w.replace(/(ungen|innen|enen|ern|em|en|er|es|e|n|s)$/,m=>m==='innen'?'in':m==='ungen'?'ung':'')};
const binde=s=>MEHR.reduce((t,w)=>{const k=w.replace(/\.$/,'');return t.includes(k)?t.replaceAll(k,k.replace(/ /g,'-')):t},s);
const tok=s=>(binde(s).replace(/(\d)[.](?=\d{3}\b)/g,'$1').toLowerCase().match(/\d+(?:,\d+)?|[\p{L}]+(?:-[\p{L}]+)*/gu)||[]);
const inhalt=s=>tok(s).filter(w=>!LEER.has(w)&&!NEG.test(w));
const zahlen=s=>tok(s).map(w=>/^\d/.test(w)?w:ZW[w]!=null?String(ZW[w]):null).filter(x=>x!==null);
const neg=s=>tok(s).filter(w=>NEG.test(w)).length%2;
const gross=s=>(s.match(/\p{Lu}[\p{L}-]{2,}/gu)||[]).filter(w=>!LEER.has(w.toLowerCase()));
const gegen=(a,b)=>GEGEN.some(g=>g.includes(a)&&g.includes(b)&&a!==b);
const cap=w=>w.charAt(0).toUpperCase()+w.slice(1);
const GR=BANK.map(g=>g.map(x=>stamm(x.w.replace(/\.$/,'').replace(/ /g,'-'))));
const verwandt=(a,b)=>{a=stamm(a);b=stamm(b);return a!==b&&GR.some(g=>g.includes(a)&&g.includes(b))};
const normal=s=>tok(s).join(' ');
const subj=s=>{const m=s.trim().match(/^(?:(?:Der|Die|Das|Ein|Eine|Den|Alle|Viele)\s+)?(?:\p{Ll}+\s+)?(\p{Lu}[\p{L}-]+)/u);return m&&!/^(Im|In|Am|An|Auf|Aus|Bei|Beim|Vom|Von|Zum|Zur|Durch|Über|Unter|Nach|Vor|Seit|Mit|Ohne|Dabei|Etwa|Nur|Wenn|Weil)$/.test(m[1])?stamm(m[1]):null};
// „nimmt … auf und gibt … ab“: Verb und Rest müssen aus derselben Satzhälfte stammen
const haelften=s=>{const w=s.replace(/[.!]$/,'').split(' '),v=x=>/^\p{Ll}/u.test(x||'')&&VERBFORM.test(x),i=w.findIndex((x,k)=>k>2&&/^(und|aber|oder)$/.test(w[k-1])&&(v(x)||/^(der|die|das|ein|eine)$/.test(x)&&/^\p{Lu}/u.test(w[k+1]||'')&&v(w[k+2])||/^\p{Lu}/u.test(x)&&v(w[k+1])&&w.slice(1,k-1).some(v)));return i<0?null:[w.slice(0,i-1).join(' '),w.slice(i).join(' ')]};
function gemischt(c,s){const h=haelften(s);if(!h)return null;const[a,b]=h.map(x=>inhalt(x)),va=h[0].split(' ').findIndex((x,k)=>k>0&&/^\p{Ll}/u.test(x)&&VERBFORM.test(x));if(va<0)return null;
 const w=h[0].split(' '),vor=/^(Im|In|Am|An|Auf|Aus|Bei|Beim|Vom|Von|Zum|Zur|Durch|Über|Nach|Dabei|Dann|Etwa)$/.test(w[0]);let e=va;if(vor){e=va+1;while(e<w.length&&!/^\p{Lu}/u.test(w[e]))e++}
 const eigen=!(/^\p{Ll}/u.test(h[1].split(' ')[0])&&VERBFORM.test(h[1].split(' ')[0])),teilen=new Set(eigen?[]:inhalt(w.slice(0,vor?e+1:va).join(' ')).map(stamm)),A=a.map(stamm).filter(x=>!teilen.has(x)),B=b.map(stamm),C=inhalt(c).map(stamm);const nA=C.filter(x=>A.includes(x)&&!B.includes(x)),nB=C.filter(x=>B.includes(x)&&!A.includes(x));return nA.length&&nB.length?[nA[0],nB[0]]:null}
function gegenSatz(c,s,zitat){
 if(normal(c)===normal(s))return{s:'belegt',g:'',q:s,d:1};
 const C=inhalt(c),Q=inhalt(s),cs=C.map(stamm),qs=Q.map(stamm),dC=C.filter((w,i)=>!qs.includes(cs[i])),dQ=Q.filter((w,i)=>!cs.includes(qs[i])),deck=(C.length-dC.length)/Math.max(1,C.length),gemein=cs.filter(x=>qs.includes(x)&&x.length>3).length,sc=subj(c),ss=subj(s),gleichS=sc&&ss&&sc===ss;
 const paar=dC.flatMap(a=>dQ.filter(b=>gegen(a,b)).map(b=>[a,b])),fremd=dC.flatMap(a=>dQ.filter(b=>verwandt(a,b)).map(b=>[a,b]));
 const nC=zahlen(c),nQ=zahlen(s),zahl=nC.filter(n=>!nQ.includes(n));
 if(deck>=.55||zitat&&gemein>=2||gleichS&&gemein>=2){
  if(fremd.length&&deck>=.5)return{s:'widerspruch',g:`Auf dem Blatt steht „${fremd[0][1]}“, nicht „${fremd[0][0]}“.`,q:s,d:deck};
  if(paar.length&&(gleichS||deck>=.6))return{s:'widerspruch',g:`Gegenteil: „${paar[0][0]}“ statt „${paar[0][1]}“.`,q:s,d:deck};
  if(neg(c)!==neg(s)&&deck>=.6)return{s:'widerspruch',g:'Verneinung passt nicht.',q:s,d:deck};
  if(zahl.length&&nQ.length&&deck>=.5)return{s:'widerspruch',g:`Zahl ${zahl[0]} steht nicht im Satz.`,q:s,d:deck}}
 if(!dC.length&&neg(c)===neg(s)&&!zahl.length&&C.length){
  // gleiche Wörter, aber vertauschte Rollen?
  const gc=gross(c).map(stamm).filter(x=>qs.includes(x)),gq=gross(s).map(stamm).filter(x=>gc.includes(x));if(sc&&ss&&sc!==ss&&gc.join()!==gq.join())return{s:'unklar',g:'Wörter stimmen, Reihenfolge ist anders.',q:s,d:deck};
  const vor=x=>tok(x).join(' ').match(/\b(vom|zum|zur|ins|aus|von) \p{L}+/gu)||[];if(vor(c).some(v=>!normal(s).includes(v)&&vor(s).some(w=>w.split(' ')[1]===v.split(' ')[1])))return{s:'widerspruch',g:'Richtung passt nicht.',q:s,d:1};
  const mix=gemischt(c,s);if(mix)return{s:'widerspruch',g:'Zwei Satzteile sind vertauscht.',q:s,d:1};
  return{s:'belegt',g:'',q:s,d:deck}}
 return{s:'unklar',g:dC.length?`Nicht belegt: ${dC.slice(0,3).join(', ')}`:'',q:s,d:deck}}
export const zitatDa=(zitat,quelle)=>{const z=normal(zitat);return z.length>8&&` ${normal(quelle)} `.includes(` ${z} `)};
function teil(c,saetze,zitat){let best={s:'unklar',g:'Kein passender Satz auf dem Blatt.',d:0},wider=null;
 const reihe=zitat?[...new Set([zitat,...saetze])]:saetze;
 for(const s of reihe){const r=gegenSatz(c,s,s===zitat);if(r.s==='belegt')return r;if(r.s==='widerspruch'&&(!wider||r.d>wider.d||s===zitat&&r.d>=wider.d-.2))wider=r;if(r.d>best.d)best=r}
 return wider||{...best,s:'unklar'}}
// Nur für einzelne Aussagen (Zusammenfassung). Karten und Quiz immer mit pruefeKarte und pruefeFrage prüfen.
export function pruefe(aussage,saetze,zitat=''){
 if(zitat&&!zitatDa(zitat,saetze.join(' ')))return{s:'unklar',g:'Das Zitat steht nicht auf dem Blatt.',q:zitat};
 const teile=aussage.split(/(?<=[.!])\s+|;\s+|,\s+(?:während|aber)\s+/).map(x=>x.trim()).flatMap(x=>{const h=haelften(x);return h&&!saetze.some(s=>normal(s)===normal(x))?[h[0]+'.',...(VERBFORM.test(h[1].split(' ')[0])&&/^(?:Der|Die|Das)\s+\p{Lu}/u.test(h[0])?[h[0].match(/^(?:Der|Die|Das)\s+[\p{L}-]+/u)[0]+' '+h[1]+'.']:[h[1]+'.'])]:[x]}).filter(x=>inhalt(x).length);if(!teile.length)return{s:'unklar',g:'Leere Aussage.'};
 // Bezug auflösen: „Er …“ gehört zum Satz davor
 let v='';const r=teile.map(t=>{const m=t.match(/^(Er|Sie|Es)\s/);if(m&&!v&&!saetze.some(s=>normal(s)===normal(t)))return{s:'unklar',g:'Unklar, wer oder was gemeint ist.'};const x=m&&v?t.replace(/^(Er|Sie|Es)/,v):t;const u=t.match(/^((?:Der|Die|Das)\s+\p{Lu}[\p{L}-]+)/u);if(u)v=u[1];return teil(x,saetze,zitat)});
 return r.find(x=>x.s==='widerspruch')||r.find(x=>x.s==='unklar')||r[0]}
/* ---------- Geprüft wird, was die Schülerin sieht: Frage UND Antwort. Ein Zusatzfeld „aussage“ zählt nie als Beleg. ---------- */
const FRAGEWORT=new Set('wer was wen wem wessen wann wo wohin woher warum weshalb wieso wozu wofür womit wodurch worin worauf worüber woraus wovon wie welche welcher welches welchen welchem viel viele oft grad wobei womit nenne nennt erkläre beschreibe stimmt'.split(' '));
const ALLG=new Set('heißt heißen bedeutet bedeuten gemeint begriff wort passt weißt du weiß man fachbegriff erklärung unterschied zwischen aufgabe funktion kann können gefäße gefäß adern ader stoff gas ding dinge person mann frau politiker ereignis prozent zahl jahr name blatt text laut fehlt richtig genau eigentlich über mir dir sie zustand organ teil bezeichnet nennt beschreibt versteht unter beispiel wichtig vorgang prozess wasserart form'.split(' '));
const TUN=/^(macht|machen|tut|tun|passiert|passieren|geschieht)$/;
// „macht“ zählt nur bei „Was macht X?“ nicht mit. Bei „Wer macht die Gesetze?“ ist es wichtig.
const offenF=f=>/^Was (macht|machen|tut|tun|passiert|passieren|geschieht)\b/i.test(f.trim());
const kern=s=>inhalt(s).filter(w=>!FRAGEWORT.has(w)&&!ALLG.has(w)&&!(offenF(s)&&TUN.test(w)));
const VOLL=a=>{const w=a.trim().split(/\s+/);return w.length>=3&&w.slice(1).some(x=>/^\p{Ll}/u.test(x)&&VERBFORM.test(x.replace(/[.,!]/g,''))&&!/^(einen|einem|seinen|ihren|meisten|ersten|zweiten|letzten|kleinen|großen|beiden|festen|flüssigen|anderen|vielen|allen)$/.test(x))&&/^\p{Lu}/u.test(w[0])};
const satzEnde=s=>/[.!]$/.test(s.trim())?s.trim():s.trim()+'.';
// Aus Frage und Antwort wird die Behauptung, die beim Lernen hängen bleibt
export function behauptung(frage,antwort){
 const a=String(antwort).trim().replace(/[.!]$/,'');let f=String(frage).trim();
 if(/_{3,}|\.{3,}|…/.test(f)&&!/\?$/.test(f.replace(/^[^?]*\?\s*/,'')))return satzEnde(f.replace(/^[^?]*\?\s*/,'').replace(/_{3,}|\.{3,}|…/,a).replace(/[„“"]/g,''));
 f=f.replace(/[?]/g,' ').replace(/[„“”"]/g,' ');
 const m=f.trim().match(/^(?:Welche[rs]?|Was für ein[e]?)\s+(?:\p{L}+\s+)??(?:\p{Lu}[\p{L}-]*\s+)?(\p{Ll}+)\s+(.*)$/u)||f.trim().match(/^(?:Wer|Was)\s+(\p{Ll}+)\s+(.*)$/u);
 const ist=f.trim().match(/^(?:Was|Wer) (ist|sind|war|waren) (.+)$/u);if(ist)return satzEnde(`${cap(ist[2].trim())} ${ist[1]} ${a}`);
 const rest=x=>x.split(/\s+/).filter(w=>{const k=w.toLowerCase().replace(/[^\p{L}\d-]/gu,'');return k&&!FRAGEWORT.has(k)&&!ALLG.has(k)&&!(offenF(frage)&&TUN.test(k))}).join(' ');
 if(m&&VERBFORM.test(m[1]))return satzEnde(`${a} ${rest(m[1]+' '+m[2])}`.replace(/\s+/g,' '));
 return satzEnde(`${rest(f)} ${a}`.replace(/\s+/g,' ').trim())}
const beleg=(t,S,z)=>pruefe(t,S,z);
export function pruefeAntwort(frage,antwort,saetze,zitat=''){
 frage=String(frage||'').trim();antwort=String(antwort||'').trim();if(!frage||!antwort)return{s:'unklar',g:'Frage oder Antwort fehlt.'};
 if(zitat&&!zitatDa(zitat,saetze.join(' ')))return{s:'unklar',g:'Das Zitat steht nicht auf dem Blatt.',q:zitat};
 const tf=frage.match(/^Stimmt das\?\s*[„"](.+?)[“"]?$/);if(tf){const r=beleg(tf[1],saetze,''),ja=/^(ja|stimmt|richtig|wahr)/i.test(antwort)&&!/nicht/i.test(antwort);return r.s==='unklar'?r:(r.s==='belegt')===ja?{...r,s:'belegt',g:''}:{...r,s:'widerspruch',g:'Ja und Nein sind vertauscht.'}}
 frage=frage.replace(/\bpasst zu\b/,'passt').replace(/^(Wie) (lange|oft|hoch|groß|weit|alt|schnell|schwer)\b/i,'$1');const fk=kern(frage),luecke=/_{3,}/.test(frage);
 if(!luecke){const f0=inhalt(frage).map(stamm),a0=inhalt(antwort).map(stamm);if(a0.length&&a0.every(x=>f0.includes(x)))return{s:'unklar',g:'Die Antwort steht schon in der Frage.'}}
 if(!/_{3,}/.test(frage)&&VOLL(antwort)){
  // Antwort ist ein ganzer Satz: Er muss stimmen UND zur Frage passen
  const u=frage.replace(/[„“”"]/g,'').match(/\b((?:der|die|das|den|dem)\s+)?((?:\p{Ll}+(?:e|en)\s+)?\p{Lu}[\p{L}-]{2,})/gu)?.filter(x=>!/^(Was|Wer|Wie|Wo|Wann|Warum|Wofür|Woraus|Welche[rs]?|Wohin|Woher|Wozu|Erkläre|Nenne)$/.test(x.trim())&&!ALLG.has(x.trim().toLowerCase()))||[];
  const voll=/^(Er|Sie|Es)\s/.test(antwort)&&u.length?cap(u[0].trim().replace(/^den /,'der '))+antwort.replace(/^(Er|Sie|Es)/,''):antwort,r=beleg(satzEnde(voll),saetze,'');if(r.s!=='belegt')return r;
  const orte=satzEnde(voll).split(/(?<=[.!])\s+/).map(t=>beleg(t,saetze,'')).filter(x=>x.s==='belegt').map(x=>x.q),E=inhalt(orte.join(' ')),es=E.map(stamm),offen=fk.filter(w=>!es.includes(stamm(w)));
  for(const w of offen)for(const e of E)if((verwandt(w,e)||gegen(w,e))&&!fk.some(k=>stamm(k)===stamm(e)))return{s:'widerspruch',g:`Die Frage meint „${w}“, die Antwort handelt von „${e}“.`,q:orte[0]};
  if(offen.length)return{s:'unklar',g:`Antwort stimmt, passt aber nicht sicher zur Frage (${offen.slice(0,2).join(', ')}).`,q:orte[0]};
  // Mehrere Begriffe in der Frage dürfen nicht auf verschiedene Sätze verteilt sein, außer bei Vergleichen
  if(!/unterschied|vergleich| und /i.test(frage)&&fk.length>1&&!orte.some(o=>{const x=inhalt(o).map(stamm);return fk.every(w=>x.includes(stamm(w)))}))return{s:'unklar',g:'Frage und Antwort gehören zu verschiedenen Sätzen.',q:orte[0]};
  return r}
 if(!fk.length&&!/_{3,}/.test(frage))return{s:'unklar',g:'Aus der Frage geht nicht hervor, was gemeint ist.'};
 if(!inhalt(antwort).length)return{s:'unklar',g:'Leere Antwort.'};
 // Bei Objektfragen mit wörtlichem Satz ist der Subjekt-Verb-Objekt-Abgleich eindeutig.
 // Die tatsächliche Antwort muss in genau dieser Position stehen; niemals das Feld "aussage" verwenden.
 const kurzA=antwort.replace(/[.!]$/,'');
 const wortfolge=frage.match(/^Was (\p{Ll}+) ((?:(?:der|die|das|ein|eine) )?(?:(?:\p{Ll}+ )?\p{Lu}[\p{L}-]+))\?$/u);
 const richtung=frage.match(/^In welche Richtung (\p{Ll}+) ((?:(?:der|die|das) )?\p{Lu}[\p{L}-]+) (.+?)\?$/u);
 const kandidaten=[];
 if(wortfolge&&VERBFORM.test(wortfolge[1]))kandidaten.push(`${wortfolge[2]} ${wortfolge[1]} ${kurzA}`);
 if(richtung&&VERBFORM.test(richtung[1]))kandidaten.push(`${richtung[2]} ${richtung[1]} ${richtung[3]} ${kurzA}`);
 const exakt=saetze.find(t=>kandidaten.some(k=>normal(k)===normal(t))&&(!zitat||normal(zitat).includes(normal(t))));
 if(exakt)return{s:'belegt',g:'',q:exakt,d:1};
 const r=beleg(behauptung(frage,antwort),saetze,zitat);if(r.s!=='unklar'||luecke)return r;
 // „Was geben Pflanzen ab?“: Die Pflanzen sind das Subjekt, die Antwort ist das Objekt
 const m=frage.match(/^(?:Was|Wen|Wem|Welche[nmrs]?(?: \p{Lu}[\p{L}-]*)?) (\p{Ll}+) ((?:(?:der|die|das) )?\p{Lu}[\p{L}-]+)(.*?)\??$/u);
 if(m&&VERBFORM.test(m[1])){const u=stamm(m[2].split(' ').at(-1)),S2=saetze.filter(x=>subj(x)===u);if(S2.length){const t=beleg(satzEnde(`${cap(m[2])} ${m[1]} ${antwort.replace(/[.!]$/,'')}${m[3]}`),S2,'');if(t.s==='belegt')return t}}
 return r}
export const pruefeKarte=(k,saetze)=>pruefeAntwort(k.frage,k.antwort,saetze,k.quelle||'');
// Auswahlfrage: richtige Antwort belegt, keine falsche darf auch stimmen
export function pruefeFrage({frage,richtig,falsch=[],quelle=''},saetze){
 const r=pruefeAntwort(frage,richtig,saetze,quelle);if(r.s!=='belegt')return r;
 if(falsch.some(f=>normal(String(f))===normal(String(richtig))))return{s:'widerspruch',g:'Richtige und falsche Antwort sind gleich.',q:r.q};
 const korrekt=normal(String(richtig));
 if(korrekt.length>2&&falsch.some(f=>(' '+normal(String(f))+' ').includes(' '+korrekt+' ')||normal(String(f)).length>2&&(' '+korrekt+' ').includes(' '+normal(String(f))+' ')))return{s:'unklar',g:'Eine Antwortmöglichkeit enthält bereits die richtige Antwort oder umgekehrt.',q:r.q};
 for(const f of falsch)if(!/^Stimmt das/.test(frage)&&pruefeAntwort(frage,f,saetze,'').s==='belegt')return{s:'widerspruch',g:`„${f}“ wäre auch richtig.`,q:r.q};
 return r}
// Nur Belegtes kommt in die App. Alles andere mit Grund zurück.
export function filtere({karten=[],quiz=[]},saetze){const weg=[],g=(x,r)=>r.s==='belegt'||(weg.push({...x,status:r.s,grund:r.g}),false);return{karten:karten.filter(k=>g(k,pruefeKarte(k,saetze))),quiz:quiz.filter(q=>g(q,pruefeFrage(q,saetze))),weg}}
