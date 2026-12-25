# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import sherpa_onnx as s
D='/home/claude/stimme/st3/'
def make(threads=2):
    m=s.OfflineTtsSupertonicModelConfig(D+'duration_predictor.int8.onnx',D+'text_encoder.int8.onnx',D+'vector_estimator.int8.onnx',D+'vocoder.int8.onnx',D+'tts.json',D+'unicode_indexer.bin',D+'voice.bin')
    c=s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m,num_threads=threads,provider='cpu'))
    return s.OfflineTts(c)
def say(t,text,sid=0,lang='de',steps=8,speed=1.0):
    g=s.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=speed;g.extra={'lang':lang}
    a=t.generate(text,g);return a.samples,a.sample_rate
