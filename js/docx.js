// Word (.docx) lesen: Text direkt aus der Datei, ohne Texterkennung. Seiten nach Seitenumbrüchen.
const ent=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&');
export function parseDocXml(xml){
 const pages=[[]];
 for(const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)){const p=m[0];let line='';
  for(const t of p.matchAll(/<w:lastRenderedPageBreak\/>|<w:br w:type="page"\/>|<w:tab\/>|<w:br\/>|<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>/g)){
   if(t[0].startsWith('<w:lastRenderedPageBreak')||t[0].startsWith('<w:br w:type'))pages.push([]);
   else if(t[0]==='<w:tab/>')line+=' ';else if(t[0]==='<w:br/>')line+='\n';else line+=ent(t[1]||'')}
  if(line.trim())pages.at(-1).push(line.trim())}
 return pages.map(l=>l.join('\n')).filter(t=>t.trim())}
export async function readDocx(file){
 const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer),bad=()=>new Error('Das ist keine gültige Word-Datei (.docx). Alte .doc-Dateien bitte in Word als .docx speichern.');
 let e=buf.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw bad();
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);
 for(let k=0;k<n&&dv.getUint32(p,true)===0x02014b50;k++){
  const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true),name=new TextDecoder().decode(buf.subarray(p+46,p+46+nl));
  if(name==='word/document.xml'){const s=off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),d=buf.subarray(s,s+csz);
   const raw=meth===0?d:new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
   const pages=parseDocXml(new TextDecoder().decode(raw));if(!pages.length)throw new Error('In dieser Word-Datei steht kein Text.');return pages}
  p+=46+nl+xl+cl}
 throw bad()}
