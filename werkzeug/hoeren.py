# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
# Hörprobe: Spracherkennung schreibt jeden Clip mit, Abweichungen werden gemeldet
import json,sys,subprocess,re,numpy as np,sherpa_onnx as s,difflib,os
W='sherpa-onnx-whisper-small/small-'
R={l:s.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language=l,task='transcribe',num_threads=1) for l in('de','en')}
L=json.load(open('liste.json'));import random;random.Random(3).shuffle(L);out=json.load(open('hoer.json')) if os.path.exists('hoer.json') else {}
from num import num
def n(t): return re.sub(r'[^a-zäöüß]','',num(t.lower()))
only=set(sys.argv[1:])
for x in L:
    f=f"clips/{x['key']}.m4a"
    if not os.path.exists(f) or (x['key'] in out and not only) or (only and x['key'] not in only): continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype='float32')
    if len(out)%20==0: json.dump(out,open('hoer.json','w'),ensure_ascii=False);print(len(out),flush=True)
    if len(a)>16000*29: a=a[:16000*29]
    st=R[x['lang']].create_stream();st.set_option('max_tokens_per_second','25');st.accept_waveform(16000,a);R[x['lang']].decode_stream(st)
    h=st.result.text;out[x['key']]=[round(difflib.SequenceMatcher(None,n(x['t']),n(h)).ratio(),2),x['lang'],x['t'],h,round(len(a)/16000,1)]
json.dump(out,open('hoer.json','w'),ensure_ascii=False)
v=sorted(out.values());print(len(v),'Schnitt',sum(a[0] for a in v)/len(v));[print(a) for a in v if a[0]<.8 and len(a[2])>14]
