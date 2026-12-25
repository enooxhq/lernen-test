// Macht aus Arbeitsblatt-Text Lerninhalte. Läuft komplett auf dem Gerät.
import {uid,shuffle,de} from './util.js';
import {BANK,gleiche,VORNAMEN,GLOSSAR} from './wissen.js';
import {verbinde,lueckeOk,ganzerSatz} from './zeilen.js';
import {sentences,satzArt,lernsaetze} from './saetze.js';
import {pruefeKarte,pruefeFrage,pruefe} from './pruefen.js';
export {sentences,satzArt,lernsaetze};
const SUBJ={
Mathe:'gleichung prozent bruch brüche dreieck rechteck kreis umfang fläche volumen berechne rechne zinsen wurzel funktion winkel dreisatz term zahl zahlen summe diagramm maßstab cm² pythagoras potenz',
Deutsch:'nomen verb adjektiv satz komma rechtschreibung gedicht erörterung zeitform präteritum perfekt satzglied subjekt prädikat objekt aufsatz inhaltsangabe ballade fabel metapher argument wortart grammatik kurzgeschichte',
Englisch:'the and you are is have what this that with write read answer complete sentences english words simple past present translate fill vocabulary unit',
'Natur und Technik':'atom molekül strom spannung widerstand zelle photosynthese energie kraft säure stoff element reaktion organ blut pflanze tier magnet ökosystem chemie physik biologie nerven gene dna herz kreislauf lunge magen darm arterien venen zellkern atome atomkern protonen elektronen laugen ampere volt aggregatzustände verdauung muskel knochen wasser wasserkreislauf wasserdampf verdunstung verdunstet kondensiert niederschlag grundwasser',
'Politik und Geschichte':'demokratie krieg weimarer grundgesetz bundestag wahl kaiser revolution hitler ddr brd europa reich politik geschichte partei verfassung nationalsozialismus klima bevölkerung kontinent',
Pädagogik:'kind kinder erziehung bindung entwicklung spiel eingewöhnung motorik beobachtung pädagogik bezugsperson kita krippe förderung bildungsplan kindergarten freispiel',
'Pflege und Gesundheit':'hygiene wickeln ernährung krankheit pflege säugling infektion hände desinfektion zähne schlaf fieber impfung nahrung vitamine',
'Recht und Beruf':'aufsichtspflicht schweigepflicht datenschutz gesetz recht ausbildung arbeitsvertrag kindeswohl team eltern beruf',
Religion:'gott jesus bibel kirche glaube islam gebet religion ethik',
'Wirtschaft und Beruf':'betrieb unternehmen markt angebot nachfrage lohn bewerbung kosten gewinn haushalt'};
export function guessSubject(text,allowed){
 const w=text.toLowerCase().match(/[a-zäöüß²]+/g)||[],set=new Map();w.forEach(x=>set.set(x,(set.get(x)||0)+1));
 let best=allowed[0],bs=0;
 for(const s in SUBJ){if(!allowed.includes(s))continue;let n=0;for(const k of SUBJ[s].split(' ')){if(set.has(k))n+=Math.min(3,set.get(k));else if(k.length>5&&w.some(x=>x.includes(k)))n+=1}
  if(s==='Englisch')n=n/w.length>.12?n*1.5:n*.15;
  if(s==='Mathe')n+=Math.min(6,(text.match(/\d\s*[+\-−·:x*=]\s*\d/g)||[]).length);
  if(n>bs){bs=n;best=s}}
 if(bs<2&&allowed.includes('Sonstiges'))best='Sonstiges';
 return{subject:best,sure:bs>=2}}
export function cleanText(t){
 return t.replace(/\r/g,'').replace(/(\p{Lu}\p{Ll}+ )([Il1|]{2,3})(?=\.)/gu,(m,a,b)=>/^\d+$/.test(b)?m:a+'I'.repeat(b.length)).replace(/[|¦]/g,'').replace(/(\p{Ll})[-­]\n\s*(\p{Ll})/gu,'$1$2').replace(/[ \t]+/g,' ')
 .split('\n').map(l=>l.trim().replace(/\s+[;:,'`~°»«]$/,'')).filter(l=>!/^(name|datum|klasse|date|class)\b\s*[:.]?\s*(_+|\.{3,}|$|(datum|klasse|date|class)\b)/i.test(l)).filter(l=>!l||/\d.*[=%]|[=%].*\d/.test(l)||(l.match(/[\p{L}\d]/gu)||[]).length>=Math.max(2,l.length*.45)).join('\n').replace(/\n{3,}/g,'\n\n').replace(/([^\n]{32,}[^\n.!?:;])\n\n(?=[\p{L}\d])/gu,(m,a)=>/(^|\n)?\s*([a-h]\)|\d+[.)])\s/.test(a.slice(0,4))?m:a+'\n').trim()}
const head=l=>l.length<=60&&!/[.;,]$/.test(l)&&/\p{L}{3}/u.test(l)&&!/^(name|datum|klasse|date|class)\b/i.test(l);
export function guessTitle(t){const ls=t.split('\n').map(l=>l.trim()).filter(Boolean);
 const h=ls.slice(0,6).find(l=>head(l)&&!/[=?]/.test(l))||ls.find(l=>/\p{L}{3}/u.test(l))||'Arbeitsblatt';
 return h.replace(/^(arbeitsblatt|ab)\s*(nr\.?)?\s*\d*\s*[:\-–]\s*/i,'').replace(/^[\d.)•\-–\s]+/,'').slice(0,60)||'Arbeitsblatt'}
const STOP=new Set('aber alle allem allen aller alles auch beim beide dabei damit dann dass deine denn dessen diese diesem diesen dieser dieses doch dort durch eine einem einen einer eines etwa haben hatte hier ihre ihrem ihren immer jede jedem jeden jeder kann keine können mehr meist muss nach nicht noch oder ohne sehr seine sich sind sein über unter viele vielen vom weil wenn werden wird wurde wurden zum zur zwischen anderen andere heißt nennt bedeutet beispiel aufgabe seite text arbeitsblatt name datum klasse folgende folgenden menschen leute dinge ende jahr jahre tag teil hälfte hälften'.split(' '));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>/^(Der|Die|Das|Ein|Eine|Den|Dem|Im|Am|In|An|Auf|Bei|Beim|Nach|Vor|Seit|Mit|Für|Durch|Zum|Zur|Viele|Alle|Sicher|Unsicher)\b/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s;
const rx=k=>new RegExp(`(^|[^\\p{L}])${k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?=[^\\p{L}]|$)`,'u');
function keywords(sents){const f=new Map();
 for(const s of sents)s.split(/\s+/).forEach((x,i)=>{const c=x.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'');if(c.length<4||STOP.has(c.toLowerCase())||!/^\p{Lu}/u.test(c))return;f.set(c,(f.get(c)||0)+(i?2:1)+(c.length>8?1:0)+(gleiche(c).length?2:0))});
 return f}
// Satzanfang: Wer oder was? + Verb
const VERB=/^(ist|sind|war|waren|hat|haben|wird|werden|wurde|wurden|kann|können|gibt|geben|führt|führen|bringt|bringen|besteht|bestehen|sorgt|sorgen|liegt|liegen|entsteht|entstehen|dient|dienen|macht|machen|zeigt|zeigen|braucht|brauchen|enthält|enthalten|schützt|schützen|bildet|bilden|nimmt|nehmen|bewegt|bewegen|liefert|liefern|heißt|heißen|\p{Ll}{3,}(t|en|te|ten))$/u;
function subjekt(s){const w=s.replace(/[.!]$/,'').split(' ');let k=0;if(/^(Der|Die|Das|Ein|Eine|Viele|Alle)$/.test(w[0]))k=1;
 while(k<Math.min(5,w.length)&&/^(\p{Ll}+(e|er|en|es)|\p{Lu}[\p{Ll}-]+(ende|bundene|ere|ige|liche|ische)|Sicher|Unsicher|Junge|Kleine|Große)$/u.test(w[k])&&!/^(wurde|werde|habe|hatte)$/.test(w[k]))k++;
 if(/^(Ein|Eine)$/.test(w[0])||!/^\p{Lu}[\p{L}-]{2,}$/u.test(w[k]||'')||!VERB.test(w[k+1]||'')||/^(Am|Im|In|Bei|Beim|Nach|Vor|Seit|Unter|Als|Wenn|Weil|Durch|Mit|Aus|Zum|Zur|Es|Er|Sie|Wir|Man|Dabei|Dadurch|Dort|Hier)$/.test(w[0]))return null;
 return{t:w.slice(0,k+1).join(' '),kern:w[k],verb:w[k+1],rest:w.slice(k+2).join(' ')}}
// „Es schlägt …“ → „Das Herz schlägt …“
function beziehe(list){let last=null;return list.map(s=>{const m=s.match(/^(Er|Sie|Es) (\p{Ll}+)/u);if(m&&last){const a={Er:'Der',Sie:'Die',Es:'Das'}[m[1]];if(last.startsWith(a+' ')&&VERB.test(m[2])&&!/^(gibt|gab|ist wichtig|war einmal)$/.test(m[2]))return s.replace(m[1],last)}const u=subjekt(s),inv=s.match(/^(?:In|Im|Am|Bei|Beim|Nach|Vor|Seit) (?:der |dem |den )?[^,.;]{2,45}? (?:\p{Ll}{3,}(?:t|en)|ist|sind) ((?:der|die|das) \p{Lu}[\p{L}-]+)(?: [a-zäöü]+)?[.!]$/u);last=u?u.t:inv?cap(inv[1]):null;return s})}
// Lange Sätze teilen: „…, der das Blut pumpt.“ → „… Er pumpt das Blut.“
export function kuerzer(s){const m=s.match(/^(.*\b(ein|eine) (?:\p{Ll}+ )?\p{Lu}[\p{L}-]+), (der|die|das) ([^,]+) (\p{Ll}+)\.$/u);
 if(!m||/^(ich|du|er|sie|es|wir|man|ihr|der|die|den)\b/.test(m[4])&&m[3]!=='der'||/^(man|ich|wir|du|er|sie|es)\b/.test(m[4])||/^(ab|an|auf|aus|ein|mit|nach|vor|weg|zu|zurück|los|fest|her|hin|weiter)/.test(m[5])||(m[2]==='eine')!==(m[3]==='die'))return s;
 return`${m[1]}. ${{der:'Er',die:'Sie',das:'Es'}[m[3]]} ${m[5]} ${m[4]}.`}
const rx2=k=>new RegExp(`(^|[^\\p{L}])${k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}`,'iu');
const zahlen=(v,alle)=>{const o=new Set(alle.filter(x=>x!==v));if(v>=1000&&v<=2100){for(const d of shuffle([-14,-9,-5,5,9,14]))o.add(v+d);return[...o].filter(x=>x>=1000&&x<=2026).slice(0,2)}return shuffle([v*2,v>=20?v-10:v+2,v>=20?v+30:v+5]).filter(x=>x!==v&&x>0).slice(0,2)};
const WORT=['zwei','drei','vier','fünf','sechs','sieben','acht'];
let TEXTW=new Set();
function falsche(wort,satz,vor,nur){const o=[];for(const g of gleiche(wort)){const me=g.find(x=>x.w===wort);for(const x of g){if(!TEXTW.has(x.w))continue;if(x.w===wort||rx(x.w).test(satz)||o.includes(x.w))continue;if(vor&&me.a!==x.a)continue;o.push(x.w)}}
 return shuffle(o).sort((a,b)=>(nur.has(b)?1:0)-(nur.has(a)?1:0)).slice(0,2)}

// Zeilen ohne Schlusspunkt, die wie ein Satz aussehen (Aufzählungen), bekommen einen Punkt. Überschriften bleiben unverändert.
const NICHTVERB=/^(und|oder|aber|durch|unter|ohne|nach|bevor|bei|dann|wenn|weil|dass|eines|einer|einem|einen|diese|dieser|jeder|jedes|alle|beim|sowie|ihre|ihren|seine|seinen)$/;
export function punkt(t){return verbinde(t).split('\n').map(l=>{const b=l.trim().replace(/^([•*–-]|\d+[.)])\s*/,''),w=b.split(/\s+/).filter(Boolean);
 if(!b||w.length<3||b.length>200||/[.!?:;,]$/.test(b)||/\s[-–—=]\s|→|:|_{2,}/.test(b)||/^(name|datum|klasse|aufgabe|übung)\b/i.test(b))return l;
 const verb=w.slice(1).some(x=>/^\p{Ll}{4,}$/u.test(x)&&/(?:t|en|st|te|ten|ern|eln)$/.test(x)&&!NICHTVERB.test(x)&&!STOP.has(x))||VERB.test(w.slice(1).find(x=>/^\p{Ll}/u.test(x))||'');
 return verb?l.replace(/\s*$/,'.'):l}).join('\n')}
// Erkennt Zeichensalat aus schlechter Texterkennung (Zahlen mitten im Wort, Sonderzeichen, zerhackte Wörter)
const KURZ=new Set('es er im in am an zu so ob um da ab ja du wo je ca zb dh ihr wir sie ist'.split(' '));
export function sauber(s){const w=s.split(/\s+/).filter(Boolean);if(!w.length)return false;
 const bad=w.filter(t=>/\p{L}\d|\d\p{L}|\p{L}[!#$%&*@§|<>]\p{L}/u.test(t)||(/^\p{Ll}{1,2}[.,;:!?]?$/u.test(t)&&!KURZ.has(t.toLowerCase().replace(/[.,;:!?]/g,'')))).length;
 return bad/w.length<0.12}
// Falsche Antworten nur, wenn sie zur Frage passen: gleiche Frageart, gleiche Antwortform, passendes Geschlecht
const artFrage=q=>(q.match(/^(In welche Richtung|Wie viel Prozent|Wie nennt|Wie heiß|Wie viele|Als was|Was passiert|Was entsteht|Was ist|Was sind|Was bedeutet|Woraus|Wofür|Warum|Wer|Wann|Wohin|Wo|Wie|Was)/)||['?'])[0];
const artAntwort=a=>{const w=a.replace(/[.]$/,'').split(' ');return/\d/.test(a)?'zahl':/^(Vom|Von|Zum|Zur)$/.test(w[0])?'richtung':/^(Aus|Als|Dass|Weil|Dann|In|Im|Bei|Mit|Durch)$/.test(w[0])?w[0]:/,| und | oder /.test(a)?'liste':/\s(?:zum|zur|vom|zurück|weg|hin)\b/u.test(a)?'weg':w.length<=2?'wort':'gruppe'};
const DET='der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|im|zum|zur|vom|am|beim|ins';
const GEN={der:'mfp',die:'fp',das:'n',den:'mp',dem:'mn',des:'mn',ein:'mn',eine:'f',einen:'m',einem:'mn',einer:'f',eines:'mn',im:'mn',zum:'mn',zur:'f',vom:'mn',am:'mn',beim:'mn',ins:'n'};
const vorWort=(t,w)=>[...t.matchAll(new RegExp(`(\\p{L}+)?[\\s„(]+(\\p{L}+)?\\s*(?<!\\p{L})${w}(?=[^\\p{L}]|$)`,'gu'))].map(m=>{const n=(m[2]||'').toLowerCase(),v=(m[1]||'').toLowerCase(),d=new RegExp(`^(${DET})$`);return d.test(n)?n:/^\p{Ll}+(e|en|er|es|em)$/u.test(m[2]||'')&&d.test(v)?v:''});
// Geschlecht aus dem Blatt ablesen; ohne sicheren Hinweis: null
const genus=(t,w)=>{if(/(ung|heit|keit|schaft|ion|tät)$/.test(w))return'f';let g=null;for(const d of vorWort(t,w)){if(!d)continue;const x=new Set(GEN[d]);g=g?new Set([...g].filter(y=>x.has(y))):x}return g&&g.size?[...g].sort().join(''):null};
const stammGleich=(a,b)=>{a=a.toLowerCase();b=b.toLowerCase();const n=Math.min(a.length,b.length,5);return a.slice(0,n)===b.slice(0,n)};
function passend(wort,satz,text,kand){const vor=(satz.match(new RegExp(`(\\p{L}+)\\s+${wort}(?=[^\\p{L}]|$)`,'u'))||[])[1]||'',mitDet=new RegExp(`^(${DET})$`,'i').test(vor)||/^\p{Ll}+(e|en|er|es|em)$/u.test(vor)&&!/^(über|unter|oder|aber)$/.test(vor),g=genus(text,wort),mz=/(en|er|e|s)$/;
 return kand.filter(k=>{if(k===wort||stammGleich(k,wort)||VORNAMEN.test(k)||/^(Erst|Zweit|Dritt|Letzt|Sicher|Unsicher|Prozent)/.test(k)||kand.some(z=>z!==k&&k===z+'s'))return false;
  if(new RegExp(`${k}\\s+\\p{Lu}`,'u').test(text)&&!genus(text,k))return false;const h=genus(text,k);
  if(/^ein/i.test(vor)&&(h||'').includes('p')&&/(en|e|er)$/.test(k)&&!/(ie|ung)$/.test(k))return false;
  if(mitDet)return!!g&&!!h&&(g===h||g.length===1&&h.includes(g)&&h.length<3||h.length===1&&g.includes(h)&&g.length<3);
  return vorWort(text,k).some(d=>!d)&&mz.test(k)===mz.test(wort)})}
export function makeItems(text,subject){
 text=punkt(text);TEXTW=new Set(text.match(/\p{L}+/gu)||[]);
 const id=uid(),items=[],roh=sentences(text.split('\n').filter(l=>!/^\s*[\p{L} '’\/]{2,30}\s(?:[-–—=]|→)\s[\p{L}„][^.!?]{1,50}$/u.test(l)).join('\n')).map(s=>({s,...satzArt(s)}));
 let imTeil=false;const lines=text.split('\n').map(l=>l.trim());
 const denk=roh.filter(x=>x.art==='denk').map(x=>x.s),info=beziehe(roh.filter(x=>x.art==='info'&&ganzerSatz(x.s)&&x.s.length>14&&x.s.length<320&&/\p{L}{4}/u.test(x.s)&&!x.s.includes('__')&&sauber(x.s)).map(x=>x.s.replace(/^[A-ZÄÖÜ][^.:!?]{2,45}? (?=(Der|Die|Das|Unter|Im|In|Am|Nach) \p{L}+ [^.]*\.$)/u,m=>/[a-zäöü]\s$/.test(m)&&m.trim().split(' ').length<=1?'':m)));
 const kw=keywords(info),alleW=new Set([...kw.keys()]),src=s=>`Auf deinem Blatt steht: „${s}“`;
 const schlecht=o=>!/^Ergänze den Satz/.test(o.q)&&(/\b(damals|danach|anschließend|dort|dabei|dadurch|deshalb|deswegen|außerdem)\b/i.test(o.q)||/(?:fehlt|fehlen)\? (?:(?:Er|Sie|Es|Dies|Dieser|Diese|Dieses|Dort|Dabei|Damit|Dann|Sein|Seine|Ihr|Ihre)\b|\p{Ll})/u.test(o.q)||(/_____/.test(o.q)&&/=|\d\s*[+·:]\s*\d/.test(o.q)));
 const add=o=>{if(/_____/.test(o.q)&&!lueckeOk(o.q.replace(/^[^?:]+[?:]\s*/,'')))return;if(!schlecht(o)&&items.length<90&&!items.some(i=>i.q===o.q&&i.type===o.type))items.push({id:`${id}-${items.length}`,...o})};
 // 1) Begriffe mit Erklärung: „Fest: …“, „house - Haus“
 const pairs=[];
 for(const l0 of lines){const l=l0.replace(/^([•*–-]|\d+[.)])\s*/,''),m=l.match(/^([\p{L}][\p{L} '’()\/.-]{1,40}?)\s*(?:\s[-–—]\s|=|:|→)\s*([\p{L}„(][^=]{1,140})$/u);
  if(m&&!/_{2,}|\?$/.test(l)&&satzArt(l).art==='info'&&!/^(aufgabe|tipp|hinweis|merke|achtung|beispiel|lösung|thema|unit|text|zum beispiel|material|wichtig|info|quelle)\b/i.test(m[1])&&satzArt(m[2]).art==='info'&&m[1].split(' ').length<=4)pairs.push([m[1].trim(),m[2].trim().replace(/[.;,]$/,'')])}
 const vocab=pairs.length>=3&&pairs.filter(p=>p[1].split(' ').length<=4).length>pairs.length*.6,eng=subject==='Englisch';
 const art=b=>/^(der|die|das|ein|eine) /.test(b)?'n':/en$/.test(b)&&/^\p{Ll}/u.test(b)?'v':/^\p{Lu}/u.test(b)?'n':'x';
 for(const[a,b]of pairs){
  const rest=pairs.filter(p=>p[1]!==b&&p[0]!==a),nah=shuffle(rest).sort((x,y)=>(art(y[1])===art(b))-(art(x[1])===art(b))).slice(0,2);
  const neu=eng&&/^\p{Ll}/u.test(b);
  add({type:'card',q:vocab?(eng&&!neu?`Was heißt „${a}“?`:`Was gehört zu „${a}“?`):`Was bedeutet „${a}“?`,a:cap2(b,vocab),ex:`${a}: ${b}`});
  if(nah.length===2){add({type:'mc',q:vocab?(eng&&!neu?`Was bedeutet „${a}“?`:`Was passt zu „${a}“?`):`Welche Erklärung passt zu „${a}“?`,a:b,opts:[b,...nah.map(x=>x[1])],ex:`${a}: ${b}`});
   if(!vocab)add({type:'mc',q:`Welcher Begriff ist gemeint? „${b}“`,a,opts:[a,...nah.map(x=>x[0])],ex:`${a}: ${b}`})}
  if(eng&&vocab&&a.split(' ').length<=2)add({type:'input',q:neu?`Was gehört zu „${b}“? Schreibe es auf.`:`Schreibe auf Englisch: ${b}`,a,alt:[a,a.replace(/^to /,''),...a.split('/').map(x=>x.trim())],ex:`${b} = ${a}`})}
 function cap2(b,v){return v?b:cap(b)+'.'}
 // 2) Erklärungen aus Sätzen
 const defs=[];
 for(const s of info){let m;
  if(m=s.match(/^(?:Unter|Als)\s+(.{3,45}?)\s+(?:versteht|bezeichnet)\s+man\s+(.{8,})[.]$/u))defs.push([m[1],m[2],s]);
  else if(m=s.match(/^(\p{Lu}[\p{L}-]{4,})\s+(?:bedeutet|heißt),?\s+(?:dass\s+)?(.{8,})[.]$/u))defs.push([m[1],m[2],s]);
  else if((m=s.match(/^((?:Der|Die|Das|Ein|Eine)\s+)?(\p{Lu}[\p{L}-]{3,}(?:\s\p{Lu}[\p{L}-]+)?)\s+(ist|sind)\s+((?:ein|eine|der|die|das|alle|kleine|große)\s.{8,})[.]$/u))&&!STOP.has(m[2].toLowerCase()))defs.push([((m[1]||'')+m[2]).trim(),m[4],s,m[3]]);
  else if(m=s.match(/^(.{8,120}?)\s+(?:nennt man)\s+(?:auch\s+)?(\p{Lu}[\p{L}-]{3,})[.]$/u))defs.push([m[2],m[1],s])}
 for(const[a,b,s,v]of defs){add({type:'card',q:v?`Was ${v} ${low(a)}?`:`Was bedeutet „${a}“?`,a:cap(b)+'.',ex:src(s)});
  const g=gleiche(a.replace(/^(Der|Die|Das|Ein|Eine) /,''));if(g.length){const kern=a.replace(/^(Der|Die|Das|Ein|Eine) /,''),f=falsche(kern,s,true,alleW);if(f.length===2)add({type:'mc',q:`Welcher Begriff ist gemeint? „${cap(b)}.“`,a:kern,opts:[kern,...f],ex:src(s)})}
  if(defs.length>=3){const o=shuffle(defs.filter(d=>d[0]!==a)).slice(0,2).map(d=>d[1]);add({type:'mc',q:v?`Was ${v} ${low(a)}?`:`Was bedeutet „${a}“?`,a:b,opts:[b,...o],ex:src(s)})}}
 // 3) Echte W-Fragen
 const jahre=[...new Set((text.match(/\b1[0-9]\d\d\b|\b20[0-2]\d\b/g)||[]).map(Number))];
 const mcJahr=(q,j,s)=>{const f=zahlen(+j,jahre);if(f.length===2)add({type:'mc',q,a:String(j),opts:[String(j),...f.map(String)],ex:src(s)})};
 const benutzt=new Set();
 for(const s of info){let m;const kurz=s.replace(/[.!]$/,'');
  if(m=kurz.match(/^(?:Im Jahre? |Im Sommer |Im Winter )?(\d{4}) (\p{Ll}+) (.+)$/u)){const r=m[3].split(/ und |, /)[0];mcJahr(`Wann ${m[2]} ${r}?`,m[1],s);benutzt.add(s)}
  else if(m=kurz.match(/^((?:Am|Im|In) [^,]*?\b(\d{4})) (\p{Ll}+) (\p{Lu}\p{L}+(?: (?:von )?\p{Lu}[\p{L}.]+)+) (.+)$/u)){if(VORNAMEN.test(m[4].split(' ')[0])){const f=falsche(m[4],s,false,alleW),q=`Wer ${m[3]} ${low(m[1])} ${m[5]}?`;f.length===2?add({type:'mc',q,a:m[4],opts:[m[4],...f],ex:src(s)}):add({type:'card',q,a:m[4],ex:src(s)});benutzt.add(s)}}
  else if((m=kurz.match(/^(\p{Lu}\p{L}+(?: (?:von )?\p{Lu}[\p{L}.]+)+) (\p{Ll}+) (.+)$/u))&&VORNAMEN.test(m[1].split(' ')[0])){const f=falsche(m[1],s,false,alleW),q=`Wer ${m[2]} ${m[3]}?`;f.length===2?add({type:'mc',q,a:m[1],opts:[m[1],...f],ex:src(s)}):add({type:'card',q,a:m[1],ex:src(s)});benutzt.add(s)}
  if(m=kurz.match(/^(.+?) (besteht|bestehen) aus (.+)$/u))add({type:'card',q:`Woraus ${m[2]} ${low(m[1])}?`,a:`Aus ${m[3]}.`,ex:src(s)}),benutzt.add(s);
  if(m=kurz.match(/^(.+?) (sorgt|sorgen) dafür, dass (.+)$/u))add({type:'card',q:`Wofür ${m[2]} ${low(m[1])}?`,a:`Dass ${m[3]}.`,ex:src(s)}),benutzt.add(s);
  if(m=kurz.match(/^(.{10,}), (weil|da) (.{6,})$/u))add({type:'card',q:`Warum ist das so? „${m[1]}.“`,a:`Weil ${m[3]}.`,ex:src(s)}),benutzt.add(s);
  if((m=kurz.match(/^(Beim (\p{Lu}\p{L}+)|Bei der (\p{Lu}\p{L}+)) (.+)$/u)))add({type:'card',q:`Was passiert ${low(m[1])}?`,a:s,ex:''}),benutzt.add(s)}
 // 3b) Echte Fragen zu Sätzen der Form „Subjekt Tätigkeit Objekt“ (nur Wörter aus dem Satz)
 const VB='transportier|bekämpf|pump|speicher|produzier|bild|steuer|schütz|liefer|enthalt|enthält|erzeug|verarbeit|regulier|verbind|sammel|filter|leit|führ|nimmt|nehmen';
 const svo=new RegExp(`^((?:Die|Der|Das|Ein|Eine)\\s+(?:\\p{Ll}+\\s+)?\\p{Lu}[\\p{L}-]+|\\p{Lu}[\\p{L}-]+)\\s+(\\p{Ll}*(?:${VB})\\p{Ll}*)\\s+(.{4,}?)$`,'u');
 for(const s of info){if(benutzt.has(s)||pairs.some(p=>s.startsWith(p[0])))continue;const kurz=s.replace(/[.!]$/,'');
  if(/,| und .* und /.test(kurz)&&kurz.length>110)continue;const m=kurz.match(svo);if(m&&/^(Dazwischen|Dort|Hier|Dann|Danach|Dabei|Damit|Davor|Daher|Deshalb|Außerdem|Zuerst|Später|Heute|Oft|Meist|Dadurch|Daraus)\b/.test(m[1]))continue;if(!m||!/(?:en|t)$/.test(m[2])||/^(ist|sind|hat|haben|wird|werden)$/.test(m[2]))continue;
  const [,sub,verb,obj]=m,rich=obj.match(/^(.*?)\s*\b(vom|von der|zum|zur|zu den|zu dem|ins|in das|in die|in den)\s+(.+?)\s+(weg|hin)$/u);
  if(/^(führ)/.test(verb)&&rich){add({type:'card',q:`In welche Richtung ${verb} ${low(sub)} ${rich[1]}?`.replace(' ?','?'),a:`${cap(rich[2])} ${rich[3]} ${rich[4]}.`,ex:src(s)});benutzt.add(s);continue}
  if(/\b(weg|hin|dass)\b/.test(obj)||obj.split(' ').length>8)continue;
  const pt=obj.match(/^(.+?)\s+(auf|an|ein|aus|ab|zu|vor|mit|um)$/u);
  add({type:'card',q:`Was ${verb} ${low(sub)}${pt?' '+pt[2]:''}?`,a:cap(pt?pt[1]:obj)+'.',ex:src(s)});benutzt.add(s)}
 // 3c) Weitere echte Fragen: Wenn-Sätze, Prozentangaben, „kann als …“, „Man nennt das …“, Tätigkeit mit Objekt. Alles wörtlich aus dem Satz.
 {const ADV='zusammen|oft|meist|immer|ebenfalls|auch|nur|ständig|dabei|später|zuerst|dann',AKK='(?:den|die|das|ein|eine|einen|viele|alle|jede|jeden|mehr|kein|keine|zwei|drei|vier|fünf|sechs|sieben|acht|\\d+)',gebraucht=new Set(items.map(i=>i.q));
  const neu=o=>{if(!gebraucht.has(o.q)){gebraucht.add(o.q);add(o);return true}return false};
  info.forEach((s,k)=>{if(benutzt.has(s)||pairs.some(p=>s.startsWith(p[0])))return;const kurz=s.replace(/[.!]$/,'');let m,ok=false;
   if((m=kurz.match(/^Dabei (entsteht|entstehen) (.+)$/u))&&k>0&&info[k-1].length<140)ok=neu({type:'card',q:`Was entsteht in diesem Schritt? „${info[k-1]}“`,a:cap(m[2])+'.',ex:src(s)});
   else if(m=kurz.match(/^(.{3,60}?) (heißt|heißen) (.{2,100})$/u))ok=neu({type:'card',q:`Wie ${m[2]} ${low(m[1])}?`,a:cap(m[3])+'.',ex:src(s)});
   else if(m=kurz.match(/^(.{3,60}?) (kann|können) (.{2,80}) sein$/u))ok=neu({type:'card',q:`Wie ${m[2]} ${low(m[1])} sein?`,a:cap(m[3])+'.',ex:src(s)});
   else if(m=kurz.match(/^(Wenn|Sobald|Nachdem|Bevor|Solange)\s+(.{6,}?),\s+(?:dann\s+)?(.{6,})$/u)){const rest=m[3],inv=/^\p{Ll}/u.test(rest);ok=neu({type:'card',q:`Was passiert, ${m[1].toLowerCase()} ${m[2]}?`,a:inv?`Dann ${rest}.`:`${cap(rest)}.`,ex:src(s)})}
   else if((m=kurz.match(/^(?:(Etwa|Ungefähr|Rund|Nur etwa|Nur|Fast|Mehr als)\s+)?(\d+(?:,\d+)?)\s+(Prozent|%)\s+(.{6,})$/u))&&m[4].split(' ').length>=4)ok=neu({type:'card',q:`Wie viel Prozent ${m[4]}?`,a:`${m[1]?m[1]+' ':''}${m[2]} Prozent.`,ex:src(s)});
   else if(m=kurz.match(/^(.{4,60}?)\s+kann\s+als\s+(.{4,60}?)\s+(\p{Ll}{4,})$/u))ok=neu({type:'card',q:`Als was kann ${low(m[1])} ${m[3]}?`,a:`Als ${m[2]}.`,ex:src(s)});
   else if((m=kurz.match(/^Man nennt (?:das|dies|es|ihn|sie)\s+(?:auch\s+)?(\p{Lu}[\p{L}-]{3,}(?:\s\p{Lu}[\p{L}-]+)?)$/u))&&k>0&&info[k-1].length<160)ok=neu({type:'card',q:`Wie nennt man das? „${info[k-1].replace(/[.!]$/,'')}“`,a:`${m[1]}.`,ex:src(info[k-1]+' '+s)});
   else if((m=kurz.match(new RegExp(`^((?:Die|Der|Das|Ein|Eine|Viele)\\s+(?:\\p{Ll}+\\s+)?\\p{Lu}[\\p{L}-]+|\\p{Lu}[\\p{L}-]+)\\s+(\\p{Ll}{4,}(?:en|t))\\s+(?:(${ADV})\\s+)?(${AKK}\\s+.{3,70})$`,'u')))&&!/^(ist|sind|wird|werden|kann|können|muss|müssen|gibt|geben)$/.test(m[2])&&!/^(Dazwischen|Dort|Hier|Dann|Danach|Dabei|Damit|Davor|Daher|Deshalb|Außerdem|Zuerst|Später|Heute|Oft|Meist|Dadurch|Daraus)\b/.test(m[1])&&!/\boder\b|,|\bund\s+(?!(?:den|die|das|ein|eine|einen|der|dem|zwei|drei|vier|fünf|sechs|sieben|acht|\d))\p{Ll}/u.test(m[4])){
    ok=neu({type:'card',q:`Was ${m[2]} ${low(m[1])}${m[3]?' '+m[3]:''}?`,a:`${cap(m[4])}.`,ex:src(s)})}
   if(ok)benutzt.add(s)})}
 // 4) Lücken nur, wenn es wirklich passende falsche Antworten gibt
 let n=0;const ordn=info.map(s=>({s,z:[...kw].filter(([k])=>rx(k).test(s)).sort((a,b)=>a[1]-b[1])}));
 for(const{s}of ordn){if(n>=10)break;let done=false;if(pairs.some(p=>s.startsWith(p[0]+':'))||items.some(i=>i.type==='mc'&&i.ex===src(s)&&/^(Wer|Wann)/.test(i.q)))continue;
  const kand=BANK.flat().map(x=>x.w).filter((w,i,a)=>a.indexOf(w)===i&&rx(w).test(s)).sort((a,b)=>info.filter(z=>rx(a).test(z)).length-info.filter(z=>rx(b).test(z)).length||b.length-a.length);
  for(const w of kand){if(info.filter(z=>rx(w).test(z)).length>2&&info.length>4)continue;if((s.match(new RegExp(rx(w).source,'gu'))||[]).length!==1)continue;
   const vor=new RegExp(`\\p{L}+(e|er|en|em|es|as|in|m|r) ${w}`,'u').test(s)||/^(Der|Die|Das|Ein|Eine) /.test(s)&&s.split(' ')[1]===w,f=falsche(w,s,vor,alleW);
   if(f.length<2)continue;if(defs.some(d=>d[2]===s&&d[0].endsWith(w)))continue;
   add({type:'mc',luecke:1,q:`Welches Wort fehlt? ${s.replace(rx(w),'$1_____')}`,a:w,opts:[w,...f],ex:src(s)});n++;done=true;break}
  if(done||benutzt.has(s))continue;let m;
  if((m=s.match(/(?<![\d.,])(\d{1,3})(?=(?:-mal| ?%| ?°C| Prozent| Tage| Jahre| Kinder| Minuten| Meter| Liter| Knochen)\b|-mal| ?%| ?°)/))){const v=+m[1],f=zahlen(v,[]);if(f.length===2&&(s.match(new RegExp(`(?<!\\d)${m[1]}(?!\\d)`,'g'))||[]).length===1){add({type:'mc',luecke:1,q:`Welche Zahl fehlt? ${s.slice(0,m.index)}_____${s.slice(m.index+m[1].length)}`,a:m[1],opts:[m[1],...f.map(String)],ex:src(s)});n++;continue}}
  if((m=s.match(/\b(zwei|drei|vier|fünf|sechs)\b(?= \p{L})/u))){const f=shuffle(WORT.filter(x=>x!==m[1])).slice(0,2);add({type:'mc',luecke:1,q:`Wie viele? ${s.replace(m[1],'_____')}`,a:m[1],opts:[m[1],...f],ex:src(s)});n++}}
 // 4b) Lücken aus dem eigenen Satz: das fehlende Wort und die falschen Antworten stammen nur vom Blatt
 {let nf=0;const gebraucht=new Set(items.map(i=>i.ex));
  for(const s of info){if(nf>=12)break;if(gebraucht.has(src(s))||pairs.some(p=>s.startsWith(p[0])))continue;
   const ws=s.split(/\s+/).map((x,i)=>({c:x.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,''),i})).filter(x=>x.i>0&&x.c.length>=5&&/^\p{Lu}/u.test(x.c)&&!STOP.has(x.c.toLowerCase())&&(s.match(new RegExp(rx(x.c).source,'gu'))||[]).length===1).sort((x,y)=>(kw.get(y.c)||0)-(kw.get(x.c)||0)||y.c.length-x.c.length);
   if(!ws.length)continue;const w=ws[0].c,q=`Welches Wort fehlt? ${s.replace(rx(w),'$1_____')}`;
   const o=shuffle(passend(w,s,text,[...kw.keys()].filter(k=>k.length>=4&&!rx(k).test(s)))).filter(k=>pruefe(s.replace(rx(w),`$1${k}`),info).s!=='belegt').slice(0,2);if(!o.length)continue;
   add({type:'mc',luecke:1,q,a:w,opts:[w,...o],ex:src(s)});nf++;gebraucht.add(src(s))}}
 // 5) „Stimmt das?“ nur mit klar gegensätzlichen Begriffen
 let k=0;for(const s of info){if(k>=4)break;if(pairs.some(p=>s.startsWith(p[0]+':')))continue;for(const g of BANK){const a=g.find(x=>rx(x.w).test(s));if(!a||a.a==='-'&&!/^(fest|flüssig|gasförmig)$/i.test(a.w)||/^(Kaiser|König|Reichs|Bundes|Minute|Sekunde|Stunde|Herz$)/.test(a.w))continue;const b=g.find(x=>x.w!==a.w&&x.a===a.a&&alleW.has(x.w)&&!rx(x.w).test(s));if(!b||(s.match(new RegExp(rx(a.w).source,'gu'))||[]).length!==1)continue;
  const falsch=k%2===0;if(falsch&&pruefe(s.replace(rx(a.w),`$1${b.w}`),info).s!=='widerspruch')continue;add({type:'mc',tf:1,q:`Stimmt das? „${falsch?s.replace(rx(a.w),`$1${b.w}`):s}“`,a:falsch?'Nein, stimmt nicht':'Ja, stimmt',opts:['Ja, stimmt','Nein, stimmt nicht'],ex:`Richtig ist: „${s}“`});k++;break}}
 // 6) Karten zu wichtigen Themenwörtern
 const nach=new Map();for(const s of info){const u=subjekt(s);if(u&&kw.has(u.kern)&&!defs.some(d=>d[2]===s)&&!pairs.some(p=>s.startsWith(p[0])))nach.set(u.t,[...(nach.get(u.t)||[]),s])}
 for(const[t,ss]of nach){if(items.filter(i=>i.type==='card').length>=14)break;if(items.some(i=>i.type==='card'&&ss.some(s=>i.ex===src(s))))continue;if(ss.length<2)continue;add({type:'card',q:`Was weißt du über ${low(t).replace(/^der /,'den ').replace(/^ein (?=\p{Lu})/u,'einen ')}?`,a:ss.slice(0,3).join(' '),ex:''})}
 // 6b) Vollständigkeit: jede belegte Aussage ist auch als Karteikarte da, unabhängig vom Quiz
 for(const s of info){const kurz=s.replace(/[.!]$/,'');
  if(items.some(i=>i.type==='card'&&((i.ex||'').includes(s)||(i.a||'').includes(kurz))))continue;
  if(pairs.some(p=>s.startsWith(p[0])))continue;
  const zahl=s.match(/(?<![\p{L}\d])\d+(?:[.,]\d+)?(?![\p{L}\d])/u),woerter=s.split(/\s+/).map((x,i)=>({c:x.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,''),i})).filter(x=>x.i>0&&x.c.length>=5&&/^\p{Lu}/u.test(x.c)&&!STOP.has(x.c.toLowerCase())&&(s.match(new RegExp(rx(x.c).source,'gu'))||[]).length===1).sort((x,y)=>(kw.get(y.c)||0)-(kw.get(x.c)||0)||y.c.length-x.c.length),
   w=woerter[0]?.c||s.split(/\s+/).map(x=>x.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'')).filter(x=>x.length>=6).sort((x,y)=>y.length-x.length)[0];
  if(woerter[0]||!zahl){if(w&&(s.match(new RegExp(rx(w).source,'gu'))||[]).length===1){const q=s.replace(rx(w),'$1_____');if(lueckeOk(q)){add({type:'card',q:`Ergänze den Satz: ${q}`,a:s,ex:src(s)});continue}}}
  if(zahl&&(s.match(new RegExp('(?<![\\p{L}\\d])'+zahl[0].replace(/[.,]/g,'\\$&')+'(?![\\p{L}\\d])','gu'))||[]).length===1){const q=s.replace(zahl[0],'_____');if(lueckeOk(q)){add({type:'card',q:`Ergänze den Satz: ${q}`,a:s,ex:src(s)});continue}}
  const ws=s.split(' ');if(ws.length>=6)add({type:'card',q:`Wie geht der Satz weiter? ${ws.slice(0,Math.ceil(ws.length/2)).join(' ')} …`,a:s,ex:src(s)})}
 // 6c) Quiz-Spiegel: kurze Karten-Antworten werden auch als Auswahlfrage gestellt; falsche Antworten sind Antworten anderer Karten vom Blatt
 {const kk=items.filter(i=>i.type==='card'&&!/^Ergänze|^Wie geht|^Welches Wort/.test(i.q)&&i.a&&i.a.length<=45);
  for(const c of kk){if(items.some(i=>i.type==='mc'&&i.q===c.q))continue;
   const o=[...new Set(shuffle(kk.filter(x=>x.a!==c.a&&artFrage(x.q)===artFrage(c.q)&&artAntwort(x.a)===artAntwort(c.a)&&pruefeKarte({frage:c.q,antwort:x.a},info).s!=='belegt').map(x=>x.a)))].slice(0,2);
   if(o.length)add({type:'mc',q:c.q,a:c.a,opts:[c.a,...o],ex:c.ex});else if(!items.some(i=>i.type==='task'&&i.q===c.q))add({type:'task',q:c.q,a:c.a,ex:c.ex})}
   // Kein Quiz möglich: dann die echten Fragen offen stellen, statt schlechte Auswahl anzubieten
   if(!items.some(i=>/^(mc|task|input)$/.test(i.type)))for(const c of items.filter(i=>i.type==='card'&&!/^Ergänze|^Wie geht/.test(i.q)).slice(0,5))add({type:'task',q:c.q,a:c.a,ex:c.ex})}
 // 7) Rechnen, mit Lösungsweg
 rechnen(text,add);
 // 8) Aufgaben vom Blatt, mit passender Stelle als Lösungshilfe
 for(const s of denk){if(s.length<9||s.length>260||(subject==='Mathe'&&/[=]/.test(s)))continue;
  const wl=(s.match(/\p{Lu}[\p{L}-]{3,}/gu)||[]).slice(/^\p{Lu}/u.test(s)?1:0).filter(w=>!STOP.has(w.toLowerCase())).map(w=>w.replace(/(en|n|e|s|es)$/,'')).filter(w=>w.length>=4),hit0=info.map((x,i)=>({x,i,v:wl.filter(w=>rx2(w).test(x)).length})).filter(y=>y.v),vmax=Math.max(0,...hit0.map(y=>y.v)),hit=hit0.filter(y=>y.v===vmax).slice(0,3).sort((a,b)=>a.i-b.i).map(y=>y.x);
  const gl=[];
  add({type:'task',q:s,a:[...gl,...hit].join(' '),ex:hit.length?`So gehst du vor: 1. Das wichtigste Wort in der Aufgabe finden${wl.length?` (${(s.match(/\p{Lu}[\p{L}-]{3,}/gu)||[]).slice(/^\p{Lu}/u.test(s)?1:0).slice(0,2).join(', ')})`:''}. 2. Die Stelle auf dem Blatt suchen. 3. Mit eigenen Worten antworten.`:'',stelle:hit.length||gl.length?1:0})}
 // Zusammenfassung: nur Lernstoff
 const sc=info.map((s,i)=>({s,i,v:[...kw].reduce((x,[w,z])=>x+(rx(w).test(s)?z:0),0)/Math.sqrt(s.split(' ').length)+(defs.some(d=>d[2]===s)?6:0)+(/wichtig|merke|immer|grundregel/i.test(s)?2:0)}));
 let summary=sc.sort((a,b)=>b.v-a.v).slice(0,info.length>9?7:6).sort((a,b)=>a.i-b.i).map(x=>x.s);
 if(pairs.length&&summary.length<3)summary=[...pairs.slice(0,8).map(p=>`${p[0]}: ${p[1]}`),...summary.filter(s=>!pairs.some(p=>s.startsWith(p[0])))].slice(0,8);
 const glossar=[];
 const simple=[],kern=defs[0]?.[2]||summary[0];
 if(kern&&!vocab)simple.push('Das Wichtigste zuerst: '+kuerzer(kern));
 const st=summary.filter(s=>s!==kern).map(kuerzer);if(st.length&&!vocab)simple.push('Schritt für Schritt:\n'+st.map((s,i)=>`${i+1}. ${s}`).join('\n'));
 if(glossar.length)simple.push('Schwere Wörter, einfach gesagt:\n'+glossar.map(([w,e])=>`${w}: ${e}.`).join('\n'));
 return{summary:summary.map(kuerzer),simple,glossar,example:'',items}}

function rechnen(text,add){const T=text.replace(/−|–/g,'-');
 // Nur vollständige Ausdrücke auswerten: keine positiven Teilstücke negativer oder mehrgliedriger Aufgaben.
 for(const line of T.split('\n')){
  const m=line.replace(/^\s*(?:[a-z]\s*\)|\d+\s*[.)]\s+)\s*/i,'').trim().replace(/\s+x\s+/gi,' × ').match(/^([0-9.,+*/:·×÷()\-\s]+?)\s*=\s*(?:-?\d+(?:,\d+)?|\?|_+)?$/i);
  if(!m)continue;
  const raw=m[1].trim(),str=raw.replace(/\s/g,'').replace(/,/g,'.').replace(/[x×·]/gi,'*').replace(/[:÷]/g,'/');
  if(!/[+*/-]/.test(str))continue;
  const tokens=str.match(/\d+(?:\.\d+)?|[()+*/-]/g)||[];
  if(tokens.join('')!==str||tokens.length>50)continue;
  let p=0;const zahl=()=>{const t=tokens[p++];if(t==='('){const v=sum();if(tokens[p++]!==')')throw Error('Klammer');return v}if(t==='+'||t==='-')return(t==='-'?-1:1)*zahl();if(!/^\d+(?:\.\d+)?$/.test(t||''))throw Error('Zahl');return +t;};
  const produkt=()=>{let v=zahl();while(tokens[p]==='*'||tokens[p]==='/'){const op=tokens[p++],b=zahl();v=op==='*'?v*b:v/b}return v;};
  const sum=()=>{let v=produkt();while(tokens[p]==='+'||tokens[p]==='-'){const op=tokens[p++],b=produkt();v=op==='+'?v+b:v-b}return v;};
  let v;try{v=sum();if(p!==tokens.length||!Number.isFinite(v))continue}catch{continue}
  // Nicht exakt auf zwei Dezimalstellen darstellbare Ergebnisse bleiben außen vor.
  if(Math.abs(v*100-Math.round(v*100))>1e-8)continue;
  const expr=raw.replace(/-/g,'−').replace(/[*×x]/gi,'·').replace(/[/÷]/g,':');
  add({type:'input',q:`${expr} = ?`,a:de(v),tol:.01,ex:`${expr} = ${de(v)}`});
 }
 for(const m of T.matchAll(/(\d+(?:,\d+)?) ?(?:%|Prozent) von (\d+(?:,\d+)?)/g)){const p=+m[1].replace(',','.'),g=+m[2].replace(',','.');add({type:'input',q:`Wie viel sind ${de(p)} % von ${de(g)}?`,a:de(p*g/100),tol:.01,ex:`1. Ein Prozent: ${de(g)} : 100 = ${de(g/100)}. 2. Mal ${de(p)}: ${de(g/100)} · ${de(p)} = ${de(p*g/100)}.`})}
 // ax + b = cx + d
 const seite=t=>{let a=0,b=0;const z=t.replace(/\s/g,'').replace(/[·*]/g,'');if(!z||/[^0-9xX+\-]/.test(z))return null;for(const g of z.match(/[+-]?[^+-]+/g)||[]){const m=g.match(/^([+-]?)(\d*)([xX]?)$/);if(!m||!m[2]&&!m[3])return null;const v=(m[1]==='-'?-1:1)*(m[2]?+m[2]:1);m[3]?a+=v:b+=v}return[a,b]};
 const X=n=>n===1?'x':n===-1?'−x':`${de(n)}x`,pm=n=>n<0?`− ${-n}`:`+ ${n}`;
 for(const l of T.split('\n')){const m=l.replace(/^\s*(?:[a-z]\s*\)|\d+\s*[.)])\s*/i,'').match(/^([0-9xX+\-·* ]+)=([0-9xX+\-·* ]+)$/);if(!m||!/x/i.test(l))continue;const L=seite(m[1]),R=seite(m[2]);if(!L||!R)continue;const a=L[0]-R[0],b=R[1]-L[1];if(!a)continue;const x=b/a,st=[];if(Math.abs(x*100-Math.round(x*100))>1e-9)continue;
  if(R[0])st.push(`Alle x nach links: ${X(a)}${L[1]?' '+pm(L[1]):''} = ${de(R[1])}`);if(L[1])st.push(`${L[1]>0?'Minus':'Plus'} ${Math.abs(L[1])} auf beiden Seiten: ${X(a)} = ${de(b)}`);if(a!==1)st.push(`Durch ${de(a)} teilen: x = ${de(x)}`);else st.push(`Fertig: x = ${de(x)}`);
  const z=(p)=>`${p[0]?X(p[0]):''}${p[1]||!p[0]?(p[0]?' '+pm(p[1]):de(p[1])):''}`;add({type:'input',q:`Löse: ${z(L)} = ${z(R)}`,a:de(x),tol:.01,ex:st.map((s,i)=>`${i+1}. ${s}.`).join(' ')})}}
// Schwierigkeit anpassen: 1 leicht (Auswahl), 2 mittel, 3 schwer (selbst schreiben)
export function anpassen(it,lv){
 if(lv===1&&it.type==='input'){const s=String(it.a).replace('−','-').replace(',','.');if(/^-?\d+(\.\d+)?$/.test(s)){const v=+s,d=(s.split('.')[1]||'').length,o=new Set(),r=x=>+x.toFixed(d);for(const c of shuffle([v*2,v+1,v-1,v*10,v/10,v+10,v/2,v+2]))if(r(c)!==v&&(v<0||r(c)>0)&&Math.abs(c-r(c))<1e-9)o.add(de(r(c)));const f=[...o].slice(0,2);if(f.length===2)return{...it,type:'mc',opts:[it.a,...f]}}}
 if(lv===3&&it.type==='mc'&&it.luecke)return{...it,type:'input',q:it.q.replace(/^Welches Wort fehlt\?|^Wie viele\?/,m=>m+' Schreibe es.'),alt:[it.a],opts:undefined};
 return it}
export const levelText={q:'Schülerin, 9. Klasse Mittelschule in Bayern, Vorbereitung auf den Quali',r:'Schülerin, 9. Klasse Realschule in Bayern',k:'Auszubildende zur Kinderpflegerin in Bayern',f:'Schülerin'};
export const aiPrompt=(topic,kind)=>`Du bist eine geduldige Lehrerin. Ich lerne mit diesem Arbeitsblatt. Ich bin: ${levelText[kind]||levelText.f}. Fach: ${topic.subject}. Thema: ${topic.title}.

Erstelle Lernmaterial in einfacher Sprache ausschließlich aus dem Text unten. Jede Antwort muss tatsächlich die Frage beantworten und im Text belegt sein. Nutze das wörtliche Quellenzitat. Keine zusätzlichen Fakten oder Beispiele, keine erfundenen Lösungen und keine feste Mindestanzahl.

Antworte NUR mit JSON in genau dieser Form:
{"karten":[{"frage":"","antwort":"","quelle":""}],"quiz":[{"frage":"","richtig":"","falsch":["",""],"quelle":""}]}
Berücksichtige alle wichtigen Lerninformationen. Jede Quelle muss wörtlich im Text stehen.

TEXT VOM ARBEITSBLATT:
${topic.text}`;
export function parseAi(raw,sourceText){
 let s=String(raw).trim();const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<=a)throw Error('In der Antwort ist kein Lernpaket. Kopiere bitte die ganze Antwort.');
 s=s.slice(a,b+1);let j;
 const tries=[s,s.replace(/,\s*([}\]])/g,'$1'),s.replace(/[\u201C\u201D]/g,'"').replace(/,\s*([}\]])/g,'$1')];
 for(const t of tries){try{j=JSON.parse(t);break}catch{}}
 if(!j)throw Error('Die Antwort ist nicht vollständig. Kopiere sie noch einmal ganz.');
 const st=x=>typeof x==='string'||typeof x==='number'?String(x).trim().slice(0,1500):'',arr=x=>Array.isArray(x)?x:x?[x]:[],id=uid(),items=[];
 if(typeof sourceText!=='string'||!sourceText.trim())throw Error('Das Originalblatt fehlt.');
 const saetze=lernsaetze(sourceText),abgelehnt=[];
 const add=(o,k)=>{const quelle=st(k?.quelle);if(!quelle){abgelehnt.push(o.q);return}
   const r=o.type==='mc'?pruefeFrage({frage:o.q,richtig:o.a,falsch:o.opts.slice(1),quelle},saetze):pruefeKarte({frage:o.q,antwort:o.a,quelle},saetze);
   if(r.s!=='belegt'){abgelehnt.push(o.q);return}
   items.push({id:`${id}-${items.length}`,...o,ex:`Auf deinem Blatt steht: „${quelle}“`})};
 arr(j.karten).forEach(k=>st(k?.frage)&&st(k?.antwort)&&add({type:'card',q:st(k.frage),a:st(k.antwort)},k));
 arr(j.quiz).forEach(k=>{const r=st(k?.richtig),f=[...new Set(arr(k?.falsch).map(st))].filter(x=>x&&x!==r).slice(0,3);if(st(k?.frage)&&r&&f.length)add({type:'mc',q:st(k.frage),a:r,opts:[r,...f]},k)});
 if(!items.length)throw Error('Keine sicher belegten Karten oder Fragen. Die bisherigen Lerninhalte bleiben erhalten.');
 return {summary:[],simple:[],example:'',items,abgelehnt};
}

