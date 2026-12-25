// Prüft Aussagen gegen das Arbeitsblatt: 'belegt' | 'widerspruch' | 'unklar'. Im Zweifel nie 'belegt'.
import {BANK} from './wissen.js';
import {VERBFORM} from './zeilen.js';
const MEHR=BANK.flat().map(x=>x.w).filter(w=>w.includes(' ')).sort((a,b)=>b.length-a.length);
const LEER=new Set('der die das des dem den ein eine einen einem einer eines ist sind war waren wird werden wurde wurden und auch also dann dabei es er sie sich man so dort hier da dass etwa ungefähr rund circa ca jeweils deshalb darum'.split(' '));
const GEGEN=[['weg','fort','zurück','hin'],['vom','von','zum','zur','ins'],['zu','ab'],['auf','ab'],['steigt','sinkt','fällt'],['steigen','sinken','fallen'],['zunehmen','abnehmen'],['erwärmt','kühlt'],['erwärmen','abkühlen','kühlen'],['warm','kalt'],['warme','kalte'],['wärmer','kälter'],['mehr','weniger'],['größer','kleiner'],['groß','klein'],['hoch','niedrig','tief'],['höher','niedriger','tiefer'],['lang','kurz'],['länger','kürzer'],['vor','nach'],['innen','außen'],['positiv','negativ'],['immer','nie','manchmal','selten'],['viel','wenig'],['viele','wenige'],['alle','keine','einige'],['nimmt','gibt'],['aufnehmen','abgeben'],['schnell','langsam'],['oben','unten'],['links','rechts'],['erste','zweite','letzte'],['ersten','zweiten','letzten'],['gewinnt','verliert'],['gewann','verlor'],['hell','dunkel'],['fest','flüssig','gasförmig'],['leicht','schwer'],['stark','schwach'],['ja','nein'],['erlaubt','verboten'],['aktiv','passiv'],['richtig','falsch'],['mit','ohne'],['nah','weit'],['früher','später'],['anfang','ende'],['nord','süd'],['verdunstet','kondensiert','gefriert'],['schmilzt','erstarrt','gefriert','verdampft'],['wegführen','hinführen'],['eng','frei']];
const NEG=/^(nicht|kein|keine|keinen|keinem|keiner|nie|niemals|weder|nichts)$/;
const ZW={null:0,ein:null,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12};
const stamm=w=>{w=w.toLowerCase();if(w.length<5)return w;return w.replace(/(ungen|innen|enen|ern|em|en|er|es|e|n|s)$/,m=>m==='innen'?'in':m==='ungen'?'ung':'')};
const binde=s=>MEHR.reduce((t,w)=>t.includes(w)?t.replaceAll(w,w.replace(/\.$/,'').replace(/ /g,'-')):t,s);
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
export function pruefe(aussage,saetze,zitat=''){
 if(zitat&&!zitatDa(zitat,saetze.join(' ')))return{s:'unklar',g:'Das Zitat steht nicht auf dem Blatt.',q:zitat};
 const teile=aussage.split(/(?<=[.!])\s+|;\s+|,\s+(?:während|aber)\s+/).map(x=>x.trim()).flatMap(x=>{const h=haelften(x);return h&&!saetze.some(s=>normal(s)===normal(x))?[h[0]+'.',...(VERBFORM.test(h[1].split(' ')[0])&&/^(?:Der|Die|Das)\s+\p{Lu}/u.test(h[0])?[h[0].match(/^(?:Der|Die|Das)\s+[\p{L}-]+/u)[0]+' '+h[1]+'.']:[h[1]+'.'])]:[x]}).filter(x=>inhalt(x).length);if(!teile.length)return{s:'unklar',g:'Leere Aussage.'};
 // Bezug auflösen: „Er …“ gehört zum Satz davor
 let v='';const r=teile.map(t=>{const m=t.match(/^(Er|Sie|Es)\s/);const x=m&&v?t.replace(/^(Er|Sie|Es)/,v):t;const u=t.match(/^((?:Der|Die|Das)\s+\p{Lu}[\p{L}-]+)/u);if(u)v=u[1];return teil(x,saetze,zitat)});
 return r.find(x=>x.s==='widerspruch')||r.find(x=>x.s==='unklar')||r[0]}
// Auswahlfrage: richtige Antwort belegt, falsche dürfen nicht auch stimmen
export function pruefeFrage({aussage,richtig,falsch=[],quelle=''},saetze){
 const r=pruefe(aussage,saetze,quelle);if(r.s!=='belegt')return r;const i=aussage.toLowerCase().indexOf(String(richtig).toLowerCase().replace(/[.]$/,''));
 if(i<0)return{s:'unklar',g:'Die Antwort kommt in der Aussage nicht vor.',q:quelle};
 for(const f of falsch){const a=aussage.slice(0,i)+f+aussage.slice(i+String(richtig).replace(/[.]$/,'').length);if(pruefe(a,saetze).s==='belegt')return{s:'widerspruch',g:`„${f}“ wäre auch richtig.`,q:r.q}}
 return r}
