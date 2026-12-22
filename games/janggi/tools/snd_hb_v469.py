"""한복 선녀단 효과음 (v4.69): 가야금·거문고 줄 튕김, 장구·북·징, 대금, 칼, 부채, 학 울음을 코드로 합성"""
import sys,re
src=open('/mnt/user-data/uploads/janggi/tools/snd_sp_v465.py').read(); exec(src[:src.index("S={}")])
rng=np.random.default_rng(23)
def gaya(n,d=1.,v=.45,bend=.35,tone=.45):   # 가야금: 튕긴 뒤 줄을 눌러 음이 떨림
    f=N(n); L=int(SR*d); P=SR/f; x=t(d); vib=1+(2**(bend/12)-1)*np.sin(2*np.pi*5.4*x)*np.clip((x-.12)/.2,0,1)*np.exp(-x*1.6)+(2**(.5/12)-1)*np.exp(-x*45)
    ph=2*np.pi*np.cumsum(f*vib)/SR; o=np.zeros(L)
    for h in range(1,15): o+=np.sin(ph*h*(1+.00012*h*h))*np.sin(np.pi*h*.17)/h**(1.05+tone*.4)*np.exp(-x*(2.3+h*1.15))
    o+=.25*rng.normal(0,1,L)*np.exp(-x*170); return v*o/np.abs(o).max()*np.minimum(1,np.arange(L)[::-1]/(SR*.03))
def geo(n,d=1.2,v=.6):   # 거문고: 술대로 내리치는 굵은 소리
    x=t(d); s=gaya(n,d,1,.5,.9); k=bp(rng.normal(0,1,len(x)),500,2200)*np.exp(-x*70)*1.4; o=s+k+.35*np.sin(2*np.pi*N(n)*x)*np.exp(-x*4); return v*o/np.abs(o).max()
def buk(v=.8,d=.5,f=78): x=t(d); return v*(np.sin(2*np.pi*(f*x+f*.055*(1-np.exp(-x*28))))*np.exp(-x*9)+.25*bp(rng.normal(0,1,len(x)),200,1200)*np.exp(-x*55))
def deok(v=.5,d=.16): x=t(d); return v*(bp(rng.normal(0,1,len(x)),900,4500)*np.exp(-x*48)*1.2+.5*np.sin(2*np.pi*420*x)*np.exp(-x*36))
def jing(v=.5,d=2.2,f=146): x=t(d); return v*(1-np.exp(-x*90))*sum(a*np.sin(2*np.pi*f*r*(1+.006*np.exp(-x*2))*x+p)*np.exp(-x*k) for r,a,k,p in ((1,.8,1.4,0),(1.49,.45,1.9,1),(2.03,.4,2.4,2),(2.74,.28,3.2,.5),(3.9,.18,4.6,1.2)))/1.4
def dae(n,d=.7,v=.35):   # 대금: 숨소리와 청 떨림
    x=t(d); f=N(n)*(1+.012*np.sin(2*np.pi*5.2*x)*np.clip((x-.15)/.2,0,1)-.03*np.exp(-x*22)); p=2*np.pi*np.cumsum(f)/SR; e=np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12); s=np.sin(p)+.35*np.sin(2*p)+.22*np.sin(3*p)+.1*np.sign(np.sin(4*p))*.4; return v*e*(s/1.6+.16*bp(rng.normal(0,1,len(x)),1500,6000))
def blade(v=.6,d=.7,f=2300): x=t(d); return v*(sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in ((1,.5,7),(1.52,.35,9),(2.31,.3,12),(3.17,.2,17)))+.8*bp(rng.normal(0,1,len(x)),3000,9000)*np.exp(-x*45))/1.5
def swish(d=.3,v=.55,a=700,b=5200,c=.45): x=t(d); w=rng.normal(0,1,len(x)); e=np.exp(-((x/d-c)/.2)**2); s=(bp(w,a,b*.5)*(1-x/d)+bp(w,b*.4,b)*x/d)*e; return v*s/np.abs(s).max()
def fan(v=.7): return mix(*[(i*.011,deok(.22+.02*i,.05)) for i in range(9)],(.03,swish(.24,.6,900,6500,.3)),d=.34)*v/.7   # 부채 촤르륵
def crane(v=.45,d=.5): x=t(d); f=880*(1+.28*np.sin(np.pi*np.minimum(1,x/d*1.2)))*(1+.03*np.sin(2*np.pi*31*x)); p=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(p*h)/h**.7 for h in range(1,7)); return v*np.sin(np.pi*x/d)**.5*s/3*(.75+.25*np.sin(2*np.pi*31*x))
def fire(d=.7,v=.6): x=t(d); s=bp(rng.normal(0,1,len(x)),120,2600)*np.exp(-x*5)*(1-np.exp(-x*40)); s=s/np.abs(s).max(); c=mix(*[(rng.random()*d*.7,deok(.18,.03)) for _ in range(12)],d=d); return v*(s+c*.6)
def bloom(ns,v=.22,g=.05,d=1.3): return mix(*[(i*g,bell(N(n),.9,v)) for i,n in enumerate(ns)],d=d)
def glis(ns,g=.045,v=.4,d=None): return mix(*[(i*g,gaya(n,.9,v*(.7+.3*i/len(ns)),.2)) for i,n in enumerate(ns)],d=d or len(ns)*g+.9)
Y=[62,64,67,69,71]; UP=[Y[i%5]+12*(i//5) for i in range(12)]   # 평조 다섯 음
S={}
S['transform']=mix((0,deok(.4)),(.02,glis(UP,.05,.4)),(.5,swish(.4,.35)),(.62,buk(.55)),(.62,bloom([86,91,93,98],.2)),d=1.75)
S['move']=mix((0,swish(.26,.5,900,6000)),(.05,gaya(74,.5,.3,.1)),(.24,gaya(79,.5,.26,.1)),d=.7)
S['capture']=mix((0,swish(.2,.5)),(.13,buk(.8)),(.13,blade(.35,.5)),(.16,glis([67,71,74,79],.04,.35)),d=1.1)
S['capture_K']=mix((0,swish(.3,.6,400,4000)),(.22,buk(1.,.6,66)),(.22,jing(.55,1.6)),(.22,fire(.9,.55)),(.24,blade(.35,.7,1900)),(.35,crane(.2,.4)),(.45,bloom([79,83,86,91],.2)),d=2.0)
S['capture_R']=mix((0,swish(.15,.5)),(.09,blade(.6,.45,2500)),(.22,swish(.15,.5)),(.3,blade(.7,.6,2100)),(.31,buk(.75)),(.47,blade(.4,.5,3000)),d=1.15)
S['capture_C']=mix((0,geo(43,.9,.75)),(.17,geo(50,.8,.6)),(.33,geo(55,1.1,.75)),(.34,buk(.6,.5,70)),(.36,swish(.5,.35,300,3000)),d=1.45)
S['capture_H']=mix((0,crane(.42,.45)),(.2,swish(.3,.55)),(.42,swish(.3,.6)),(.42,buk(.55)),(.5,dae(86,.45,.2)),(.5,bloom([91,95,98],.14)),d=1.25)
S['capture_E']=mix((0,dae(74,.35,.3)),(.27,buk(.9,.6,60)),(.27,bell(N(79),1.2,.45)),(.28,bell(N(91),.8,.25)),(.3,mix(*[(rng.random()*.35,bell(rng.uniform(2400,5200),.25,.12)) for _ in range(14)],d=.8)),(.3,jing(.3,1.2,196)),d=1.6)
S['capture_A']=mix((0,fan(.8)),(.2,fan(.7)),(.34,buk(.55)),(.36,bloom([83,86,91,93,98],.17,.045)),(.36,swish(.45,.4,1200,7000)),d=1.3)
S['capture_P']=mix((0,bell(N(88),.4,.3)),(.1,bell(N(93),.4,.3)),(.2,fire(.4,.4)),(.2,buk(.5,.35,105)),*[(.32+i*.07,mix((0,deok(.35,.08)),(.01,bell(N(n),.5,.2)),d=.5)) for i,n in enumerate([91,95,98,103])],d=1.15)
q=.2; mel=[(0,69),(1,71),(2,74),(3,76),(4,74),(5,71),(6,69),(7,67),(8,69),(9,71),(10,74),(12,79)]   # 굿거리 장단 춤 가락
S['dance']=mix(*[(b*q,gaya(m+12,.9,.42,.35)) for b,m in mel],*[(b*q,dae(m+12,.38,.13)) for b,m in mel[::2]],*[(b*q,buk(v,.4)) for b,v in ((0,.6),(3,.35),(6,.55),(9,.35),(12,.7))],*[(b*q,deok(.28)) for b in (2,2.67,5,5.33,8,8.67,11,11.33)],d=3.5)
S['moon']=mix((0,jing(.6,2.6)),(0,buk(.8,.6,62)),(.15,glis(UP+[86+12],.055,.34)),(.9,bloom([86,91,93,98,103],.18,.07)),*[(.9+i*.3,buk(.5)) for i in range(4)],*[(1.05+i*.3,deok(.3)) for i in range(4)],(.9,dae(81,.5,.22)),(1.4,dae(86,.8,.24)),d=2.7)
"""묶어 저장"""
pos=0.;out=[];tab=[]
for k,s in S.items():
    r=int(SR*.03); wet=s.copy()
    for dl,g in ((.031,.22),(.047,.16),(.071,.12),(.103,.08)): p=int(dl*SR); wet[p:]+=s[:-p]*g   # 마당에 울리는 짧은 울림
    s=np.tanh(wet/np.abs(wet).max()*1.15)*.86; f=int(SR*.02); s[-f:]*=np.linspace(1,0,f); tab.append((k,round(pos,3),round(len(s)/SR,3))); g=np.zeros(int(SR*.2)); out+=[s,g]; pos+=(len(s)+len(g))/SR
a=np.concatenate(out); w=wave.open('/tmp/hb.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/hb.wav','-b:a','80k','/home/claude/proj/assets/audio/sfx/pack_hanbok.mp3'],check=True)
import json; json.dump(tab,open('/home/claude/n4/snd.json','w')); print(tab)
