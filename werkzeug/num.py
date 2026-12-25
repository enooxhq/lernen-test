# Hilfsskript zum Vertonen oder Zeichnen. Pfade (/home/claude/...) vor Gebrauch anpassen.
import re
E='null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split();Z=',,zwanzig,dreißig,vierzig,fünfzig,sechzig,siebzig,achtzig,neunzig'.split(',')
def w(n):
    if n<20:return E[n]
    if n<100:return (('ein' if n%10==1 else E[n%10])+'und' if n%10 else '')+Z[n//10]
    if n<1000:return ('ein' if n//100==1 else E[n//100])+'hundert'+(w(n%100) if n%100 else '')
    if n<1000000:return ('ein' if n//1000==1 else w(n//1000))+'tausend'+(w(n%1000) if n%1000 else '')
    return str(n)
def num(t):
    t=t.replace('%',' prozent').replace('€',' euro').replace('²',' hoch zwei').replace('=',' gleich ').replace('+',' plus ').replace('°',' grad')
    return re.sub(r'\d+',lambda m:w(int(m[0])),t)
