import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const rq=createRequire(import.meta.url);let pw;try{pw=rq('playwright')}catch{pw=rq('/opt/npm-tools/node_modules/playwright')}
export const {chromium,webkit,devices}=pw;const APP1=process.env.APP1||path.resolve(import.meta.dirname,'../../lernen-fuer-dumme');
export const ROOT=path.resolve(import.meta.dirname,'..');
const T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',json:'application/json',webmanifest:'application/manifest+json',woff2:'font/woff2',ics:'text/calendar',wasm:'application/wasm',mp3:'audio/mpeg',m4a:'audio/mp4'};
// Unterordner wie bei GitHub Pages
export const serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{let p=decodeURIComponent(q.url.split('?')[0]);const alt=p.startsWith('/lernen-fuer-dumme/');if(!alt&&!p.startsWith('/lernen-test/')){a.writeHead(404);return a.end()}p=path.join(alt?APP1:ROOT,p.split('/').slice(2).join('/')||'index.html');if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':T[p.split('.').pop()]||'application/octet-stream'});a.end(d)})}).listen(0,()=>r({url:`http://localhost:${s.address().port}/lernen-test/`,close:()=>s.close()}))});
export const D=f=>path.join(import.meta.dirname,'daten',f);
