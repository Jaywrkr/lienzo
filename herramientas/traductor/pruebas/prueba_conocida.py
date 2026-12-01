"""Prueba con respuesta conocida: arma una canción con sonidos del Lienzo (kick, clap, hat, perc, bajo, línea en pasos fijos)
y revisa que el Traductor los encuentre. 'perfecta' = pistas separadas a mano (como Demucs en el mejor caso).
Uso: node ../catalogo/renderizar.cjs ../../../src/engine.js /tmp/cat && python prueba_conocida.py [perfecta]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CAT = os.environ.get('TRADUCTOR_CAT', '/tmp/cat')
import json, numpy as np, soundfile as sf
import traductor as T
idx=json.load(open(os.path.join(CAT, 'indice.json'))); d=np.memmap(os.path.join(CAT, 'sonidos.f32'),dtype=np.float32,mode='r')
get=lambda ty,v: next(np.array(d[e['off']:e['off']+e['len']]) for e in idx if e['ty']==ty and e['v']==v)
SR=44100; bpm=124; st=60/bpm/4
S={'kick':get('khouse',1),'clap':get('clap808',5),'hat':get('tr909',0),'bajo':get('sub',4),'perc':get('rimshot',5),'lin':get('stab',0)}
P={'kick':[0,4,8,12],'clap':[4,12],'hat':[2,6,10,14],'bajo':[3,7,11,15],'perc':[3,6,10,13],'lin':[2,10]}
G={'kick':.9,'clap':.5,'hat':.35,'bajo':.6,'perc':.3,'lin':.35}
partes=[(8,['hat','lin']),(8,['kick','hat','perc']),(16,['kick','clap','hat','bajo','perc','lin']),(8,['hat','bajo','lin']),(16,['kick','clap','hat','bajo','perc','lin']),(8,['kick','hat'])]
n=int(sum(p[0] for p in partes)*16*st*SR)+SR; tr={k:np.zeros(n) for k in S}; bar0=0
for nb,ins in partes:
    for b in range(bar0,bar0+nb):
        for k in ins:
            for s in P[k]:
                a=int((b*16+s)*st*SR); x=S[k][:int(SR*1.2)]; tr[k][a:a+len(x)]+=x*G[k]
    bar0+=nb
mix=sum(tr.values()); g=np.max(np.abs(mix))
stems={'bateria':(tr['kick']+tr['clap']+tr['hat']+tr['perc'])/g,'bajo':tr['bajo']/g,'resto':tr['lin']/g,'voz':np.zeros(n)}
sf.write('/tmp/prueba_lienzo.wav', np.stack([mix/g,mix/g],1), SR)
if 'perfecta' in sys.argv: T.separar=lambda y2,aviso:(stems,'demucs')
pq,res=T.traducir('/tmp/prueba_lienzo.wav','Prueba')
for i in res['instrumentos']: print(f"{i['k']:4} {str(i['parecido']):>4}%  {i['sonido']}   pasos {i['pasos']}")
print('esperado: kick khouse con pegada La 0 4 8 12 | clap clap808 medio seco 4 12 | hats tr909 hat cerrado 2 6 10 14 | perc rimshot medio seco 3 6 10 13 | bajo sub con golpe 3 7 11 15 | línea stab menor seco 2 10')
