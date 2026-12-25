// Aus fotografierten Zeilen wieder ganze Sätze machen
export const VERBFORM=/^(ist|sind|war|waren|hat|haben|hatte|hatten|wird|werden|wurde|wurden|kann|können|muss|müssen|soll|sollen|darf|dürfen|will|wollen|gibt|gab|floh|rief|ging|kam|fällt|fallen|begann|verlor|stieg|sank|entstand|fiel|fielen|blieb|hielt|ließ|schrieb|starb|trat|traf|lag|stand|sprach|gewann|floss|wuchs|zog|nahm|half|trug|schuf|erfand|bekam|\p{Ll}{2,}(t|te|ten|en|eln|ern))$/u;
const FUNKT=/^(der|die|das|des|dem|den|ein|eine|einen|einem|einer|eines|und|oder|aber|sowie|als|wie|zu|zum|zur|von|vom|in|im|ins|an|am|ans|auf|aus|bei|beim|mit|nach|vor|über|unter|durch|für|gegen|ohne|um|seit|bis|zwischen|etwa|nur|sehr|dass|weil|wenn|damit|ob|sich|nicht|kein|keine|ihr|ihre|sein|seine|dieser|diese|dieses|jeder|jede|jedes|viele|alle|einige|ca\.|bzw\.|z\.|B\.|the|a|an|of|to|and|in|is|are|with)$/i;
const NEU=/^(?:[•●▪*–-]\s|\(?\d{1,2}\s*[.)]\s+(?=\S)|[a-h]\s*\)\s|(?:aufgaben?|übung|tipp|hinweis|merke|material|info)\b\s*\d*\s*[:.)]?)/i;
const PAAR=/^[\p{L}][\p{L} '’()\/.-]{1,40}?(?:\s[-–—]\s|\s?=\s?|:\s|\s→\s)\S/u;
const wort=l=>l.trim().split(/\s+/);
const reinesRechnen=l=>/^[^\p{L}]*(?:[a-h]\s*\)\s*)?[\dxXyY\s+\-−–·*×:÷=%.,()²³√/]+$/u.test(l)&&/[=+:·*%−-]/.test(l);
const verb=l=>wort(l.replace(/[.,;:!?„“"]/g,'')).slice(1).some(w=>/^\p{Ll}/u.test(w)&&VERBFORM.test(w)&&!FUNKT.test(w));
// lines: Textzeilen; '' = Absatz
export function verbinde(text){
 const L=text.split('\n').map(l=>l.trim()),breite=Math.max(30,...L.filter(Boolean).map(l=>l.length)),out=[];let cur='',offen=false;
 const fertig=()=>{if(cur)out.push(cur);cur='';offen=false};
 for(let i=0;i<L.length;i++){const l=L[i];
  if(!l){if(cur&&!offen){fertig();out.push('')}continue}
  let j=i+1;while(j<L.length&&!L[j])j++;const next=L[j]||'',absatz=j>i+1;
  const allein=reinesRechnen(l)||PAAR.test(l)&&!/^[^:=–-]{0,40}[.!?]\s/.test(l)||/^(name|datum|klasse)\b.*[:_]/i.test(l);
  if(cur&&offen&&!NEU.test(l)&&!reinesRechnen(l)){cur+=' '+l}else{fertig();cur=l}
  const ende=/[.!?]["“”)]?$/.test(l)&&!/\b(z|B|ca|bzw|Nr|usw|Abb|d|h)\.$/.test(l);
  const istAnfang=cur===l,last=wort(l).at(-1).replace(/[,;]$/,'');
  // Überschrift: steht allein, kein Satz, kein offenes Ende
  const titel=istAnfang&&!/[.!?;,]$/.test(l)&&!/[.!?]\s/.test(l)&&l.length<=60&&!FUNKT.test(last)&&!verb(l)&&/^[\p{Lu}\d„]/u.test(l)&&/^[\p{Lu}\d„(•*–-]/u.test(next||'X')&&(absatz||l.length<breite*.72||!next);
  if(ende||allein&&(PAAR.test(next)||reinesRechnen(next)||NEU.test(next)||!next||absatz||/^\p{Lu}/u.test(next)&&!FUNKT.test(last)&&l.length<breite*.72)||titel||/:$/.test(l)||NEU.test(next)||!next){
   if(ende&&/\p{L}/u.test(l)&&next&&!absatz&&!NEU.test(next)&&!PAAR.test(next)){out.push(cur);cur='';offen=false}else fertig();if(absatz)out.push('')}
  else offen=true}
 fertig();return out.join('\n').replace(/\n{3,}/g,'\n\n').trim()}
// Zeilen der Texterkennung mit Position: Rauschen am Blattrand weg, echte Absätze behalten
export function ausBloecken(blocks){
 const Z=(blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]).map(z=>{let w=(z.words||[]).filter(x=>x.text.trim());const h=z.bbox.y1-z.bbox.y0;
  const rand=(a,b)=>/^[^\p{L}\d]{1,3}$|^.$/u.test(a.text)&&(Math.abs(b)>h*.55||a.confidence<55)&&!/^[-–•*]$/.test(a.text);
  while(w.length>2&&rand(w.at(-1),w.at(-1).bbox.x0-w.at(-2).bbox.x1)&&!/^[=?]$/.test(w.at(-1).text))w.pop();
  // Einzelne Buchstaben am Rand sind Lesefehler, außer in Formeln und bei „a)“
  if(!z.words?.some(x=>/[=+·<>]|^\d/.test(x.text))){while(w.length>2&&/^\p{L}$/u.test(w[0].text))w.shift();while(w.length>2&&/^\p{L}$/u.test(w.at(-1).text))w.pop()}
  while(w.length>2&&rand(w[0],w[1].bbox.x0-w[0].bbox.x1))w.shift();
  return{t:w.map(x=>x.text).join(' '),y0:z.bbox.y0,y1:z.bbox.y1,h,x0:w[0]?.bbox.x0??z.bbox.x0,c:z.confidence}}).filter(z=>z.t&&/[\p{L}\d]/u.test(z.t)&&z.c>20);
 if(!Z.length)return'';const med=a=>[...a].sort((p,q)=>p-q)[a.length>>1]||0,H=med(Z.map(z=>z.h)),step=Z.slice(1).map((z,i)=>z.y0-Z[i].y0).filter(d=>d>0),S=med(step)||H*1.6;
 let o=Z[0].t;for(let i=1;i<Z.length;i++){const a=Z[i-1],b=Z[i],d=b.y0-a.y0;o+=(d>S*1.45||d<0||Math.max(a.h,b.h)>Math.min(a.h,b.h)*1.4&&a.h>H*1.3?'\n\n':'\n')+b.t}
 return o}
// Nur ganze Sätze taugen als Lernstoff
export function ganzerSatz(s){const w=wort(s.replace(/[„“"]/g,''));if(!/^[\p{Lu}\d]/u.test(w[0]||'')||!/[.!]$/.test(s.trim())||w.length<3)return false;
 const k=s.replace(/[.!]$/,''),l=wort(k).at(-1);if(FUNKT.test(l)&&!/^(auf|ab|an|aus|ein|mit|nach|vor|zu|um|über|unter|durch|nicht)$/.test(l)&&!(l==='sein'&&/\b(kann|können|muss|müssen|soll|sollen|darf|dürfen|wird|werden)\b/.test(k)))return false;
 if(/^(und|oder|sowie|des|dem|zu)$/i.test(w[0]))return false;return wort(k.replace(/[,;:]/g,'')).slice(1).some(x=>/^\p{Ll}/u.test(x)&&VERBFORM.test(x)&&!FUNKT.test(x))||PAAR.test(s)}
// Lücke nur, wenn genug Satz übrig bleibt
export const lueckeOk=s=>{const r=wort(s.replace(/_{3,}[.,]?/g,'').replace(/[.,!?„“]/g,''));return r.length>=4&&r.filter(x=>!FUNKT.test(x)&&!/^(er|sie|es|dabei|dort|hier|man)$/i.test(x)&&x.length>2).length>=2};
