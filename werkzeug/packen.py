# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import json,os,glob
O='/home/claude/lernapp/audio/';os.makedirs(O,exist_ok=True);[os.remove(f) for f in glob.glob(O+'*')]
L=json.load(open('/home/claude/stimme/liste.json'));g={};ix={};fehl=0
for x in L:
    f=f"/home/claude/stimme/clips/{x['key']}.m4a"
    if not os.path.exists(f): fehl+=1;continue
    d=open(f,'rb').read();b=g.setdefault(x['f'],bytearray());ix[x['key']]=[x['f'],len(b),len(d)];b+=d
for k,b in g.items(): open(O+k+'.bin','wb').write(b)
json.dump(ix,open(O+'index.json','w'),separators=(',',':'));print(len(ix),'Clips',sum(map(len,g.values()))/1e6,'MB fehlen',fehl)
