import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makeItems,parseAi,punkt,sentences} from '../js/make.js';
import {pruefeKarte,pruefeFrage} from '../js/pruefen.js';
import {lernsaetze} from '../js/saetze.js';
const source=f=>JSON.parse(fs.readFileSync(new URL('../ki-test/blaetter/'+f+'/text.json',import.meta.url))).seiten;
const blut=source('blut'),wasser=source('wasser');
const cards=t=>makeItems(t,'Natur und Technik').items.filter(i=>i.type==='card');
assert.equal(cards(blut.join('\n\n')).length,11);
const b2=cards(blut[1]);assert.equal(b2.length,3);assert.ok(b2.some(c=>/positiv oder negativ/i.test(c.a)));
const v='Venen führen das Blut zum Herzen hin.', bad={frage:'In welche Richtung führen Venen das Blut?',antwort:'Vom Herzen weg.',quelle:v,aussage:v};
const correct={frage:'Was transportieren die roten Blutkörperchen?',antwort:'Sauerstoff.',quelle:'Die roten Blutkörperchen transportieren Sauerstoff.'};
let r=parseAi(JSON.stringify({karten:[bad,correct]}),blut.join('\n\n'));assert.equal(r.items.length,1);assert.equal(r.abgelehnt.length,1);
assert.throws(()=>parseAi(JSON.stringify({karten:[bad]}),blut.join('\n\n')),/Keine sicher belegten/);
const S=lernsaetze(blut.join('\n\n'));
assert.notEqual(pruefeKarte(bad,S).s,'belegt');
assert.notEqual(pruefeFrage({frage:correct.frage,richtig:'Sauerstoff',falsch:['Sauerstoff im Blut','Kohlendioxid'],quelle:correct.quelle},S).s,'belegt');
const broken='In der Höhe kühlt der Wasserdampf ab. Er kondensiert zu\nkleinen Wassertröpfchen.\nEtwa 97 Prozent des\nWassers auf der Erde sind Salzwasser.';
const rebuilt=sentences(punkt(broken));assert.ok(rebuilt.includes('Er kondensiert zu kleinen Wassertröpfchen.'));assert.ok(rebuilt.includes('Etwa 97 Prozent des Wassers auf der Erde sind Salzwasser.'));
let wc=cards(wasser.join('\n\n'));assert.ok(wc.length>=12);
console.log('Integration: 11 Prüfungen bestanden.');
for(const [q,a] of [['−5 + 2 =','−3'],['3 + 4 × 2 =','11'],['10 − 3 − 2 =','5'],['(3 + 4) × 2 =','14'],['2x + 5 = 17','6']]){
 const i=makeItems(q,'Mathe').items.filter(i=>i.type==='input');assert.equal(i.length,1);assert.equal(i[0].a,a);
}
console.log('Mathe: fünf vollständige Ausdrücke korrekt.');
