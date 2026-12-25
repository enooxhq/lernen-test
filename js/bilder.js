// Kleine Zeichnungen zu den Erklärungen
const s=(alt,x)=>`<svg class="bild" viewBox="0 0 320 150" role="img" aria-label="${alt}">${x}</svg>`;
const t=(x,y,a,c='',z=15)=>`<text x="${x}" y="${y}" class="${c}" font-size="${z}">${a}</text>`;
const r=(x,y,w,h,c='f',q=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${c}"/>`;
const l=(d,c='l')=>`<path d="${d}" class="${c}"/>`,o=(x,y,q,c='f')=>`<circle cx="${x}" cy="${y}" r="${q}" class="${c}"/>`;
const pie=(x,y,q,n,k)=>[...Array(n)].map((_,i)=>{const a=2*Math.PI*i/n-Math.PI/2,b=a+2*Math.PI/n,p=v=>`${(x+q*Math.cos(v)).toFixed(1)} ${(y+q*Math.sin(v)).toFixed(1)}`;return`<path d="M${x} ${y}L${p(a)}A${q} ${q} 0 0 1 ${p(b)}Z" class="${i<k?'f':'g'} e"/>`}).join('');
const zeit=(a,m)=>l('M20 80H300')+l('M292 73l9 7-9 7')+a.map(([x,w,c])=>o(x,80,9,c||'f')+t(x,112,w,'',13)).join('')+(m||'');
const kasten=(a)=>{const w=(300-(a.length-1)*10)/a.length;return a.map(([h,u],i)=>r(10+i*(w+10),35,w,80,'g')+r(10+i*(w+10),35,w,10,'f',4)+t(10+i*(w+10)+w/2,78,h,'b',w<95?13:15)+t(10+i*(w+10)+w/2,100,u,'',12)).join('')};
export const BILD={
prozent:s('Von 100 Kästchen sind 20 farbig',[...Array(100)].map((_,i)=>r(40+(i%20)*12,20+(i/20|0)*17,10,14,i%20<4?'f':'g',2)).join('')+t(160,132,'20 von 100 = 20 %','b',17)),
zins:s('Aus 500 Euro werden nach einem Jahr 510 Euro',o(70,65,36,'g')+t(70,71,'500 €','b')+l('M120 65H190')+l('M181 57l10 8-10 8')+t(155,50,'1 Jahr')+o(240,65,40,'g')+t(240,71,'510 €','b')+t(160,130,'500 € zu 2 % = 10 € Zinsen')),
gleichung:s('Eine Waage im Gleichgewicht: links 2x plus 6, rechts 14',l('M160 30V125M125 125H195M60 45H260M60 45L35 85H85ZM260 45L235 85H285Z')+o(160,40,6)+t(60,108,'2x + 6','b',18)+t(260,108,'14','b',18)),
pythagoras:s('Rechtwinkliges Dreieck mit den Seiten a, b und c',`<path d="M90 120V30L220 120Z" class="g"/>`+l('M90 120V30L220 120Z')+l('M90 104h16v16')+t(76,80,'a','b',18)+t(150,142,'b','b',18)+t(172,68,'c','b',18)+t(262,60,'c ist die','',13)+t(262,77,'längste Seite','',13)),
flaechen:s('Links ist der Rand markiert, das ist der Umfang. Rechts ist das Innere markiert, das ist die Fläche.',`<rect x="25" y="25" width="115" height="75" class="r" rx="3"/>`+t(82,128,'Umfang: der Rand')+r(180,25,115,75,'f',3)+t(237,128,'Fläche: innen')),
koerper:s('Ein Quader und eine Pyramide mit gleichem Boden und gleicher Höhe',`<path d="M30 50h70v65H30zM30 50l22-20h70l-22 20M122 30v65l-22 20" class="g e"/>`+l('M30 50h70v65H30zM30 50l22-20h70l-22 20M122 30v65l-22 20')+t(75,140,'Boden · Höhe','',13)+`<path d="M190 115h70l22-20-46-65z" class="g"/>`+l('M190 115h70l22-20-46-65zM236 30l24 85')+t(240,140,'Boden · Höhe : 3','',13)),
dreisatz:s('Drei Brötchen kosten 1,50 Euro, eins kostet 0,50 Euro, fünf kosten 2,50 Euro',[['3 Stück','1,50 €'],['1 Stück','0,50 €'],['5 Stück','2,50 €']].map(([a,b],i)=>r(12+i*105,40,86,60,i===1?'f':'g')+t(55+i*105,65,a,i===1?'w b':'b')+t(55+i*105,87,b,i===1?'w':'')).join('')+l('M100 70h14M108 64l7 6-7 6M205 70h14M213 64l7 6-7 6')+t(107,125,': 3','b')+t(212,125,'· 5','b')),
brueche:s('Eine Pizza mit drei von vier Stücken und eine mit einem von zwei Stücken',pie(90,65,48,4,3)+t(90,138,'3/4','b',20)+pie(230,65,48,2,1)+t(230,138,'1/2','b',20)),
potenz:s('10 hoch 3 ist 1000, drei Nullen',t(90,75,'10³','b',44)+t(160,72,'=','',30)+t(235,75,'1 000','b',36)+l('M205 88h62')+t(236,112,'3 Nullen')),
funktion:s('Eine Gerade, die bei 4 startet und pro Schritt um 2 steigt',l('M50 15V130H300')+l('M50 100L250 20','r')+l('M130 68h40v-16','l')+o(50,100,6)+t(30,105,'t','b',17)+t(150,86,'1','',13)+t(182,65,'m','b',17)+t(238,112,'y = m · x + t')),
lgs:s('Zwei Geraden kreuzen sich in einem Punkt, das ist die Lösung',l('M50 15V130H300')+l('M60 115L240 25','r')+l('M60 35L240 115')+o(161,65,8)+t(228,70,'Lösung','b')),
quadrat:s('Ein Quadrat mit der Seite 5 hat die Fläche 25',r(50,20,95,95,'g',2)+t(97,74,'25','b',26)+t(97,137,'5')+t(38,74,'5')+t(225,60,'5 · 5 = 25')+t(225,90,'√25 = 5','b',19)),
dass:s('Passt welches oder dieses, dann das. Sonst dass.',t(160,30,'Passt „welches“ oder „dieses“?','b')+l('M120 42L80 66M200 42L240 66')+r(20,70,120,55,'f')+t(80,92,'Ja','w',13)+t(80,114,'das','w b',20)+r(180,70,120,55,'g')+t(240,92,'Nein','',13)+t(240,114,'dass','b',20)),
komma:s('Hauptsatz, Komma, Nebensatz',r(10,45,125,48,'g')+t(72,75,'Hauptsatz','b')+t(155,85,',','b',48)+r(180,45,130,48,'f')+t(245,75,'weil …','w b')+t(160,125,'Vor weil, dass, wenn, obwohl')),
gross:s('Beim Lernen schreibt man groß, ich will lernen schreibt man klein',r(10,30,300,40,'g')+t(160,56,'beim (= bei dem) Lernen','b',17)+r(10,82,300,40,'g')+t(160,108,'Ich will lernen.','',17)),
zeiten:s('Zeitstrahl mit Plusquamperfekt, Präteritum, Präsens und Futur',zeit([[50,'davor'],[125,'früher'],[205,'jetzt','m'],[275,'später']],t(50,55,'hatte …','',13)+t(125,55,'ging','',13)+t(205,55,'gehe','b',14)+t(265,55,'werde gehen','',13))),
argument:s('Behauptung, Begründung, Beispiel',kasten([['Behauptung','Was?'],['Begründung','Warum? weil'],['Beispiel','Zeig es!']])),
text:s('Wer, was, wann, wo, warum, wie',['Wer?','Was?','Wann?','Wo?','Warum?','Wie?'].map((w,i)=>r(15+(i%3)*100,22+(i/3|0)*56,90,44,i?'g':'f')+t(60+(i%3)*100,50+(i/3|0)*56,w,i?'b':'b w')).join('')),
stil:s('Vergleich mit wie, Metapher ohne wie',kasten([['Vergleich','mit „wie“'],['Metapher','ohne „wie“']])),
faelle:s('Ich schenke dir ein Buch: Wer, wem, wen oder was',kasten([['Ich','Wer?'],['schenke','Verb'],['dir','Wem?'],['ein Buch','Was?']])),
epresent:s('Every day: I play. Now: I am playing.',kasten([['I play','every day'],['I am playing','now']])),
epast:s('Yesterday: I saw. Bis jetzt: I have seen.',zeit([[70,'yesterday'],[230,'now','m']],t(70,55,'I saw','b')+l('M120 62h100','r')+t(170,50,'I have seen','b'))),
eif:s('If plus Present, dann will. If plus Past, dann would.',r(15,25,130,42,'g')+t(80,52,'if + Present','b')+l('M150 46h22M165 39l8 7-8 7')+r(180,25,125,42,'f')+t(242,52,'will','b w')+r(15,82,130,42,'g')+t(80,109,'if + Past','b')+l('M150 103h22M165 96l8 7-8 7')+r(180,82,125,42,'f')+t(242,109,'would','b w')),
efragen:s('Fragen bauen: Where do you live',kasten([['Where','Wo'],['do','Helfer'],['you','Person'],['live?','Verb']])),
epassive:s('Aus Tom washes the car wird The car is washed',t(160,45,'Tom washes the car.','',17)+l('M160 58v22M153 73l7 8 7-8')+t(160,108,'The car is washed.','b',19)),
strom:s('Stromkreis mit Batterie, Schalter und Lampe',l('M70 75V30H140M180 30H250V60M250 96V125H70V95')+l('M52 75h36M60 85h20M52 95h36')+l('M140 30l36-14')+o(140,30,4)+o(180,30,4)+o(250,78,18,'m')+l('M238 66l24 24M262 66l-24 24')+t(35,90,'U','b',18)+t(160,115,'I','b',18)+t(285,84,'R','b',18)),
atom:s('Atom mit Kern und Hülle',`<ellipse cx="110" cy="75" rx="80" ry="30" class="n"/><ellipse cx="110" cy="75" rx="80" ry="30" class="n" transform="rotate(60 110 75)"/><ellipse cx="110" cy="75" rx="80" ry="30" class="n" transform="rotate(120 110 75)"/>`+o(104,72,9)+o(117,72,9,'gg')+o(110,83,9)+o(30,75,6,'m')+o(150,6,6,'m')+o(150,144,6,'m')+t(256,55,'Kern: +','b')+t(256,85,'Hülle: −','b')),
demokratie:s('Drei Gewalten: Legislative, Exekutive, Judikative',kasten([['Legislative','macht Gesetze'],['Exekutive','führt aus'],['Judikative','spricht Recht']])),
entwicklung:s('Grobmotorik sind große Bewegungen, Feinmotorik kleine',kasten([['Grobmotorik','klettern, rennen'],['Feinmotorik','malen, schneiden']])),
bindung:s('Das Kind entfernt sich und kommt zur Bezugsperson zurück',o(80,55,20)+l('M50 118c0-50 60-50 60 0')+o(230,75,13,'m')+l('M212 118c0-34 36-34 36 0')+l('M118 60c30-22 60-18 88 2M196 54l11 9-13 5M206 108c-30 16-56 14-84 0M133 101l-12 7 10 9')+t(80,143,'sicherer Hafen','',13)+t(235,143,'entdecken','',13)),
spiel:s('Vier Spielformen',kasten([['Funktion','rasseln'],['Bauen','Turm'],['Rolle','Kaufladen'],['Regeln','Memory']])),
hygiene:s('Hände nass machen, einseifen, 20 bis 30 Sekunden reiben, abspülen und abtrocknen',kasten([['1','nass'],['2','Seife'],['3','20–30 s'],['4','abspülen'],['5','trocknen']])),
recht:s('Sehen, aufschreiben, Leitung informieren',kasten([['Sehen','genau'],['Notieren','nur Fakten'],['Melden','Leitung']])),
ernaehrung:s('Ampel: Grün viel, Gelb mäßig, Rot wenig',o(60,32,17,'gr')+o(60,75,17,'m')+o(60,118,17,'ro')+t(190,37,'Wasser, Gemüse, Vollkorn','b',14)+t(190,80,'Milch, Fleisch, Ei','b',14)+t(190,123,'Süßes, Chips','b',14)),
beobachten:s('Kamera statt Meinung',r(35,45,95,62,'g')+r(60,33,34,14,'g',4)+o(82,76,20)+o(82,76,9,'g')+t(225,62,'nimmt den Ball weg','b',14)+t(225,86,'statt: „ist frech“','',14)),
kommunikation:s('Ich sehe, ich fühle, ich wünsche',kasten([['Ich sehe','was ist'],['Ich fühle','wie es mir geht'],['Ich wünsche','bitte …']]))};
export const bild=t=>{const b=BILD[(t?.base||t?.id||'').replace(/^p-/,'')];return b||''};
