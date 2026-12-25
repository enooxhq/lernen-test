// Macht aus Arbeitsblatt-Text Lerninhalte. Läuft komplett auf dem Gerät.
import {uid,shuffle,de} from './util.js';
import {verbinde,ganzerSatz,lueckeOk} from './zeilen.js';
import {pruefe} from './pruefen.js';
import {BANK,gleiche,VORNAMEN,GLOSSAR} from './wissen.js';
const SUBJ={
Mathe:'gleichung prozent bruch brüche dreieck rechteck kreis umfang fläche volumen berechne rechne zinsen wurzel funktion winkel dreisatz term zahl zahlen summe diagramm maßstab cm² pythagoras potenz',
Deutsch:'nomen verb adjektiv satz komma rechtschreibung gedicht erörterung zeitform präteritum perfekt satzglied subjekt prädikat objekt aufsatz inhaltsangabe ballade fabel metapher argument wortart grammatik kurzgeschichte',
Englisch:'the and you are is have what this that with write read answer complete sentences english words simple past present translate fill vocabulary unit',
'Natur und Technik':'atom molekül strom spannung widerstand zelle photosynthese energie kraft säure stoff element reaktion organ blut pflanze tier magnet ökosystem chemie physik biologie nerven gene dna',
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
 return{subject:best,sure:bs>=2}}
export function cleanText(t){
 return t.replace(/\r/g,'').replace(/(\p{Lu}\p{Ll}+ )([Il1|]{2,3})(?=\.)/gu,(m,a,b)=>/^\d+$/.test(b)?m:a+'I'.repeat(b.length)).replace(/[|¦]/g,'').replace(/(\p{Ll})[-­]\n\s*(\p{Ll})/gu,'$1$2').replace(/[ \t]+/g,' ')
 .split('\n').map(l=>l.trim().replace(/\s+[;:,'`~°»«]$/,'')).filter(l=>!/^(name|datum|klasse|date|class)\b\s*[:.]?\s*(_+|\.{3,}|$|(datum|klasse|date|class)\b)/i.test(l)).filter(l=>!l||/\d.*[=%]|[=%].*\d/.test(l)||(l.match(/[\p{L}\d]/gu)||[]).length>=Math.max(2,l.length*.45)).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
const head=l=>l.length<=60&&!/[.;,]$/.test(l)&&/\p{L}{3}/u.test(l)&&!/^(name|datum|klasse|date|class)\b/i.test(l);
export function guessTitle(t){const ls=t.split('\n').map(l=>l.trim()).filter(Boolean);
 const h=ls.slice(0,6).find(l=>head(l)&&!/[=?]/.test(l))||ls.find(l=>/\p{L}{3}/u.test(l))||'Arbeitsblatt';
 return h.replace(/^(arbeitsblatt|ab)\s*(nr\.?)?\s*\d*\s*[:\-–]\s*/i,'').replace(/^[\d.)•\-–\s]+/,'').slice(0,60)||'Arbeitsblatt'}
export function sentences(t){
 const out=[];
 for(const b of verbinde(t).split('\n').map(x=>x.trim()).filter(Boolean)){
  if(/^(name|datum|klasse|date|class)\b\s*:?\s*[_.\s]*/i.test(b)&&b.length<60&&/[_:]/.test(b))continue;
  const s=b.replace(/^([•●▪*–-]|\(?\d{1,2}\s*[.)])\s+/,'').replace(/\b(z|d|u|v|o)\. ?(B|h|a|A|Chr)\./g,'$1$2§').replace(/\b(ca|usw|bzw|Nr|Dr|Abb|S|vgl)\./g,'$1§').replace(/(\d)\.(?=\s?\p{L}|\d)/gu,'$1§').split(/(?<=[.!?])\s+(?=[\p{Lu}„\d])/u);
  s.forEach(x=>out.push(x.replace(/\b([zduvo])(B|h|a|A|Chr)§/g,'$1. $2.').replace(/(\d)§/g,'$1.').replace(/§/g,'.').trim()))}
 return out.filter(Boolean)}
/* ---------- Arbeitsanweisungen erkennen ---------- */
const ORG='markier|unterstreich|kreuz|lies|les|beschrift|besprich|besprech|arbeit|tausch|vergleich.{0,3} (?:eure|ihre|deine|die lösung|mit)|schneid|kleb|mal|hör|schau|öffn|nutz|benutz|verwend|schlag|präsentier|diskutier|übertrag|trag|füll|ergänz|ordn|verbind|zeichn|schreib|notier|bearbeit|überprüf|kontrollier|kontrollier|korrigier|setz|bild|wähl|sammel|sammle|gestalt|erstell|such|finde|find|beantwort|formulier|recherchier|informier|achte|beacht|denk|überleg|leg|gib|wiederhol|partnerarbeit|gruppenarbeit|einzelarbeit|hausaufgabe';
const DENK='erklär|erläuter|beschreib|nenn|begründ|vergleich|berechn|lös|bestimm|zähl|stell|fass|definier|bewert|untersuch|analysier|beurteil|gib .{2,30} an';
const EN='write|complete|answer|read|translate|fill|find|describe|match|circle|underline|listen|look at|talk|work|choose|put|ask|tick|correct|explain|compare|name|use|make|discuss';
const imp=(st)=>new RegExp(`^(?:${st})(?:e|t|et|en sie|est)?(?=[\\s,.:!]|$)`,'i');
const isOrg=imp(ORG),isDenk=imp(DENK),isEng=new RegExp(`^(?:${EN})\\b`,'i');
const PRE=/^(?:aufgaben?\s*\d*\s*[a-z]?\s*[:.)]?|nr\.?\s*\d+\s*[:.)]?|übung\s*\d*\s*[:.)]?|tipp\s*:|hinweis\s*:|material\s*:|info\s*:|\d+\s*[.)]|[a-h]\s*\))\s*/i;
// 'info' = Lernstoff, 'denk' = echte Aufgabe, 'org' = nur Arbeitsanweisung
export function satzArt(raw){
 const tip=/^(tipp|hinweis|material)\s*:/i.test(raw),s=raw.replace(PRE,'').replace(PRE,'').replace(/^(?:bitte|nun|jetzt|dann|zuerst|danach|anschließend)\s+/i,'').trim();
 if(!s||/^(name|datum|klasse|seite|fach|arbeitsblatt|quelle|abb|abbildung)\b.{0,25}$/i.test(s))return{art:'org',s};
 if(/^(du sollst|ihr sollt|deine aufgabe|eure aufgabe|sie sollen)\b/i.test(s))return{art:/erklär|beschreib|begründ|nenn|vergleich/i.test(s)?'denk':'org',s};
 if(tip&&/(seite|buch|heft|internet|atlas)/i.test(s))return{art:'org',s};
 if(/\?$/.test(s))return{art:'denk',s};
 if(isDenk.test(s)&&!/^(vergleich\w*)\s+(eure|deine|ihre|die ergebnisse|die lösungen|mit)/i.test(s))return{art:'denk',s};
 if(isOrg.test(s)&&!/^(arbeit|mal|bild|setz|leg|trag|such)\w*\s+(ist|sind|war|wird|bedeutet|heißt|haben|hat)\b/i.test(s))return{art:'org',s};
 if(isEng.test(s)&&!/[äöüß]/.test(s)&&s.split(' ').length<16)return{art:'org',s};
 if(/\b(dein(e|em|en)? (heft|partner\w*|nachbar\w*|gruppe|antwort\w*|ergebnis\w*|lösung\w*)|eure? (lösungen|ergebnisse|antworten)|zu zweit|in der gruppe|im plenum|im buch|buch auf seite|in dein heft|auf seite \d+|ins heft)\b/i.test(s))return{art:'org',s};
 return{art:'info',s}}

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
function beziehe(list){let last=null;return list.map(s=>{const m=s.match(/^(Er|Sie|Es) (\p{Ll}+)/u);if(m&&last){const a={Er:'Der',Sie:'Die',Es:'Das'}[m[1]];if(last.startsWith(a+' ')&&VERB.test(m[2])&&!/^(gibt|gab|ist wichtig|war einmal)$/.test(m[2]))return s.replace(m[1],last)}const u=subjekt(s);last=u?u.t:null;return s})}
// Lange Sätze teilen: „…, der das Blut pumpt.“ → „… Er pumpt das Blut.“
export function kuerzer(s){const m=s.match(/^(.*\b(ein|eine) (?:\p{Ll}+ )?\p{Lu}[\p{L}-]+), (der|die|das) ([^,]+) (\p{Ll}+)\.$/u);
 if(!m||/^(ich|du|er|sie|es|wir|man|ihr|der|die|den)\b/.test(m[4])&&m[3]!=='der'||/^(man|ich|wir|du|er|sie|es)\b/.test(m[4])||/^(ab|an|auf|aus|ein|mit|nach|vor|weg|zu|zurück|los|fest|her|hin|weiter)/.test(m[5])||(m[2]==='eine')!==(m[3]==='die'))return s;
 return`${m[1]}. ${{der:'Er',die:'Sie',das:'Es'}[m[3]]} ${m[5]} ${m[4]}.`}
const zahlen=(v,alle)=>{const o=new Set(alle.filter(x=>x!==v));if(v>=1000&&v<=2100){for(const d of shuffle([-14,-9,-5,5,9,14]))o.add(v+d);return[...o].filter(x=>x>=1000&&x<=2026).slice(0,2)}return shuffle([v*2,v>=20?v-10:v+2,v>=20?v+30:v+5]).filter(x=>x!==v&&x>0).slice(0,2)};
const WORT=['zwei','drei','vier','fünf','sechs','sieben','acht'];
function falsche(wort,satz,vor,nur){const o=[];for(const g of gleiche(wort)){const me=g.find(x=>x.w===wort);for(const x of g){if(x.w===wort||rx(x.w).test(satz)||o.includes(x.w))continue;if(vor&&me.a!==x.a)continue;o.push(x.w)}}
 return shuffle(o).sort((a,b)=>(nur.has(b)?1:0)-(nur.has(a)?1:0)).slice(0,2)}

// Lernsätze eines Blatts, mit aufgelösten „Er/Sie/Es“
export const lernsaetze=text=>beziehe(sentences(text).map(s=>satzArt(s)).filter(x=>x.art==='info'&&(ganzerSatz(x.s)||/^[^.]{2,40}: /.test(x.s))).map(x=>x.s));
export function makeItems(text,subject){
 const id=uid(),items=[],roh=sentences(text.split('\n').filter(l=>!/^\s*[\p{L} '’\/]{2,30}\s(?:[-–—=]|→)\s[\p{L}„][^.!?]{1,50}$/u.test(l)).join('\n')).map(s=>({s,...satzArt(s)}));
 let imTeil=false;const lines=text.split('\n').map(l=>l.trim());
 const denk=roh.filter(x=>x.art==='denk').map(x=>x.s),info=beziehe(roh.filter(x=>x.art==='info'&&/[.!]$/.test(x.s)&&x.s.length>14&&x.s.length<320&&/\p{L}{4}/u.test(x.s)&&!x.s.includes('__')&&ganzerSatz(x.s)).map(x=>x.s.replace(/^[A-ZÄÖÜ][^.:!?]{2,45}? (?=(Der|Die|Das|Unter|Im|In|Am|Nach) \p{L}+ [^.]*\.$)/u,m=>/[a-zäöü]\s$/.test(m)&&m.trim().split(' ').length<=1?'':m)));
 const kw=keywords(info),alleW=new Set([...kw.keys()]),src=s=>`Auf deinem Blatt steht: „${s}“`;
 const add=o=>{if(/_____/.test(o.q)&&!lueckeOk(o.q.replace(/^(Welches Wort fehlt|Welche Zahl fehlt|Wie viele)\?\s*/,'')))return;if(items.length<44&&!items.some(i=>i.q===o.q&&i.type===o.type))items.push({id:`${id}-${items.length}`,...o})};
 // 1) Begriffe mit Erklärung: „Fest: …“, „house - Haus“
 const pairs=[];
 for(const l0 of lines){const l=l0.replace(/^([•*–-]|\d+[.)])\s*/,''),m=l.match(/^([\p{L}][\p{L} '’()\/.-]{1,40}?)\s*(?:\s[-–—]\s|=|:|→)\s*([\p{L}„(][^=]{1,140})$/u);
  if(m&&!/_{2,}|\?$/.test(l)&&satzArt(l).art==='info'&&!/^(aufgabe|tipp|hinweis|merke|achtung|beispiel|lösung|thema|unit|text|zum beispiel|material|wichtig|info|quelle)\b/i.test(m[1])&&satzArt(m[2]).art==='info'&&m[1].split(' ').length<=4)pairs.push([m[1].trim(),m[2].trim().replace(/[.;,]$/,'')])}
 const vocab=pairs.length>=3&&pairs.filter(p=>p[1].split(' ').length<=4).length>pairs.length*.6,eng=subject==='Englisch';
 const art=b=>/^(der|die|das|ein|eine) /.test(b)?'n':/en$/.test(b)&&/^\p{Ll}/u.test(b)?'v':/^\p{Lu}/u.test(b)?'n':'x';
 for(const[a,b]of pairs){
  const rest=pairs.filter(p=>p[1]!==b&&p[0]!==a),nah=shuffle(rest).sort((x,y)=>(art(y[1])===art(b))-(art(x[1])===art(b))).slice(0,2);
  add({type:'card',q:vocab?(eng?`Was heißt „${a}“?`:`Was gehört zu „${a}“?`):`Was bedeutet „${a}“?`,a:cap2(b,vocab),ex:`${a}: ${b}`});
  if(nah.length===2){add({type:'mc',q:vocab?(eng?`Was bedeutet „${a}“?`:`Was passt zu „${a}“?`):`Welche Erklärung passt zu „${a}“?`,a:b,opts:[b,...nah.map(x=>x[1])],ex:`${a}: ${b}`});
   if(!vocab)add({type:'mc',q:`Welcher Begriff ist gemeint? „${b}“`,a,opts:[a,...nah.map(x=>x[0])],ex:`${a}: ${b}`})}
  if(eng&&vocab&&a.split(' ').length<=2)add({type:'input',q:`Schreibe auf Englisch: ${b}`,a,alt:[a,a.replace(/^to /,''),...a.split('/').map(x=>x.trim())],ex:`${b} = ${a}`})}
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
 // 5) „Stimmt das?“ nur mit klar gegensätzlichen Begriffen
 let k=0;for(const s of info){if(k>=4)break;if(pairs.some(p=>s.startsWith(p[0]+':')))continue;for(const g of BANK){const a=g.find(x=>rx(x.w).test(s));if(!a||a.a==='-'&&!/^(fest|flüssig|gasförmig)$/i.test(a.w)||/^(Kaiser|König|Reichs|Bundes|Minute|Sekunde|Stunde|Herz$)/.test(a.w))continue;const b=g.find(x=>x.w!==a.w&&x.a===a.a&&alleW.has(x.w)&&!rx(x.w).test(s));if(!b||(s.match(new RegExp(rx(a.w).source,'gu'))||[]).length!==1)continue;
  const falsch=k%2===0;if(falsch&&pruefe(s.replace(rx(a.w),`$1${b.w}`),info).s!=='widerspruch')continue;add({type:'mc',tf:1,q:`Stimmt das? „${falsch?s.replace(rx(a.w),`$1${b.w}`):s}“`,a:falsch?'Nein, stimmt nicht':'Ja, stimmt',opts:['Ja, stimmt','Nein, stimmt nicht'],ex:`Richtig ist: „${s}“`});k++;break}}
 // 6) Karten zu wichtigen Themenwörtern
 const nach=new Map();for(const s of info){const u=subjekt(s);if(u&&kw.has(u.kern)&&!defs.some(d=>d[2]===s)&&!pairs.some(p=>s.startsWith(p[0])))nach.set(u.t,[...(nach.get(u.t)||[]),s])}
 for(const[t,ss]of nach){if(items.filter(i=>i.type==='card').length>=14)break;if(items.some(i=>i.type==='card'&&ss.some(s=>i.ex===src(s))))continue;add({type:'card',q:`Was weißt du über ${low(t).replace(/^der /,'den ').replace(/^ein (?=\p{Lu})/u,'einen ')}?`,a:ss.slice(0,3).join(' '),ex:''})}
 // 7) Rechnen, mit Lösungsweg
 rechnen(text,add);
 // 8) Aufgaben vom Blatt, mit passender Stelle als Lösungshilfe
 for(const s of denk){if(s.length<9||s.length>260||(subject==='Mathe'&&/[=]/.test(s)))continue;
  const wl=(s.match(/\p{Lu}[\p{L}-]{3,}/gu)||[]).slice(/^\p{Lu}/u.test(s)?1:0).filter(w=>!STOP.has(w.toLowerCase())).map(w=>w.replace(/(ung|ion|ation|en|n|e|s|es)$/,'').replace(/(at)$/,'')),hit=info.map((x,i)=>({x,i,v:wl.filter(w=>x.toLowerCase().includes(w.toLowerCase())).length})).filter(y=>y.v).sort((a,b)=>b.v-a.v||a.i-b.i).slice(0,3).sort((a,b)=>a.i-b.i).map(y=>y.x);
  const gl=(s.match(/\p{L}{5,}/gu)||[]).filter(w=>GLOSSAR[w]).slice(0,2).map(w=>`${w}: ${GLOSSAR[w]}.`);
  add({type:'task',q:s,a:[...gl,...hit].join(' '),ex:hit.length?`So gehst du vor: 1. Das wichtigste Wort in der Aufgabe finden${wl.length?` (${(s.match(/\p{Lu}[\p{L}-]{3,}/gu)||[]).slice(/^\p{Lu}/u.test(s)?1:0).slice(0,2).join(', ')})`:''}. 2. Die Stelle auf dem Blatt suchen. 3. Mit eigenen Worten antworten.`:'',stelle:hit.length||gl.length?1:0})}
 // Zusammenfassung: nur Lernstoff
 const sc=info.map((s,i)=>({s,i,v:[...kw].reduce((x,[w,z])=>x+(rx(w).test(s)?z:0),0)/Math.sqrt(s.split(' ').length)+(defs.some(d=>d[2]===s)?6:0)+(/wichtig|merke|immer|grundregel/i.test(s)?2:0)}));
 let summary=sc.sort((a,b)=>b.v-a.v).slice(0,info.length>9?7:6).sort((a,b)=>a.i-b.i).map(x=>x.s);
 if(pairs.length&&summary.length<3)summary=[...pairs.slice(0,8).map(p=>`${p[0]}: ${p[1]}`),...summary.filter(s=>!pairs.some(p=>s.startsWith(p[0])))].slice(0,8);
 const glossar=Object.entries(GLOSSAR).filter(([w])=>rx(w).test(info.join(' '))&&!defs.some(d=>d[0].endsWith(w))).map(([w,e])=>[w,e]).slice(0,6);
 const simple=[],kern=defs[0]?.[2]||summary[0];
 if(kern&&!vocab)simple.push('Das Wichtigste zuerst: '+kuerzer(kern));
 const st=summary.filter(s=>s!==kern).map(kuerzer);if(st.length&&!vocab)simple.push('Schritt für Schritt:\n'+st.map((s,i)=>`${i+1}. ${s}`).join('\n'));
 if(glossar.length)simple.push('Schwere Wörter, einfach gesagt:\n'+glossar.map(([w,e])=>`${w}: ${e}.`).join('\n'));
 return{summary:summary.map(kuerzer),simple,glossar,example:'',items}}

function rechnen(text,add){const T=text.replace(/−|–/g,'-');
 for(const m of T.matchAll(/(?<![\d,.\/a-z)])(\d{1,5}(?:,\d+)?)\s*([+\-·*×x:÷])\s*(\d{1,5}(?:,\d+)?)\s*=(?![ \t]*\d*[a-z])/gi)){const a=+m[1].replace(',','.'),b=+m[3].replace(',','.'),c=m[2],v=c==='+'?a+b:c==='-'?a-b:/[:÷]/.test(c)?(b?a/b:NaN):a*b,sy=c==='+'?'+':c==='-'?'−':/[:÷]/.test(c)?':':'·';
  if(isFinite(v))add({type:'input',q:`${de(a)} ${sy} ${de(b)} = ?`,a:de(v),tol:.01,ex:`${de(a)} ${sy} ${de(b)} = ${de(v)}`})}
 for(const m of T.matchAll(/(\d+(?:,\d+)?) ?(?:%|Prozent) von (\d+(?:,\d+)?)/g)){const p=+m[1].replace(',','.'),g=+m[2].replace(',','.');add({type:'input',q:`Wie viel sind ${de(p)} % von ${de(g)}?`,a:de(p*g/100),tol:.01,ex:`1. Ein Prozent: ${de(g)} : 100 = ${de(g/100)}. 2. Mal ${de(p)}: ${de(g/100)} · ${de(p)} = ${de(p*g/100)}.`})}
 // ax + b = cx + d
 const seite=t=>{let a=0,b=0;const z=t.replace(/\s/g,'').replace(/[·*]/g,'');if(!z||/[^0-9xX+\-]/.test(z))return null;for(const g of z.match(/[+-]?[^+-]+/g)||[]){const m=g.match(/^([+-]?)(\d*)([xX]?)$/);if(!m||!m[2]&&!m[3])return null;const v=(m[1]==='-'?-1:1)*(m[2]?+m[2]:1);m[3]?a+=v:b+=v}return[a,b]};
 const X=n=>n===1?'x':n===-1?'−x':`${de(n)}x`,pm=n=>n<0?`− ${-n}`:`+ ${n}`;
 for(const l of T.split('\n')){const m=l.replace(/^\s*(?:[a-z]\s*\)|\d+\s*[.)])\s*/i,'').match(/^([0-9xX+\-·* ]+)=([0-9xX+\-·* ]+)$/);if(!m||!/x/i.test(l))continue;const L=seite(m[1]),R=seite(m[2]);if(!L||!R)continue;const a=L[0]-R[0],b=R[1]-L[1];if(!a)continue;const x=b/a,st=[];
  if(R[0])st.push(`Alle x nach links: ${X(a)}${L[1]?' '+pm(L[1]):''} = ${de(R[1])}`);if(L[1])st.push(`${L[1]>0?'Minus':'Plus'} ${Math.abs(L[1])} auf beiden Seiten: ${X(a)} = ${de(b)}`);if(a!==1)st.push(`Durch ${de(a)} teilen: x = ${de(x)}`);else st.push(`Fertig: x = ${de(x)}`);
  const z=(p)=>`${p[0]?X(p[0]):''}${p[1]||!p[0]?(p[0]?' '+pm(p[1]):de(p[1])):''}`;add({type:'input',q:`Löse: ${z(L)} = ${z(R)}`,a:de(x),tol:.01,ex:st.map((s,i)=>`${i+1}. ${s}.`).join(' ')})}}
// Schwierigkeit anpassen: 1 leicht (Auswahl), 2 mittel, 3 schwer (selbst schreiben)
export function anpassen(it,lv){
 if(lv===1&&it.type==='input'){const s=String(it.a).replace('−','-').replace(',','.');if(/^-?\d+(\.\d+)?$/.test(s)){const v=+s,d=(s.split('.')[1]||'').length,o=new Set(),r=x=>+x.toFixed(d);for(const c of shuffle([v*2,v+1,v-1,v*10,v/10,v+10,v/2,v+2]))if(r(c)!==v&&(v<0||r(c)>0)&&Math.abs(c-r(c))<1e-9)o.add(de(r(c)));const f=[...o].slice(0,2);if(f.length===2)return{...it,type:'mc',opts:[it.a,...f]}}}
 if(lv===3&&it.type==='mc'&&it.luecke)return{...it,type:'input',q:it.q.replace(/^Welches Wort fehlt\?|^Wie viele\?/,m=>m+' Schreibe es.'),alt:[it.a],opts:undefined};
 return it}
export const levelText={q:'Schülerin, 9. Klasse Mittelschule in Bayern, Vorbereitung auf den Quali',r:'Schülerin, 9. Klasse Realschule in Bayern',k:'Auszubildende zur Kinderpflegerin in Bayern',f:'Schülerin'};
export const aiPrompt=(topic,kind)=>`Du bist eine geduldige Lehrerin. Ich lerne mit diesem Arbeitsblatt. Ich bin: ${levelText[kind]||levelText.f}. Fach: ${topic.subject}. Thema: ${topic.title}.

Erstelle daraus Lerninhalte in sehr einfacher Sprache: kurze Sätze, keine unnötigen Fremdwörter, Beispiele aus dem Alltag. Alles muss fachlich stimmen. Korrigiere offensichtliche Lesefehler im Text.

Antworte NUR mit JSON in genau dieser Form:
{"zusammenfassung":["3 bis 5 kurze Sätze"],"erklaerungen":["sehr einfache Erklärung","andere Erklärung mit einem Bild oder Vergleich","Schritt für Schritt"],"beispiel":"ein praktisches Beispiel","karten":[{"frage":"","antwort":"","quelle":"genauer Satz vom Arbeitsblatt"}],"quiz":[{"frage":"","richtig":"","falsch":["",""],"aussage":"ganzer richtiger Satz, der die richtige Antwort wörtlich enthält","quelle":"genauer Satz vom Arbeitsblatt","erklaerung":""}],"aufgaben":[{"frage":"","loesung":"","erklaerung":""}]}
Bitte 6 Karten, 8 Quizfragen und 4 Aufgaben.

TEXT VOM ARBEITSBLATT:
${topic.text}`;
export function parseAi(raw,text=''){
 let s=String(raw).trim();const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<=a)throw Error('In der Antwort ist kein Lernpaket. Kopiere bitte die ganze Antwort.');
 s=s.slice(a,b+1);let j;
 const tries=[s,s.replace(/,\s*([}\]])/g,'$1'),s.replace(/[\u201C\u201D]/g,'"').replace(/,\s*([}\]])/g,'$1')];
 for(const t of tries){try{j=JSON.parse(t);break}catch{}}
 if(!j)throw Error('Die Antwort ist nicht vollständig. Kopiere sie noch einmal ganz.');
 const st=x=>typeof x==='string'||typeof x==='number'?String(x).trim().slice(0,1500):'',arr=x=>Array.isArray(x)?x:x?[x]:[],id=uid(),items=[];
 const saetze=text?lernsaetze(text):[];let weg=0;const zit=(q,e)=>[e,q&&`Auf deinem Blatt steht: „${q}“`].filter(Boolean).join(' ');
 const gut=(aus,q)=>{if(!text||!aus)return true;const r=pruefe(aus,saetze,q);if(r.s==='widerspruch'){weg++;return false}return true};
 const add=o=>items.push({id:`${id}-${items.length}`,...o});
 arr(j.karten).forEach(k=>st(k?.frage)&&st(k?.antwort)&&gut(st(k.antwort),st(k.quelle))&&add({type:'card',q:st(k.frage),a:st(k.antwort),ex:zit(st(k.quelle),st(k.erklaerung))}));
 arr(j.quiz).forEach(k=>{const r=st(k?.richtig),f=[...new Set(arr(k?.falsch).map(st))].filter(x=>x&&x!==r).slice(0,3);if(st(k?.frage)&&r&&f.length&&gut(st(k.aussage),st(k.quelle)))add({type:'mc',q:st(k.frage),a:r,opts:[r,...f],ex:zit(st(k.quelle),st(k.erklaerung))})});
 arr(j.aufgaben).forEach(k=>st(k?.frage)&&st(k?.loesung)&&add({type:'task',q:st(k.frage),a:st(k.loesung),ex:st(k.erklaerung)}));
 const res={summary:arr(j.zusammenfassung).map(st).filter(Boolean),simple:arr(j.erklaerungen).map(st).filter(Boolean),example:st(j.beispiel),items,weg};
 if(!items.length&&!res.simple.length)throw Error('In der Antwort sind keine Lerninhalte.');
 return res}

const FIT={prozent:'prozent|rabatt|grundwert|mehrwertsteuer',zins:'zinsen|zinssatz|kapital|jahreszins',gleichung:'gleichung|löse|berechne x|\\dx',pythagoras:'pythagoras|hypotenuse|kathete|rechtwinklig',flaechen:'flächeninhalt|umfang|rechteck|dreieck|radius|durchmesser',koerper:'volumen|zylinder|quader|pyramide|kegel|oberfläche',dreisatz:'dreisatz|proportional|zuordnung',brueche:'bruch|brüche|nenner|zähler|dezimal',potenz:'potenz|zehnerpotenz|hochzahl|exponent',funktion:'lineare funktion|steigung|achsenabschnitt|gerade',lgs:'gleichungssystem|einsetzungsverfahren|additionsverfahren',quadrat:'quadratische|wurzel|parabel',dass:'dass|das oder dass',komma:'komma|nebensatz|aufzählung|zeichensetzung',gross:'großschreibung|kleinschreibung|nominalisierung|groß- und',zeiten:'präteritum|perfekt|plusquamperfekt|futur|zeitform',argument:'argument|erörterung|begründung|behauptung|stellungnahme',text:'inhaltsangabe|zusammenfassung|textverständnis',stil:'metapher|vergleich|personifikation|stilmittel|sprachliche mittel|alliteration',faelle:'nominativ|genitiv|dativ|akkusativ|satzglied|subjekt|prädikat',epresent:'simple present|present progressive|progressive',epast:'simple past|present perfect|irregular verbs',eif:'if-clause|if clause|conditional|if-sätze',epassive:'passive',strom:'spannung|stromstärke|widerstand|volt|ampere|ohm|stromkreis',atom:'atom|proton|elektron|neutron|molekül|periodensystem',demokratie:'demokratie|grundgesetz|gewaltenteilung|legislative|exekutive|judikative|bundestag',entwicklung:'feinmotorik|grobmotorik|motorik|entwicklungsbereich',bindung:'bindung|eingewöhnung|bezugsperson',spiel:'rollenspiel|freispiel|regelspiel|funktionsspiel|spielform',hygiene:'hygiene|wickeln|händewaschen|desinfektion',recht:'aufsichtspflicht|schweigepflicht|kindeswohl',ernaehrung:'ernährung|allergie|vollkorn|lebensmittel',beobachten:'beobachtung|beobachten|dokumentation',kommunikation:'ich-botschaft|aktives zuhören|kommunikation'};
export function findPack(text,subject,packs){const low=text.toLowerCase();let best=null,bs=0;
 for(const p of packs){if(p.kind!=='pack'||p.subject!==subject)continue;const k=FIT[p.id.slice(2)];if(!k)continue;const hits=low.match(new RegExp(k,'g'))||[],n=Math.min(4,hits.length)+new Set(hits).size*1.5;if(n>bs){bs=n;best=p}}
 return bs>=3.5?best:null}
export function withPack(res,pack,id){if(!pack)return res;
 return{...res,base:pack.id,simple:[...pack.simple,...res.simple],example:pack.example,items:[...res.items,...pack.items.filter(i=>i.type==='gen').slice(0,4).map((i,k)=>({type:'gen',g:i.g,id:`${id}-g${k}`}))]}}
