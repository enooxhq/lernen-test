// Quellenangabe: findet zu einer Frage die Seite, auf der die Antwort steht.
const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function seiteFinden(seiten,stelle){const q=norm(stelle);if(q.length<6||seiten.length<1)return 0;
 const N=seiten.map(norm),k=q.slice(0,Math.min(q.length,40));
 let i=N.findIndex(t=>t.includes(q));if(i<0)i=N.findIndex(t=>t.includes(k));if(i<0){const e=q.split(' ').slice(-4).join(' ');i=N.findIndex(t=>t.includes(e))}return i+1}
// Hängt „Seite N“ an die Erklärung jeder Aufgabe; nur wenn die Stelle eindeutig gefunden wird.
export function quellenAnhaengen(items,seiten){
 return items.map(it=>{if(!it.ex&&!(it.a&&it.a.length>=12))return it;if(!it.ex){const n=seiteFinden(seiten,it.a);return n?{...it,pg:n,ex:`Auf deinem Blatt (Seite ${n}) steht: „${it.a}“`}:it}const m=it.ex.match(/„([^“]{6,})“/),st=m?m[1]:it.type==='task'?(it.a||''):it.ex.replace(/^[^:]*:\s*/,'');
  const n=seiteFinden(seiten,st);if(!n)return it;
  return{...it,pg:n,ex:/^Auf deinem Blatt steht:/.test(it.ex)?it.ex.replace('Auf deinem Blatt steht:',`Auf deinem Blatt (Seite ${n}) steht:`):`${it.ex} (Seite ${n})`}})}
