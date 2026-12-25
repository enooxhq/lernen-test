// Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import fs from 'fs';import {PACKS} from './lernapp/js/packs.js';import{sprechen,zeilen,FEST}from'./lernapp/js/sprache.js';
const m={};const add=(z,s,f)=>sprechen(z,s).forEach(x=>m[x.key]??={...x,f});
FEST.forEach(z=>add(z,'','fest'));for(const p of PACKS)for(const z of zeilen(p))add(z,p.subject,p.id);
fs.writeFileSync('/home/claude/stimme/liste.json',JSON.stringify(Object.values(m)));console.log(Object.keys(m).length);
