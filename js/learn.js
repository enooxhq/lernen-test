// Wiederholen mit wachsenden Abständen, Tagesplan, Auswertung
import {dayNo,isoDay,shuffle} from './util.js';
import {fill} from './gen.js';
export const GAPS=[0,1,3,7,14,30,60];
export function answer(p,ok,today=dayNo()){
 p={box:0,n:0,r:0,w:0,due:today,hist:[],...p};const firstToday=p.last!==today;
 p.n++;p.hist=[...p.hist,ok?1:0].slice(-6);
 if(ok){p.r++;if(firstToday||p.box===0)p.box=Math.min(GAPS.length-1,p.box+1);p.due=today+GAPS[p.box]}
 else{p.w++;p.box=0;p.due=today}
 p.last=today;return p}
export const isWeak=p=>p&&p.n>0&&(p.box===0||p.hist.slice(-3).filter(x=>!x).length>=2);
export function rate(items,prog){let s=0,n=0,seen=0;for(const i of items){const p=prog[i.id];if(!p)continue;seen++;p.hist.forEach((h,k)=>{const w=k+1;s+=h*w;n+=w})}return{rate:n?s/n:null,seen,total:items.length}}
// Übersicht je Thema: 'neu' | 'schwach' | 'mittel' | 'stark'
export function level(topic,prog){const r=rate(topic.items,prog);if(r.seen<Math.min(3,topic.items.length)||!r.seen)return{...r,level:'neu'};return{...r,level:r.rate<.6?'schwach':r.rate<.85?'mittel':'stark'}}
export function nextExams(exams,today=dayNo()){return exams.filter(e=>isoDay(e.date)>=today).sort((a,b)=>a.date<b.date?-1:1)}
export const inExam=(e,t)=>e.topics?.length?e.topics.includes(t.id):e.subject===t.subject;
export function plan({topics,prog,exams,minutes=15,today=dayNo()}){
 const total=Math.max(8,Math.round(minutes*1.6)),ex=nextExams(exams,today).filter(e=>isoDay(e.date)-today<=21),units=[];
 const near=t=>{const e=ex.find(e=>inExam(e,t));return e?22-(isoDay(e.date)-today):0};
 const due=[];for(const t of topics)for(const i of t.items){const p=prog[i.id];if(!p)continue;const boost=near(t);if(p.due<=today||(boost>14&&p.last!==today&&p.box<4))due.push({t,i,s:boost+(isWeak(p)?12:0)+Math.min(10,today-p.due)+p.w})}
 due.sort((a,b)=>b.s-a.s);const rev=due.slice(0,Math.round(total*.65));
 for(let k=0;k<rev.length;k+=8){const part=rev.slice(k,k+8);if(part.length<3&&units.length){units[units.length-1].items.push(...part.map(x=>x.i.id));continue}units.push({kind:'rep',title:'Wiederholen',items:part.map(x=>x.i.id)})}
 let left=total-rev.length;
 const sr=s=>{const ts=topics.filter(t=>t.subject===s).flatMap(t=>t.items),r=rate(ts,prog).rate;return r===null?.75:r};
 const cand=topics.map(t=>({t,open:t.items.filter(i=>!prog[i.id])})).filter(x=>x.open.length).map(x=>({...x,s:near(x.t)*3+(x.t.kind==='sheet'?14:0)+(x.open.length<x.t.items.length?10:0)+(1-sr(x.t.subject))*12+Math.random()*4})).sort((a,b)=>b.s-a.s);
 const used=new Set(),most=Math.max(1,Math.floor(minutes/5)-(rev.length>=8?1:0));for(const c of cand){if(used.size>=most)break;if(left<4&&units.length)break;if(used.has(c.t.subject)&&cand.some(d=>!used.has(d.t.subject)&&d.s>c.s-10))continue;used.add(c.t.subject);const part=c.open.slice(0,Math.min(8,Math.max(4,left)));units.push({kind:'neu',topic:c.t.id,title:c.t.title,items:part.map(i=>i.id)});left-=part.length;}
 return units}
export function mock(items,n,distract){
 const pool=[];for(const i of shuffle(items)){if(i.type==='card'){const o=shuffle(distract.filter(d=>d.type==='card'&&d.id!==i.id&&d.a!==i.a&&Math.abs(d.a.length-i.a.length)<60).map(d=>d.a)).slice(0,2);if(o.length===2)pool.push({...i,type:'mc',opts:[i.a,...o]})}else if(i.type==='gen'){pool.push(fill(i))}else if(i.type!=='task')pool.push(i)}
 const gens=items.filter(i=>i.type==='gen');let g=0;while(pool.length<n&&gens.length&&g<n){pool.push(fill(gens[g++%gens.length]))}
 return shuffle(pool).slice(0,n)}
export const toGrade=p=>p>=.87?1:p>=.73?2:p>=.59?3:p>=.45?4:p>=.2?5:6;
export function average(grades){const by={};for(const g of grades){const b=by[g.subject]??={s:0,w:0,n:0};b.s+=g.value*g.weight;b.w+=g.weight;b.n++}
 const subjects=Object.entries(by).map(([subject,b])=>({subject,avg:b.s/b.w,n:b.n,s:b.s,w:b.w})).sort((a,b)=>a.subject.localeCompare(b.subject));
 return{subjects,avg:subjects.length?subjects.reduce((x,s)=>x+s.avg,0)/subjects.length:null}}
// Welche nächste Note (Gewicht w) bringt das Fach auf das Ziel?
export function needed(sub,goal,w=2){for(let n=6;n>=1;n--)if((sub.s+n*w)/(sub.w+w)<=goal+1e-9)return n;return null}
