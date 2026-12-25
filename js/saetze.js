// Lernsätze eines Blatts: ganze Sätze ohne Arbeitsanweisungen, „Er/Sie/Es“ aufgelöst
import {verbinde,ganzerSatz} from './zeilen.js';
export function sentences(t){
 const out=[];
 for(const b of verbinde(t).split('\n').map(x=>x.trim()).filter(Boolean)){
  if(/^(name|datum|klasse|date|class)\b\s*:?\s*[_.\s]*/i.test(b)&&b.length<60&&/[_:]/.test(b))continue;
  const s=b.replace(/^([•●▪*–-]|\(?\d{1,2}\s*[.)])\s+/,'').replace(/\b(z|d|u|v|o)\. ?(B|h|a|A|Chr)\./g,'$1$2§').replace(/\b(ca|usw|bzw|Nr|Dr|Abb|S|vgl)\./g,'$1§').replace(/(?<!\d)(\d{1,2})\.(?!\s(?:Der|Die|Das|Den|Dem|Ein|Eine|Er|Sie|Es|Im|In|Am|An|Auf|Bei|Beim|Nach|Vor|Nur|Dabei|Dann|Danach|Diese|Dieser|Dieses|Viele|Alle|Man|Wir|Wenn|Weil|Mit|Durch|Für|Seit|Unter|Über)\s)(?=\s?\p{L}|\d)/gu,'$1§').replace(/(\d)\.(?=\d)/g,'$1§').split(/(?<=[.!?])\s+(?=[\p{Lu}„\d])/u);
  s.forEach(x=>out.push(x.replace(/\b([zduvo])(B|h|a|A|Chr)§/g,'$1. $2.').replace(/(\d)§/g,'$1.').replace(/§/g,'.').trim()))}
 return out.filter(Boolean)}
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

// Satzanfang: Wer oder was? + Verb
const VERB=/^(ist|sind|war|waren|hat|haben|wird|werden|wurde|wurden|kann|können|gibt|geben|führt|führen|bringt|bringen|besteht|bestehen|sorgt|sorgen|liegt|liegen|entsteht|entstehen|dient|dienen|macht|machen|zeigt|zeigen|braucht|brauchen|enthält|enthalten|schützt|schützen|bildet|bilden|nimmt|nehmen|bewegt|bewegen|liefert|liefern|heißt|heißen|\p{Ll}{3,}(t|en|te|ten))$/u;
export function subjekt(s){const w=s.replace(/[.!]$/,'').split(' ');let k=0;if(/^(Der|Die|Das|Ein|Eine|Viele|Alle)$/.test(w[0]))k=1;
 while(k<Math.min(5,w.length)&&/^(\p{Ll}+(e|er|en|es)|\p{Lu}[\p{Ll}-]+(ende|bundene|ere|ige|liche|ische)|Sicher|Unsicher|Junge|Kleine|Große)$/u.test(w[k])&&!/^(wurde|werde|habe|hatte)$/.test(w[k]))k++;
 if(/^(Ein|Eine)$/.test(w[0])||!/^\p{Lu}[\p{L}-]{2,}$/u.test(w[k]||'')||!VERB.test(w[k+1]||'')||/^(Am|Im|In|Bei|Beim|Nach|Vor|Seit|Unter|Als|Wenn|Weil|Durch|Mit|Aus|Zum|Zur|Es|Er|Sie|Wir|Man|Dabei|Dadurch|Dort|Hier)$/.test(w[0]))return null;
 return{t:w.slice(0,k+1).join(' '),kern:w[k],verb:w[k+1],rest:w.slice(k+2).join(' ')}}
// „Es schlägt …“ → „Das Herz schlägt …“
export function beziehe(list){let last=null;return list.map(s=>{const m=s.match(/^(Er|Sie|Es) (\p{Ll}+)/u);if(m&&last){const a={Er:'Der',Sie:'Die',Es:'Das'}[m[1]];if(last.startsWith(a+' ')&&VERB.test(m[2])&&!/^(gibt|gab|ist wichtig|war einmal)$/.test(m[2]))return s.replace(m[1],last)}const u=subjekt(s);last=u?u.t:null;return s})}
export const lernsaetze=text=>beziehe(sentences(text).map(s=>satzArt(s)).filter(x=>x.art==='info'&&(ganzerSatz(x.s)||/^[^.]{2,40}(?:: | [-–=] )/.test(x.s))).map(x=>x.s));
