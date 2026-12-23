import numpy as np,subprocess,json,sys,wave
P=sys.argv[1]; SR=48000; BAR=4*60/136; D0=14.0; B=lambda k:D0+k*BAR
def L(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{P}/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
A={k:L(k) for k in('v1','m1')}; W={k:json.load(open(f'{P}/{k}.json')) for k in A}
# prise, début, fin, position
C=json.load(open(sys.argv[2])); N=int(57*SR); out=np.zeros(N,np.float32); mots=[]
def rms(x):
    b=x[:len(x)//480*480].reshape(-1,480); e=np.sqrt((b**2).mean(1)); return np.sqrt((e[e>e.max()*.15]**2).mean())
ref=rms(A['v1'])
for k,a,b,pos in C:
    pos=eval(pos) if isinstance(pos,str) else pos
    s=A[k][int(a*SR):int(b*SR)].copy(); s*=min(1.6,max(.7,ref/rms(s)))
    f=int(.012*SR); g=int(.05*SR); s[:f]*=np.linspace(0,1,f); s[-g:]*=np.linspace(1,0,g)
    i=int(pos*SR); out[i:i+len(s)]+=s
    m=[(round(x-a+pos,2),round(y-a+pos,2),w) for x,y,w in W[k] if x>=a-.12 and y<=b+.25]; mots+=m
    print(round(pos,2),round(pos+b-a,2),' '.join(w for _,_,w in m))
w=wave.open(sys.argv[3]+'/voix.wav','wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((np.clip(out*.7/np.abs(out).max(),-1,1)*32767).astype('<i2').tobytes())
json.dump(mots,open(sys.argv[3]+'/mots.json','w'),ensure_ascii=False)
