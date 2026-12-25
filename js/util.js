export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const de=n=>String(Math.round(n*100)/100).replace('.',',').replace('-','−');
// Tage als ganze Zahl in Ortszeit, damit Sommerzeit nichts verschiebt
export const dayNo=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
export const isoDay=s=>{const[y,m,t]=s.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,t)/864e5)};
export const todayIso=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const showDate=s=>{const[y,m,d]=s.split('-');return `${+d}.${+m}.${y}`};
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const clean=s=>String(s).toLowerCase().replace(/[−–]/g,'-').replace(/[’`´]/g,"'").replace(/[.!?;:„“"()]/g,' ').replace(/^(der|die|das|ein|eine|the|to|a|an) /,'').replace(/\s+/g,' ').trim();
const UNIT=/\s*(€|euro|%|prozent|cm³|cm²|cm|m³|m²|m|l|liter|g|kg|v|volt|a|ampere|ohm|ω|stunden?|h|km|stück)\s*$/i;
export const parseNum=s=>{s=String(s).trim().replace(/[−–]/g,'-').replace(/^[a-z]\s*=\s*/i,'').replace(UNIT,'').replace(/\s/g,'');
 let m;if(m=s.match(/^(-?\d+)\/(\d+)$/))return +m[2]?m[1]/m[2]:NaN;
 if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');
 s=s.replace(',','.');return /^-?\d*\.?\d+$/.test(s)?+s:NaN};
// 'ja' | 'fast' (Tippfehler) | 'nein'
export function check(input,item){
 const alts=item.alt?.length?item.alt:[item.a];
 if(!String(input).trim())return'nein';
 for(const a of alts){const x=parseNum(input),y=parseNum(a);
  if(!isNaN(y)){if(!isNaN(x)&&Math.abs(x-y)<=(item.tol??0.0001)+1e-9)return'ja';continue}
  if(clean(input)===clean(a))return'ja'}
 if(item.strict)return'nein';
 for(const a of alts){if(!isNaN(parseNum(a)))continue;const c=clean(a),i=clean(input);if(c.length>=5&&lev(i,c)<=(c.length>9?2:1))return'fast'}
 return'nein'}
