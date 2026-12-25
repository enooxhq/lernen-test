import {$,$$,esc,uid,shuffle,de,dayNo,isoDay,todayIso,showDate,check} from './util.js';
import {icon} from './icons.js';
import * as DB from './db.js';
import {PACKS} from './packs.js';
import {fill,GEN} from './gen.js';
import * as L from './learn.js';
import * as M from './make.js';
import * as T from './audio.js';
import {bild} from './bilder.js';
import {ILLU} from './illu.js';
import {FEST} from './sprache.js';

const KINDS={q:['Quali','9. Klasse Mittelschule'],r:['Realschule','9. Klasse'],k:['Kinderpflege','Ausbildung'],f:['Andere Klasse','Nur eigene Blätter']};
const BASE=['Mathe','Deutsch','Englisch','Natur und Technik','Politik und Geschichte','Wirtschaft und Beruf','Religion'];
const SUB={q:BASE,r:BASE,f:BASE,k:['Pädagogik','Pflege und Gesundheit','Recht und Beruf','Deutsch','Mathe','Politik und Geschichte','Englisch','Religion']};
const LOOK={Mathe:['#2f6fde','calc'],Deutsch:['#d6453d','pen'],Englisch:['#d99a00','globe'],'Natur und Technik':['#2e9460','flask'],'Politik und Geschichte':['#b8651b','land'],Pädagogik:['#8a56c2','baby'],'Pflege und Gesundheit':['#16919b','heart'],'Recht und Beruf':['#5d6f8f','scale'],'Wirtschaft und Beruf':['#5d6f8f','scale'],Religion:['#8a56c2','books']};
const look=s=>LOOK[s]||['#5d6f8f','folder'],col=s=>`style="--c:${look(s)[0]}"`;
const QUALI=[['Englisch','2027-06-24'],['Deutsch','2027-06-28'],['Mathe','2027-06-30']];
const app=$('#app');
const S={profiles:[],p:null,topics:[],prog:{},exams:[],grades:[],log:{},mocks:[]};
const LV={neu:['','Neu'],schwach:['no','Üben wir noch'],mittel:['','Wird besser'],stark:['ok','Kannst du gut']};

/* ---------- Daten ---------- */
async function load(){
 const kv=await DB.all('kv');S.profiles=kv.filter(k=>k.id.startsWith('profil|')).sort((a,b)=>a.created-b.created);
 const cur=kv.find(k=>k.id==='aktiv')?.value;S.p=S.profiles.find(p=>p.id===cur)||S.profiles[0]||null;S.lastBackup=kv.find(k=>k.id==='sicherung')?.value||0;
 document.documentElement.classList.toggle('gross',!!S.p?.big);if(!S.p)return;
 const me=x=>x.profile===S.p.id,[t,p,e,g,l,m]=await Promise.all(['topics','prog','exams','grades','log','mocks'].map(DB.all));
 const own=t.filter(me),ov=Object.fromEntries(own.filter(x=>x.kind==='pack').map(x=>[x.tid,x]));
 S.hidden=own.filter(x=>x.hidden);
 S.topics=[...own.filter(x=>x.kind==='sheet').map(x=>({...x,id:x.tid})).sort((a,b)=>b.created-a.created),...PACKS.filter(x=>x.kinds.includes(S.p.kind)).map(x=>ov[x.id]?{...ov[x.id],id:x.id}:x).filter(x=>!x.hidden)];
 S.prog={};p.filter(me).forEach(x=>S.prog[x.item]=x);S.exams=e.filter(me);S.grades=g.filter(me);S.mocks=m.filter(me);S.log={};l.filter(me).forEach(x=>S.log[x.day]=x)}
const topic=id=>S.topics.find(t=>t.id===id);
const saveTopic=async t=>{await DB.put('topics',{...t,tid:t.id,id:`${S.p.id}|${t.id}`,profile:S.p.id});const i=S.topics.findIndex(x=>x.id===t.id);i<0?S.topics.unshift(t):S.topics[i]=t};
const saveP=()=>DB.put('kv',S.p);
async function record(item,ok,help){
 const old=S.prog[item.id];let p=L.answer(old,ok);if(ok&&help){p.box=Math.min(p.box,1);p.due=dayNo()+1}
 p={...p,id:`${S.p.id}|${item.id}`,item:item.id,profile:S.p.id};S.prog[item.id]=p;
 const d=dayNo(),l=S.log[d]||{id:`${S.p.id}|${d}`,profile:S.p.id,day:d,n:0,r:0};l.n++;if(ok)l.r++;S.log[d]=l;
 await Promise.all([DB.put('prog',p),DB.put('log',l)])}
const subjects=()=>[...new Set([...SUB[S.p.kind],...(S.p.extra||[]),...S.topics.map(t=>t.subject)])];

/* ---------- Bausteine ---------- */
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
let leave=null;
function show(html,on){stopSpeak();app.innerHTML=html;app.classList.remove('in');void app.offsetWidth;app.classList.add('in');scrollTo(0,0);on&&on();app.focus({preventScroll:true})}
const go=h=>{location.hash===h?route():location.hash=h};
const bar=(t,back='#/',x='')=>`<div class="bar"><button class="ib" data-go="${back}" aria-label="Zurück">${icon('back')}</button><h1>${esc(t)}</h1>${x}</div>`;
const big=(h,i,t,s='',c='',st='')=>`<button class="big ${c}" ${st} data-go="${h}">${icon(i)}<span>${t}${s?`<small>${s}</small>`:''}</span>${icon('next')}</button>`;
const kachel=(h,i,t,sub='',c='',id='')=>`<button class="kachel ${c}" ${h?`data-go="${h}"`:''} ${id?`id="${id}"`:''}>${ILLU[i]}<span>${t}${sub?`<small>${sub}</small>`:''}</span></button>`;
const spk=(t,f='')=>`<button class="ib fix" data-say="${esc(t)}" data-fach="${esc(f)}" aria-label="Vorlesen">${icon('speak')}</button>`;
const tagOf=l=>`<span class="tag ${LV[l][0]}">${LV[l][1]}</span>`;
function dialog(html,on){return new Promise(res=>{const d=document.createElement('dialog');d.innerHTML=`<div class="dlg">${html}</div>`;document.body.append(d);let v;const close=x=>{v=x;d.close()};d.addEventListener('close',()=>{d.remove();stopSpeak();res(v)});d.addEventListener('click',e=>{if(e.target===d)close();const b=e.target.closest('[data-v]');if(b)close(b.dataset.v)});d.showModal();on&&on(d,close)})}
const ask=(t,x,yes,cls='pri')=>dialog(`<h1>${esc(t)}</h1><p>${esc(x)}</p><button class="btn ${cls}" data-v="1">${esc(yes)}</button><button class="btn" data-v="">Abbrechen</button>`);
const askText=(t,label,type='text',yes='Speichern')=>dialog(`<h1>${esc(t)}</h1><label>${esc(label)}<input type="${type}" id="dv" autocomplete="off"></label><button class="btn pri" id="dy">${yes}</button><button class="btn" data-v="">Abbrechen</button>`,(d,c)=>{$('#dy',d).onclick=()=>c($('#dv',d).value);$('#dv',d).onkeydown=e=>e.key==='Enter'&&c(e.target.value);$('#dv',d).focus()});
async function shareFile(name,text,type,title){const f=new File([text],name,{type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title});return true}catch(e){if(e.name==='AbortError')return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4);return true}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;(document.querySelector('dialog[open]')||document.body).append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}}

/* ---------- Vorlesen und Sprechen ---------- */
const stopSpeak=()=>{T.stop();$$('.ib.an').forEach(b=>{b.classList.remove('an');b.innerHTML=icon('speak')})};
async function speak(t,fach='',btn){stopSpeak();if(btn){btn.classList.add('an');btn.innerHTML=icon('stop')}
 // Eigene Blätter: einmal fragen, ob die natürliche Stimme geladen werden soll
 if(btn&&!S.p?.voiceAsked&&!await T.ready()&&!await T.has(t,fach)&&navigator.onLine){S.p.voiceAsked=true;await saveP();if(await ask('Natürliche Stimme laden?','Dann liest dir auch deine eigenen Blätter eine freundliche Stimme vor. Einmal 145 MB, am besten im WLAN. Danach geht es ohne Internet.','Laden')){await voiceDialog();if(btn.isConnected){btn.classList.add('an');btn.innerHTML=icon('stop')}}else{if(btn.isConnected){btn.classList.add('an');btn.innerHTML=icon('stop')}}}
 T.setRate(S.p?.rate||1);T.play(String(t).split('\n').filter(x=>x.trim()).map(text=>({text,subject:fach})),{end:()=>{if(btn?.isConnected){btn.classList.remove('an');btn.innerHTML=icon('speak')}}})}
async function voiceDialog(){const ac=new AbortController();let ok=false;await dialog(`<h1>Stimme wird geladen</h1><div class="meter"><i id="vb" style="width:1%"></i></div><p id="vt" class="mut">Bitte die App offen lassen.</p><button class="btn" data-v="">Abbrechen</button>`,(d,c)=>{T.loadVoice(p=>{const b=$('#vb',d);if(b){b.style.width=Math.round(p*100)+'%';$('#vt',d).textContent=`${Math.round(p*100)} %. Bitte die App offen lassen.`}},ac.signal).then(()=>{ok=true;c()}).catch(()=>{if(!ac.signal.aborted)toast('Laden hat nicht geklappt. Versuch es später noch einmal.');c()})});ac.abort();if(ok){toast('Stimme ist bereit');for(const t of S.topics.filter(t=>t.kind==='sheet').slice(0,3))voicePrep(t)}return ok}
const voicePrep=t=>T.prepare([...t.summary,...t.simple,t.example,...t.items.slice(0,12).filter(i=>i.type==='card').flatMap(i=>[i.q,i.a])].filter(Boolean),t.subject).catch(()=>{});
document.addEventListener('pointerup',T.unlock,{once:true});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(btn,inp,en){const r=new SR();r.lang=en?'en-GB':'de-DE';r.interimResults=false;btn.innerHTML=icon('stop');const end=()=>btn.innerHTML=icon('mic');btn.onclick=()=>r.stop();
 r.onresult=e=>{inp.value=e.results[0][0].transcript.replace(/[.!?]$/,'');inp.dispatchEvent(new Event('input'))};r.onerror=e=>toast(e.error==='not-allowed'?'Bitte das Mikrofon erlauben.':'Das habe ich nicht verstanden.');r.onend=()=>{end();btn.onclick=()=>listen(btn,inp,en)};r.start()}

/* ---------- Start und Profil ---------- */
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e});
async function install(){if(bip){bip.prompt();await bip.userChoice;bip=null;return}
 await dialog(`<h1>Auf den Startbildschirm</h1><div class="card"><ul>${(ios?['Öffne diese Seite in Safari.','Tippe unten auf Teilen (Viereck mit Pfeil).','Tippe auf „Zum Home-Bildschirm“.','Öffne die App ab jetzt nur noch dort. Safari und die App speichern getrennt.']:['Öffne das Menü im Browser (drei Punkte).','Tippe auf „App installieren“ oder „Zum Startbildschirm“.','Öffne die App ab jetzt über das neue Symbol.']).map(x=>`<li>${x}</li>`).join('')}</ul></div><button class="btn pri" data-v="1">Verstanden</button>`)}
function welcome(add){
 show(`${add?bar('Neues Profil','#/mehr'):`<div class="stack" style="padding-top:5vh"><h1>Hallo! Wer lernt hier?</h1><p class="mut">Wähle aus. Du kannst später alles ändern.</p></div>`}
 ${!add&&!standalone()&&matchMedia('(pointer:coarse)').matches?`<div class="note stack"><p><b>Zuerst installieren.</b> ${ios?'Sonst kann das iPhone deine Daten nach einiger Zeit löschen.':'Dann findest du die App immer sofort.'}</p><button class="btn" id="inst">${icon('down')} So geht’s</button></div>`:''}
 ${Object.entries(KINDS).map(([k,[a,b]])=>`<button class="big" data-kind="${k}">${ILLU[{q:'kalender',r:'buecher',k:'lesen',f:'foto'}[k]]}<span>${a}<small>${b}</small></span>${icon('next')}</button>`).join('')}
 ${add?'':`<button class="btn line" id="res">${icon('up')} Sicherung einspielen</button>`}`,()=>{
  $('#inst')&&($('#inst').onclick=install);$('#res')&&($('#res').onclick=doRestore);
  $$('[data-kind]').forEach(b=>b.onclick=()=>details(b.dataset.kind,add))})}
function details(kind,add){let min=15;
 show(`<div class="bar"><button class="ib" id="zb" aria-label="Zurück">${icon('back')}</button><h1>${KINDS[kind][0]}</h1></div>
 <label>Wie heißt du?<input id="nm" maxlength="20" autocomplete="off" placeholder="Vorname"></label><p class="mut small">Der Name bleibt nur auf diesem Gerät.</p>
 <h2>Wie lange willst du am Tag lernen?</h2><div class="seg" id="mn">${[10,15,20,30].map(m=>`<button data-m="${m}" aria-pressed="${m===15}">${m} Min.</button>`).join('')}</div>
 <div class="foot"><button class="btn pri" id="ok">Los geht’s</button></div>`,()=>{
  $('#zb').onclick=()=>welcome(add);$$('#mn button').forEach(b=>b.onclick=()=>{min=+b.dataset.m;$$('#mn button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#ok').onclick=async()=>{const p={id:'profil|'+uid(),name:$('#nm').value.trim()||KINDS[kind][0],kind,minutes:min,goal:2,created:Date.now(),extra:[]};
   await DB.put('kv',p);await DB.put('kv',{id:'aktiv',value:p.id});if(kind==='q')for(const[s,d]of QUALI)await DB.put('exams',{id:uid(),profile:p.id,subject:s,date:d,title:'Quali-Prüfung',topics:[]});
   navigator.storage?.persist?.();await load();go('#/')}})}
function home(){
 const e=L.nextExams(S.exams)[0],dd=e?isoDay(e.date)-dayNo():0,old=S.topics.some(t=>t.kind==='sheet')&&Date.now()-Math.max(S.lastBackup,S.p.created)>21*864e5;
 const todayN=S.log[dayNo()]?.n||0;
 show(`<div class="bar"><h1 style="font-size:1.55rem">Hallo ${esc(S.p.name)}</h1><button class="ib" data-go="#/mehr" aria-label="Einstellungen">${icon('gear')}</button></div>
 <button class="held" data-go="#/heute">${ILLU.start}<b>Heute lernen ${icon('next')}</b><small>${todayN?`Schon ${todayN} ${todayN===1?'Aufgabe':'Aufgaben'} geschafft`:`Etwa ${S.p.minutes} Minuten`}</small></button>
 <div class="start">${kachel('#/neu','foto','Arbeitsblatt hinzufügen','','t1')}${kachel('#/faecher','buecher','Meine Schulfächer','','t2')}${kachel('#/noten','kalender','Prüfungen und Noten',e?`${esc(e.subject)} ${dd===0?'heute':dd===1?'morgen':`in ${dd} Tagen`}`:'','t3')}${kachel('#/fortschritt','wachsen','Mein Fortschritt','','t4')}</div>
 ${old?`<button class="btn line" data-go="#/mehr">${icon('shield')} Bitte Sicherung machen</button>`:''}`)}

/* ---------- Heute ---------- */
const planId=()=>`plan|${S.p.id}|${dayNo()}`;
async function getPlan(fresh){let p=await DB.get('kv',planId());
 if(p&&!fresh&&p.min===S.p.minutes||p&&!fresh&&p.units.some(u=>u.done))return p;
 const old=(fresh&&p)?p.units.filter(u=>u.done):[],units=L.plan({topics:S.topics,prog:S.prog,exams:S.exams,minutes:S.p.minutes});
 p={id:planId(),min:S.p.minutes,units:[...old,...units]};await DB.put('kv',p);
 for(const k of await DB.all('kv'))if(k.id.startsWith(`plan|${S.p.id}|`)&&k.id!==p.id)await DB.del('kv',k.id);return p}
const itemsOf=ids=>{const m=new Map();S.topics.forEach(t=>t.items.forEach(i=>m.set(i.id,{i,t})));return ids.map(x=>m.get(x)).filter(Boolean)};
async function today(){
 const p=await getPlan(),n=p.units.findIndex(u=>!u.done&&itemsOf(u.items).length),done=p.units.length>0&&n<0;
 if(!S.topics.length){show(`${bar('Heute lernen')}<div class="card"><p>Noch gibt es nichts zu lernen. Füge zuerst ein Arbeitsblatt hinzu.</p></div><button class="btn pri" data-go="#/neu">${icon('camera')} Arbeitsblatt hinzufügen</button>`);return}
 const e=L.nextExams(S.exams).find(e=>isoDay(e.date)-dayNo()<=14);
 show(`${bar('Heute lernen')}${done?`<div class="note ok"><b>Für heute geschafft.</b> Morgen geht es weiter.</div>`:''}
 ${e?`<button class="big heft" ${col(e.subject)} data-go="#/pruefung/${e.id}">${icon('target')}<span>${esc(e.subject)} ${isoDay(e.date)-dayNo()===0?'heute':`in ${isoDay(e.date)-dayNo()} ${isoDay(e.date)-dayNo()===1?'Tag':'Tagen'}`}<small>Gezielt vorbereiten</small></span>${icon('next')}</button>`:''}
 ${p.units.map((u,k)=>{const t=u.topic&&topic(u.topic),c=itemsOf(u.items).length;return c?`<button class="big ${t?'heft':''}" ${t?col(t.subject):''} data-u="${k}">${icon(u.done?'check':u.kind==='rep'?'repeat':look(t?.subject)[1])}<span>${esc(t?t.title:u.title)}<small>${u.done?'Fertig':`${t?esc(t.subject)+' · ':''}${c} Aufgaben · etwa ${Math.max(2,Math.round(c*.7))} Min.`}</small></span>${icon('next')}</button>`:''}).join('')}
 <div class="start">${fehler().length?kachel('#/fehler','fehler','Meine Fehler üben',`${fehler().length} ${fehler().length===1?'Aufgabe':'Aufgaben'}`,'t1'):''}${kachel('#/hoeren','hoeren','Nur zuhören','','t2')}${kachel('#/karten','karten','Karteikarten','','t4')}</div>
 <div class="foot">${done?`<button class="btn soft" id="more">Noch eine Runde</button>`:`<button class="btn pri" id="st">Jetzt starten</button>`}</div>`,()=>{
  const start=k=>{const u=p.units[k];session(itemsOf(u.items),{title:u.title,intro:u.kind==='neu'?topic(u.topic):null,back:'#/heute',done:async()=>{u.done=true;await DB.put('kv',p)}})};
  $$('[data-u]').forEach(b=>b.onclick=()=>start(+b.dataset.u));$('#st')&&($('#st').onclick=()=>start(n));$('#more')&&($('#more').onclick=async()=>{await getPlan(true);today()})})}

/* ---------- Lernrunde ---------- */
// 1 leicht, 2 mittel, 3 schwer. Automatisch: wird mit dem Können schwerer
const stufe=i=>{const f=S.p.stufe||0;if(f)return f;const b=S.prog[i.id]?.box;return b===undefined||b<=1?1:b<=3?2:3};
const fehler=t=>(t?[t]:S.topics).flatMap(t=>t.items.map(i=>({i,t}))).filter(({i})=>{const p=S.prog[i.id];return p&&p.w>0&&(p.box<2||L.isWeak(p))}).sort((a,b)=>S.prog[a.i.id].box-S.prog[b.i.id].box||S.prog[b.i.id].w-S.prog[a.i.id].w);
function helpLevels(item,t,answered){const ex=item.ex?[{h:answered?'So ist die Lösung':'Lösungsweg',x:item.ex,sol:1}]:[];
 const s=[...(t?.simple||[]).map((x,k)=>({h:['Ganz einfach','Anders erklärt','Noch ein Weg','Noch einmal anders'][k]||'Noch einmal anders',x}))];if(t?.example)s.push({h:'Beispiel',x:t.example});if(!s.length&&t?.summary?.length)s.push({h:'Das Wichtigste',x:t.summary.join('\n')});
 return answered?[...ex,...s]:[...s,...ex]}
async function help(item,t,answered){let used=false;const lv=helpLevels(item,t,answered);let k=0;
 const pr=`Erkläre mir das bitte in ganz einfacher Sprache, mit kurzen Sätzen und einem Beispiel aus dem Alltag. Stelle mir danach eine kleine Übungsfrage. Fach: ${t?.subject||''}. Thema: ${t?.title||''}. Frage: ${item.q}${item.opts?` Auswahl: ${item.opts.join(' / ')}`:''}`;
 await dialog('<div id="hb" class="stack"></div>',(d,c)=>{const draw=()=>{const l=lv[k];if(l?.sol)used=true;stopSpeak();
  $('#hb',d).innerHTML=l?`<div class="row"><h1>${l.h}</h1>${spk(l.x,t?.subject)}</div>${k===0||l.h==='Beispiel'?bild(t):''}<p class="txt">${esc(l.x)}</p><button class="btn pri" data-v="1">Jetzt ist es klar</button><button class="btn" id="nx">${icon('help')} Ich verstehe es immer noch nicht</button>`
   :`<h1>Hol dir eine neue Erklärung</h1><p class="txt">Tippe auf Kopieren. Öffne dann eine KI-App und füge die Frage dort ein. Oder frag deine Lehrkraft.</p><button class="btn pri" id="cp">${icon('copy')} Frage kopieren</button>${lv.length?'<button class="btn" id="re">Erklärungen noch einmal</button>':''}<button class="btn" data-v="1">Schließen</button>`;
  $('#nx',d)&&($('#nx',d).onclick=()=>{k++;draw()});$('#re',d)&&($('#re',d).onclick=()=>{k=0;draw()});$('#cp',d)&&($('#cp',d).onclick=async()=>toast(await copy(pr)?'Kopiert':'Kopieren ging nicht'))};draw()});
 return used}
function session(list,{title='',intro=null,back='#/',done,exam=null}={}){
 if(!list.length){toast('Hier gibt es noch keine Aufgaben.');return}
 let queue=list.map(x=>({...x,rep:0})),pos=0,first=new Map(),ended=false,t0=Date.now(),timer;const wrongs=[];
 leave=()=>{clearInterval(timer);leave=null};
 const quit=async()=>{if(exam&&!await ask('Probeprüfung beenden?','Deine Antworten gehen dann verloren.','Beenden','no'))return;leave&&leave();go(back);};
 const topbar=()=>`<div class="bar"><button class="ib" id="quit" aria-label="Beenden">${icon('x')}</button><div class="meter" style="flex:1" role="progressbar" aria-valuemin="0" aria-valuemax="${queue.length}" aria-valuenow="${pos}" aria-label="Fortschritt"><i style="width:${pos/queue.length*100}%"></i></div>${exam?`<b id="clk" style="font-variant-numeric:tabular-nums"></b>`:''}</div>`;
 const wire=()=>$('#quit').onclick=quit;
 if(exam){const tick=()=>{const s=exam.sec-Math.floor((Date.now()-t0)/1e3);const c=$('#clk');if(c)c.textContent=`${Math.max(0,s/60|0)}:${String(Math.max(0,s%60)).padStart(2,'0')}`;if(s<=0&&!ended)finish()};timer=setInterval(tick,500);setTimeout(tick)}
 function introView(){const x=intro.summary.join('\n');show(`${topbar()}<p class="tag" ${col(intro.subject)}>${esc(intro.subject)}</p><div class="row"><h1>${esc(intro.title)}</h1>${spk(x,intro.subject)}</div>${bild(intro)}
  ${intro.summary.length?`<div class="card" ${col(intro.subject)}><ul>${intro.summary.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}${intro.example?`<div class="note"><b>Beispiel</b><br>${esc(intro.example)}</div>`:''}
  <div class="foot"><button class="btn soft" id="hp">${icon('help')} Ich verstehe es nicht</button><button class="btn pri" id="go">Weiter zu den Aufgaben</button></div>`,()=>{wire();$('#hp').onclick=()=>help({q:`Was bedeutet ${intro.title}?`},intro,false);$('#go').onclick=next;if(S.p.auto)speak(x,intro.subject)})}
 function next(){if(pos>=queue.length)return finish();const e=queue[pos];ask1(e)}
 function ask1(e){
  const it=exam||e.i.gen?(e.i.gen?e.i:fill(e.i)):M.anpassen(fill(e.i),stufe(e.i)),en=e.t?.subject==='Englisch',opts=it.type==='mc'?(it.tf?it.opts:shuffle(it.opts)):null;let helped=false,state='q',qt=it.type==='input'&&en&&/^Schreibe auf Englisch/.test(it.q);
  const label=it.tf?'Stimmt das?':{card:'Karteikarte',mc:'Was stimmt?',input:'Deine Antwort',task:'Aufgabe'}[it.type];
  show(`${topbar()}<div class="row"><p class="tag fix">${label}</p><span></span>${spk([it.q,...(opts||[])].join('\n'),e.t?.subject)}</div><p class="q">${esc(it.q)}</p><div id="an" class="stack">${
   it.type==='mc'?opts.map((o,k)=>`<button class="opt" data-o="${k}"><span>${esc(o)}</span></button>`).join(''):
   it.type==='input'?`<div class="row"><input id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" ${/^[−-]?[\d,.]+$/.test(it.a)?`inputmode="${it.a.startsWith('−')?'text':'decimal'}"`:''} aria-label="Deine Antwort" placeholder="Antwort eingeben">${S.p.mic&&SR?`<button class="ib fix" id="mic" aria-label="Sprechen">${icon('mic')}</button>`:''}</div>`:
   it.type==='task'?`<textarea id="in" aria-label="Deine Antwort" placeholder="Hier schreiben oder auf Papier lösen"></textarea>${S.p.mic&&SR?`<button class="btn" id="mic">${icon('mic')} Sprechen</button>`:''}`:''}</div><div id="fb" class="stack" aria-live="polite"></div>
   <div class="foot" id="ft">${exam?'':`<button class="btn soft" id="hp">${icon('help')} Ich verstehe es nicht</button>`}${it.type==='mc'?'':`<button class="btn pri" id="ok">${it.type==='card'?'Antwort zeigen':it.type==='task'?'Lösung zeigen':exam?'Weiter':'Prüfen'}</button>`}${exam&&it.type==='input'?'':''}</div>`,()=>{
   wire();if(S.p.auto&&!exam)speak(it.q,e.t?.subject);
   $('#hp')&&($('#hp').onclick=async()=>{if(await help(it,e.t,state!=='q')&&state==='q')helped=true});
   const m=$('#mic');if(m)m.onclick=()=>listen(m,$('#in'),qt);
   $$('[data-o]').forEach(b=>b.onclick=()=>{if(state!=='q')return;const v=opts[+b.dataset.o],ok=v===it.a;if(exam){state='x';b.classList.add('sel');setTimeout(()=>settleExam(ok,v),130);return}
    $$('[data-o]').forEach(x=>{const o=opts[+x.dataset.o];x.disabled=true;if(o===it.a){x.classList.add('ok');x.insertAdjacentHTML('beforeend',icon('check'))}else if(x===b){x.classList.add('no');x.insertAdjacentHTML('beforeend',icon('x'))}else x.classList.add('dim')});settle(ok)});
   const inp=$('#in');if(it.type==='input'){inp.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();$('#ok')?.click()}};if(!matchMedia('(pointer:coarse)').matches)inp.focus()}
   if($('#ok'))$('#ok').onclick=()=>{if(state!=='q')return;
    if(it.type==='input'){if(exam)return settleExam(check(inp.value,it)!=='nein',inp.value);if(!inp.value.trim()){toast('Schreib erst eine Antwort.');inp.focus();return}const r=check(inp.value,it);inp.disabled=true;settle(r!=='nein',r,inp.value)}
    else reveal()}})
  function settleExam(ok,v){first.set(it.id+pos,ok);if(!ok)wrongs.push({it,t:e.t,v});e.ok=ok;e.item=it;pos++;next()}
  function reveal(){state='a';const none=!it.a;$('#fb').innerHTML=`<div class="card"><div class="row"><b>${none?'Vergleiche selbst':it.stelle?'Das steht dazu auf deinem Blatt':it.type==='task'?'So kann die Lösung aussehen':'Antwort'}</b>${none?'':spk(it.a,e.t?.subject)}</div><p style="font-size:1.12rem">${none?'Für diese Aufgabe gibt es noch keine Lösung. Schau auf deinem Blatt nach. Oder hol dir auf der Themenseite Lösungen von einer KI.':esc(it.a)}</p>${it.ex&&it.type==='task'?`<p class="mut">${esc(it.ex)}</p>`:''}</div>`;
   $('#ft').innerHTML=`<button class="btn soft" id="hp2">${icon('help')} Ich verstehe es nicht</button><div class="row"><button class="btn" id="bad">Noch nicht</button><button class="btn pri" id="good">Gewusst</button></div>`;
   $('#hp2').onclick=()=>help(it,e.t,true);$('#bad').onclick=()=>{store(false);adv()};$('#good').onclick=()=>{store(true);adv()};$('#fb').scrollIntoView({block:'nearest',behavior:'smooth'})}
  function store(ok){if(!first.has(it.id))first.set(it.id,ok);record(e.i,ok,helped);if(!ok&&e.rep<2)queue.splice(Math.min(queue.length,pos+4),0,{...e,rep:e.rep+1})}
  function settle(ok,r,v){state='a';let saved=false;const save=o=>{if(!saved){saved=true;store(o)}};
   $('#fb').innerHTML=`<div class="note ${ok?'ok':'no'} stack"><div class="row"><b>${ok?(r==='fast'?'Fast perfekt. Achte auf die Schreibweise:':'Richtig'):'Noch nicht richtig'}</b>${spk([...(ok?['Richtig.']:['Die richtige Antwort ist:',it.a]),it.ex||''].join('\n'),e.t?.subject)}</div>${(!ok&&it.type==='input')||r==='fast'?`<p>Richtig ist: <b>${esc(it.a)}</b></p>`:''}${it.ex?`<p>${esc(it.ex)}</p>`:''}${!ok?'<p class="small">Diese Aufgabe kommt gleich noch einmal.</p>':''}</div>`;
   $('#ft').innerHTML=`${ok?'':`<div class="row"><button class="btn soft" id="hp3">${icon('help')} Ich verstehe es nicht</button>${it.type==='input'&&!it.gen?'<button class="btn" id="was">War doch richtig</button>':''}</div>`}<button class="btn pri" id="wt">Weiter</button>`;
   $('#hp3')&&($('#hp3').onclick=()=>help(it,e.t,true));$('#was')&&($('#was').onclick=()=>{save(true);adv()});$('#wt').onclick=()=>{save(ok);adv()};$('#wt').focus({preventScroll:true});$('#fb').scrollIntoView({block:'nearest',behavior:'smooth'})}
  function adv(){pos++;next()}}
 async function finish(){if(ended)return;ended=true;clearInterval(timer);
  if(exam)return examEnd();const v=[...first.values()],ok=v.filter(Boolean).length;done&&await done();leave=null;
  const weak=queue.filter((x,k)=>first.get(x.i.id)===false&&queue.findIndex(y=>y.i.id===x.i.id)===k);
  show(`<div class="stack center" style="margin-top:8vh"><div style="width:210px">${ILLU.geschafft.replace('class="illu "','class="illu gross"')}</div><h1>Geschafft</h1><p class="q">${ok} von ${v.length} gleich gewusst</p><p class="mut">${weak.length?'Die schwierigen Aufgaben kommen morgen wieder.':'Du kannst das schon richtig gut.'}</p></div>
  ${weak.length?`<div class="card"><b>Das üben wir noch</b><ul>${weak.slice(0,5).map(w=>`<li>${esc(w.i.type==='gen'?w.t.title:w.i.q)}</li>`).join('')}</ul></div>`:''}<div class="foot"><button class="btn pri" id="fw">Weiter</button></div>`,()=>$('#fw').onclick=()=>go(back))}
 async function examEnd(){leave=null;const n=queue.length,ok=queue.filter(e=>e.ok).length,p=ok/n,open=queue.filter(e=>e.ok===undefined);
  await DB.put('mocks',{id:uid(),profile:S.p.id,subject:exam.subject,date:todayIso(),ok,n});for(const e of queue)if(e.ok!==undefined)await record(e.i,e.ok);await load();
  show(`<div class="stack center" style="margin-top:4vh"><h1>Probeprüfung ${esc(exam.subject)}</h1><p class="num">${ok} / ${n}</p><p class="mut">Das wäre ungefähr eine <b>${L.toGrade(p)}</b>. Deine Schule kann anders bewerten.</p>${open.length?`<p class="mut">${open.length} Aufgaben hast du nicht mehr geschafft.</p>`:''}</div>
  ${wrongs.length?`<h2>Deine Fehler, einfach erklärt</h2>${wrongs.map((w,k)=>`<div class="card"><b>${esc(w.it.q)}</b><p style="color:var(--no)">Du: ${esc(w.v||'keine Antwort')}</p><p style="color:var(--ok)">Richtig: <b>${esc(w.it.a)}</b></p>${w.it.ex?`<p>${esc(w.it.ex)}</p>`:''}<button class="btn soft" data-h="${k}">${icon('help')} Ich verstehe es nicht</button></div>`).join('')}`:'<div class="note ok"><b>Kein Fehler.</b> Super vorbereitet.</div>'}
  <div class="foot">${wrongs.length?`<button class="btn pri" id="ue">Fehler jetzt üben</button>`:''}<button class="btn" id="fw">Fertig</button></div>`,()=>{$$('[data-h]').forEach(b=>b.onclick=()=>{const w=wrongs[+b.dataset.h];help(w.it,w.t,true)});$('#fw').onclick=()=>go(back);
   $('#ue')&&($('#ue').onclick=()=>session(itemsOf([...new Set(wrongs.map(w=>w.it.id))]),{back}))})}
 intro?introView():next()}
function startMock(ts,subject,n,back){const pool=ts.flatMap(t=>t.items),all=S.topics.filter(t=>t.subject===subject).flatMap(t=>t.items),m=L.mock(pool,n,all);
 if(m.length<4){toast('Dafür gibt es noch zu wenig Aufgaben.');return}const own=new Map(ts.flatMap(t=>t.items.map(i=>[i.id,t])));session(m.map(i=>({i,t:own.get(i.id)})),{back,exam:{subject,sec:m.length*90}})}

/* ---------- Arbeitsblatt hinzufügen ---------- */
let draft=null;
function add(){draft=null;
 show(`${bar('Arbeitsblatt hinzufügen')}${''}<label class="big hero" style="cursor:pointer;background:#ffe3d6">${ILLU.foto}<span>Foto machen<small>Blatt flach hinlegen, gutes Licht</small></span><input class="vh" type="file" accept="image/*" capture="environment" id="cam"></label>
 <label class="big" style="cursor:pointer">${icon('image')}<span>Fotos auswählen</span><input class="vh" type="file" accept="image/*" multiple id="gal"></label>
 <label class="big" style="cursor:pointer">${icon('file')}<span>PDF auswählen</span><input class="vh" type="file" accept="application/pdf,.pdf" id="pdf"></label>
 <button class="big" id="txt">${icon('type')}<span>Text eintippen</span></button>
 <label class="btn line" style="cursor:pointer;flex-direction:row">${icon('up')} Lernpaket öffnen<input class="vh" type="file" accept=".json,application/json" id="pak"></label>
 <p class="mut small">Alles bleibt auf deinem Gerät. Nichts wird hochgeladen.</p>`,()=>{
  for(const i of['cam','gal','pdf'])$('#'+i).onchange=e=>e.target.files.length&&read([...e.target.files]);
  $('#txt').onclick=()=>{draft={pages:[{text:'',conf:100}]};review()};
  $('#pak').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.app!=='lernpaket'||!Array.isArray(j.topic?.items))throw 0;const s=x=>String(x??'').slice(0,4000),id=uid();
   const t={id,kind:'sheet',created:Date.now(),subject:s(j.topic.subject)||'Mathe',title:s(j.topic.title)||'Lernpaket',text:s(j.topic.text),summary:(j.topic.summary||[]).map(s),simple:(j.topic.simple||[]).map(s),example:s(j.topic.example),...(Array.isArray(j.topic.glossar)?{glossar:j.topic.glossar.slice(0,8).map(g=>[s(g[0]),s(g[1])])}:{}),...(/^p-\w+$/.test(j.topic.base)?{base:j.topic.base}:{}),items:j.topic.items.slice(0,200).filter(i=>i.type==='gen'?GEN[i.g]:['card','mc','input','task'].includes(i.type)&&i.q).map((i,k)=>i.type==='gen'?{id:`${id}-${k}`,type:'gen',g:i.g}:({id:`${id}-${k}`,type:i.type,q:s(i.q),a:s(i.a),ex:s(i.ex),...(i.opts?{opts:i.opts.map(s)}:{}),...(i.alt?{alt:i.alt.map(s)}:{}),...(i.tol?{tol:+i.tol}:{}),...(i.luecke?{luecke:1}:{}),...(i.tf?{tf:1}:{}),...(i.stelle?{stelle:1}:{})})),images:[]};
   await saveTopic(t);toast('Lernpaket geöffnet');go('#/thema/'+id)}catch{toast('Das ist kein Lernpaket.')}}})}
const smallBlob=async(O,f,rot)=>{const c=await O.toCanvas(f,rot,1400);return new Promise(o=>c.toBlob(o,'image/jpeg',.75))};
async function read(files){let stop=false;const had=draft?.pages||[];
 show(`<div class="stack center" style="margin:auto;width:100%;max-width:360px"><h1>Ich lese dein Blatt</h1><div class="meter" style="width:100%"><i id="pb" style="width:3%"></i></div><p class="mut" id="pt">Das dauert ein paar Sekunden.</p><button class="btn" id="ab">Abbrechen</button></div>`);
 const O=await import('./ocr.js').catch(()=>null);if(!O){toast('Bitte einmal mit Internet öffnen.');return add()}
 leave=()=>{stop=true;O.stopOcr();leave=null};$('#ab').onclick=()=>{leave&&leave();had.length?review():add()};
 const pages=[],pb=(k,p)=>{const e=$('#pb');if(e){e.style.width=Math.max(3,(k+p)/files.length*100)+'%';if(files.length>1)$('#pt').textContent=`Seite ${k+1} von ${files.length}`}};
 try{for(let k=0;k<files.length;k++){const f=files[k];
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){let r=await O.readPdf(f,{onProgress:p=>pb(k,p)});r.pages.forEach(p=>pages.push(p));if(r.cut)toast(`Es wurden die ersten 12 von ${r.cut} Seiten gelesen.`)}
  else{let r=await O.readImage(f,{onProgress:p=>pb(k,p)});
   if(M.guessSubject(r.text,SUB.q).subject==='Englisch'&&r.text.length>40){const r2=await O.readImage(f,{rot:r.rot,lang:'deu+eng',onProgress:p=>pb(k,p)});if(r2.conf>=r.conf-2)r=r2}
   pages.push({...r,file:f,blob:await smallBlob(O,f,r.rot)})}
  if(stop)return}}
 catch(e){if(stop)return;leave=null;console.error(e);toast(e?.message&&/Bild|PDF/.test(e.message)?e.message:'Das Lesen hat nicht geklappt. Bitte noch einmal.');return had.length?review():add()}
 leave=null;pages.forEach(p=>p.text=M.cleanText(p.text));draft={...draft,pages:[...had,...pages]};review()}
function review(){
 const text=draft.text??draft.pages.map(p=>p.text).filter(Boolean).join('\n\n'),g=M.guessSubject(text,subjects()),conf=Math.min(...draft.pages.map(p=>p.conf)),sub=draft.subject||g.subject,imgs=draft.pages.filter(p=>p.blob),typed=!imgs.length;
 const urls=imgs.map(p=>URL.createObjectURL(p.blob));
 show(`${bar(typed?'Text eintippen':'Stimmt der Text?','#/neu')}
 ${!typed&&(conf<65||text.length<20)?`<div class="note no"><b>Das Foto ist schwer zu lesen.</b> Am besten noch einmal: gerade von oben, ohne Schatten, nur das Blatt im Bild. Handschrift klappt oft nicht.</div>`:typed?'':`<p class="mut">Lies kurz drüber. Fehler kannst du direkt ausbessern.</p>`}
 ${imgs.length?`<div class="thumbs">${imgs.map((p,k)=>`<button data-im="${k}" aria-label="Seite ${k+1} ansehen"><img src="${urls[k]}" alt=""></button>`).join('')}</div>`:''}
 <label><span class="vh">Text vom Blatt</span><textarea class="tall" id="tx" placeholder="Schreibe oder füge hier den Text ein.">${esc(text)}</textarea></label>
 <label>Thema<input id="ti" maxlength="60" value="${esc(draft.title??(text?M.guessTitle(text):''))}"></label>
 <label>Fach${!g.sure&&!typed&&!draft.subject?' (bitte prüfen)':''}<select id="su">${subjects().map(s=>`<option ${s===sub?'selected':''}>${esc(s)}</option>`).join('')}<option value="+">Anderes Fach …</option></select></label>
 <label class="btn line" style="flex-direction:row;cursor:pointer">${icon('plus')} Weitere Seite<input class="vh" type="file" accept="image/*,application/pdf" multiple id="mo"></label>
 <div class="foot"><button class="btn pri" id="mk">${icon('check')} Lerninhalte erstellen</button></div>`,()=>{
  const keep=()=>{draft.text=$('#tx').value;draft.title=$('#ti').value;draft.subject=$('#su').value};
  $('#su').onchange=async e=>{if(e.target.value!=='+'){keep();return}const n=(await askText('Neues Fach','Wie heißt das Fach?')||'').trim();if(n){S.p.extra=[...new Set([...(S.p.extra||[]),n])];await saveP();draft.text=$('#tx').value;draft.title=$('#ti').value;draft.subject=n}else draft.subject=sub;review()};
  if(typed)$('#tx').onchange=()=>{const v=$('#tx').value;if(!$('#ti').value&&v)$('#ti').value=M.guessTitle(v);if(!draft.subject&&v){const s=M.guessSubject(v,subjects());if(s.sure)$('#su').value=s.subject}};
  $('#mo').onchange=e=>{if(!e.target.files.length)return;keep();const t=draft.text,n=draft.pages.length,old=draft;read([...e.target.files]).then(()=>{if(draft.pages.length>n){draft.text=[t,...draft.pages.slice(n).map(p=>p.text)].filter(Boolean).join('\n\n');draft.title=old.title;draft.subject=old.subject;review()}})};
  $$('[data-im]').forEach(b=>b.onclick=async()=>{const p=imgs[+b.dataset.im],r=await dialog(`<img src="${urls[+b.dataset.im]}" alt="Foto vom Blatt">${p.file?`<button class="btn" data-v="rot">${icon('rotate')} Drehen und neu lesen</button>`:''}<button class="btn no" data-v="del">${icon('trash')} Seite entfernen</button><button class="btn pri" data-v="">Schließen</button>`);
   if(r==='del'){draft.pages=draft.pages.filter(x=>x!==p);if(!draft.pages.length)return add();delete draft.text;review()}
   if(r==='rot'){toast('Ich lese noch einmal …');const O=await import('./ocr.js'),x=await O.readImage(p.file,{rot:((p.rot||0)+90)%360});Object.assign(p,x,{text:M.cleanText(x.text)});p.blob=await smallBlob(O,p.file,p.rot);delete draft.text;delete draft.title;review()}});
  $('#mk').onclick=async()=>{keep();if(draft.text.trim().length<10){toast('Es fehlt noch Text.');return}$('#mk').disabled=true;
   const id=uid(),images=[];for(const p of draft.pages)if(p.blob){const iid=uid();await DB.put('images',{id:iid,topic:id,profile:S.p.id,type:'image/jpeg',data:await p.blob.arrayBuffer()});images.push(iid)}
   const text=draft.text.trim(),t={id,kind:'sheet',created:Date.now(),subject:draft.subject,title:draft.title.trim()||'Arbeitsblatt',text,images,...M.withPack(M.makeItems(text,draft.subject),M.findPack(text,draft.subject,PACKS.filter(x=>x.kinds.includes(S.p.kind))),id)};
   await saveTopic(t);voicePrep(t);navigator.storage?.persist?.();draft=null;import('./ocr.js').then(o=>o.stopOcr()).catch(()=>{});go('#/thema/'+id)}})}

/* ---------- Fächer und Themen ---------- */
function subjectsView(){
 show(`${bar('Meine Schulfächer')}${subjects().map(s=>{const ts=S.topics.filter(t=>t.subject===s);return`<button class="big heft" ${col(s)} data-go="#/fach/${encodeURIComponent(s)}">${icon(look(s)[1])}<span>${esc(s)}<small>${ts.length?`${ts.length} ${ts.length===1?'Thema':'Themen'}`:'Noch leer'}</small></span>${icon('next')}</button>`}).join('')}<button class="btn line" id="nf">${icon('plus')} Fach hinzufügen</button>`,()=>$('#nf').onclick=async()=>{const n=(await askText('Neues Fach','Wie heißt das Fach?')||'').trim();if(n){S.p.extra=[...new Set([...(S.p.extra||[]),n])];await saveP();subjectsView()}})}
function subjectView(s){const ts=S.topics.filter(t=>t.subject===s),own=ts.filter(t=>t.kind==='sheet'),pk=ts.filter(t=>t.kind==='pack');
 const row=t=>`<button class="big heft" ${col(s)} data-go="#/thema/${t.id}"><span>${esc(t.title)}<small>${LV[L.level(t,S.prog).level][1]} · ${t.items.length} Aufgaben</small></span>${icon('next')}</button>`;
 show(`${bar(s,'#/faecher')}${ts.length?'':`<div class="card"><p>Hier ist noch nichts. Füge dein erstes Blatt hinzu.</p></div>`}${own.length?`<h2>Meine Blätter</h2>${own.map(row).join('')}`:''}${pk.length?`<h2>Fertige Themen</h2>${pk.map(row).join('')}`:''}<button class="btn line" data-go="#/neu">${icon('camera')} Arbeitsblatt hinzufügen</button>${ts.flatMap(t=>t.items).length>=8?`<button class="btn" id="mo">${icon('clock')} Probeprüfung ${esc(s)}</button>`:''}`,()=>$('#mo')&&($('#mo').onclick=()=>mockSetup(ts,s,'#/fach/'+encodeURIComponent(s))))}
async function mockSetup(ts,s,back){const n=await dialog(`<h1>Probeprüfung ${esc(s)}</h1><p>Wie in echt: mit Zeit und ohne Hilfe. Am Ende siehst du deine Fehler mit Erklärung.</p><button class="btn pri" data-v="10">10 Aufgaben · 15 Min.</button><button class="btn" data-v="20">20 Aufgaben · 30 Min.</button><button class="btn line" data-v="">Abbrechen</button>`);if(n)startMock(ts,s,+n,back)}
async function topicView(id){const t=topic(id);if(!t)return go('#/faecher');
 const L1=L.level(t,S.prog),by=ty=>t.items.filter(i=>ty.includes(i.type)),cards=by(['card']),quiz=by(['mc','input','gen']),tasks=by(['task']),bk='#/fach/'+encodeURIComponent(t.subject),here='#/thema/'+id;
 const lst=(a)=>a.map(i=>({i,t})),own=t.kind==='sheet';
 const fe=fehler(t),neu=own&&!L1.seen;
 show(`${bar(t.title,bk)}<div class="row" style="gap:8px"><p class="tag fix">${esc(t.subject)}</p>${tagOf(L1.level).replace('class="tag','class="fix tag')}<span></span></div>
 ${neu?`<div class="note ok"><b>Dein Lernpaket ist fertig.</b> Fang am besten mit „Verstehen“ an.</div>`:''}
 <div class="start">${kachel('#/lesen/'+id,'lesen','Verstehen','Kurz und einfach erklärt','t6')}${cards.length?kachel('#/karten/'+id,'karten','Karteikarten',cards.length===1?'1 Karte':cards.length+' Karten','t4'):''}${quiz.length?kachel('','quiz','Quiz',quiz.length===1?'1 Frage':quiz.length+' Fragen','t1','z'):''}${t.items.length||t.summary.length?kachel('#/hoeren/'+id,'hoeren','Hörlektion','Anhören und mitdenken','t2'):''}${tasks.length?kachel('','ueben','Übungsaufgaben',tasks.length===1?'1 Aufgabe':tasks.length+' Aufgaben','t3','u'):''}${fe.length?kachel('#/fehler/'+id,'fehler','Meine Fehler',fe.length+' zum Wiederholen','t5'):''}</div>
 ${t.items.length?'':`<div class="note">Aus diesem Text konnte ich keine guten Fragen bauen. Nutze die KI-Hilfe oder schreibe unter „Korrigieren“ eigene Karten.</div>`}
 ${own&&!t.ai?`<div class="card"><b>${icon('spark')} Noch mehr herausholen</b><p>Eine KI-App kann das Blatt ausführlicher erklären. Das kostet nichts.</p><button class="btn soft" id="ai">So geht’s</button></div>`:''}
 <details><summary>Mehr</summary><div class="stack">${t.images?.length?`<button class="btn" id="im">${icon('image')} Blatt ansehen</button>`:''}<button class="btn" id="ed">${icon('edit')} Korrigieren</button>${own&&t.ai?`<button class="btn" id="ai">${icon('spark')} KI-Hilfe noch einmal</button>`:''}<button class="btn" id="sh">${icon('share')} Als Lernpaket teilen</button><button class="btn no" id="dl">${icon('trash')} ${own?'Löschen':'Ausblenden'}</button></div></details>
 ${t.items.length?`<div class="foot"><button class="btn pri" id="go">Jetzt lernen</button></div>`:''}`,()=>{
  const S1=(a,o={})=>session(a,{back:here,title:t.title,...o});
  $('#go')&&($('#go').onclick=()=>{const due=i=>{const p=S.prog[i.id];return p?(L.isWeak(p)?0:p.due<=dayNo()?1:3):2},a=[...t.items].map((i,k)=>({i,k})).sort((a,b)=>due(a.i)-due(b.i)||a.k-b.k).slice(0,10).map(x=>x.i);S1(lst(a),{intro:L1.seen?null:t})});
$('#z')&&($('#z').onclick=()=>S1(lst(shuffle(quiz).sort((a,b)=>stufeSort(a)-stufeSort(b)).slice(0,12))));$('#u')&&($('#u').onclick=()=>S1(lst(tasks)));
  $('#ai')&&($('#ai').onclick=()=>aiView(t));$('#ed').onclick=()=>go('#/bearbeiten/'+id);
  $('#im')&&($('#im').onclick=async()=>{const b=(await Promise.all(t.images.map(i=>DB.get('images',i)))).filter(Boolean),u=b.map(x=>URL.createObjectURL(new Blob([x.data],{type:x.type})));await dialog(`${u.map(x=>`<img src="${x}" alt="Arbeitsblatt">`).join('')}<button class="btn pri" data-v="">Schließen</button>`);u.forEach(URL.revokeObjectURL)});
  $('#sh').onclick=()=>shareFile(`Lernpaket-${t.title.replace(/[^\p{L}\d]+/gu,'-')}.json`,JSON.stringify({app:'lernpaket',v:1,topic:{subject:t.subject,title:t.title,text:t.text||'',summary:t.summary,simple:t.simple,example:t.example,base:t.base,glossar:t.glossar,items:t.items}}),'application/json',t.title);
  $('#dl').onclick=async()=>{if(!await ask(own?'Blatt löschen?':'Thema ausblenden?',own?'Das Blatt und alle Aufgaben werden gelöscht. Das geht nicht zurück.':'Du kannst es in den Einstellungen wieder einblenden.',own?'Löschen':'Ausblenden','no'))return;
   if(own){for(const i of t.images||[])await DB.del('images',i);for(const i of t.items)await DB.del('prog',`${S.p.id}|${i.id}`);await DB.del('topics',`${S.p.id}|${id}`)}else await saveTopic({...t,hidden:true});await load();go(bk)}})}
function aiView(t){const pr=M.aiPrompt(t,S.p.kind);
 dialog(`<h1>Bessere Erklärungen</h1>
 <div class="card"><b>1. Text kopieren</b><button class="btn soft" id="c1">${icon('copy')} Kopieren</button></div>
 <div class="card"><b>2. In einer KI-App einfügen und senden</b><p class="mut small">Zum Beispiel Claude, ChatGPT oder Gemini. Beachte das Mindestalter der App. Lass am besten einen Erwachsenen helfen.</p><p class="mut small">Der Text vom Blatt geht dann an diesen Anbieter. Schick keine Namen mit.</p></div>
 <div class="card"><b>3. Ganze Antwort kopieren und hier einfügen</b><button class="btn soft" id="c2">${icon('type')} Einfügen</button><textarea id="av" aria-label="Antwort der KI" placeholder="Antwort hier einfügen"></textarea><p id="ae" style="color:var(--no)" role="alert"></p></div>
 <button class="btn pri" id="c3">Übernehmen</button><button class="btn" data-v="">Abbrechen</button>`,(d,close)=>{
  $('#c1',d).onclick=async()=>{const ok=await copy(pr);$('#c1',d).innerHTML=ok?icon('check')+' Kopiert':'Kopieren ging nicht'};
  $('#c2',d).onclick=async()=>{try{$('#av',d).value=await navigator.clipboard.readText()}catch{$('#av',d).focus();toast('Lange ins Feld tippen, dann „Einfügen“.')}};
  $('#c3',d).onclick=async()=>{try{const r=M.parseAi($('#av',d).value,t.text),keep=t.items.filter(i=>i.type==='input'||i.type==='gen'||i.type==='card'||(i.type==='mc'&&!r.items.some(x=>x.type==='mc'))||(i.type==='task'&&!r.items.some(x=>x.type==='task'))),qs=new Set(r.items.map(i=>i.q));
   await saveTopic({...t,ai:true,summary:r.summary.length?r.summary:t.summary,simple:r.simple.length?r.simple:t.simple,example:r.example||t.example,items:[...r.items,...keep.filter(i=>!qs.has(i.q))]});close();voicePrep(topic(t.id));toast(r.weg?`Gespeichert. ${r.weg} falsche ${r.weg===1?'Aufgabe':'Aufgaben'} aussortiert.`:'Gespeichert. KI kann Fehler machen, schau kurz drüber.');topicView(t.id)}catch(e){$('#ae',d).textContent=e.message}}})}
function editView(id){const t=topic(id);if(!t)return go('#/faecher');let items=structuredClone(t.items);const name={card:'Karteikarte',mc:'Quizfrage',input:'Frage mit Eingabe',task:'Aufgabe',gen:'Rechenaufgabe mit neuen Zahlen'};
 const line=(i,k)=>`<div class="card" data-k="${k}"><div class="row"><b>${name[i.type]}</b><button class="ib fix" data-x aria-label="Entfernen">${icon('trash')}</button></div>${i.type==='gen'?`<p class="mut">${esc(fill(i).q)}</p>`:`<label>Frage<textarea data-f="q" style="min-height:80px">${esc(i.q)}</textarea></label><label>${i.type==='mc'?'Richtige Antwort':'Antwort'}<textarea data-f="a" style="min-height:60px">${esc(i.a)}</textarea></label>${i.type==='mc'?`<label>Falsche Antworten (eine pro Zeile)<textarea data-f="w" style="min-height:80px">${esc(i.opts.filter(o=>o!==i.a).join('\n'))}</textarea></label>`:''}<label>Erklärung<textarea data-f="ex" style="min-height:60px">${esc(i.ex)}</textarea></label>`}</div>`;
 show(`${bar('Korrigieren','#/thema/'+id)}<label>Thema<input id="ti" maxlength="60" value="${esc(t.title)}"></label><label>Fach<select id="su">${subjects().map(s=>`<option ${s===t.subject?'selected':''}>${esc(s)}</option>`).join('')}</select></label>
 <label>Das Wichtigste (eine Zeile pro Punkt)<textarea id="sm">${esc(t.summary.join('\n'))}</textarea></label><label>Einfache Erklärungen (Leerzeile dazwischen)<textarea id="si">${esc(t.simple.join('\n\n'))}</textarea></label><label>Beispiel<textarea id="ex">${esc(t.example)}</textarea></label>
 ${t.kind==='sheet'?`<details><summary>Text vom Blatt</summary><div class="stack"><textarea class="tall" id="tx" aria-label="Text vom Blatt">${esc(t.text)}</textarea><button class="btn soft" id="nw">${icon('repeat')} Aufgaben neu erstellen</button></div></details>`:''}
 <h2>Aufgaben</h2><div id="il" class="stack">${items.map(line).join('')}</div><button class="btn line" id="ac">${icon('plus')} Eigene Karteikarte</button><div class="foot"><button class="btn pri" id="sv">Speichern</button></div>`,()=>{
  const wire=()=>$$('[data-x]').forEach(b=>b.onclick=()=>b.closest('[data-k]').remove());wire();
  $('#ac').onclick=()=>{items.push({id:`${id}-e${uid()}`,type:'card',q:'',a:'',ex:''});$('#il').insertAdjacentHTML('beforeend',line(items.at(-1),items.length-1));wire();$('#il').lastElementChild.querySelector('textarea').focus()};
  $('#nw')&&($('#nw').onclick=async()=>{if(!await ask('Aufgaben neu erstellen?','Die jetzigen Aufgaben, die Zusammenfassung und die Erklärungen werden ersetzt.','Neu erstellen'))return;const text=$('#tx').value.trim(),su=$('#su').value;await saveTopic({...t,title:$('#ti').value.trim()||t.title,subject:su,text,ai:false,base:undefined,...M.withPack(M.makeItems(text,su),M.findPack(text,su,PACKS.filter(x=>x.kinds.includes(S.p.kind))),uid())});toast('Neu erstellt');editView(id)});
  $('#sv').onclick=async()=>{const out=[];for(const c of $$('#il [data-k]')){const i=items[+c.dataset.k];if(i.type!=='gen'){const v=f=>$(`[data-f=${f}]`,c)?.value.trim()||'',a=v('a');if(!v('q'))continue;i.q=v('q');if(i.alt&&a!==i.a)i.alt=[a];i.a=a;i.ex=v('ex');if(i.type==='mc'){const w=v('w').split('\n').map(x=>x.trim()).filter(x=>x&&x!==a);if(!w.length||!a)i.type='card',delete i.opts;else i.opts=[a,...new Set(w)]}}out.push(i)}
   const ls=(s,r)=>$(s).value.split(r).map(x=>x.trim()).filter(Boolean);await saveTopic({...t,title:$('#ti').value.trim()||t.title,subject:$('#su').value,summary:ls('#sm',/\n/),simple:ls('#si',/\n\s*\n/),example:$('#ex').value.trim(),...(t.kind==='sheet'?{text:$('#tx').value}:{}),items:out});toast('Gespeichert');go('#/thema/'+id)}})}

/* ---------- Prüfungen und Noten ---------- */
let tab='p';
function exams(){const seg=`<div class="seg"><button data-t="p" aria-pressed="${tab==='p'}">Prüfungen</button><button data-t="n" aria-pressed="${tab==='n'}">Noten</button></div>`,wire=()=>$$('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;exams()});
 if(tab==='p'){const n=L.nextExams(S.exams),past=S.exams.filter(e=>isoDay(e.date)<dayNo()&&!e.graded);
  const has=QUALI.every(([s,d])=>S.exams.some(e=>e.subject===s&&e.date===d));
  show(`${bar('Prüfungen und Noten')}${seg}${past.map(e=>`<div class="card"><b>${esc(e.subject)} am ${showDate(e.date)}</b><p>Hast du die Note schon?</p><div class="row"><button class="btn soft" data-g="${e.id}">Note eintragen</button><button class="btn" data-rm="${e.id}">Entfernen</button></div></div>`).join('')}
  ${n.map(e=>{const d=isoDay(e.date)-dayNo();return`<button class="big heft" ${col(e.subject)} data-go="#/pruefung/${e.id}">${icon(look(e.subject)[1])}<span>${esc(e.subject)}: ${esc(e.title)}<small>${showDate(e.date)} · ${d===0?'heute':d===1?'morgen':`noch ${d} Tage`}</small></span>${icon('next')}</button>`}).join('')||'<div class="card"><p>Noch kein Termin eingetragen.</p></div>'}
  ${S.p.kind==='q'&&!has&&dayNo()<isoDay(QUALI[2][1])?`<button class="btn soft" id="qt">Quali-Termine 2027 eintragen</button>`:''}<div class="foot"><button class="btn pri" id="ne">${icon('plus')} Termin eintragen</button></div>`,()=>{wire();$('#ne').onclick=()=>examForm();
   $('#qt')&&($('#qt').onclick=async()=>{for(const[s,d]of QUALI)if(!S.exams.some(e=>e.subject===s&&e.date===d))await DB.put('exams',{id:uid(),profile:S.p.id,subject:s,date:d,title:'Quali-Prüfung',topics:[]});await load();exams()});
   $$('[data-rm]').forEach(b=>b.onclick=async()=>{await DB.del('exams',b.dataset.rm);await load();exams()});$$('[data-g]').forEach(b=>b.onclick=()=>gradeForm(S.exams.find(e=>e.id===b.dataset.g)))})}
 else{const a=L.average(S.grades),g=S.p.goal;
  show(`${bar('Prüfungen und Noten')}${seg}<div class="card center"><p class="mut">Dein Durchschnitt</p><p class="num">${a.avg?de(a.avg):'–'}</p>${a.avg?`<p class="tag ${a.avg<=g+1e-9?'ok':''}">${a.avg<=g+1e-9?'Ziel erreicht':`Ziel: ${de(g)}`}</p>`:`<p class="mut">Trage deine erste Note ein.</p>`}</div>
  ${a.subjects.map(s=>{const n=L.needed(s,g);return`<button class="big heft" ${col(s.subject)} data-s="${esc(s.subject)}">${icon(look(s.subject)[1])}<span>${esc(s.subject)}<small>${s.avg<=g+1e-9?'Ziel erreicht':n?`Mit einer ${n} in der nächsten großen Prüfung schaffst du dein Ziel`:`Mit einer 1 kommst du auf ${de((s.s+2)/(s.w+2))}`}</small></span><b style="font-size:1.4rem">${de(s.avg)}</b></button>`}).join('')}
  ${a.avg?'<p class="mut small">Jedes Fach zählt gleich viel. Große Prüfungen zählen doppelt. Im Zeugnis kann es anders sein.</p>':''}<div class="foot"><button class="btn pri" id="ng">${icon('plus')} Note eintragen</button></div>`,()=>{wire();$('#ng').onclick=()=>gradeForm();
   $$('[data-s]').forEach(b=>b.onclick=()=>{const s=b.dataset.s;dialog(`<h1>${esc(s)}</h1>${S.grades.filter(x=>x.subject===s).sort((a,b)=>a.date<b.date?1:-1).map(x=>`<div class="card row" style="flex-direction:row"><b class="fix" style="font-size:1.6rem;width:1.4em">${x.value}</b><span>${x.weight===2?'Große Prüfung':'Kleine Note'}<br><small class="mut">${showDate(x.date)}</small></span><button class="ib fix" data-d="${x.id}" aria-label="Note löschen">${icon('trash')}</button></div>`).join('')}<button class="btn pri" data-v="">Schließen</button>`,(d,c)=>$$('[data-d]',d).forEach(x=>x.onclick=async()=>{await DB.del('grades',x.dataset.d);await load();c();exams()}))})})}}
function gradeForm(e){let v=0,w=2;dialog(`<h1>Note eintragen</h1><label>Fach<select id="gs">${subjects().map(s=>`<option ${s===e?.subject?'selected':''}>${esc(s)}</option>`).join('')}</select></label><div class="card"><b>Note</b><div class="grades">${[1,2,3,4,5,6].map(n=>`<button data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div><div class="seg" id="gw"><button data-w="2" aria-pressed="true">Große Prüfung</button><button data-w="1" aria-pressed="false">Kleine Note</button></div><p class="mut small">Groß: Schulaufgabe, Probe, Klausur. Klein: Ex, Abfrage, mündlich.</p><label>Datum<input type="date" id="gd" value="${e?.date||todayIso()}"></label><button class="btn pri" id="gk">Speichern</button><button class="btn" data-v="">Abbrechen</button>`,(d,c)=>{
  const pick=(sel,b)=>$$(sel,d).forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-n]',d).forEach(b=>b.onclick=()=>{v=+b.dataset.n;pick('[data-n]',b)});$$('[data-w]',d).forEach(b=>b.onclick=()=>{w=+b.dataset.w;pick('[data-w]',b)});
  $('#gk',d).onclick=async()=>{if(!v){toast('Tippe auf deine Note.');return}await DB.put('grades',{id:uid(),profile:S.p.id,subject:$('#gs',d).value,value:v,weight:w,date:$('#gd',d).value||todayIso()});if(e)await DB.put('exams',{...e,graded:true});await load();c();tab='n';exams()}})}
function examForm(e){const cur=e||{subject:subjects()[0],title:'',date:'',topics:[]};
 dialog(`<h1>${e?'Termin ändern':'Termin eintragen'}</h1><label>Fach<select id="es">${subjects().map(s=>`<option ${s===cur.subject?'selected':''}>${esc(s)}</option>`).join('')}</select></label><label>Datum<input type="date" id="ed" min="${todayIso()}" value="${cur.date}"></label><label>Was ist es?<input id="et" maxlength="40" value="${esc(cur.title)}" placeholder="Schulaufgabe"></label><div class="card"><b>Diese Themen kommen dran</b><p class="mut small">Nichts angekreuzt heißt: alles aus dem Fach.</p><div id="tl"></div></div><button class="btn pri" id="ek">Speichern</button><button class="btn" data-v="">Abbrechen</button>`,(d,c)=>{
  const tl=()=>{const ts=S.topics.filter(t=>t.subject===$('#es',d).value);$('#tl',d).innerHTML=ts.map(t=>`<label class="ck"><input type="checkbox" value="${t.id}" ${cur.topics?.includes(t.id)?'checked':''}><span>${esc(t.title)}</span></label>`).join('')||'<p class="mut">Noch keine Themen in diesem Fach.</p>'};tl();$('#es',d).onchange=tl;
  $('#ek',d).onclick=async()=>{const date=$('#ed',d).value;if(!date){toast('Bitte ein Datum wählen.');return}const x={id:e?.id||uid(),profile:S.p.id,subject:$('#es',d).value,date,title:$('#et',d).value.trim()||'Prüfung',topics:$$('#tl input:checked',d).map(i=>i.value)};await DB.put('exams',x);await load();c();go('#/pruefung/'+x.id)}})}
const ics=e=>{const d=e.date.replace(/-/g,''),n=new Date(isoDay(e.date)*864e5+864e5).toISOString().slice(0,10).replace(/-/g,''),x=s=>s.replace(/([\\;,])/g,'\\$1');return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lernen fuer Dumme//DE','BEGIN:VEVENT',`UID:${e.id}@lernen`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${n}`,`SUMMARY:${x(e.subject+': '+e.title)}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Prüfung in 7 Tagen','TRIGGER:-P7D','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')};
function examView(id){const e=S.exams.find(x=>x.id===id);if(!e)return go('#/noten');const d=isoDay(e.date)-dayNo(),ts=S.topics.filter(t=>L.inExam(e,t)),items=ts.flatMap(t=>t.items.map(i=>({i,t}))),r=L.rate(items.map(x=>x.i),S.prog),here='#/pruefung/'+id;
 const ord={schwach:0,neu:1,mittel:2,stark:3},lv=ts.map(t=>({t,l:L.level(t,S.prog).level})).sort((a,b)=>ord[a.l]-ord[b.l]);
 show(`${bar(e.subject,'#/noten',`<button class="ib" id="ed" aria-label="Termin ändern">${icon('edit')}</button>`)}<div class="card center" ${col(e.subject)}><p class="mut">${esc(e.title)} am ${showDate(e.date)}</p><p class="num">${d<0?'–':d===0?'Heute':d}</p>${d>0?`<p>${d===1?'Tag':'Tage'} noch</p>`:''}<div style="width:100%"><div class="meter"><i style="width:${items.length?Math.round(r.seen/r.total*100):0}%"></i></div><p class="small mut" style="margin-top:6px">${r.seen} von ${r.total} Aufgaben schon geübt</p></div></div>
 ${lv.length?`<h2>Deine Themen</h2>${lv.map(({t,l})=>`<button class="big heft" style="--c:${look(t.subject)[0]};min-height:66px" data-go="#/thema/${t.id}"><span>${esc(t.title)}<small>${LV[l][1]}</small></span>${icon('next')}</button>`).join('')}`:`<div class="card"><p>Zu diesem Fach gibt es noch keine Themen. Fotografiere dein Heft oder deine Blätter.</p></div><button class="btn soft" data-go="#/neu">${icon('camera')} Arbeitsblatt hinzufügen</button>`}
 <details><summary>Mehr</summary><div class="stack"><button class="btn" id="cal">${icon('cal')} In den Kalender</button><button class="btn no" id="dl">${icon('trash')} Termin löschen</button></div></details>
 ${items.length?`<div class="foot"><button class="btn soft" id="mk">${icon('clock')} Probeprüfung</button><button class="btn pri" id="ue">Gezielt üben</button></div>`:''}`,()=>{
  $('#ed').onclick=()=>examForm(e);$('#cal').onclick=()=>shareFile('Pruefung.ics',ics(e),'text/calendar','Prüfung');$('#dl').onclick=async()=>{if(await ask('Termin löschen?','Deine Lerninhalte bleiben erhalten.','Löschen','no')){await DB.del('exams',id);await load();go('#/noten')}};
  $('#mk')&&($('#mk').onclick=()=>mockSetup(ts,e.subject,here));
  $('#ue')&&($('#ue').onclick=()=>{const sc=x=>{const p=S.prog[x.i.id];return(!p?5:L.isWeak(p)?10:5-p.box)+(p?.last===dayNo()?-4:0)+Math.random()*2},pick=items.map(x=>({x,s:sc(x)})).sort((a,b)=>b.s-a.s).slice(0,12).map(y=>y.x);const nt=lv.find(x=>x.l==='neu'&&pick.some(p=>p.t===x.t));session(pick,{back:here,intro:ts.length===1&&nt?nt.t:null})})})}

/* ---------- Verstehen, Karteikarten, Fehler ---------- */
const stufeSort=i=>{const p=S.prog[i.id];return(p?(L.isWeak(p)?0:p.box+2):1)+(i.tf?.4:0)+(i.luecke?.5:0)};
const markiere=(s,t)=>{let h=esc(s);const w=[...new Set(t.items.filter(i=>i.type==='mc'&&(i.luecke||/Begriff/.test(i.q))&&/^\p{Lu}[\p{L}-]{3,}$/u.test(i.a)).map(i=>i.a))].filter(x=>s.includes(x)).slice(0,2);for(const x of w)h=h.replace(new RegExp(`(^|[^\\p{L}>])(${x})(?=[^\\p{L}]|$)`,'u'),'$1<mark>$2</mark>');return h};
function readView(id){const t=topic(id);if(!t)return go('#/faecher');
 show(`${bar('Verstehen','#/thema/'+id)}<h2 style="font-size:1.35rem;margin:0">${esc(t.title)}</h2>
 ${t.summary.length?`<div class="card" ${col(t.subject)}><div class="row"><h2 style="margin:0">Das Wichtigste</h2>${spk(t.summary.join('\n'),t.subject)}</div><ul>${t.summary.map(s=>`<li>${markiere(s,t)}</li>`).join('')}</ul></div>`:''}
 ${t.base&&topic(t.base)?`<p class="mut small">Dazu passt: ${esc(topic(t.base).title)}. Bild und Erklärung kommen von dort.</p>`:''}${bild(t)}${t.example?`<div class="note"><b>Beispiel</b><br>${esc(t.example)}</div>`:''}
 ${t.glossar?.length?`<div class="card"><h2 style="margin:0">Schwere Wörter</h2>${t.glossar.map(([w,e])=>`<p><b>${esc(w)}</b><br>${esc(e)}</p>`).join('')}</div>`:''}
 <div class="foot">${t.simple.length?`<button class="btn soft" id="hp">${icon('help')} Ich verstehe es nicht</button>`:''}<button class="btn pri" id="wq">Jetzt üben</button></div>`,()=>{$('#hp')&&($('#hp').onclick=()=>help({q:`Was bedeutet das Thema ${t.title}?`},t,false));$('#wq').onclick=()=>{const a=t.items.filter(i=>i.type!=='task').sort((a,b)=>stufeSort(a)-stufeSort(b)).slice(0,8).map(i=>({i,t}));session(a.length?a:t.items.map(i=>({i,t})),{back:'#/thema/'+id})}})}
function cardsView(id){const t=id&&topic(id);if(id&&!t)return go('#/faecher');const back=t?'#/thema/'+id:'#/heute',today=dayNo();
 let all=(t?[t]:S.topics).flatMap(t=>t.items.filter(i=>i.type==='card').map(i=>({i,t})));if(!t){const ge=all.filter(x=>S.prog[x.i.id]||x.t.kind==='sheet');all=(ge.length>=5?ge:all)}
 let q=shuffle(all).sort((a,b)=>stufeSort(a.i)-stufeSort(b.i)).slice(0,t?40:15);if(!q.length){toast('Hier gibt es noch keine Karten.');return go(back)}
 let k=0,ok=0,n=0;const total=q.length;
 const next=()=>{if(k>=q.length)return end();const{i,t:tt}=q[k],lang=x=>x.length>110?'lang':'';let um=false;
  show(`<div class="bar"><button class="ib" data-go="${back}" aria-label="Beenden">${icon('x')}</button><div class="meter" style="flex:1"><i style="width:${k/q.length*100}%"></i></div><b class="small">${k+1}/${q.length}</b></div>
  <div class="row"><p class="tag fix">${esc(tt.title)}</p><span></span><span class="fix" id="sp">${spk(i.q,tt.subject)}</span></div>
  <div class="lk"><button id="kk" aria-label="Karte umdrehen"><span class="s ${lang(i.q)}"><span>${esc(i.q)}</span><small>Tippe zum Umdrehen</small></span><span class="s r ${lang(i.a)}" aria-hidden="true"><span>${esc(i.a)}</span></span></button></div>
  <div class="foot" id="ft"><button class="btn pri" id="um">Umdrehen</button></div>`,()=>{const c=$('#kk');
   const flip=()=>{um=!um;c.classList.toggle('um',um);c.querySelector('.r').setAttribute('aria-hidden',!um);$('#sp').innerHTML=spk(um?i.a:i.q,tt.subject);if(um&&!$('#good'))$('#ft').innerHTML=`<div class="row"><button class="btn" id="bad">Noch nicht</button><button class="btn pri" id="good">Gewusst</button></div>`,$('#bad').onclick=()=>rate(false),$('#good').onclick=()=>rate(true)};
   const rate=async v=>{const e=q[k];if(!e.x){n++;if(v)ok++}record(i,v);if(!v&&!e.x)q.splice(Math.min(q.length,k+4),0,{...e,x:1});k++;next()};
   $('#um').onclick=flip;c.onclick=()=>{if(!zog)flip()};let x0=null,zog=false;c.onpointerdown=e=>{x0=e.clientX;zog=false};c.onpointermove=e=>{if(x0===null)return;const d=e.clientX-x0;if(um&&Math.abs(d)>12){zog=true;c.parentElement.style.transform=`translateX(${d}px) rotate(${d/28}deg)`}};
   const up=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;c.parentElement.style.transform='';if(um&&Math.abs(d)>90)rate(d>0)};c.onpointerup=up;c.onpointercancel=()=>{x0=null;c.parentElement.style.transform=''}})};
 const end=()=>show(`<div class="stack center" style="margin-top:6vh"><div style="width:210px">${ILLU.geschafft.replace('class="illu "','class="illu gross"')}</div><h1>Geschafft</h1><p class="q">${ok} von ${total} gewusst</p>${ok<total?'<p class="mut">Die anderen Karten kommen bald wieder.</p>':''}</div><div class="foot"><button class="btn soft" id="no">Noch einmal</button><button class="btn pri" data-go="${back}">Fertig</button></div>`,()=>$('#no').onclick=()=>cardsView(id));next()}
function mistakes(id){const t=id&&topic(id),f=fehler(t),back=t?'#/thema/'+id:'#/heute';if(!f.length){show(`${bar('Meine Fehler',back)}<div class="stack center" style="margin:auto"><div style="width:200px">${ILLU.geschafft.replace('class="illu "','class="illu gross"')}</div><h1>Keine offenen Fehler</h1><p class="mut">Super, alles wiederholt.</p></div>`);return}session(f.slice(0,12),{back})}

/* ---------- Audio-Lernmodus ---------- */
function listenView(id){const t=id&&topic(id);let ts=t?[t]:[];
 if(!t){const e=L.nextExams(S.exams)[0],sc=x=>{const l=L.level(x,S.prog).level;return(l==='schwach'?6:l==='mittel'?4:l==='neu'?2:0)+(x.kind==='sheet'?3:0)+(e&&isoDay(e.date)-dayNo()<21&&L.inExam(e,x)?6:0)+(S.log[dayNo()]&&x.items.some(i=>S.prog[i.id]?.last===dayNo())?3:0)+Math.random()};ts=S.topics.filter(x=>x.summary.length).map(x=>({x,s:sc(x)})).sort((a,b)=>b.s-a.s).slice(0,3).map(y=>y.x)}
 if(!ts.length){toast('Füge zuerst ein Arbeitsblatt hinzu.');return go('#/neu')}
 const st=[];for(const x of ts){const f=x.subject,qs=x.items.filter(i=>i.a&&(i.type==='card'||i.type==='mc'&&!/fehlt|___/.test(i.q))).sort((a,b)=>(S.prog[a.id]?.box??1)-(S.prog[b.id]?.box??1)).slice(0,5),P=(h,text,o={})=>st.push({t:x,h,text,subject:f,...o});
  P('Thema',x.title);x.summary.forEach(y=>P('Das Wichtigste',y));if(x.simple[0]){st.push({t:x,h:'Ganz einfach',text:FEST[9],hide:1});P('Ganz einfach',x.simple[0])}if(x.example){st.push({t:x,h:'Beispiel',text:FEST[8],hide:1});P('Beispiel',x.example)}
  if(qs.length)st.push({t:x,h:'Fragen',text:FEST[5]});qs.forEach(i=>{P('Frage',i.q);st.push({t:x,h:'Frage',show:i.q,pause:4,note:'Überlege kurz …'});st.push({t:x,h:'Antwort',text:FEST[6],hide:1,show:i.a});P('Antwort',i.a)})}
 let k=0,on=false;const back=t?'#/thema/'+t.id:'#/heute';
 show(`${bar('Hörlektion',back)}<div id="au" class="stack" style="flex:1"></div><div class="foot"><div class="meter"><i id="ap" style="width:0"></i></div><div class="row" style="justify-content:center"><button class="ib big-ib" id="ab" aria-label="Zurück">${icon('prev')}</button><button class="ib big-ib main" id="ay" aria-label="Abspielen">${icon('play')}</button><button class="ib big-ib" id="af" aria-label="Weiter">${icon('fwd')}</button></div><div class="seg">${[[.8,'Langsam'],[1,'Normal'],[1.2,'Schnell']].map(([r,n])=>`<button data-r="${r}" aria-pressed="${r===(S.p.rate||1)}">${n}</button>`).join('')}</div></div>`,()=>{
  const draw=()=>{const x=st[Math.min(k,st.length-1)],e=$('#au');if(!e)return;const text=x.show||(x.hide?st[k+1]?.text:x.text);e.innerHTML=`<p class="tag" ${col(x.t.subject)}>${esc(x.t.title)}</p>${bild(x.t)}<h2>${x.h}</h2><p class="q">${esc(text||'')}</p>${x.note?`<p class="mut">${x.note}</p>`:''}`;$('#ap').style.width=(k+1)/st.length*100+'%'};
  const bt=()=>{const b=$('#ay');if(b){b.innerHTML=icon(on?'pause':'play');b.setAttribute('aria-label',on?'Pause':'Abspielen')}};
  const start=async()=>{on=true;bt();const eig=ts.find(x=>x.kind==='sheet');if(eig&&!S.p.voiceAsked&&!await T.ready()&&navigator.onLine){S.p.voiceAsked=true;await saveP();if(await ask('Natürliche Stimme laden?','Dann klingt auch dein eigenes Blatt freundlich und natürlich. Einmal 145 MB, am besten im WLAN. Danach geht es ohne Internet.','Laden'))await voiceDialog();if(!$('#ay'))return}T.setRate(S.p.rate||1);T.play(st,{from:k,on:i=>{k=i;draw()},end:async()=>{on=false;k=0;bt();const e=$('#au');if(!e)return;const d=dayNo(),l=S.log[d]||{id:`${S.p.id}|${d}`,profile:S.p.id,day:d,n:0,r:0};S.log[d]=l;await DB.put('log',l);e.innerHTML=`<div class="stack center" style="margin:auto"><h1>Gut zugehört</h1><p class="mut">Jetzt ein paar Fragen dazu? So bleibt mehr hängen.</p><button class="btn pri" id="nq">Kurz üben</button></div>`;$('#nq').onclick=()=>{const a=ts.flatMap(t=>shuffle(t.items).slice(0,Math.ceil(8/ts.length)).map(i=>({i,t})));session(a,{back})}}});
   if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:ts.map(x=>x.title).join(', '),artist:'Lernen für Dumme',artwork:[{src:'icons/512.png',sizes:'512x512',type:'image/png'}]});for(const[a,f]of[['play',toggle],['pause',toggle],['nexttrack',()=>jump(1)],['previoustrack',()=>jump(-1)]])try{navigator.mediaSession.setActionHandler(a,f)}catch{}}};
  let started=false;const toggle=()=>{if(!started||!T.playing()){started=true;start();return}on=!on;on?T.resume():T.pause();bt()};
  const jump=d=>{let n=k+d;while(d<0&&n>0&&(st[n].pause||st[n].hide))n--;while(d>0&&n<st.length-1&&st[n].pause)n++;k=Math.max(0,Math.min(st.length-1,n));draw();started=true;start()};
  $('#ay').onclick=toggle;$('#af').onclick=()=>jump(1);$('#ab').onclick=()=>jump(-1);$$('[data-r]').forEach(b=>b.onclick=async()=>{S.p.rate=+b.dataset.r;T.setRate(S.p.rate);$$('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x===b));await saveP()});draw()})}

/* ---------- Fortschritt ---------- */
function progress(){const d=dayNo(),wd=['So','Mo','Di','Mi','Do','Fr','Sa'],days=[...Array(7)].map((_,k)=>d-6+k),lv=S.topics.map(t=>({t,...L.level(t,S.prog)})),st=lv.filter(x=>x.level==='stark'),sw=lv.filter(x=>x.level==='schwach'||x.level==='mittel').sort((a,b)=>a.rate-b.rate);
 const row=x=>`<button class="big heft" style="--c:${look(x.t.subject)[0]};min-height:66px" data-go="#/thema/${x.t.id}"><span>${esc(x.t.title)}<small>${esc(x.t.subject)} · ${Math.round(x.rate*100)} % richtig</small></span>${icon('next')}</button>`;
 const subs=subjects().map(s=>{const it=S.topics.filter(t=>t.subject===s).flatMap(t=>t.items);return{s,n:it.length,k:it.filter(i=>S.prog[i.id]?.box>=2).length,seen:it.filter(i=>S.prog[i.id]).length}}).filter(x=>x.seen);
 show(`${bar('Mein Fortschritt')}<div class="card"><b>Diese Woche</b><div class="days">${days.map(x=>`<div><b class="${S.log[x]?'on':''}">${S.log[x]?icon('check'):''}</b>${wd[new Date(x*864e5).getUTCDay()]}<span class="vh">${S.log[x]?`${S.log[x].n} Aufgaben`:'nicht gelernt'}</span></div>`).join('')}</div><p class="mut">${days.reduce((a,x)=>a+(S.log[x]?.n||0),0)} Aufgaben gelöst</p></div>
 ${!lv.some(x=>x.seen)?`<div class="card"><p>Lerne ein paar Aufgaben. Dann siehst du hier, was du schon gut kannst.</p></div><button class="btn pri" data-go="#/heute">Heute lernen</button>`:''}
 ${sw.length?`<h2>Das üben wir noch</h2>${sw.slice(0,5).map(row).join('')}`:''}${st.length?`<h2>Das kannst du gut</h2>${st.slice(0,5).map(row).join('')}`:''}
 ${subs.length?`<h2>Sicher gelernt</h2><div class="card">${subs.map(x=>`<div ${col(x.s)}><div class="row"><span>${esc(x.s)}</span><span class="fix mut small">${x.k} von ${x.n}</span></div><div class="meter"><i style="width:${x.k/x.n*100}%"></i></div></div>`).join('')}<p class="mut small">Sicher heißt: an mindestens zwei Tagen richtig.</p></div>`:''}
 ${S.mocks.length?`<h2>Probeprüfungen</h2><div class="card">${[...S.mocks].sort((a,b)=>a.date<b.date?1:-1).slice(0,6).map(m=>`<div class="row"><span>${esc(m.subject)}<br><small class="mut">${showDate(m.date)}</small></span><b class="fix">${m.ok} von ${m.n}</b></div>`).join('')}</div>`:''}`)}

/* ---------- Einstellungen ---------- */
async function doRestore(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.id='rf';i.className='vh';document.body.append(i);i.onchange=async()=>{const x=await i.files[0].text();i.remove();if(S.profiles.length&&!await ask('Sicherung einspielen?','Alles, was jetzt auf diesem Gerät gespeichert ist, wird ersetzt.','Ersetzen','no'))return;
  try{try{await DB.restore(x)}catch(e){if(!e.needPw)throw e;const pw=await askText('Passwort','Passwort der Sicherung','password','Öffnen');if(!pw)return;await DB.restore(x,pw)}await load();toast('Sicherung eingespielt');go('#/')}catch(e){toast(e.message)}};i.click()}
function settings(){const p=S.p,ck=(k,t,s)=>`<label class="ck"><input type="checkbox" data-c="${k}" ${p[k]?'checked':''}><span>${t}${s?`<br><small class="mut">${s}</small>`:''}</span></label>`;
 show(`${bar('Einstellungen')}<div class="card"><label>Name<input id="nm" maxlength="20" value="${esc(p.name)}"></label><b>Lernzeit am Tag</b><div class="seg" id="mn">${[10,15,20,30].map(m=>`<button data-m="${m}" aria-pressed="${m===p.minutes}">${m}</button>`).join('')}</div><b>Schwierigkeit</b><div class="seg" id="st">${[[0,'Auto'],[1,'Leicht'],[2,'Mittel'],[3,'Schwer']].map(([v,n])=>`<button data-st="${v}" aria-pressed="${v===(p.stufe||0)}">${n}</button>`).join('')}</div><p class="mut small">Auto: Es fängt leicht an und wird schwerer, wenn du sicher bist.</p><label>Mein Ziel für den Durchschnitt<select id="gl">${[1.5,1.7,2,2.3,2.5,3,3.5].map(g=>`<option value="${g}" ${g===p.goal?'selected':''}>${de(g)}</option>`).join('')}</select></label></div>
 <h2>Lesen und Hören</h2><div class="card">${ck('big','Große Schrift')}${ck('auto','Fragen automatisch vorlesen')}<b>Geschwindigkeit</b><div class="seg" id="sp">${[[.8,'Langsam'],[1,'Normal'],[1.2,'Schnell']].map(([r,n])=>`<button data-r="${r}" aria-pressed="${r===(p.rate||1)}">${n}</button>`).join('')}</div><button class="btn soft" id="vp">${icon('speak')} Stimme anhören</button><div id="vz"></div>${SR?ck('mic','Antworten sprechen','Die Sprache wird dabei oft vom Anbieter deines Handys oder Browsers verarbeitet.'):''}</div>
 <h2>Tägliche Erinnerung</h2><div class="card"><label>Uhrzeit<select id="rt">${[...Array(32)].map((_,k)=>{const t=`${String(6+(k>>1)).padStart(2,'0')}:${k%2?'30':'00'}`;return`<option ${t===(p.remind||'16:00')?'selected':''}>${t}</option>`}).join('')}</select></label><a class="btn soft" id="ri" target="_blank" rel="noopener">${icon('bell')} In den Handy-Kalender</a><a class="btn" id="rg" target="_blank" rel="noopener">Google Kalender</a><p class="mut small">Es entsteht ein täglicher Termin mit Hinweis. Zum Ändern den alten Termin im Kalender löschen.</p></div>
 <h2>Sicherung</h2><div class="card"><p>Speichere alles in einer Datei. So geht beim Handywechsel nichts verloren.</p><p class="mut small">${S.lastBackup?`Letzte Sicherung: ${new Date(S.lastBackup).toLocaleDateString('de-DE')}`:'Noch keine Sicherung gemacht.'}</p><button class="btn soft" id="bk">${icon('down')} Sicherung machen</button><button class="btn" id="rs">${icon('up')} Sicherung einspielen</button></div>
 <h2>Profile</h2><div class="card">${S.profiles.map(x=>`<button class="btn ${x.id===p.id?'soft':''}" data-p="${x.id}" ${x.id===p.id?'aria-current="true"':''}>${icon(x.id===p.id?'check':'user')} ${esc(x.name)} · ${KINDS[x.kind][0]}</button>`).join('')}<button class="btn line" id="np">${icon('plus')} Neues Profil</button><button class="btn no" id="dp">${icon('trash')} Dieses Profil löschen</button></div>
 ${S.hidden?.length?`<button class="btn" id="uh">${S.hidden.length} ausgeblendete ${S.hidden.length===1?'Thema':'Themen'} zeigen</button>`:''}
 ${standalone()?'':`<button class="btn" id="is">${icon('down')} App installieren</button>`}
 <details><summary>Datenschutz</summary><div class="card"><p>Fotos, Noten und Namen liegen nur auf diesem Gerät. Die App hat kein Konto, keinen Server und keine Werbung.</p><p>Nur wenn du selbst einen Text in eine KI-App kopierst, Google Kalender öffnest oder das Sprechen einschaltest, geht etwas an andere Anbieter.</p></div></details><p class="mut small" id="of"></p>`,()=>{
  $('#nm').onchange=async e=>{p.name=e.target.value.trim()||p.name;await saveP();toast('Gespeichert')};$$('[data-m]').forEach(b=>b.onclick=async()=>{p.minutes=+b.dataset.m;await saveP();$$('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b))});$$('[data-st]').forEach(b=>b.onclick=async()=>{p.stufe=+b.dataset.st;await saveP();$$('[data-st]').forEach(x=>x.setAttribute('aria-pressed',x===b))});$('#gl').onchange=async e=>{p.goal=+e.target.value;await saveP();toast('Gespeichert')};
  $$('[data-r]').forEach(b=>b.onclick=async()=>{p.rate=+b.dataset.r;await saveP();$$('[data-r]').forEach(x=>x.setAttribute('aria-pressed',x===b));T.setRate(p.rate)});$('#vp').onclick=()=>speak(PACKS[0].simple[0]);
  const vz=async()=>{const r=await T.ready(),z=$('#vz');if(!z)return;z.innerHTML=r?`<p class="small mut">Natürliche Stimme für eigene Blätter: geladen.</p><button class="btn" id="vd">Stimme entfernen (145 MB frei)</button>`:`<p class="small mut">Fertige Themen klingen schon natürlich. Für eigene Blätter kannst du die Stimme einmal laden.</p><button class="btn" id="vl">${icon('down')} Stimme laden (145 MB)</button>`;$('#vl')&&($('#vl').onclick=async()=>{await voiceDialog();vz()});$('#vd')&&($('#vd').onclick=async()=>{await T.dropVoice();vz()})};vz();
  $$('[data-c]').forEach(c=>c.onchange=async()=>{p[c.dataset.c]=c.checked;await saveP();document.documentElement.classList.toggle('gross',!!p.big)});
  const rem=()=>{const t=$('#rt').value.replace(':','');$('#ri').href=`erinnerung/${t}.ics`;const d=todayIso().replace(/-/g,''),en=String(+t.slice(0,2)+(t.slice(2)==='30'?1:0)).padStart(2,'0')+(t.slice(2)==='30'?'00':'30');$('#rg').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Zeit zum Lernen')+`&dates=${d}T${t}00/${d}T${en}00&recur=RRULE:FREQ%3DDAILY`};rem();$('#rt').onchange=async e=>{p.remind=e.target.value;rem();await saveP()};
  $('#bk').onclick=async()=>{const pw=await askText('Sicherung machen','Passwort (freiwillig, gut merken)','password','Weiter');if(pw===undefined||pw==='')if(pw===undefined)return;if(await shareFile(`Lernen-Sicherung-${todayIso()}.json`,await DB.backup(pw||''),'application/json','Sicherung')){S.lastBackup=Date.now();await DB.put('kv',{id:'sicherung',value:S.lastBackup});toast('Sicherung erstellt');settings()}};
  $('#rs').onclick=doRestore;$$('[data-p]').forEach(b=>b.onclick=async()=>{if(b.dataset.p===p.id)return;await DB.put('kv',{id:'aktiv',value:b.dataset.p});await load();go('#/')});$('#np').onclick=()=>welcome(true);
  $('#dp').onclick=async()=>{if(!await ask('Profil löschen?',`Alle Blätter, Noten und Fortschritte von ${p.name} werden gelöscht. Das geht nicht zurück.`,'Löschen','no'))return;for(const s of['topics','images','prog','exams','grades','log','mocks'])for(const x of await DB.all(s))if(x.profile===p.id)await DB.del(s,x.id);await DB.del('kv',p.id);await load();go('#/')};
  $('#uh')&&($('#uh').onclick=async()=>{for(const t of S.hidden)await DB.put('topics',{...t,hidden:false});await load();settings()});$('#is')&&($('#is').onclick=install);
  offline().then(o=>{const e=$('#of');if(e)e.textContent=o?'Bereit für offline.':'Offline-Dateien werden noch geladen. Lass die App kurz offen.'})})}
const offline=async()=>{try{return!!await caches.match(new URL('../lernen-fuer-dumme/vendor/tess/deu.traineddata.gz',document.baseURI).href)}catch{return false}};

/* ---------- Navigation ---------- */
async function route(){T.stop();document.querySelectorAll('dialog').forEach(d=>d.close());leave&&leave();
 if(!S.p)return welcome();const[,a='',b='']=location.hash.replace(/^#/,'').split('/'),x=decodeURIComponent(b);
 ({'':home,heute:today,neu:add,faecher:subjectsView,fach:()=>subjectView(x),thema:()=>topicView(x),bearbeiten:()=>editView(x),noten:exams,pruefung:()=>examView(x),fortschritt:progress,hoeren:()=>listenView(x),lesen:()=>readView(x),karten:()=>cardsView(x),fehler:()=>mistakes(x),mehr:settings}[a]||home)()}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}const s=e.target.closest('[data-say]');if(s){if(s.classList.contains('an'))stopSpeak();else speak(s.dataset.say,s.dataset.fach,s)}});
addEventListener('hashchange',route);
if('serviceWorker'in navigator){let first=!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(r=>r.active.postMessage('alles')).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(first){first=false;return}S.neu=true;toast('Neue Version ist da. Sie gilt beim nächsten Öffnen.')})}
load().then(route).catch(e=>{console.error(e);show('<div class="card" style="margin:auto"><b>Der Speicher ist nicht erreichbar.</b><p>Bitte öffne die App nicht im privaten Modus.</p></div>')});
