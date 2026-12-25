import {GROSS} from './pfad.js';
import {ausBloecken} from './zeilen.js';
// Texterkennung auf dem Gerät: kein Bild verlässt das Handy
const V=GROSS+'vendor/';
let wk=null,wl='',prog=()=>{};
const simd=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch{return false}};
async function worker(lang){
 if(wk&&wl===lang)return wk;if(wk){await wk.terminate();wk=null}
 const T=(await import(V+'tess/tesseract.esm.min.js')).default;
 let fail;const err=new Promise((_,j)=>fail=j);
 wk=await Promise.race([T.createWorker(lang,1,{workerPath:new URL('../vendor/worker.min.js',import.meta.url).href,corePath:V+`tess/tesseract-core-${simd()?'simd-lstm':'lstm'}.wasm.js`,langPath:V+'tess',workerBlobURL:false,cacheMethod:'none',logger:m=>m.status==='recognizing text'&&prog(m.progress),errorHandler:e=>fail(e)}),err]);
 await wk.setParameters({preserve_interword_spaces:'0'});wl=lang;return wk}
export async function stopOcr(){if(wk){await wk.terminate();wk=null}}
export async function toCanvas(src,rot=0,max=2200){
 let im;
 if(src instanceof HTMLCanvasElement)im=src;
 else{const url=URL.createObjectURL(src);try{im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Dieses Bild kann ich nicht öffnen. Mach bitte ein neues Foto.'));i.src=url})}finally{setTimeout(()=>URL.revokeObjectURL(url),5e3)}}
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(max/Math.max(w,h),max>1500&&Math.max(w,h)<1100?1.8:1),c=document.createElement('canvas'),q=rot%180!==0;
 c.width=Math.round((q?h:w)*k);c.height=Math.round((q?w:h)*k);const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.drawImage(im,-w*k/2,-h*k/2,w*k,h*k);return c}
// Schatten herausrechnen und Kontrast anheben
function enhance(c){
 const w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,w,h),d=im.data,B=24,gw=Math.ceil(w/B),gh=Math.ceil(h/B),bg=new Float32Array(gw*gh);
 for(let i=0;i<d.length;i+=4)d[i]=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
 for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){const v=[];for(let y=gy*B;y<Math.min(h,gy*B+B);y+=3)for(let q=gx*B;q<Math.min(w,gx*B+B);q+=3)v.push(d[(y*w+q)*4]);v.sort((a,b)=>a-b);bg[gy*gw+gx]=v[v.length*.85|0]}
 const sm=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let q=0;q<gw;q++){let m=0,s=0,n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const yy=y+a,xx=q+b;if(yy<0||xx<0||yy>=gh||xx>=gw)continue;const v=bg[yy*gw+xx];s+=v;n++;if(v>m)m=v}sm[y*gw+q]=(m+s/n)/2}
 for(let y=0;y<h;y++){const fy=Math.min(gh-1.001,Math.max(0,y/B-.5)),y0=fy|0,ty=fy-y0,y1=Math.min(gh-1,y0+1);for(let q=0;q<w;q++){const fx=Math.min(gw-1.001,Math.max(0,q/B-.5)),x0=Math.max(0,fx|0),tx=fx-x0,x1=Math.min(gw-1,x0+1);
  const b=(sm[y0*gw+x0]*(1-tx)+sm[y0*gw+x1]*tx)*(1-ty)+(sm[y1*gw+x0]*(1-tx)+sm[y1*gw+x1]*tx)*ty,i=(y*w+q)*4;let v=d[i]/Math.max(30,b);v=(v-.35)/.55;d[i]=d[i+1]=d[i+2]=Math.max(0,Math.min(255,v*255));}}
 x.putImageData(im,0,0);return c}
export async function readImage(src,{rot=0,lang='deu',onProgress=()=>{}}={}){
 const w=await worker(lang),run=async(r,max,p)=>{prog=p;const c=enhance(await toCanvas(src,r,max));const{data}=await w.recognize(c,{rotateAuto:true},{text:true,blocks:true});c.width=c.height=0;return{text:ausBloecken(data.blocks)||data.text,conf:data.confidence,rot:r}};
 let res=await run(rot,2200,v=>onProgress(v*.8));
 // Foto liegt auf der Seite oder steht Kopf? Klein testen, dann richtig lesen.
 if(res.conf<62||res.text.trim().length<15){const t=[];for(const a of[90,270,180])t.push(await run((rot+a)%360,1300,()=>{}));t.sort((a,b)=>b.conf-a.conf);
  if(t[0].conf>res.conf+8&&t[0].text.trim().length>15)res=await run(t[0].rot,2200,v=>onProgress(.8+v*.2))}
 onProgress(1);return res}
export async function readPdf(file,{lang='deu',onProgress=()=>{},maxPages=12}={}){
 const P=await import(V+'pdf/pdf.min.js');P.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.min.js',import.meta.url).href;
 let doc;try{doc=await P.getDocument({data:await file.arrayBuffer(),standardFontDataUrl:V+'pdf/standard_fonts/',isEvalSupported:false}).promise}catch(e){throw Error(e.name==='PasswordException'?'Dieses PDF ist mit einem Passwort geschützt.':'Dieses PDF kann ich nicht öffnen.')}
 const n=Math.min(doc.numPages,maxPages),pages=[];
 for(let i=1;i<=n;i++){const pg=await doc.getPage(i),tc=await pg.getTextContent();let t='',ly=null;
  for(const it of tc.items){if(!('str'in it))continue;const y=it.transform[5];if(ly!==null&&Math.abs(y-ly)>2&&!t.endsWith('\n'))t+=(Math.abs(y-ly)>22?'\n\n':'\n');t+=it.str;if(it.hasEOL)t+='\n';ly=y}
  const v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(3,2000/Math.max(v0.width,v0.height))}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  let conf=100;if(t.replace(/\s/g,'').length<30){const r=await readImage(c,{lang,onProgress:p=>onProgress((i-1+p)/n)});t=r.text;conf=r.conf}
  const th=await toCanvas(c,0,1400);pages.push({text:t,conf,blob:await new Promise(o=>th.toBlob(o,'image/jpeg',.75))});onProgress(i/n)}
 const total=doc.numPages;await doc.destroy();return{pages,cut:total>n?total:0}}
