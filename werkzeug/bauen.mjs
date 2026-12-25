// Nach jeder Änderung ausführen: node werkzeug/bauen.mjs
import fs from 'fs';import path from 'path';
const L=process.env.LUCIDE||'/home/claude/lib/node_modules/lucide-static/icons/',O=path.resolve(import.meta.dirname,'..')+'/';
const m={sun:'sun',camera:'camera',books:'library',cal:'calendar-check',chart:'chart-column',back:'arrow-left',gear:'settings',speak:'volume-2',mic:'mic',help:'circle-help',check:'check',x:'x',plus:'plus',image:'image',file:'file-text',type:'text-cursor-input',edit:'pencil',trash:'trash-2',share:'share-2',copy:'copy',rotate:'rotate-cw',bell:'bell',down:'download',up:'upload',user:'user-round',bulb:'lightbulb',next:'chevron-right',calc:'calculator',pen:'pen-line',globe:'languages',flask:'flask-conical',land:'landmark',baby:'baby',heart:'heart-handshake',scale:'scale',apple:'apple',folder:'folder',repeat:'repeat-2',clock:'clock',stop:'square',spark:'wand-sparkles',shield:'shield-check',target:'target',play:'play',pause:'pause',fwd:'skip-forward',prev:'skip-back'};
if(fs.existsSync(L)){let s='// Symbole: Lucide (ISC-Lizenz)\nconst P={';
for(const k in m){let f=L+m[k]+'.svg';if(!fs.existsSync(f)){console.log('fehlt',m[k]);continue}
 s+=k+":'"+fs.readFileSync(f,'utf8').replace(/<!--.*?-->/s,'').replace(/^[\s\S]*?<svg[\s\S]*?>/,'').replace('</svg>','').replace(/\s*\n\s*/g,'').trim()+"',\n";}
s+="};\nexport const icon=(n,c='')=>`<svg class=\"i ${c}\" viewBox=\"0 0 24 24\" aria-hidden=\"true\">${P[n]||''}</svg>`;\n";
fs.writeFileSync(O+'js/icons.js',s)}
for(let h=6;h<22;h++)for(const mi of['00','30']){const t=String(h).padStart(2,'0')+mi;
fs.existsSync(O+'erinnerung')&&fs.writeFileSync(O+`erinnerung/${t}.ics`,['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lernen fuer Dumme//DE','BEGIN:VEVENT',`UID:lernen-${t}@lernen-fuer-dumme`,'DTSTAMP:20260101T000000Z',`DTSTART:20260101T${t}00`,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:Zeit zum Lernen','DESCRIPTION:Öffne die Lern-App und tippe auf „Heute lernen“.','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Zeit zum Lernen','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'));}
import c from 'crypto';
const walk=d=>fs.readdirSync(O+d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1).flatMap(x=>x.isDirectory()?walk(d+x.name+'/'):[d+x.name]);
const h=a=>{const x=c.createHash('sha1');a.forEach(f=>f!=='./'&&x.update(fs.readFileSync(O+f)));return x.digest('hex').slice(0,8)};
const G=path.resolve(O,process.env.APP1||'../lernen-fuer-dumme')+'/',wG=d=>fs.readdirSync(G+d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1).flatMap(x=>x.isDirectory()?wG(d+x.name+'/'):[d+x.name]);
const shell=['./','index.html','app.css','manifest.webmanifest',...walk('js/'),...walk('fonts/'),...walk('icons/'),...walk('vendor/')],hv=[...wG('vendor/').filter(f=>!/core-lstm|LICENSE|stimme\//.test(f)),...wG('audio/')],heavy=hv.map(f=>'../lernen-fuer-dumme/'+f);
const hx=c.createHash('sha1');hv.forEach(f=>hx.update(f));
fs.writeFileSync(O+'sw.js',fs.readFileSync(O+'sw.src.js','utf8').replace('__V__',h(shell)).replace('__B__',hx.digest('hex').slice(0,8)).replace('__SHELL__',JSON.stringify(shell)).replace('__HEAVY__',JSON.stringify(heavy)));
console.log('shell',shell.length,'heavy',heavy.length);
