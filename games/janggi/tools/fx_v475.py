# v4.75 이펙트 그림 다시 짜기: CGHEVEN(CC0) 영상 + Kenney 입자(CC0) + OpenGameArt 'free vfx asset pack'(CC0) → fx_pack5(고리 줄)·fx_pack6(기물별 9줄)·fx_pack8(새 5줄)
import numpy as np,cv2,glob,sys
from PIL import Image
V='/tmp/vfx/vid/';K='/tmp/vfx/oga/kenney_particlePack/PNG/';F='/tmp/vfx/oga/free/'
G=sys.argv[1]; OLD=sys.argv[2]; C=192; S=384
cache={}
def vid(n,t):
    if n not in cache: cache[n]=np.load(V+n+'.npy',mmap_mode='r')
    A=cache[n]; t=min(len(A)-1,max(0,int(t))); W={'eb05':(1,0,0),'eb13':(0,.75,.25),'mb1':(0,.35,.65),'gf3':(.15,.75,.1),'ft4':(.15,.75,.1),'shtop':(.35,.5,.15),'tor4':(.2,.6,.2),'por2':(.6,.4,0)}.get(n,(.3,.59,.11)); lum=lambda q:q[...,:3].astype(np.float32)@np.array(W,np.float32)/255
    if n+'p' not in cache: cache[n+'p']=max(np.percentile(lum(A[i]),99.6) for i in range(0,len(A),max(1,len(A)//24)))   # 영상마다 가장 밝은 곳을 1 로 맞추고 계조를 살림
    return np.clip(lum(A[t])/cache[n+'p']-.02,0,1)**{'eb05':1.7,'gf3':1.25,'eb13':1.15,'ft4':1.2,'mb1':1.5,'shtop':1.3}.get(n,1.1)
def ken(n): a=np.asarray(Image.open(K+n+'.png').convert('RGBA')).astype(np.float32)/255; return a[...,:3].max(2)*a[...,3]
def png(f): a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; return a[...,:3].max(2)*a[...,3]
def place(L,s=1,rot=0,cx=.5,cy=.5,sx=1,sy=1,dx=0,dy=0):   # L 의 (cx,cy) 를 칸 가운데에, 긴 변이 칸의 s 배
    h,w=L.shape; k=S*s/max(h,w); c,n=np.cos(np.radians(rot)),np.sin(np.radians(rot)); M=np.array([[c*k*sx,-n*k*sy,0],[n*k*sx,c*k*sy,0]],np.float32); p=M[:,:2]@np.array([cx*w,cy*h]); M[:,2]=[S/2+dx*S/2-p[0],S/2+dy*S/2-p[1]]
    if k<.7: L=cv2.GaussianBlur(L,(0,0),.42/k)
    return cv2.warpAffine(L,M,(S,S),flags=cv2.INTER_LINEAR)
yy,xx=np.mgrid[0:S,0:S].astype(np.float32); RR=np.hypot(xx-S/2+.5,yy-S/2+.5)/(S/2)
edge=np.clip((1-RR)/.07,0,1)                       # 칸 밖으로 안 나가게 둥글게 사라짐
ero=lambda L,t:np.clip((L-t)/(1-t*.8),0,1)          # 어두운 곳부터 녹아 없어짐
ann=lambda a,b,s=.12:np.clip((RR-a)/s,0,1)*np.clip((b-RR)/s,0,1)
add=lambda *q:np.clip(sum(q),0,1)
def cell(L,e=True,gam=.85,lift=0):   # 밝기 → (회색값, 투명도)
    if e: L=L*edge
    L=cv2.resize(L,(C,C),interpolation=cv2.INTER_AREA); L=np.clip(L,0,1); a=np.power(L,gam); v=np.clip(.12+.88*L**1.15+lift,0,1); a[a<.012]=0; return np.dstack([v,v,v,a])
old=np.asarray(Image.open(OLD+'/fx_pack6.webp').convert('RGBA')).astype(np.float32)/255
def o6(r,k): q=old[r*192:r*192+192,k*192:k*192+192]; return cv2.resize(q[...,:3].max(2)*q[...,3],(S,S),interpolation=cv2.INTER_CUBIC)
fade=[1,1,1,1,.95,.8,.55,.28]
R=[]
# cone 차: 불길을 끌고 뚫고 나가는 충격
t=[16,30,46,62,80,98,116,134]
R.append([cell(add(place(vid('ft4',t[k])[140:370,36:500],1.1,0,.5,[.72,.72,.72,.7,.66,.6,.52,.45][k],1,1.75,dx=.03)*1.1*fade[k],o6(0,k)*[.9,.8,.7,.6,.5,.4,.3,.2][k],place(ken('muzzle_02'),[.7,.95,1.05,0,0,0,0,0][k] or .1,90,.5,.72,.9,1,dx=-.2)*[.9,.7,.4,0,0,0,0,0][k])) for k in range(8)])
# bloom 포: 불덩이가 터져 불고리로 번짐
def bl(k):
    if k<3: return add(place(vid('eb05',[27,35,43][k]),[1.35,1.7,1.95][k],k*20,.5,.55)*1.0,place(ken('star_08'),[.7,1,1.1][k],20)*[1,.8,.45][k],np.exp(-(RR/[.25,.32,.36][k])**2)*[.9,.55,.2][k])
    j=k-3; rr=[.9,.95,1,1,1][j]; hole=[0,.18,.36,.52,.66][j]
    return ero(place(vid('gf3',20+j*13),[.95,1.05,1.1,1.14,1.16][j],j*8)*ann(hole-.12,rr,.16)*1.15,[0,.06,.16,.32,.5][j])*[1,1,1,.95,.8][j]
R.append([cell(bl(k)) for k in range(8)])
# claw 마: 결이 살아 있는 세 겹 베기
R.append([cell(add(place(ken('twirl_03'),1.02+.02*k,-95+k*46)*[.35,.8,1.15,1.25,1.1,.8,.5,.22][k],place(ken('twirl_02'),.74,-60+k*50)*[.3,.7,1,1,.8,.55,.3,.12][k],o6(2,k)*[1,.95,.9,.8,.7,.6,.5,.4][k])) for k in range(8)])
# quake 상: 땅이 울려 퍼지는 고리 + 튀는 흙
rk=[(70,2.7),(74,2.45),(78,2.2),(81,2.05),(84,1.9),(87,1.78),(90,1.72),(93,1.72)]
R.append([cell(add(place(vid('shtop',rk[k][0]),rk[k][1]*[.5,.68,.84,.94,1,1.02,1.02,1.02][k],k*7)*[1,1.05,1.15,1.3,1.5,1.7,1.9,1.8][k]*fade[k],ero(place(ken('dirt_03'),[.4,.62,.82,.96,1.06,1.14,1.2,1.24][k],k*4)*ann([0,.12,.25,.4,.52,.62,.7,.76][k]-.1,1.1),[0,0,.05,.12,.25,.4,.55,.7][k])*[.9,.95,.95,.9,.8,.65,.5,.3][k])) for k in range(8)])
# hex 사: 육각 방패 + 빛의 막
pk=[60,85,105,130,150,165,180,196]
def ringn(t):   # por5 고리의 반지름을 재서 0.88 로 맞춤
    L=vid('por5',t); h,w=L.shape; y,x=np.mgrid[0:h,0:w]; m=L>.25; cy,cx=(np.percentile(y[m],1)+np.percentile(y[m],99))/2,(np.percentile(x[m],1)+np.percentile(x[m],99))/2; r=np.percentile(np.hypot(x[m]-cx,y[m]-cy),97); return L,cx/w,cy/h,r/max(h,w)
def ringp(t,r,rot=0): L,cx,cy,q=ringn(t); return place(L,r/2/q,rot,cx,cy)
R.append([cell(add(o6(4,k)*[1,1,.95,.85,.8,.75,.7,.6][k],ringp(pk[k],[.3,.55,.8,.95,.95,.95,.95,.95][k],k*25)*[.8,.9,1,1,.9,.7,.45,.2][k],place(vid('shfr',[16,22,36,46,52,60,66,72][k]),1.5,0,.5,.56)*[0,0,0,.7,.8,.7,.45,.2][k]*np.clip((.97-RR)/.1,0,1))) for k in range(8)])
# lance 졸: 곧게 꿰뚫는 기운
mt=[12,22,34,46,58,72,88,104]
R.append([cell(add(place(vid('mb1',mt[k])[195:310,20:500],1.02,0,.5,.52,1,1.15)*1.35*fade[k],place(ken('spark_07'),.98,0,.5,.5,1,.9)*[.2,.55,.7,.5,.3,.12,0,0][k]*np.clip(1-np.abs(xx-S/2)/(S*.47),0,1),place(ken('star_04'),[.45,.5,.5,.42,.35,.25,.15,.1][k],0,dx=[-.45,-.1,.2,.45,.6,.62,.62,.62][k])*[1,1,1,.8,.55,.3,.1,0][k]),gam=.8) for k in range(8)])
# royal 궁: 금빛 만다라 + 타오르는 왕관 고리
R.append([cell(add(o6(6,k)*1.05,place(vid('por2',[24,34,46,60,76,90,150,185][k]),[.95,1,1.02,1.03,1.04,1.05,1.06,1.06][k],k*9)*[.55,.7,.75,.7,.6,.45,.35,.3][k],place(ken('star_09'),[.6,.85,1,1,.9,.8,.6,.4][k],k*6)*[1,.95,.7,.45,.25,.12,.05,0][k])) for k in range(8)])
# skirt 흙먼지: 뭉게뭉게 퍼지는 진짜 먼지 고리 (빛이 아니라 덮는 그림)
def dust(k):
    a=place(ken('smoke_10'),[.42,.62,.8,.92,1,1.05,1.08,1.1][k],k*6); b=place(ken('smoke_09'),[.5,.7,.86,.97,1.03,1.07,1.1,1.12][k],140-k*5); c=place(ken('smoke_04'),[.35,.5,.66,.82,.95,1.03,1.08,1.1][k],60+k*4)*ann([0,0,.12,.3,.45,.56,.66,.74][k]-.2,1.1,.25); L=np.maximum(np.maximum(a,b*.9),c*.75)*edge
    L=ero(L,[0,0,.04,.1,.2,.32,.46,.6][k])*[.95,.95,.9,.8,.68,.52,.36,.2][k]; sh=cv2.GaussianBlur(L,(0,0),5); v=np.clip(.5+(L-sh)*2.2+.22*(1-yy/S*1.6),.18,1); L=cv2.resize(L,(C,C),interpolation=cv2.INTER_AREA); v=cv2.resize(v,(C,C),interpolation=cv2.INTER_AREA); L[L<.012]=0; return np.dstack([v,v,v,L])
R.append([dust(k) for k in range(8)])
# vortex 회오리: 결이 고운 소용돌이
fv=sorted(glob.glob(F+'Effect_TheVortex/60fps/Frames/*/*.png')); 
R.append([cell(add(ero(place(png(fv[int([3,8,13,18,24,30,38,46][k]*len(fv)/60)]),[.5,.72,.9,1,1.02,1.02,1.02,1.02][k],k*20)**2.2,.2)*[.4,.45,.45,.42,.36,.3,.2,.1][k],o6(8,k)*[.9,.95,1,1,.95,.8,.6,.35][k],place(ken('twirl_02'),[.5,.7,.88,1,1.03,1.04,1.04,1.04][k],k*70)*[.5,.7,.85,.8,.65,.45,.25,.1][k])) for k in range(8)])
pack6=np.zeros_like(old); pack6[1728:]=old[1728:]
for r,row in enumerate(R):
    for k,q in enumerate(row): pack6[r*192:r*192+192,k*192:k*192+192]=q
save=lambda a,p:(Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA').save(p,quality=86,alpha_quality=92,method=6),print(p))
# pack5: 충격파 고리 줄
o5=np.asarray(Image.open(OLD+'/fx_pack5.webp').convert('RGBA')).astype(np.float32)/255; o5=o5.copy()
for k in range(8):
    p=o5[384:576,k*192:k*192+192]; b=cv2.resize(p[...,:3].max(2)*p[...,3],(S,S),interpolation=cv2.INTER_CUBIC); L=add(ringp([150,154,158,162,166,170,174,178][k],.93,k*23)*[1.7,1.55,1.4,1.25,1.05,.85,.6,.38][k],b*[.75,.7,.62,.55,.5,.42,.35,.3][k]); q5=cell(np.clip(L,0,1)**1.35*.8); q5[...,:3]=np.minimum(q5[...,:3],.72); q5[...,3]*=.72; o5[384:576,k*192:k*192+192]=q5
save(o5,G+'/fx_pack5.webp')
# pack8: 결정타 전용 (ember 일렁이는 기운 · hit 튀는 빛줄 · pillar 솟는 기운 · warp 빛 줄기 · burst 알갱이 폭발)
fh=sorted(glob.glob(F+'Effect_BigHit/60fps/Frames/*/*.png')); N=[]
N.append([cell(ero(place(vid('eb13',[7,11,16,24,34,46,60,76][k]),[1,1.2,1.35,1.42,1.46,1.5,1.52,1.54][k],k*5,.5,.55)*1.2,[0,0,0,.03,.1,.22,.38,.55][k])*fade[k]) for k in range(8)])
N.append([cell(add(place(png(fh[int(i*len(fh)/60)]),1.0)*1.3,np.exp(-(RR/.22)**2)*[1,.9,.5,.2,0,0,0,0][k])) for k,i in enumerate([2,4,6,8,10,12,15,18])])
def low(L): return L*np.clip((S-yy)/(S*.04),0,1)*np.clip(yy/(S*.12),0,1)*np.clip((1-np.abs(xx-S/2)/(S/2))/.1,0,1)
N.append([cell(low(place(vid('tor4',[95,125,150,172,195,220,250,275][k])[150:480,130:382],1.0,0,.5,.9,dy=.86)*1.05*[.8,1,1,1,.95,.8,.6,.4][k]),False) for k in range(8)])
N.append([cell(low(place(vid('tel2',[14,30,50,70,95,120,150,185][k])[130:500,120:392],1.0,0,.5,.97,dy=.92)*1.35*[.7,1,1,1,.85,.6,.35,.15][k]),False) for k in range(8)])
N.append([cell(ero(place(vid('eb05',[24,31,38,45,51,57,63,69][k]),[1.35,1.55,1.7,1.78,1.82,1.85,1.87,1.88][k],-k*4,.5,.55)*1.1,[0,0,0,0,.03,.06,.08,.1][k])) for k in range(8)])
p8=np.zeros((192*5,1536,4),np.float32)
for r,row in enumerate(N):
    for k,q in enumerate(row): p8[r*192:r*192+192,k*192:k*192+192]=q
save(np.concatenate([pack6,p8]),G+'/fx_pack6.webp')
# 보기용
prev=np.concatenate([pack6[:1728],o5[384:576],p8]); col=np.array([[.35,.75,1]],np.float32); v=prev[...,:1]; c=np.where(v<.5,col*(.58+.84*v),col+(1-col)*(v-.5)*2); bg=np.array([.13,.11,.17]); bgs=bg+0*c; out=np.clip(bgs+c*prev[...,3:],0,1); d=slice(192*7,192*8); a=prev[d][...,3:]; out[d]=bg*(1-a)+np.array([.86,.78,.65])*(.4+prev[d][...,:1]*.8)*a
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).resize((1000,int(1000*out.shape[0]/1536))).save('/tmp/c7.jpg',quality=88)

# 낱장 질감 (Kenney): 128 칸 4x3
T=['star_07','star_06','trace_01','smoke_07','spark_02','spark_04','scorch_02','twirl_02','flame_04','star_08','light_01','smoke_04']; q=np.zeros((384,512,4),np.float32)
for i,n in enumerate(T): L=cv2.resize(ken(n),(128,128),interpolation=cv2.INTER_AREA); L[L<.012]=0; b=np.ones(128); e=np.clip(np.minimum(np.arange(128),127-np.arange(128))/4,0,1); L=L*e[None]*e[:,None]; v=np.clip(.2+.8*L,0,1) if 'smoke' not in n else np.clip(.35+.65*L,0,1); q[i//4*128:i//4*128+128,i%4*128:i%4*128+128]=np.dstack([v,v,v,L])
save(q,G+'/fx_tex.webp')
