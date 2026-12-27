# Bande-son : « Le grand défilé » (signature de l'app), voix, bruitages 100 % synthétisés, calés sur main.js
import numpy as np,subprocess,sys,wave
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
MUS,VOIX,OUT=sys.argv[1:4]
SR=48000;BAR=240/136;BEAT=BAR/4;D0=14.0;FIN=53.6;N=int(FIN*SR);B=lambda k:D0+k*BAR
R=np.random.default_rng(5); tt=lambda d:np.arange(int(d*SR))/SR
def dec(f,ch): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,ch).astype(float)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,min(hi,23000)],btype='band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,btype='low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,btype='high',fs=SR,output='sos'),x,axis=0)
dry=np.zeros((N+SR*3,2));wet=np.zeros((N+SR*3,2))
def put(s,t,g=1.,pan=0.,rev=.15):
    i=int(max(0,t)*SR);s=s[:len(dry)-i];a=(pan+1)*np.pi/4;st=np.stack([s*np.cos(a),s*np.sin(a)],1)*g*1.414;dry[i:i+len(s)]+=st;wet[i:i+len(s)]+=st*rev
ph=lambda f:2*np.pi*np.cumsum(f)/SR
def woosh(d,f0,f1,pk=.5,q=1.6):  # souffle balayé, fondu entre filtres
    t=tt(d);n=R.normal(0,1,len(t));K=10;o=np.zeros(len(t));u=t/d
    for k in range(K):
        c=f0*(f1/f0)**(k/(K-1));w=np.clip(1-abs(u*(K-1)-k),0,1);o+=bp(n,c/q,c*q)*w
    e=np.where(u<pk,(u/pk)**2,((1-u)/(1-pk))**1.6);return o*e*2.2
def pop(f=520,d=.11): t=tt(d);return np.sin(ph(f*(1+1.1*t/d)))*np.exp(-t/.035)*np.minimum(1,t/.002)
def tick(f=2600): t=tt(.03);return (np.sin(2*np.pi*f*t)*.6+R.normal(0,.35,len(t)))*np.exp(-t/.004)
def bell(f,d=1.4,dc=.4): t=tt(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t/(dc*k)) for m,a,k in((1,1,1),(2.0,.4,.7),(2.76,.3,.4),(5.4,.15,.2)))*np.minimum(1,t/.002)
def spark(b=1864.7,n=5,g=.045):
    o=np.zeros(int(1.3*SR));m=[1,1.122,1.26,1.498,1.682,2,2.245]
    for k in range(n): x=bell(b*m[k%7],.9,.16);i=int(k*g*SR);o[i:i+len(x)]+=x[:len(o)-i]*.6
    return o
def coin(p=1): a=bell(1864.7*p,.09,.2);b=bell(2489*p,.7,.18);return np.concatenate([a,b])*.7
def boum(d=1.6,f=52): t=tt(d);return np.sin(ph(f+110*np.exp(-t*26)))*np.exp(-t/(d*.24))+bp(R.normal(0,1,len(t)),60,900)*np.exp(-t/.05)*.5
def tchi(d=1.9): t=tt(d);return hp(R.normal(0,1,len(t)),4500)*np.exp(-t/(d*.25))*.5
def rtchi(d=1.2): return tchi(d*1.3)[:int(d*SR)][::-1]
def toc(f=210): t=tt(.16);return np.sin(ph(f*(1+.8*np.exp(-t*60))))*np.exp(-t/.03)+bp(R.normal(0,1,len(t)),900,4000)*np.exp(-t/.006)*.4
def boing(f=190): t=tt(.5);return np.sin(ph(f+120*np.exp(-t*7)+45*np.exp(-t*5)*np.sin(2*np.pi*15*t)))*np.exp(-t/.16)
def crayon(d,rate=9.):
    t=tt(d);n=bp(R.normal(0,1,len(t)),1800,7500);e=np.abs(np.sin(np.pi*rate*t+1.3*np.sin(5*t)))**.6*(.65+.35*np.sin(2*np.pi*2.3*t));return n*e*np.minimum(1,np.minimum(t/.03,(d-t)/.04))
def pince(f,d=.5):
    n=int(d*SR);p=int(SR/f);b=R.uniform(-1,1,p);o=[]
    while len(o)*p<n: o.append(b);b=.5*(b+np.roll(b,1))*.992
    return np.concatenate(o)[:n]
def piano(m,d=1.1):
    f=440*2**((m-69)/12);t=tt(d);o=sum((1/k**1.25)*np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+k)*np.exp(-t*(1.6+.75*k)) for k in range(1,13));return (o+bp(R.normal(0,1,len(t)),300,2500)*np.exp(-t/.008)*.35)*np.minimum(1,t/.0015)*.6
def coup(): t=tt(.22);return np.sin(ph(70+190*np.exp(-t*38)))*np.exp(-t/.06)*1.2+bp(R.normal(0,1,len(t)),500,3500)*np.exp(-t/.018)*.9
def clap(): t=tt(.2);e=sum((t>=a)*np.exp(-np.maximum(0,t-a)/.012) for a in(0,.011,.022))+(t>.03)*np.exp(-t/.06)*.5;return bp(R.normal(0,1,len(t)),900,3800)*e*.6
def pouf(): t=tt(.35);return bp(R.normal(0,1,len(t)),250,2200)*np.exp(-t/.08)*np.minimum(1,t/.008)
def montee(d,f0,f1): t=tt(d);u=t/d;return (np.sin(ph(f0*(f1/f0)**u))*.25+np.sin(ph(f0*1.5*(f1/f0)**u))*.15)*u**2+hp(R.normal(0,1,len(t)),2500)*u**3*.35

# ── 1. la nuit
SW=[.35,1.25,2.0,2.65,3.2,3.65,4.0,4.28,4.5,4.68,4.83,4.96,5.07,5.17,5.26,5.35,5.44,5.53,5.62,5.71,5.8]
for i,a in enumerate(SW):
    put(woosh(.26 if i<7 else .15,900,2600,.35),a-.02,.34-.006*i,0,.05)
    n=[70,74,65,77,72,69,79,67][i%8]; d=(SW+[5.86])[i+1]-a if i<20 else .06
    if d>.1:  # bribe de « vidéo » étouffée par le petit haut-parleur
        t=tt(min(d,.7));m=440*2**((n-69)/12);x=np.sign(np.sin(2*np.pi*m*t*(1+.5*(np.floor(t*9)%3))))*(np.sin(2*np.pi*4.5*t)>-.3);put(bp(x,700,2600)*np.minimum(1,(t[-1]-t+1e-3)/.04),a+.1,.045,0,.02)
k=.15
while k<3.95: put(tick(1900 if int(k*2)%2 else 2400),k,.16,.2);k+=.5
while k<5.8: put(tick(2400+500*(k-4)),k,.2,.2);k+=max(.035,.25*(1-(k-3.95)/1.75))
put(montee(1.85,110,520),4.0,.42); x=tt(.35);put(np.sin(ph(900*np.exp(-x*14)+45))*np.exp(-x/.12),5.86,.5,0,.4); put(boum(1.4,46),5.9,.5,0,.4)
put(toc(180),6.0,.4);put(boum(.9,60),6.32,.75,0,.35);put(clap(),6.32,.25)
for j in range(3): put(pop(330),7.15+j*.24,.2,0,.4)
for a in(7.1,7.62): # grillon
    t=tt(.32);put(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>.1)*np.sin(np.pi*t/.32),a,.05,-.5,.5)
put(pince(311),8.0,.35,0,.4);put(pince(233),8.0,.3,0,.4);put(boing(150),8.02,.16,0,.3)
# ── 2. vers le haut
put(woosh(.5,300,1400,.6),9.05,.5);put(pop(420),9.72,.3)
for j in range(9): put(toc(300+j*22),10.2+j*.125,.10+.018*j,.1)
put(woosh(.9,350,5200,.45),11.55,1.0,0,.3);put(montee(2.25,146.8,880),11.68,.62,0,.3);put(woosh(.8,2600,400,.4),12.0,.6,-.5,.3);put(spark(1864.7,6),12.4,.18,.2,.4)
for j in range(20): u=j/20;put(clap()[:7680]*.5+toc(120)*.6,12.6+1.26*(1-(1-u)**1.35),.05+.2*u,0,.2)
put(rtchi(1.3),12.62,.55,0,.2);put(woosh(.5,500,6000,.7),13.5,.8,.4,.2)
def impact(t,g=1.): put(boum(1.9,49),t,.95*g,0,.25);put(tchi(2.4),t,.5*g,0,.3);put(clap(),t,.4*g);[put(bell(f,2.2,.6),t,.11*g,p,.5) for f,p in((932.3,-.5),(1174.7,.5),(1396.9,0),(1864.7,.2))]
impact(14.0);put(boing(210),14.16,.3,0,.2);[put(pop(500+60*j),14.02+j*.014,.09) for j in range(9)]
# ── 3. l'app
put(woosh(.55,2400,500,.45),15.42,.6)
for a,f in((16.8,466),(17.38,587),(17.92,698)): put(pop(f),a-.03,.5,(f-587)/250);put(bell(f*2,.7,.2),a-.02,.12,0,.3);[put(tick(3000),a-.1+j*.028,.09) for j in range(7)]
[put(tick(2800),18.36+j*.03,.08) for j in range(8)]
put(toc(420),18.7,.42);put(woosh(.35,700,2600,.4),18.8,.4)
for j in range(3): put(woosh(.2,1200,3000,.3),19.05+j*.17,.24,.5);put(pop(560+j*110),19.12+j*.17,.3,.3)
put(boing(260),19.3,.26,.5,.2);put(spark(2093,5),19.42,.2,.5,.4);put(toc(460),20.32,.42);put(spark(2349,3),20.34,.13);put(woosh(.45,400,3200,.75),20.62,.6)
# ── 4. montage
for k in(4,5,6,7,8): put(woosh(.36,3200,700,.5),B(k)-.24,.55,(-.4)**(k%2));put(coup(),B(k),.35,0,.15)
b=B(4);put(crayon(1.05,8.5),b+.12,.5,.15,.08);put(spark(1864.7,6),b+1.15,.3,.2,.4)
MEL=[77,81,84,86,84,81,77,84];b=B(5)   # fa majeur : la même harmonie que la musique à cette mesure
for j,m in enumerate(MEL): put(piano(m),b+.06+j*BEAT/2,.62,-.4+j*.1,.3);put(piano(m-12),b+.06+j*BEAT/2,.22,0,.2)
b=B(6);put(crayon(1.35,12),b+.1,.36,-.1,.05);[put(tick(1500+R.uniform(-200,200)),b+.1+j*.045,.09,.2) for j in range(29)];put(bell(2093,1,.3),b+1.42,.28,.2,.4)
b=B(7)
for q in(0,1,2,2.5,3,3.5): put(clap(),b+q*BEAT,.32);put(woosh(.16,900,3500,.6),b+q*BEAT-.1,.3)
t=tt(.3);put(np.sin(ph(95+160*np.exp(-t*30)))*np.exp(-t/.08),b,.7);put(coup(),b+BEAT,.85);put(coup(),b+BEAT*1.33,.45);t=tt(.2);put(np.sin(ph(150+260*np.exp(-t*50)))*np.exp(-t/.04),b+2*BEAT,.8);put(woosh(.2,600,2500,.3),b+2.5*BEAT,.6);[put(toc(900),b+3*BEAT+j*.05,.2) for j in range(4)];[put(toc(500 if j%2 else 380),b+3.5*BEAT+j*.07,.4) for j in range(3)]
b=B(8);[put(pince(f,.4),b+.1+j*BEAT/2,.38,-.3+.2*j,.35) for j,f in enumerate((233.1,277.2,349.2,277.2))];put(woosh(.4,300,2800,.7),b+.85,.35);[put(tick(3200),b+.95+j*.11,.35,-.3+.15*j) for j in range(5)];put(bell(1396.9,1.2,.35),b+1.45,.22,0,.5)
# ── 5. il te reste quelque chose
put(woosh(.5,2600,600,.5),B(9)-.22,.5);put(woosh(.35,1800,400,.7),30.58,.4);put(toc(150),30.9,.75,0,.25);put(boum(.5,75),30.9,.3)
for j,a in enumerate((31.15,31.55,31.95)): t=tt(.14);put(bp(np.sign(np.sin(ph(230+40*np.sin(18*t)))),500,1600)*np.sin(np.pi*t/.14),a,.045/(j+1),.1)
put(spark(1864.7,6,.06),31.25,.22,0,.5);put(woosh(.6,400,1300,.6),32.45,.28)
t=tt(.55);put(bp(np.sign(np.sin(ph(500+1500*np.abs(np.sin(17*t))+900*t))),500,5000)*.35+bp(R.normal(0,1,len(t)),1500,6000)*np.abs(np.sin(60*t))*.5,33.4,.24,0,.1);put(pop(640),33.34,.3)
put(crayon(.52,16),34.12,.5,.1,.08);put(spark(2093,7),34.68,.34,0,.4);put(coup(),34.72,.3)
# ── 6. gains
put(woosh(.36,3200,700,.5),B(12)-.24,.5);b=B(12);[put(coin(1+.06*(j%4)),b+.1+.85*(1-(1-j/15)**.55),.17,R.uniform(-.7,.7),.2) for j in range(15)];put(coin(1.5),b+.97,.36,0,.4)
b=B(13);put(woosh(.36,3200,700,.5),b-.24,.5);[put(tick(1200+j*110),b+.05+j*.045,.16) for j in range(18)];put(montee(.8,233,466),b+.05,.3)
u=b+2*BEAT;[put(bell(f,1.5,.4),u+j*.06,.2,-.3+.2*j,.4) for j,f in enumerate((932.3,1174.7,1396.9,1864.7))];put(clap(),u,.4);put(tchi(1.1),u,.28);put(coup(),u,.5)
b=B(14);put(woosh(.4,800,2600,.6),b-.25,.5)
for q in(1,2,3): put(pouf(),b+q*BEAT-.02,.75,0,.2);put(spark(1864.7*[1,1.122,1.26][q-1],5,.035),b+q*BEAT,.24,.2*q-.4,.4);put(woosh(.2,700,2600,.6),b+q*BEAT-.12,.3)
b=B(15);put(woosh(.36,3200,700,.5),b-.24,.5);[put(toc(230+14*j),b-.02+j*BEAT/4,.36,(j%3-1)*.5,.12) for j in range(12)];put(spark(2093,5),b+1.35,.2,0,.4)
# ── 7. 365
b=B(16);put(woosh(.36,3200,700,.5),b-.24,.5);put(pop(420),b+.05,.4);put(coup(),b+.04,.3)
io=lambda y:np.cbrt(y/4) if y<.5 else 1-np.cbrt((1-y)*2)/2
[put(pop(380+520*(j/90),.05),b+1.32+1.35*io((j+.5)/90),.16,R.uniform(-.8,.8),.12) for j in range(90)];put(montee(1.35,233,932),b+1.32,.36);put(coup(),b+1.28,.35)
u=b+2.67;put(boum(1.2,55),u,.7,0,.2);put(clap(),u,.4);[put(bell(f,1.4,.4),u,.14,0,.5) for f in(932.3,1396.9,1864.7)]
# ── 8. fin
b=B(18);put(woosh(.4,3500,350,.4),b-.12,.6);put(boum(.8,58),b+.42,.6);put(woosh(.4,500,4200,.7),b+.72,.7);put(coup(),b+.93,.7);put(coup(),b+1.13,.85);put(clap(),b+1.13,.4);[put(pop(500+90*j),b+1.05+j*.06,.24,-.5+.25*j) for j in range(5)];put(rtchi(.7),B(19)-.7,.45)
b=B(19);impact(b,.95);put(woosh(.7,500,2400,.45),b+.2,.45,-.6,.2);put(boing(230),b+.75,.18,.2);put(pop(440),b+.88,.42);put(toc(300),b+1.04,.3);put(pop(660),b+2.36,.5);put(bell(1864.7,1.2,.35),b+2.38,.2,0,.4)
F=B(21);t=tt(2.6);[put(piano(m,2.5),F,.42,p,.6) for m,p in((46,0),(58,-.2),(65,.2),(70,-.3),(74,.3),(77,0),(82,.1))];put(tchi(2.6),F,.4,0,.4);put(boum(2.0,46),F,.8,0,.3);put(spark(1864.7,7,.06),F+.08,.26,0,.5)
# ── salle
ir=np.stack([R.normal(0,1,int(1.5*SR))*np.exp(-tt(1.5)/.33) for _ in(0,1)],1);ir=hp(lp(ir,7000),220);ir/=np.sqrt((ir**2).sum(0))
rv=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in(0,1)],1);sfx=(dry+rv*1.1)[:N]
# ── musique
m=dec(MUS,2);ph0=.015;off=int((ph0+20*BAR-D0)*SR);mu=np.zeros((N,2));mu[:]=m[off:off+N]
T=np.arange(N)/SR
def fade(pts): return np.interp(T,[p[0] for p in pts],[p[1] for p in pts])
l3,l8=lp(mu,320),lp(mu,1100);full=mu.copy()
g3=fade([(0,0),(.3,.55),(4,.62),(5.8,.95),(5.87,0),(9.25,0),(9.8,.8),(11.6,.8),(12.6,0)])
g8=fade([(0,0),(11.4,0),(12.4,.75),(13.3,.4),(13.6,0)]);gf=fade([(0,0),(12.6,0),(13.75,.62),(13.86,0),(13.965,0),(13.985,1),(F-.01,1),(F+.09,0)])
mu=l3*g3[:,None]+l8*g8[:,None]+full*gf[:,None]
# ── voix : coupe-bas, présence, compression douce
v=dec(VOIX,1)[:,0];v=np.pad(v,(0,max(0,N-len(v))))[:N];v=hp(v,85);v=v+.35*bp(v,2500,6500)-.18*bp(v,220,420)
e=np.sqrt(np.maximum(1e-9,sosfilt(butter(1,18,fs=SR,output='sos'),v**2)));th=.09;v=v*np.where(e>th,(e/th)**(-.45),1);v*=.26/np.sqrt((v[np.abs(v)>.02]**2).mean())
duck=np.clip(np.sqrt(np.maximum(0,sosfilt(butter(1,3.2,fs=SR,output='sos'),(np.abs(v)>.03)*1.)))*1.25,0,1)
mu*=(1-.56*duck)[:,None];sfx*=(1-.30*duck)[:,None]
mrms=np.sqrt((full[int(15*SR):int(45*SR)]**2).mean());mu*=.155/mrms
mix=v[:,None]*1.0+mu+sfx*.5
mix=np.tanh(mix*1.05)/1.05;mix*=fade([(0,1),(FIN-.35,1),(FIN,0)])[:,None]
def ecr(f,x): w=wave.open(f,'wb');w.setparams((2,2,SR,0,'NONE',''));w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
ecr(OUT,mix*.9/np.abs(mix).max())
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,c in((0,5.8),(6.9,9),(9.3,13.8),(14,15.6),(15.7,21),(21.1,29.8),(30,35),(35.2,42),(42.3,45.7),(45.8,53)):
    q=slice(int(a*SR),int(c*SR));print(f'{a:5}-{c:<5} voix {rm(v[q]):6.1f}  musique {rm(mu[q]):6.1f}  bruitages {rm(sfx[q]*.5):6.1f}')
