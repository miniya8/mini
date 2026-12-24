"""유성 각성 이웃들 효과음 (v4.80, 코드 합성): 평소 = 나무·종이·가위·폭죽·말발굽 + 우쿨렐레 / 각성 = 유성 낙하·용암·전기·별 울림 + 낮은 합창"""
import re,json,sys
G='/home/claude/mini/games/janggi/'
src=open(G+'tools/snd_sp_v465.py').read(); exec(src[:src.index("S={}")])
rng=np.random.default_rng(48)
X=lambda d:t(d)
def nz(d): return rng.normal(0,1,len(X(d)))
def nrm(s,v): return v*s/max(1e-6,np.abs(s).max())
def thump(f=70,d=.45,v=.9,k=9): x=X(d); return v*(np.sin(2*np.pi*(f*x+f*.06*(1-np.exp(-x*30))))*np.exp(-x*k)+.3*bp(nz(d),150,1100)*np.exp(-x*50))
def knock(f=520,d=.16,v=.6): x=X(d); return v*(np.sin(2*np.pi*f*x)*np.exp(-x*42)+.6*np.sin(2*np.pi*f*2.4*x)*np.exp(-x*70)+.6*bp(nz(d),800,4200)*np.exp(-x*90))
def crackw(d=.5,v=.6): return mix(*[(rng.random()*d*.6,knock(rng.uniform(300,1100),.1,rng.uniform(.25,.7))) for _ in range(12)],(0,nrm(bp(nz(d),300,3500)*np.exp(-X(d)*14),.7)),d=d)*v
def paper(d=.3,v=.5): x=X(d); return nrm(bp(nz(d),2200,9000)*(np.sin(np.pi*x/d)**.6)*(.4+.6*np.abs(np.sin(2*np.pi*(17+rng.random()*9)*x))),v)
def snip(v=.6): x=X(.14); m=lambda f:sum(a*np.sin(2*np.pi*f*r*x)*np.exp(-x*k) for r,a,k in((1,.6,40),(1.47,.4,50),(2.3,.35,65))); return mix((0,v*.6*m(2600)),(.07,v*(m(3300)+.5*bp(nz(.14),4000,9500)*np.exp(-x*60))),d=.24)
def whoosh(d=.4,v=.6,a=400,b=5000,c=.5): x=X(d); w=nz(d); e=np.exp(-((x/d-c)/.22)**2); return nrm((bp(w,a,b*.5)*(1-x/d)+bp(w,b*.4,b)*x/d)*e,v)
def uke(n,d=.6,v=.4):
    f=N(n); x=X(d); s=sum(np.sin(2*np.pi*f*h*x)*np.sin(np.pi*h*.22)/h**1.3*np.exp(-x*(4+h*1.7)) for h in range(1,10)); return nrm(s+.12*nz(d)*np.exp(-x*160),v)
def strum(ns,v=.4,g=.018,d=.8): return mix(*[(i*g,uke(n,d,v)) for i,n in enumerate(ns)],d=d+.1)
def fuse(d=.4,v=.35): x=X(d); return nrm(bp(nz(d),3000,10000)*(.5+.5*rng.random(len(x)))*np.minimum(1,x/.03),v)
def bang(v=.9,d=.7,lo=60): x=X(d); return nrm(bp(nz(d),60,2400)*np.exp(-x*9)*1.2+np.sin(2*np.pi*(lo*x+lo*.12*(1-np.exp(-x*22))))*np.exp(-x*6)*1.4,v)
def spark(d=.7,v=.4,n=22): return mix(*[(rng.random()**.6*d*.85,knock(rng.uniform(2500,6000),.05,rng.uniform(.1,.35))) for _ in range(n)],d=d)*v/.4
def fall(d=1.,v=.6,f0=2300,f1=260): x=X(d); f=f0*(f1/f0)**(x/d); p=2*np.pi*np.cumsum(f)/SR; return nrm((np.sin(p)+.5*np.sin(1.5*p)+.35*np.sin(2.01*p))*(x/d)**1.2*.5+bp(nz(d),300,3800)*(x/d)**2*.9,v)
def zap(d=.35,v=.6): x=X(d); f=95+rng.uniform(-20,30); s=np.sign(np.sin(2*np.pi*f*x+3*np.sin(2*np.pi*31*x)))*.5; g=(np.interp(np.arange(len(x)),np.arange(0,len(x)+400,400),rng.random(len(x)//400+2))>.42); return nrm(bp(s*g+nz(d)*g*.8,900,8500)*np.exp(-x*5.5),v)
def magma(d=.9,v=.7): x=X(d); return nrm(bp(nz(d),50,520)*np.exp(-x*3.6)*(1+.6*np.sin(2*np.pi*11*x))+.6*mix(*[(rng.random()*d*.7,thump(rng.uniform(90,220),.12,.5,30)) for _ in range(9)],d=d)[:len(x)],v)
def pad(ns,d=1.6,v=.3,at=.18): x=X(d); e=np.minimum(1,x/at)*np.minimum(1,(d-x)/(d*.45)); s=sum(np.sin(2*np.pi*N(n)*dt*x+q)+.4*np.sin(4*np.pi*N(n)*dt*x) for n in ns for dt,q in((.997,0),(1.003,1.3))); return nrm(s*e,v)
def bells(ns,g=.06,v=.22,d=1.3): return mix(*[(i*g,bell(N(n),.9,v)) for i,n in enumerate(ns)],d=d)
def ink(d=.8,v=.6): x=X(d); f=170+130*np.sin(2*np.pi*(2.2*x+2.4*x*x)); p=2*np.pi*np.cumsum(f)/SR; return nrm((np.sin(p)+.5*np.sin(2.02*p))*np.exp(-x*2.6)+.5*bp(nz(d),200,1600)*np.sin(np.pi*x/d),v)
def hoof(v=.5): return mix((0,knock(330,.1,v)),(.09,knock(280,.1,v*.8)),(.24,knock(340,.1,v)),(.33,knock(290,.1,v*.8)),d=.48)
S={}
S['transform_meteor']=mix((0,knock(430)),(.09,crackw(.4,.4)),(.22,whoosh(.35,.35)),(.42,strum([60,64,67,72],.4)),(.62,knock(640,.12,.35)),d=1.35)
S['move_meteor']=mix((0,knock(360,.1,.35)),(.13,knock(320,.1,.32)),(.26,knock(370,.1,.35)),(.3,uke(76,.4,.22)),d=.7)
S['capture_meteor']=mix((0,whoosh(.18,.5)),(.12,thump(85,.4,.8)),(.12,crackw(.35,.4)),(.2,strum([67,71,74],.25)),d=.85)
S['capture_meteor_K']=mix((0,whoosh(.2,.5)),(.14,knock(240,.2,.9)),(.14,thump(80,.45,.8)),(.16,nrm(bp(nz(.5),600,5000)*np.exp(-X(.5)*8),.35)),(.32,knock(300,.16,.6)),(.42,strum([60,64,67,72],.28)),d=1.15)
S['capture_meteor_R']=mix((0,whoosh(.22,.45,200,2000)),(.18,thump(58,.6,1.)),(.18,crackw(.65,.8)),(.3,mix(*[(i*.03,uke(n,.5,.22)) for i,n in enumerate([48,55,52,59])],d=.7)),d=1.2)
S['capture_meteor_C']=mix((0,fuse(.28,.3)),(.24,whoosh(.25,.5,900,7000,.3)),(.42,bang(.9,.7)),(.5,spark(.8,.45)),d=1.5)
S['capture_meteor_H']=mix((0,hoof(.45)),(.22,paper(.25,.5)),(.36,thump(95,.35,.7)),(.36,paper(.45,.5)),(.45,bells([84,88],.12,.2,.7)),d=1.15)
S['capture_meteor_E']=mix((0,paper(.2,.5)),(.12,whoosh(.3,.4,1500,8000)),(.36,thump(100,.3,.65)),(.36,paper(.5,.6)),(.42,uke(55,.7,.28)),d=1.05)
S['capture_meteor_A']=mix((0,snip(.6)),(.2,snip(.75)),(.38,whoosh(.16,.5,1800,9000)),(.42,thump(110,.3,.55)),(.44,uke(81,.4,.25)),d=.95)
S['capture_meteor_P']=mix((0,whoosh(.16,.55,600,5000)),(.12,knock(700,.12,.6)),(.13,thump(90,.35,.75)),(.27,whoosh(.16,.5)),(.36,knock(560,.14,.6)),d=.8)
q=.19; mel=[(0,72),(1,76),(2,79),(3,76),(4,77),(5,81),(6,79),(8,74),(9,77),(10,76),(11,74),(12,72)]
S['dance_meteor']=mix(*[(b*q,strum(c,.26)) for b,c in((0,[60,64,67]),(2,[60,64,67]),(4,[65,69,72]),(6,[60,64,67]),(8,[62,65,69]),(10,[55,59,62]),(12,[60,64,67]))],*[(b*q,uke(n,.5,.42)) for b,n in mel],*[(b*q,knock(480,.09,.3)) for b in range(1,13,2)],*[(b*q,thump(80,.25,.4)) for b in range(0,13,4)],d=3.1)
S['fall_meteor']=mix((0,fall(1.05,.75)),(.1,fall(.85,.35,3100,500)),(0,pad([38,45],1.1,.25,.6)),d=1.1)
S['awaken_meteor']=mix((0,bang(1.,1.1,42)),(.02,magma(1.1,.6)),(.05,spark(1.,.4,26)),(.12,zap(.4,.35)),(.18,pad([50,57,62,66,69],2.1,.5,.25)),(.3,bells([74,78,81,86,90,93],.085,.24,1.8)),(.95,thump(50,.6,.6)),(1.0,pad([62,69,74],1.3,.32,.1)),d=2.5)
S['calm_meteor']=mix((0,bells([93,90,86,81,78,74],.09,.2,1.6)),(.1,whoosh(.8,.25,300,2500)),(.62,strum([60,64,67,72],.36)),d=1.7)
S['shower_meteor']=mix(*[(i*.17,fall(.55,.35+.02*i,rng.uniform(1800,3200),rng.uniform(240,420))) for i in range(9)],*[(i*.17+.5,bang(.5,.4,rng.uniform(50,85))) for i in range(9)],(.3,pad([50,57,62],2.2,.28)),d=2.7)
S['transform_meteorw']=mix((0,crackw(.35,.6)),(.1,fall(.4,.4,2600,500)),(.42,bang(.8,.7,55)),(.44,bells([78,81,86,90],.06,.22,1.)),(.45,pad([57,62,66],.95,.25,.05)),d=1.5)
S['move_meteorw']=mix((0,whoosh(.35,.55,300,4200)),(.1,spark(.45,.25,10)),(.16,pad([62,69],.5,.16,.06)),d=.75)
S['capture_meteorw']=mix((0,fall(.22,.4,2600,700)),(.18,bang(.95,.7)),(.2,spark(.6,.3)),(.24,bells([81,86],.07,.18,.7)),d=1.05)
S['capture_meteorw_K']=mix((0,whoosh(.25,.5)),(.08,fall(.42,.7,2800,300)),(.46,bang(1.,1.,40)),(.47,magma(.9,.45)),(.5,spark(.9,.4,26)),(.52,pad([50,57,62,66],1.2,.35,.05)),(.6,bells([86,90,93],.08,.2,1.)),d=1.95)
S['capture_meteorw_R']=mix((0,thump(75,.3,.7)),(.16,bang(1.,.9,38)),(.17,magma(1.1,.85)),(.24,crackw(.6,.5)),(.42,thump(48,.6,.7)),d=1.45)
S['capture_meteorw_C']=mix((0,zap(.16,.3)),*[(.08+i*.1,whoosh(.2,.45,1200,8000,.3)) for i in range(3)],*[(.28+i*.13,bang(.75,.5,62+i*9)) for i in range(3)],(.4,spark(.9,.5,30)),(.45,bells([88,91,95],.07,.18,.9)),d=1.55)
S['capture_meteorw_H']=mix((0,hoof(.35)),(.2,zap(.3,.7)),(.3,bang(.85,.6,58)),(.34,zap(.5,.6)),(.42,bells([90,95],.09,.18,.8)),d=1.25)
S['capture_meteorw_E']=mix((0,paper(.2,.35)),(.06,ink(1.,.65)),(.36,bang(.7,.7,46)),(.38,pad([45,52,57,60],1.1,.35,.08)),(.5,bells([81,84,88,93],.08,.18,.9)),d=1.6)
S['capture_meteorw_A']=mix((0,snip(.45)),(.08,whoosh(.15,.6,1500,9000)),(.2,snip(.6)),(.26,whoosh(.15,.65,1200,8000)),(.36,bang(.85,.6,64)),(.37,spark(.5,.3)),(.38,pad([57,63,69],.7,.22,.03)),d=1.2)
S['capture_meteorw_P']=mix((0,whoosh(.2,.6,300,3500)),(.16,thump(60,.5,.9)),(.17,zap(.45,.75)),(.2,knock(900,.2,.4)),(.34,zap(.3,.4)),d=1.0)
S['dance_meteorw']=mix(*[(b*.2,pad(c,.95,.24,.05)) for b,c in((0,[50,57,62]),(4,[53,60,65]),(8,[48,55,60]),(12,[50,57,62,66]))],*[(b*.2,bell(N(n),.6,.26)) for b,n in((0,74),(1,78),(2,81),(3,86),(4,77),(5,81),(6,84),(7,89),(8,76),(9,79),(10,84),(11,88),(12,86),(13,90),(14,93))],*[(b*.2,thump(58,.35,.55)) for b in(0,3,4,7,8,11,12)],*[(b*.2,spark(.12,.2,4)) for b in range(0,14,2)],d=3.3)
assert '%s' and True
pos=0.;out=[];tab=[]
for k,s in S.items():
    wet=s.copy()
    for dl,g in ((.029,.18),(.047,.13),(.083,.09)): p=int(dl*SR); wet[p:]+=s[:-p]*g
    s=np.tanh(wet/np.abs(wet).max()*1.15)*.86; f=int(SR*.02); s[-f:]*=np.linspace(1,0,f); tab.append((k,round(pos,3),round(len(s)/SR,3))); g=np.zeros(int(SR*.2)); out+=[s,g]; pos+=(len(s)+len(g))/SR
a=np.concatenate(out); w=wave.open('/tmp/mt.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/mt.wav','-b:a','80k',G+'assets/audio/sfx/pack_meteor.mp3'],check=True)
json.dump(tab,open('/home/claude/mt/snd.json','w')); print(len(tab),round(pos,1),[(k,round(float(np.sqrt((S[k]**2).mean())),2)) for k in S][:6])
L=''.join(f"  {{ id: '{k}', buf: true, sprite: 'assets/audio/sfx/pack_meteor.mp3', start: {b}, dur: {d} }},{'   // v4.80 유성 각성 이웃들: 평소·각성 소리 두 벌 (코드로 만든 소리, tools/snd_mt_v480.py)' if i==0 else ''}\n" for i,(k,b,d) in enumerate(tab))
p=G+'js/data/audio.js'; T=open(p,encoding='utf8').read(); T=re.sub(r"  \{ id: '[a-z_]*meteor\w*',.*\n",'',T); at="  { id: 'transform_hanbok'"; assert T.count(at)==1; open(p,'w',encoding='utf8').write(T.replace(at,L+at))
