import json,numpy as np,soundfile as sf,os
from kokoro_onnx import Kokoro
k=Kokoro('tts/kokoro.onnx','tts/voices.bin')
beats=json.load(open('beats.json'));os.makedirs('vo',exist_ok=True);dur=[]
for b in beats:
    t=b['text'].strip()
    if not t: dur.append(0); continue
    a,sr=k.create(t,voice='am_puck',speed=1.08,lang='en-us')
    nz=np.where(np.abs(a)>0.008)[0]; a=a[max(0,nz[0]-int(.02*sr)):nz[-1]+int(.06*sr)]
    sf.write(f"vo/{b['i']:02d}.wav",a,sr); dur.append(round(len(a)/sr,3))
json.dump(dur,open('voice.json','w'));print(len(dur),'clips, speech %.1fs'%sum(dur))
