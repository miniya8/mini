# v4.77 장기판 둘레 소품(env_props) · 불꽃(fx_flame) · 낙엽(fx_pack5 leaf 줄): Poly Haven(CC0) 소품 그림 + CGHEVEN(CC0) 모닥불 영상 + ambientCG(CC0) 낙엽 사진. 안 바꾼 소품은 화질만 키움
import sys,numpy as np,cv2
from PIL import Image
OUT,OLD=sys.argv[1],sys.argv[2]; PH='/tmp/vfx/ph/'; N=320
def ph(n,part=None,hue=None,sat=1,val=1,flip=False):
    a=np.asarray(Image.open(PH+n+'.png').convert('RGBA')).copy(); a[a[...,3]<8]=0
    if part is not None:   # 여러 개가 늘어선 그림에서 큰 것부터 part 번째 덩어리만
        k=cv2.dilate((a[...,3]>40).astype(np.uint8),np.ones((9,9))); c,l,s,_=cv2.connectedComponentsWithStats(k,8); o=1+np.argsort(-s[1:,4]); a[~np.isin(l,[o[i] for i in np.atleast_1d(part)])]=0
    y,x=np.nonzero(a[...,3]); a=a[y.min():y.max()+1,x.min():x.max()+1]
    if hue is not None or sat!=1 or val!=1:
        h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV).astype(np.float32); m=np.clip((h[...,1]-40)/50,0,1)*((h[...,0]>18)&(h[...,0]<90))
        if hue is not None: h[...,0]=np.where(m>.15,hue,h[...,0]); h[...,1]=h[...,1]*(1-m)+np.clip(h[...,1]*sat,0,255)*m; h[...,2]=h[...,2]*(1-m)+np.clip(h[...,2]*val,0,255)*m
        else: h[...,1]=np.clip(h[...,1]*sat,0,255); h[...,2]=np.clip(h[...,2]*val,0,255)
        a[...,:3]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2RGB)
    if flip: a=a[:,::-1]
    f=a.astype(np.float32)/255; f[...,:3]=np.clip(f[...,:3]**.86*1.06,0,1); return f   # 판 위에서 어둡게 묻히지 않게 조금 밝힘
def cell(L):   # L = [(그림, 크기(칸 비율), 가운데 x, 바닥 y)]
    S=N*2; col=np.zeros((S,S,3),np.float32); al=np.zeros((S,S),np.float32); sh=np.zeros((S,S),np.float32)
    for f,s,cx,by in L:
        h,w=f.shape[:2]; k=S*s/max(h,w); W,H=max(1,int(w*k)),max(1,int(h*k)); p=f.copy(); p[...,:3]*=p[...,3:]; p=cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LANCZOS4); p=np.clip(p,0,1); x,y=int(cx*S-W/2),int(by*S-H); q=np.zeros((S,S,4),np.float32); y0,x0=max(0,y),max(0,x); y1,x1=min(S,y+H),min(S,x+W); q[y0:y1,x0:x1]=p[y0-y:y1-y,x0-x:x1-x]
        m=q[...,3]; M=np.float32([[1,-.34,.34*by*S+S*.012],[0,.42,by*S*.58+S*.012]]); sh=np.maximum(sh,cv2.GaussianBlur(cv2.warpAffine(m,M,(S,S)),(0,0),S*.016)*.62); foot=np.zeros((S,S),np.float32); cv2.ellipse(foot,(int(cx*S),int(by*S-S*.012)),(int(W*.42),max(3,int(W*.1))),0,0,360,1,-1); sh=np.maximum(sh,cv2.GaussianBlur(foot,(0,0),S*.014)*.55)
        col=q[...,:3]+col*(1-m[...,None]); al=m+al*(1-m)
    a=al+sh*(1-al); o=np.dstack([np.where(a[...,None]>1e-4,col/np.maximum(a[...,None],1e-4),0),a]); o[...,:3]*=o[...,3:]; o=cv2.resize(o,(N,N),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:],1e-4); return np.clip(o,0,1)
old=np.asarray(Image.open(OLD+'/env_props.webp').convert('RGBA'))
def keep(i):
    q=old[i//6*256:i//6*256+256,i%6*256:i%6*256+256]; u=q.astype(np.float32)/255; u[...,:3]*=u[...,3:]; u=np.clip(cv2.resize(u,(N,N),interpolation=cv2.INTER_CUBIC),0,1); u=np.clip(u+(u-cv2.GaussianBlur(u,(0,0),1.2))*.45*(u[...,3:]>.9),0,1); u[...,:3]/=np.maximum(u[...,3:],1e-4); return np.clip(u,0,1)
P={0:[(ph('tea_set_01'),.82,.49,.68)],1:[(ph('Lantern_01'),.74,.5,.83)],2:[(ph('fir_sapling',0,val=1.35),.6,.42,.82),(ph('fir_sapling',1,val=1.3),.42,.68,.86)],3:[(ph('rock_moss_set_01'),.84,.5,.72)],
 4:[(ph('brass_candleholders',0),.78,.52,.86),(ph('brass_candleholders',2),.36,.24,.86)],9:None,11:[(ph('treasure_chest'),.74,.5,.8)],12:[(ph('pocket_watch'),.6,.42,.8),(ph('seadogs_compass'),.42,.75,.84)],13:[(ph('circuit_board',sat=1.2,val=1.1),.72,.5,.82)],
 15:[(ph('anthurium_botany_01',0,val=1.4),.5,.36,.8),(ph('potted_plant_01',val=1.15),.62,.66,.86)],16:[(ph('jacaranda_tree',hue=168,sat=.42,val=1.75),.84,.5,.84)],17:[(ph('jacaranda_tree',hue=9,sat=1.45,val=1.5,flip=True),.84,.5,.84)],18:[(ph('wooden_lantern_01'),.72,.5,.84)],
 20:[(ph('lambis_shell'),.7,.5,.78)],21:[(ph('moon_rock_03'),.52,.4,.76),(ph('moon_rock_01'),.42,.7,.84)],24:[(ph('book_encyclopedia_set_01'),.66,.47,.7),(ph('brass_goblets'),.3,.76,.86)],25:[(ph('antique_ceramic_vase_01'),.58,.38,.8),(ph('brass_vase_02'),.5,.68,.86)],26:[(ph('stationery_supplies'),.8,.5,.8)],27:[(ph('gamepad'),.76,.5,.84)],29:[(ph('stone_fire_pit'),.74,.5,.78)]}
# 눈 덮인 나무: 위쪽 면을 하얗게
f=ph('fir_sapling',0,val=1.25); h=f.shape[0]; l=f[...,:3].max(2); n=np.clip((l-np.roll(cv2.GaussianBlur(l,(0,0),3),4,0))*7+.35,0,1)[...,None]*.92; g=f.copy(); g[...,:3]=f[...,:3]*(1-n)+np.array([.95,.98,1])*n; P[9]=[(g,.64,.44,.82),(g,.42,.7,.86)]
o=np.zeros((N*5,N*6,4),np.float32)
for i in range(30): o[i//6*N:i//6*N+N,i%6*N:i%6*N+N]=cell(P[i]) if P.get(i) else keep(i)
o[o[...,3]<.012]=0; im=Image.fromarray((o*255+.5).astype(np.uint8),'RGBA'); im.save(OUT+'/env_props.webp',quality=84,alpha_quality=88,method=6)
# 불꽃: 모닥불 16장 (되돌이 이음새는 앞뒤를 섞음)
A=np.load('/tmp/vfx/vid/cf3.npy',mmap_mode='r')[...,:3]; mx=A[::10].max(0).max(2); ys,xs=np.nonzero(mx>40); x0,x1,y1=xs.min()+14,xs.max()-14,ys.max()+2; y0=np.nonzero((A[::4].max(2+1)>60).any(0).any(1))[0].min(); print('불 자리',x0,x1,y0,y1); T=16; W,H=128,192; sh=np.zeros((H*2,W*8,4),np.float32); step=5
for k in range(T):
    q=A[k*step].astype(np.float32)/255
    if k>=T-4: w=(k-(T-5))/5; q=q*(1-w)+A[0].astype(np.float32)/255*w
    q=q[y0:y1,x0:x1]; q=cv2.resize(q,(W,int(H*.93)),interpolation=cv2.INTER_CUBIC); q=np.clip(q,0,1); a=np.clip(q.max(2)*1.5-.04,0,1); c=q/np.maximum(q.max(2,keepdims=True),1e-3); c=c*np.clip(.55+q.max(2,keepdims=True)*.9,0,1); hh,ww=q.shape[:2]; yy,xx=np.mgrid[0:hh,0:ww].astype(np.float32); core=np.clip(1-((xx-W*.5)/(W*.27))**2-((yy-hh*.8)/(hh*.27))**2,0,1)**.8; a=np.maximum(a,core*.92); lum=np.clip(q.max(2)**1.3*.8+core*.75,0,1)[...,None]; c=np.maximum(c*(1-lum*.6),0)+lum*.6*np.array([1,.86,.42]); c=c*(1-core[...,None]*.7)+np.array([1,.8,.32])*core[...,None]*.7; e=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/9,0,1)[None]; b=np.clip((q.shape[0]-np.arange(q.shape[0]))/10,0,1)[:,None]; a=a*e*b; Y,X=(k//8)*H+H-q.shape[0]-3,(k%8)*W; sh[Y:Y+q.shape[0],X:X+W]=np.dstack([np.clip(c,0,1),a])
sh[sh[...,3]<.012]=0; Image.fromarray((sh*255+.5).astype(np.uint8),'RGBA').save(OUT+'/fx_flame.webp',quality=86,alpha_quality=90,method=6)
# 낙엽: 실제 잎 한 장이 공중에서 도는 여덟 칸
c=np.asarray(Image.open(PH+'ls/LeafSet024_1K-PNG_Color.png').convert('L')).astype(np.float32)/255; m=np.asarray(Image.open(PH+'ls/LeafSet024_1K-PNG_Opacity.png').convert('L')).astype(np.float32)/255; S=c.shape[0]; c,m=c[:int(S*.335),:int(S*.33)],m[:int(S*.335),:int(S*.33)]; y,x=np.nonzero(m>.5); c,m=c[y.min():y.max(),x.min():x.max()],m[y.min():y.max(),x.min():x.max()]; v=c[m>.5]; c=np.clip((c-np.percentile(v,2))/(np.percentile(v,99)-np.percentile(v,2)),0,1)*.6+.25
p5=np.asarray(Image.open(OLD+'/fx_pack5.webp').convert('RGBA')).copy()
for k in range(8):
    t=k/8*2*np.pi; sx=max(.16,abs(np.cos(t))); z=58/c.shape[0]; w=max(3,int(c.shape[1]*z*sx)); u=cv2.resize(c,(w,58),interpolation=cv2.INTER_AREA)*(1 if np.cos(t)>0 else .8)*(.82+.28*np.sin(t)); q=cv2.resize(m,(w,58),interpolation=cv2.INTER_AREA); o2=np.zeros((64,64,4),np.uint8); X=(64-w)//2; o2[3:61,X:X+w,:3]=(np.clip(u,0,1)*255).astype(np.uint8)[...,None]; o2[3:61,X:X+w,3]=(q*255).astype(np.uint8); p5[896:960,1024+k*64:1088+k*64]=o2
Image.fromarray(p5,'RGBA').save(OUT+'/fx_pack5.webp',quality=86,alpha_quality=92,method=6)
bg=Image.new('RGB',(N*6,N*5+400),(150,130,105)); bg.paste(im,(0,0),im); fl=Image.fromarray((sh*255).astype(np.uint8),'RGBA'); d=Image.new('RGB',fl.size,(40,34,50)); d.paste(fl,(0,0),fl); bg.paste(d,(0,N*5+8)); q=Image.fromarray(p5[768:1088,1024:1536],'RGBA'); bg.paste(q,(1100,N*5+20),q); bg.resize((1344,1400)).save('/tmp/e2.jpg',quality=86)
