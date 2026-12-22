"""한복 선녀단 가공 (v4.69): 기물마다 A 기본 · B 기술 · C 변신·춤 · D 각성 · E 이펙트. build2_v465.py 를 build2 로 씀"""
import sys,json; sys.path.insert(0,'/home/claude/tools')
import build2; from build2 import *
D='/home/claude/in/'
G={t:dict(E=i*5,D=i*5+1,C=i*5+2,B=i*5+3,A=i*5+4) for i,t in enumerate('PAEHCRK')}
G['K']=dict(D=30,E=31,C=32,A=33,B=34)
RF=dict(A=[(0,0),(0,2),(2,5)],B=[(0,0),(0,5),(1,5)],C=[(1,5),(1,4)],D=[(0,0),(1,5),(2,0)])
HB=dict(K=172,R=172,C=174,H=172,E=172,A=172,P=168)   # 시트 속 인물 키(px) — 시트끼리 같은 배율로 그려져 있어 한 값만 씀 (무기 높이에 흔들리지 않게)
class S2(Sheet):
    def __init__(s,path,refs,fx=False,h=172,t=''):
        super().__init__(path,refs,fx)
        if t=='A' and not fx: s.solid(path)
        s.warm()
        if fx: return
        s.h=h; cs=[]
        for r in range(4):
            im=s.cell(r,0); b=s.bb(im)
            if b and not (r==0 and b[3]-b[1]<150 and 'C' in s.tag): s.br[r]=b[3]
        for r in refs:
            A=s.cell(*r)[...,3]>140; b=s.bb(s.cell(*r)); y=int(b[3]-(b[3]-b[1])*.3); xs=np.where(A[y:b[3]+1])[1]; cs.append(np.median(xs))
        s.c=np.median(cs)
    tag=''
    def warm(s):   # 금빛·불빛 번짐이 초록 제거 뒤 올리브색 때로 남는 것: 밝은 주황 금색으로 올리고 그만큼 투명하게 (빛의 양은 같음)
        a=s.im.astype(np.float32); r,g,b,al=[a[...,i] for i in range(4)]; L=np.maximum(np.maximum(r,g),1); w=np.clip((r-b-20)/40,0,1)*np.clip(((1.12 if s.tag=="E" else .96)-al/255)/.2,0,1)*np.clip((g/np.maximum(r,1)-.55)/.2,0,1)
        k=255/L; R1,G1,B1=np.clip(r*k,0,255),np.clip(np.minimum(g*k,r*k*.80),0,255),np.clip(b*k,0,255); a1=al*np.clip(L/255*1.12,0,1)
        for i,q in enumerate((R1,G1,B1,a1)): a[...,i]=a[...,i]*(1-w)+q*w
        m=(al>=235)&(r-b>70)&(g>r*.93); a[...,1][m]=a[...,0][m]*.93; s.im=np.clip(a,0,255).astype(np.uint8)
    def solid(s,path):   # 부채살의 짙은 초록이 배경으로 뚫리는 것: 밝은 배경 초록이 아니면 불투명한 금갈색으로
        a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32); m=(a[...,1]>a[...,0]+12)&(a[...,1]>a[...,2]+12)&(a[...,1]<175)
        m=ndi.binary_opening(ndi.uniform_filter((np.asarray(s.im)[...,3]>60).astype(np.float32),5)>.75)&m; L=a.max(-1)/255
        im=np.array(s.im); im[m]=np.stack([np.clip(L*c*1.35,0,255) for c in (196,142,74)]+[np.full(L.shape,255.)],-1)[m].astype(np.uint8); s.im=im
def soft(F):
    a=np.asarray(F).astype(np.float32).copy(); ys,xs=np.where(a[...,3]>8); cy,cx,h,w=(ys.min()+ys.max())/2,(xs.min()+xs.max())/2,np.ptp(ys)/2+1,np.ptp(xs)/2+1; Y,X=np.mgrid[:FH,:FW]
    r=np.hypot((X-cx)/w,(Y-cy)/h); k=np.clip((1.18-r)/.5,0,1); haze=np.clip((225-a[...,3])/90,0,1); a[...,3]*=1-haze*(1-k); a[...,3]*=np.clip((1.3-r)/.2,0,1); return Image.fromarray(a.astype(np.uint8),'RGBA')
ov=json.load(open('/home/claude/tools/ov_v469.json')) if os.path.exists('/home/claude/tools/ov_v469.json') else {}
out='/home/claude/proj/assets/images/pieces/hanbok'; os.makedirs(out,exist_ok=True); man={}
for t,g in G.items():
    if sys.argv[1:] and t not in sys.argv[1:]: continue
    sh={}
    for k,i in g.items(): S2.tag=k; sh[k]=S2(D+'%02d.png'%i,RF.get(k),k=='E',HB[t],t)
    tr=['C1.5']+R('C',0,1)+R('C',1); far=t in 'HCE'
    sp=dict(transform=tr,move=R('A',1),attack=R('A',2)+R('A',3,0,4),hit=R('B',2,0,3),death=R('B',3,0,4),revert=tr[::-1])
    sp['ranged' if far else 'ult']=R('B',0)+R('B',1)
    sp.update(dance=R('C',2),awake=R('D',0)+R('D',1),bidle=R('D',2),batk=R('D',3,0,4),taunt=R('C',3,0,4))
    if far: sp.update(proj=SZ(R('E',0),90,130),boom=SZ(R('E',1,0,4),100,185),proj2=SZ(R('E',2),100,150),boom2=SZ(R('E',3,0,4),110,190))
    else: sp.update(boom=SZ(R('E',0,0,4),100,185),boom3=SZ(R('E',1,0,4),105,185),boom2=SZ(R('E',2,0,4),115,192),trail=SZ(R('E',3,0,4),120,190))
    sp.update(ov.get(t,{})); rows=[]
    for a in sp:
        k='unit' if not a.startswith(('proj','boom','trail')) else ('boom' if a=='trail' else a)
        rows.append((a,[frame(sh,q,k) for q in sp[a]]))
        if t=='P' and a=='boom2': rows[-1]=(a,[soft(F) for F in rows[-1][1]])   # 폭죽 둘레 노을빛이 네모나게 잘려 있던 것
    m={};use=[]   # 복귀는 변신 줄을 거꾸로 읽고, 6칸 이하 줄은 둘씩 나란히 담음 (map = 실제 칸 번호) → 시트 메모리 3분의 1 줄어듦
    for a,fr in rows:
        if a=='revert': m[a]={'row':0,'n':len(fr),'map':list(range(len(fr)))[::-1]}; continue
        for j,F in enumerate(fr):
            A=np.asarray(F)[...,3]; e=max((A[:,0]>120).sum(),(A[:,-1]>120).sum(),(A[0]>120).sum(),(A[-1]>120).sum())
            if e>4: print('  잘림',t,a,j,e)
        slot=next((i for i,u in enumerate(use) if len(fr)<=6 and len(u)==6),None) if len(fr)<=6 else None
        if slot is not None: m[a]={'row':slot,'n':len(fr),'map':list(range(6,6+len(fr)))}; use[slot]=use[slot]+fr+[None]*(6-len(fr))
        else: m[a]={'row':len(use),'n':len(fr)}; use.append(fr+[None]*(6-len(fr)) if len(fr)<=6 else fr)
    n=12; S=Image.new('RGBA',(n*FW,len(use)*FH))
    for i,fr in enumerate(use):
        for j,F in enumerate(fr):
            if F is not None: S.paste(F,(j*FW,i*FH))
    S.save(f'{out}/cho_{t}.webp',quality=78,alpha_quality=86,method=6)
    bg=Image.new('RGBA',S.size,(72,66,96,255)); bg.alpha_composite(S); bg.convert('RGB').resize((S.width*2//5,S.height*2//5),Image.LANCZOS).save(f'/home/claude/n4/c_{t}.jpg',quality=84)
    man['cho_'+t]={'file':'cho_'+t,'anims':m,'tokenFrames':{'transform':[0],'revert':[0]}}
    print(t,os.path.getsize(f'{out}/cho_{t}.webp'),S.size,{k:round(float(sh[k].c)) for k in 'ABCD'},flush=True)
p='/home/claude/n4/man.json'; old=json.load(open(p)) if os.path.exists(p) else {}; old.update(man); json.dump(old,open(p,'w'))
