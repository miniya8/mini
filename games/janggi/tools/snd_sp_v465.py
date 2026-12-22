import numpy as np, wave, subprocess
from scipy.signal import butter,sosfilt
SR=44100; rng=np.random.default_rng(11)
t=lambda d: np.arange(int(SR*d))/SR
N=lambda n: 440*2**((n-69)/12)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'bandpass',fs=SR,output='sos'),x)
def mix(*parts,d):
    o=np.zeros(int(SR*d))
    for st,s in parts: p=int(st*SR); s=np.asarray(s)[:max(0,len(o)-p)]; o[p:p+len(s)]+=s
    return o
def drop(f=700,v=.4,d=.12,up=1.9):   # 물방울 하나: 높아지며 사라지는 '뽁'
    x=t(d); fr=f*(1+(up-1)*(x/d)**1.4); return v*np.exp(-x*32)*(1-np.exp(-x*600))*np.sin(2*np.pi*np.cumsum(fr)/SR)
def splash(d=.7,v=.8,lo=500,hi=7000,n=22,big=1.):
    x=t(d); w=rng.normal(0,1,len(x)); e=(1-np.exp(-x*180))*np.exp(-x*(7/d*.7)); s=bp(w,lo,hi)*e+.6*bp(rng.normal(0,1,len(x)),180,900)*np.exp(-x*14)*big
    s*=v/np.abs(s).max(); return s+mix(*[(rng.random()**1.4*d*.75,drop(rng.uniform(420,1500),rng.uniform(.06,.2),rng.uniform(.05,.13),rng.uniform(1.3,2.2))) for _ in range(n)],d=d)
def spray(d=.5,v=.6,f0=2200,f1=5200):   # 물총 '촤아'
    x=t(d); w=rng.normal(0,1,len(x)); a=bp(w,f0*.6,f1); trem=1+.25*np.sin(2*np.pi*38*x); e=(1-np.exp(-x*70))*np.minimum(1,(d-x)/(d*.45)); s=a*trem*e; return v*s/np.abs(s).max()
def pluck(f,d=.6,v=.4):   # 우쿨렐레 (줄 튕김)
    n=int(SR/f); b=rng.uniform(-1,1,n); b=np.convolve(b,np.ones(5)/5,'same'); L=int(SR*d); o=np.empty(L)
    for i in range(0,L,n):
        m=min(n,L-i); o[i:i+m]=b[:m]; b=.4965*(b+np.roll(b,1))
    return v*o/np.abs(o).max()*np.minimum(1,np.arange(L)[::-1]/(SR*.05))
def chord(ns,v=.3,d=.5,gap=.012): return mix(*[(i*gap,pluck(N(n),d,v)) for i,n in enumerate(ns)],d=d+.1)
def bell(f,d=.7,v=.3):
    x=t(d); e=np.exp(-x*7)*(1-np.exp(-x*900)); return v*e*(np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*3.98*x)*np.exp(-x*12))
def pop(v=.9):
    x=t(.09); return v*(rng.normal(0,1,len(x))*np.exp(-x*110)+.6*np.sin(2*np.pi*(260*np.exp(-x*20)+90)*x)*np.exp(-x*50))
def whistle(d=.42,v=.45,f=2600):   # 돌고래 휘파람
    x=t(d); fr=f*(1+.55*np.sin(np.pi*x/d)**2+.05*np.sin(2*np.pi*26*x)); p=2*np.pi*np.cumsum(fr)/SR; return v*np.sin(np.pi*x/d)**.6*(np.sin(p)+.2*np.sin(2*p))
def clicks(d=.25,n=9,v=.3): return mix(*[(i*d/n,v*np.exp(-t(.012)*500)*np.sin(2*np.pi*4200*t(.012))) for i in range(n)],d=d)
def squeak(d=.17,v=.5,f=780):   # 고무 오리 '삑'
    x=t(d); fr=f*(1+.5*np.sin(np.pi*x/d)); p=2*np.pi*np.cumsum(fr)/SR; s=np.sin(p)+.55*np.sin(2*p)+.35*np.sin(3*p)+.2*np.sin(4*p); return v*np.sin(np.pi*x/d)**.5*s/1.7
def boom(d=.5,v=.7): x=t(d); return v*np.sin(2*np.pi*(150*np.exp(-x*9)+48)*x)*np.exp(-x*8)
S={}
S['transform']=mix((0,mix(*[(i*.06,drop(380+i*90,.4)) for i in range(7)],d=.6)),(.42,splash(.9,.75)),*[(.45+i*.09,bell(N(n),.7,.24)) for i,n in enumerate([72,76,79,84,88])],d=1.45)
S['move']=mix((0,splash(.32,.5,900,6000,6,.4)),(.26,splash(.3,.42,900,6000,5,.4)),d=.6)
S['capture']=mix((0,spray(.3,.45)),(.18,boom(.35,.4)),(.18,splash(.8,.9,400,7000,26)),d=1.0)
S['capture_K']=mix((0,spray(.35,.35,900,4000)),(.2,boom(.7,.8)),(.2,splash(1.2,.95,250,6000,40,1.5)),*[(.35+i*.08,bell(N(n),.8,.22)) for i,n in enumerate([79,84,88,91])],d=1.45)
S['capture_R']=mix((0,boom(.4,.85)),(.03,spray(.35,.7,1200,4500)),(.24,boom(.45,.6)),(.24,splash(.85,.9,300,6500,28,1.4)),d=1.1)
S['capture_C']=mix(*[(i*.13,mix((0,pop(.9)),(.015,splash(.45,.6,700,8000,12,.6)),d=.5)) for i in range(3)],d=.95)
S['capture_H']=mix((0,whistle()),(.3,clicks()),(.32,splash(.9,.85,300,6500,28,1.3)),(.62,whistle(.25,.25,3200)),d=1.2)
S['capture_E']=mix(*[(i*.055,drop(700+140*(i%5)+i*30,.35,.08)) for i in range(9)],(.42,pop(.4)),*[(.42+i*.06,bell(N(n),.7,.24)) for i,n in enumerate([84,88,91,95,100])],d=1.1)
S['capture_A']=mix(*[(i*.085,mix((0,spray(.09,.6,1800,7000)),(.05,drop(900,.35)),d=.16)) for i in range(5)],(.45,splash(.55,.75,700,8000,16,.6)),d=1.0)
S['capture_P']=mix((0,squeak()),(.2,squeak(.2,.55,860)),(.36,splash(.55,.7,700,7500,16,.7)),d=.9)
C=[60,64,67,72]; F=[60,65,69,72]; G=[59,62,67,71]; q=.21
mel=[76,79,81,79,76,74,72,74,76,79,84]
st=[(i*q*1,c) for i,c in enumerate([C,C,F,F,G,G,C,F,C,G,C])]
S['dance']=mix(*[(a,chord(c,.16,.4)) for a,c in st],*[(a+q*.5,chord(c[::-1],.1,.25)) for a,c in st[:-1]],*[(i*q,pluck(N(m),.6,.42)) for i,m in enumerate(mel)],*[(i*q*2,drop(520,.25)) for i in range(6)],(10*q,splash(.5,.4)),d=2.9)
S['rainbow']=mix((0,splash(1.3,.7,250,6000,40,1.4)),*[(.1+i*.075,bell(N(n),1.1,.26)) for i,n in enumerate([72,74,76,79,81,84,86,88,91,96])],(.1,boom(.6,.4)),d=2.0)
pos=0.;out=[];tab=[]
for k,s in S.items():
    s=np.tanh(s/np.abs(s).max()*1.15)*.86; f=int(SR*.012); s[-f:]*=np.linspace(1,0,f); tab.append((k,round(pos,3),round(len(s)/SR,3))); g=np.zeros(int(SR*.2)); out+=[s,g]; pos+=(len(s)+len(g))/SR
a=np.concatenate(out); w=wave.open('/tmp/sp.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/sp.wav','-b:a','72k','/home/claude/proj/assets/audio/sfx/pack_splash.mp3'])
print(tab)
