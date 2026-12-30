import json,numpy as np,soundfile as sf
b=json.load(open('beats.json'));sr=24000
total=b[-1]['start']+b[-1]['dur'];out=np.zeros(int(total*sr)+sr//2,np.float32)
for x in b:
    if not x['text'].strip(): continue
    a,_=sf.read(f"vo/{x['i']:02d}.wav",dtype='float32'); s=int((x['start']+0.05)*sr); n=min(len(a),len(out)-s); out[s:s+n]+=a[:n]
out*=0.93/np.abs(out).max(); sf.write('voice_full.wav',out,sr)
print('video length %.1f'%total,'| first 9 beats end at %.1f'%(b[8]['start']+b[8]['dur']))
