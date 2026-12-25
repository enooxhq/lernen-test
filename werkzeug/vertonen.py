# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import json,os,subprocess,numpy as np,soundfile as sf
from syn import *
L=json.load(open('liste.json'));os.makedirs('clips',exist_ok=True);t=make(2)
for n,s in enumerate(L):
    f=f"clips/{s['key']}.m4a"
    if os.path.exists(f): continue
    txt=s['t'].replace('…',', ') if s['lang']=='de' else s['t'].replace('…','...')
    w,r=say(t,txt,8,s['lang'],8,.95);w=np.array(w,dtype='float32')
    q=np.abs(w)>.012;i=np.where(q)[0]
    if len(i): w=w[max(0,i[0]-int(.04*r)):i[-1]+int(.16*r)]
    w=w/max(.05,np.abs(w).max())*.85
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(r),'-ac','1','-i','-','-ar','24000','-c:a','aac','-b:a','48k','-movflags','+faststart',f],input=w.tobytes(),check=True)
    if n%100==0: print(n,flush=True)
print('fertig',flush=True)
