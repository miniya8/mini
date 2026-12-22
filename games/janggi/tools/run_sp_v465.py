import sys,json; sys.path.insert(0,'/home/claude/tools')
from build2 import *
from scipy import ndimage as ndi
D='/home/claude/n3/in/'
# 시간순 번호: 시트 A 기본 · B 기술 · C 변신 · D 각성 · E 이펙트
G=dict(K=dict(A=0,B=1,C=2,D=4,E=3),R=dict(A=5,B=7,C=6,D=8,E=9),C=dict(A=10,B=11,C=12,D=13,E=14),H=dict(A=15,B=16,C=18,D=17,E=19),E=dict(A=21,B=20,C=22,D=23,E=24),A=dict(A=25,B=26,C=27,D=28,E=29),P=dict(A=30,B=31,C=32,D=33,E=34))
RF=dict(A=[(0,0),(2,0),(3,5)],B=[(0,0),(2,0)],C=[(1,5),(2,5),(3,0)],D=[(0,0),(1,5),(2,0)])
Z=dict(K=1.03,R=1.03,C=1.0,H=1.04,E=1.0,A=1.02,P=0.86)
ov=json.load(open('/home/claude/tools/ov.json')) if os.path.exists('/home/claude/tools/ov.json') else {}
out='/home/claude/proj/assets/images/pieces/splash'; os.makedirs(out,exist_ok=True); man={}
for t,g in G.items():
    if sys.argv[1:] and t not in sys.argv[1:]: continue
    sh={k:Sheet(D+'%02d.png'%i,RF.get(k),k=='E') for k,i in g.items()}
    tr=['C1.5']+R('C',0,1)+R('C',1)   # 첫 칸은 코드 장기알이 대신 그려짐
    sp=dict(transform=tr,move=R('A',1),attack=R('A',2)+R('A',3,0,4),hit=R('B',2,0,4),death=R('B',3,0,4),revert=tr[::-1],ranged=R('B',0)+R('B',1),dance=R('C',2),
      awake=R('D',0)+R('D',1),bidle=R('D',2),batk=R('D',3,0,4),taunt=R('C',3,0,4),proj=SZ(R('E',0),85,125),boom=SZ(R('E',1,0,4),90,185),proj2=SZ(R('E',2),95,150),boom2=SZ(R('E',3,0,4),100,190))
    sp.update(ov.get(t,{})); rows=[]
    for a in sp:
        k='unit' if a not in('proj','boom','proj2','boom2') else a
        rows.append((a,[frame(sh,q,k,Z[t]) for q in sp[a]]))
    n=max(len(f) for _,f in rows); S=Image.new('RGBA',(n*FW,len(rows)*FH)); m={}
    for i,(a,fr) in enumerate(rows):
        for j,F in enumerate(fr): S.paste(F,(j*FW,i*FH))
        m[a]={'row':i,'n':len(fr)}
        for j,F in enumerate(fr):   # 칸 가장자리 잘림 자동 검사
            A=np.asarray(F)[...,3]; e=max((A[:,0]>120).sum(),(A[:,-1]>120).sum(),(A[0]>120).sum(),(A[-1]>120).sum())
            if e>4: print('  잘림',t,a,j,e)
    S.save(f'{out}/cho_{t}.webp',quality=76,alpha_quality=85,method=6)
    bg=Image.new('RGBA',S.size,(72,66,96,255)); bg.alpha_composite(S); bg.convert('RGB').resize((S.width*2//5,S.height*2//5),Image.LANCZOS).save(f'/home/claude/n3/c_{t}.jpg',quality=82)
    man['cho_'+t]={'file':'cho_'+t,'anims':m,'tokenFrames':{'transform':[0],'revert':[len(tr)-1]}}
    print(t,os.path.getsize(f'{out}/cho_{t}.webp'),S.size,[ (k,round(float(sh[k].h))) for k in 'ABCD'],flush=True)
p='/home/claude/n3/man.json'; old=json.load(open(p)) if os.path.exists(p) else {}; old.update(man); json.dump(old,open(p,'w'))
