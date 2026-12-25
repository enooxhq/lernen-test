import {sentences} from '../../js/saetze.js';import {verbinde,ausBloecken} from '../../js/zeilen.js';
let f=0;const is=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){f++;console.log('FEHLER',n,a)}};
is('Zeilenumbruch',sentences('Der Niederschlag nimmt\n\nzu. Er fällt als Regen.\nEtwa 97 Prozent des\n\nWassers auf der Erde sind\nSalzwasser.'),['Der Niederschlag nimmt zu.','Er fällt als Regen.','Etwa 97 Prozent des Wassers auf der Erde sind Salzwasser.']);
is('Jahreszahl am Satzende',sentences('Der Krieg begann 1914. Der Krieg endete 1918. Am 9. November kam die Republik.'),['Der Krieg begann 1914.','Der Krieg endete 1918.','Am 9. November kam die Republik.']);
is('Aufzählung und Überschrift',sentences('Die Zelle\n\n1. Nenne drei Teile der\nZelle.\n2. Warum ist sie wichtig?'),['Die Zelle','Nenne drei Teile der Zelle.','Warum ist sie wichtig?']);
const W=(t,x0,x1,c=95)=>({text:t,confidence:c,bbox:{x0,x1,y0:0,y1:40}}),z=(y,...w)=>({confidence:95,bbox:{x0:0,x1:900,y0:y,y1:y+40},words:w});
is('Randrauschen',ausBloecken([{paragraphs:[{lines:[z(0,W('Die',0,60),W('Sonne',70,180),W('|',400,404,30)),z(60,W('j',0,8,40),W('scheint',60,200),W('hell.',210,300),W('.',520,526,40))]}]}]),'Die Sonne\nscheint hell.');
console.log(f?f+' Fehler':'Satztrennung: alles richtig');process.exitCode=f?1:0;
