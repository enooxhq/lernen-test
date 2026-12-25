// Supertonic 3 (int8) im Browser, Stimme M4. Läuft nur auf dem Gerät.
import * as ort from '../../lernen-fuer-dumme/vendor/ort/ort.wasm.min.js';
const V=new URL('../../lernen-fuer-dumme/vendor/',import.meta.url).href;ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths={mjs:V+'ort/ort-wasm.js',wasm:V+'ort/ort-wasm.wasm'};ort.env.logLevel='error';
const SR=44100,CH=512,CC=6,LD=24;let m;
const file=async f=>{const c=await caches.open('lfd-stimme-1'),r=await c.match(V+'stimme/'+f);if(!r)throw Error('Stimme fehlt');return r.arrayBuffer()};
const init=()=>m??=(async()=>{const o={executionProviders:['wasm'],graphOptimizationLevel:'all'},s=async f=>ort.InferenceSession.create(new Uint8Array(await file(f)),o);
 const ix=new Int32Array(await file('indexer.bin')),st=new Float32Array(await file('m4.bin')),dp=await s('duration_predictor.int8.onnx'),te=await s('text_encoder.int8.onnx'),ve=await s('vector_estimator.int8.onnx'),vo=await s('vocoder.int8.onnx');
 return{ix,dp,te,ve,vo,ttl:new ort.Tensor('float32',st.slice(0,12800),[1,50,256]),sd:new ort.Tensor('float32',st.slice(12800),[1,8,16])}})().catch(e=>{m=null;throw e});
const T=(d,s)=>new ort.Tensor('float32',d,s);
async function one(text,lang,steps){const M=await init(),x=`<${lang}>${text.normalize('NFKD').replace(/[–—]/g,'-').replace(/’/g,"'")}</${lang}>`,ids=BigInt64Array.from([...x].map(c=>BigInt(M.ix[c.codePointAt(0)]??-1))),n=ids.length;
 const ti=new ort.Tensor('int64',ids,[1,n]),tm=T(new Float32Array(n).fill(1),[1,1,n]),dur=(await M.dp.run({text_ids:ti,style_dp:M.sd,text_mask:tm})).duration.data[0]/.95,emb=(await M.te.run({text_ids:ti,style_ttl:M.ttl,text_mask:tm})).text_emb;
 const wl=Math.floor(dur*SR),L=Math.ceil(wl/(CH*CC)),D=LD*CC,lm=T(new Float32Array(L).fill(1),[1,1,L]);let z=new Float32Array(D*L);for(let i=0;i<z.length;i++)z[i]=Math.sqrt(-2*Math.log(Math.max(1e-4,Math.random())))*Math.cos(2*Math.PI*Math.random());
 for(let k=0;k<steps;k++)z=(await M.ve.run({noisy_latent:T(z,[1,D,L]),text_emb:emb,style_ttl:M.ttl,latent_mask:lm,text_mask:tm,current_step:T(new Float32Array([k]),[1]),total_step:T(new Float32Array([steps]),[1])})).denoised_latent.data;
 return(await M.vo.run({latent:T(z,[1,D,L])})).wav_tts.data.slice(0,wl)}
const parts=t=>{const o=[];for(const s of t.split(/(?<=[.!?])\s+/)){if(o.length&&(o.at(-1)+s).length<220)o[o.length-1]+=' '+s;else o.push(s)}return o};
onmessage=async({data:{id,text,lang}})=>{try{const w=[];for(const p of parts(text)){w.push(await one(p,lang,6));w.push(new Float32Array(SR*.25))}
 const n=w.reduce((a,x)=>a+x.length,0),half=n>>1,b=new ArrayBuffer(44+half*2),v=new DataView(b),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));s(0,'RIFF');v.setUint32(4,36+half*2,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR/2,true);v.setUint32(28,SR,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,half*2,true);
 const f=new Float32Array(n);let o=0;for(const x of w){f.set(x,o);o+=x.length}for(let i=0;i<half;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,(f[i*2]+f[i*2+1])/2))*32767,true);
 postMessage({id,wav:b},[b])}catch(e){postMessage({id,err:String(e?.message||e)})}};
