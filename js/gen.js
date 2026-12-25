// Rechenaufgaben mit immer neuen Zahlen und Lösungsweg
import {de} from './util.js';
const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),p=a=>a[r(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const sg=n=>n<0?`− ${-n}`:`+ ${n}`;
const TR=[[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17],[12,16,20]];
const eu=s=>s.replace(/(\d,\d) €/g,'$10 €');
const o=(q,a,ex,tol=0.0001)=>({q:eu(q),a:typeof a==='number'?de(a):a,ex:eu(ex),tol});
export const GEN={
pw(){const g=p([50,80,120,200,250,300,400,600]),s=p([5,10,15,20,30,40,60]);return o(`Wie viel sind ${s} % von ${g} €?`,g*s/100,`1 % sind ${g} : 100 = ${de(g/100)} €. ${s} % sind ${de(g/100)} · ${s} = ${de(g*s/100)} €.`)},
ps(){const g=p([50,80,200,400,500]),s=p([10,20,25,30,40,50]);return o(`${de(g*s/100)} € von ${g} €: Wie viel Prozent sind das?`,s,`Teil durch Ganzes mal 100: ${de(g*s/100)} : ${g} · 100 = ${s} %.`)},
gw(){const g=p([40,60,80,120,200,300,500]),s=p([5,10,20,25,50]);return o(`${s} % sind ${de(g*s/100)} €. Wie viel sind 100 %?`,g,`1 % sind ${de(g*s/100)} : ${s} = ${de(g/100)} €. 100 % sind ${de(g/100)} · 100 = ${g} €.`)},
rabatt(){const g=p([20,40,50,60,80,90,120]),s=p([10,20,25,30,50]);return o(`Ein Pullover kostet ${g} €. Du bekommst ${s} % Rabatt. Was zahlst du?`,g*(100-s)/100,`Rabatt: ${g} : 100 · ${s} = ${de(g*s/100)} €. Neuer Preis: ${g} − ${de(g*s/100)} = ${de(g*(100-s)/100)} €.`)},
zins(){const k=p([200,500,800,1000,1500,2000]),s=p([1,2,3,4,5]);return o(`Du sparst ${k} € zu ${s} %. Wie viel Zinsen bekommst du nach 1 Jahr?`,k*s/100,`1 % sind ${de(k/100)} €. ${s} % sind ${de(k/100)} · ${s} = ${de(k*s/100)} €.`)},
zinsmonat(){const k=p([600,1200,2400,3600]),s=p([2,3,4,5]),m=p([3,4,6,9]);return o(`${k} € werden zu ${s} % angelegt. Wie viel Zinsen gibt es für ${m} Monate?`,k*s/100*m/12,`Für 1 Jahr: ${k} : 100 · ${s} = ${de(k*s/100)} €. Für ${m} Monate: ${de(k*s/100)} : 12 · ${m} = ${de(k*s/1200*m)} €.`)},
gl1(){const x=r(2,12),b=r(2,15);return o(`Löse: x + ${b} = ${x+b}`,x,`Auf beiden Seiten − ${b}: x = ${x+b} − ${b} = ${x}.`)},
gl2(){const x=r(2,10),a=r(2,9),b=r(1,15);return o(`Löse: ${a}x + ${b} = ${a*x+b}`,x,`Erst − ${b}: ${a}x = ${a*x}. Dann : ${a}. Also x = ${x}.`)},
gl3(){const x=r(2,9),c=r(1,4),a=c+r(2,5),b=r(1,12);return o(`Löse: ${a}x − ${b} = ${c===1?'':c}x + ${(a-c)*x-b}`.replace('+ -','− '),x,`Alle x nach links (− ${c===1?'':c}x): ${a-c}x − ${b} = ${de((a-c)*x-b)}. Dann + ${b}: ${a-c}x = ${(a-c)*x}. Dann : ${a-c}. Also x = ${x}.`)},
pyc(){const[a,b,c]=p(TR);return o(`Rechtwinkliges Dreieck: Die kurzen Seiten sind ${a} cm und ${b} cm. Wie lang ist die lange Seite?`,c,`${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}. Die Wurzel aus ${c*c} ist ${c}. Also ${c} cm.`)},
pya(){const[a,b,c]=p(TR);return o(`Rechtwinkliges Dreieck: Die lange Seite ist ${c} cm, eine kurze Seite ${b} cm. Wie lang ist die andere kurze Seite?`,a,`${c}² − ${b}² = ${c*c} − ${b*b} = ${a*a}. Die Wurzel aus ${a*a} ist ${a}. Also ${a} cm.`)},
rfl(){const a=r(3,12),b=r(2,9);return o(`Rechteck: ${a} cm lang, ${b} cm breit. Wie groß ist die Fläche?`,a*b,`Länge mal Breite: ${a} · ${b} = ${a*b} cm².`)},
rum(){const a=r(3,12),b=r(2,9);return o(`Rechteck: ${a} m lang, ${b} m breit. Wie groß ist der Umfang?`,2*(a+b),`Alle vier Seiten zusammen: ${a} + ${b} + ${a} + ${b} = ${2*(a+b)} m.`)},
dfl(){const g=r(2,8)*2,h=r(3,10);return o(`Dreieck: Grundseite ${g} cm, Höhe ${h} cm. Wie groß ist die Fläche?`,g*h/2,`Grundseite mal Höhe durch 2: ${g} · ${h} : 2 = ${g*h/2} cm².`)},
kfl(){const x=r(2,10);return o(`Kreis mit Radius ${x} cm. Wie groß ist die Fläche? (π = 3,14)`,3.14*x*x,`π · r · r = 3,14 · ${x} · ${x} = ${de(3.14*x*x)} cm².`,0.02*x*x)},
kum(){const x=r(2,10);return o(`Kreis mit Radius ${x} cm. Wie groß ist der Umfang? (π = 3,14)`,2*3.14*x,`2 · π · r = 2 · 3,14 · ${x} = ${de(6.28*x)} cm.`,0.03*x)},
quader(){const a=r(2,9),b=r(2,8),c=r(2,7);return o(`Quader: ${a} cm lang, ${b} cm breit, ${c} cm hoch. Wie groß ist das Volumen?`,a*b*c,`${a} · ${b} · ${c} = ${a*b*c} cm³.`)},
zyl(){const a=r(2,5),h=r(3,10),v=3.14*a*a*h;return o(`Zylinder: Radius ${a} cm, Höhe ${h} cm. Wie groß ist das Volumen? (π = 3,14)`,v,`Boden: 3,14 · ${a} · ${a} = ${de(3.14*a*a)} cm². Mal Höhe: ${de(3.14*a*a)} · ${h} = ${de(v)} cm³.`,0.01*v)},
pyr(){const a=r(2,6)*3,h=r(3,10);return o(`Pyramide: quadratischer Boden mit ${a} cm Seitenlänge, Höhe ${h} cm. Wie groß ist das Volumen?`,a*a*h/3,`Boden: ${a} · ${a} = ${a*a} cm². Mal Höhe durch 3: ${a*a} · ${h} : 3 = ${a*a*h/3} cm³.`)},
ds1(){const n=r(2,6),e=p([.5,1.2,1.5,2,2.5,3]),m=r(7,12);return o(`${n} Hefte kosten ${de(n*e)} €. Was kosten ${m} Hefte?`,m*e,`1 Heft: ${de(n*e)} : ${n} = ${de(e)} €. ${m} Hefte: ${de(e)} · ${m} = ${de(m*e)} €.`)},
ds2(){const[n,t,m]=p([[4,6,3],[6,4,8],[3,8,4],[5,6,10],[2,9,6],[6,10,5]]);return o(`${n} Helfer brauchen ${t} Stunden. Wie viele Stunden brauchen ${m} Helfer?`,n*t/m,`1 Helfer braucht ${n} · ${t} = ${n*t} Stunden. ${m} Helfer brauchen ${n*t} : ${m} = ${de(n*t/m)} Stunden.`)},
rezept(){const e=p([50,75,100,150]),n=p([4,6]),m=p([10,12,15,20]);return o(`Ein Rezept für ${n} Kinder braucht ${e*n} g Mehl. Wie viel Gramm brauchst du für ${m} Kinder?`,e*m,`Für 1 Kind: ${e*n} : ${n} = ${e} g. Für ${m} Kinder: ${e} · ${m} = ${e*m} g.`)},
bradd(){const b=p([2,3,4,5]),k=p([2,3]),d=b*k,x=1,y=r(1,d-1),z=x*k+y,g=gcd(z,d);return{...o(`${x}/${b} + ${y}/${d} = ? (als Bruch, z. B. 3/4)`,z%d?`${z/g}/${d/g}`:String(z/d),`Gleicher Nenner: ${x}/${b} = ${k}/${d}. Dann ${k}/${d} + ${y}/${d} = ${z}/${d}${g>1?`, gekürzt ${d/g===1?z/g:`${z/g}/${d/g}`}`:''}.`)}},
brmal(){const a=r(1,4),b=r(a+1,6),c=r(1,4),d=r(c+1,6),n=a*c,m=b*d,g=gcd(n,m);return o(`${a}/${b} · ${c}/${d} = ? (als Bruch)`,`${n/g}/${m/g}`,`Oben mal oben: ${a} · ${c} = ${n}. Unten mal unten: ${b} · ${d} = ${m}. Also ${n}/${m}${g>1?`, gekürzt ${n/g}/${m/g}`:''}.`)},
brdez(){const[a,b]=p([[1,2],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[7,10],[3,10]]);return o(`Schreibe ${a}/${b} als Kommazahl.`,a/b,`Oben durch unten: ${a} : ${b} = ${de(a/b)}.`)},
zp(){const v=p([1.5,2.3,4.7,6,8.2,3.4]),e=r(3,7),n=Math.round(v*10**e);return o(`${n.toLocaleString('de-DE').replace(/\./g,' ')} = ${de(v)} · 10 hoch ?`,e,`Das Komma wandert ${e} Stellen nach links. Also ${de(v)} · 10 hoch ${e}.`)},
lf(){const m=r(2,6),t=r(1,9),x=r(2,8);return o(`y = ${m}x + ${t}. Wie groß ist y bei x = ${x}?`,m*x+t,`Setze ${x} für x ein: ${m} · ${x} + ${t} = ${m*x+t}.`)},
lfx(){const m=r(2,6),t=r(1,9),x=r(2,8);return o(`y = ${m}x + ${t}. Für welches x ist y = ${m*x+t}?`,x,`${m*x+t} = ${m}x + ${t}. Minus ${t}: ${m*x} = ${m}x. Durch ${m}: x = ${x}.`)},
lgsx(){const y=r(1,8),x=y+r(1,8);return o(`x + y = ${x+y} und x − y = ${x-y}. Wie groß ist x?`,x,`Beide zusammenzählen: 2x = ${2*x}. Also x = ${x}. (Und y = ${y}.)`)},
lgsy(){const x=r(1,6),k=r(2,4),y=k*x;return o(`y = ${k}x und x + y = ${x+y}. Wie groß ist y?`,y,`Setze ${k}x für y ein: x + ${k}x = ${x+y}. Also ${k+1}x = ${x+y}, x = ${x}. Dann y = ${k} · ${x} = ${y}.`)},
wurzel(){const x=r(3,15);return o(`Wie groß ist √${x*x}?`,x,`${x} · ${x} = ${x*x}. Also ist die Wurzel ${x}.`)},
xq(){const x=r(2,10),b=r(1,20);return o(`x² + ${b} = ${x*x+b}. Wie groß ist die positive Lösung x?`,x,`Minus ${b}: x² = ${x*x}. Wurzel ziehen: x = ${x} (oder −${x}).`)},
ohmu(){const R=p([10,20,40,50,100]),I=p([.1,.2,.5,2]);return o(`Widerstand ${R} Ω, Stromstärke ${de(I)} A. Wie groß ist die Spannung in Volt?`,R*I,`U = R · I = ${R} · ${de(I)} = ${de(R*I)} V.`)},
ohmi(){const R=p([10,20,40,50]),I=p([.2,.5,2]);return o(`Spannung ${de(R*I)} V, Widerstand ${R} Ω. Wie groß ist die Stromstärke in Ampere?`,I,`I = U : R = ${de(R*I)} : ${R} = ${de(I)} A.`)}
};
export const fill=it=>it.type==='gen'?{...it,...GEN[it.g](),type:'input',gen:true}:it;
