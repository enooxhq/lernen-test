// Ton: 1. fertige Datei  2. schon erzeugte Datei  3. auf dem Gerät erzeugen  4. Stimme des Handys
import {sprechen,FEST} from './sprache.js';
import * as DB from './db.js';
import {GROSS} from './pfad.js';
const B=new URL('../',import.meta.url).href;let idx,bins=new Map(),W=null,wait=new Map(),nr=0;
const index=()=>idx??=fetch(GROSS+'audio/index.json').then(r=>r.json()).catch(()=>{idx=null;return{}});
export const M={files:['duration_predictor.int8.onnx','text_encoder.int8.onnx','vector_estimator.int8.onnx','vocoder.int8.onnx','indexer.bin','m4.bin']};
export const ready=async()=>{try{const c=await caches.open('lfd-stimme-1');return(await c.keys()).length>=M.files.length}catch{return false}};
export async function loadVoice(on,signal){const c=await caches.open('lfd-stimme-1'),tot=144.6e6;let got=0;
 for(const f of M.files){const u=GROSS+'vendor/stimme/'+f;const h=await c.match(u);if(h){got+=+h.headers.get('x-size')||0;on(Math.min(.99,got/tot));continue}
  const r=await fetch(u,{signal});if(!r.ok)throw Error('Laden fehlgeschlagen');const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;on(Math.min(.99,(got+n)/tot))}
  await c.put(u,new Response(new Blob(parts),{headers:{'x-size':String(n),'content-type':'application/octet-stream'}}));got+=n}
 on(1);DB.del('kv','stimme-aus').catch(()=>{})}
export const dropVoice=async()=>{W?.terminate();W=null;await caches.delete('lfd-stimme-1')};
function work(m){if(!W){W=new Worker(B+'js/stimme-worker.js',{type:'module'});W.onmessage=e=>{const w=wait.get(e.data.id);wait.delete(e.data.id);e.data.err?w?.no(Error(e.data.err)):w?.ok(e.data)};W.onerror=()=>{wait.forEach(w=>w.no(Error('Worker')));wait.clear();W?.terminate();W=null}}
 return new Promise((ok,no)=>{const id=++nr;wait.set(id,{ok,no});W.postMessage({...m,id})})}
let chain=Promise.resolve(),making=new Map();
const make=s=>{if(making.has(s.key))return making.get(s.key);const p=chain=chain.catch(()=>{}).then(async()=>{const h=await DB.get('audio',s.key);if(h)return new Blob([h.data],{type:'audio/wav'});const r=await work({text:s.t,lang:s.lang});await DB.put('audio',{id:s.key,data:r.wav,at:Date.now()});return new Blob([r.wav],{type:'audio/wav'})});making.set(s.key,p);p.catch(()=>{}).finally(()=>making.delete(s.key));return p};
export async function clip(s,create=true){
 const e=(await index())[s.key];
 if(e){try{const[f,o,n]=e;if(!bins.has(f)){if(bins.size>4)bins.delete(bins.keys().next().value);bins.set(f,fetch(GROSS+`audio/${f}.bin`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}))}return new Blob([(await bins.get(f)).slice(o,o+n)],{type:'audio/mp4'})}catch{bins.delete(e[0])}}
 const h=await DB.get('audio',s.key).catch(()=>null);if(h)return new Blob([h.data],{type:'audio/wav'});
 if(create&&await ready()){try{return await make(s)}catch(e){console.warn('Stimme',e.message)}}
 return null}
// Eigene Blätter im Hintergrund vorbereiten
export async function prepare(lines,subject){if(!await ready())return;for(const s of lines.flatMap(l=>sprechen(l,subject)))try{if(!(await index())[s.key]&&!await DB.get('audio',s.key))await make(s)}catch{return}
 const a=await DB.all('audio');if(a.length>700)for(const x of a.sort((p,q)=>p.at-q.at).slice(0,200))await DB.del('audio',x.id)}
export const has=async(text,subject)=>{const i=await index();for(const s of sprechen(text,subject))if(!i[s.key]&&!await DB.get('audio',s.key))return false;return true};

const A=new Audio();A.preload='auto';let run=0,url='',state={on:false,pause:false};
const silent=(()=>{const c={};return sec=>c[sec]??=(()=>{const n=8000*sec,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,s)=>[...s].forEach((x,i)=>v.setUint8(o+i,x.charCodeAt(0)));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);new Uint8Array(b,44).fill(128);return new Blob([b],{type:'audio/wav'})})()})();
// iPhone erlaubt Ton nur nach einem Tippen: beim ersten Tippen freischalten
let open=false;export const unlock=()=>{if(open)return;open=true;const u=URL.createObjectURL(silent(1));A.src=u;A.play().then(()=>{if(!state.on)A.pause()}).catch(()=>open=false)};
export const stop=()=>{run++;state.on=false;state.pause=false;A.pause();window.speechSynthesis?.cancel()};
export const playing=()=>state.on;
export const setRate=r=>{A.defaultPlaybackRate=A.playbackRate=r;rate=r};let rate=1;
const device=(s,me)=>new Promise(ok=>{if(!window.speechSynthesis)return ok();const u=new SpeechSynthesisUtterance(s.t);u.lang=s.lang==='en'?'en-GB':'de-DE';u.rate=rate*.95;
 const v=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').startsWith(s.lang)),q=n=>/premium|natural|neural|enhanced|erweitert|online/i.test(n.name)?3:/google|siri/i.test(n.name)?2:n.localService?1:0;v.sort((a,b)=>q(b)-q(a));if(v[0])u.voice=v[0];
 u.onend=u.onerror=ok;speechSynthesis.speak(u);const c=setInterval(()=>{if(me!==run){clearInterval(c);ok()}else if(!speechSynthesis.speaking&&!speechSynthesis.pending&&!state.pause){clearInterval(c);ok()}},400)});
const sound=(b,me)=>new Promise(ok=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);let c;const end=()=>{A.removeEventListener('ended',end);A.removeEventListener('error',end);clearInterval(c);ok()};c=setInterval(()=>me!==run&&end(),100);A.addEventListener('ended',end);A.addEventListener('error',end);A.src=url;A.playbackRate=rate;if(!state.pause)A.play().catch(e=>{if(e.name!=='AbortError')end()})});
// Spielt Segmente der Reihe nach. steps: [{text,subject}|{pause:Sekunden}]
export async function play(steps,{from=0,on=()=>{},end=()=>{}}={}){stop();const me=run;state.on=true;
 for(let i=from;i<steps.length;i++){if(me!==run)return;on(i);const st=steps[i];
  if(st.pause)await sound(silent(st.pause),me);
  else for(const s of sprechen(st.text,st.subject)){if(me!==run)return;const b=await clip(s);if(me!==run)return;b?await sound(b,me):await device(s,me)}}
 if(me===run){state.on=false;end()}}
export const pause=()=>{state.pause=true;A.pause();window.speechSynthesis?.pause()};
export const resume=()=>{state.pause=false;if(window.speechSynthesis?.paused)speechSynthesis.resume();if(A.src&&!A.ended)A.play().catch(()=>{})};
export {FEST};
