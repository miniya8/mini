# v4.76 바닥 여운 바탕 그림: Kenney splat pack·particle pack(CC0) + OpenGameArt '100 grunge brushstrokes and splatters'(CC0 스캔) → fx_ground.webp (256 칸 4x3, 밝기+투명도)
import numpy as np,cv2,sys
from PIL import Image
SP='/tmp/vfx/sp/s/';GB='/tmp/vfx/sp/g/grunge_brushes/';K='/tmp/vfx/oga/kenney_particlePack/PNG/'; import glob
S=512; rng=np.random.default_rng(7)
sp=lambda n:[f for f in glob.glob(SP+'**/splat%02d.png'%n,recursive=True)][0]
def al(f,s=.94):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; L=a[...,3] if a[...,3].min()<.5 else a[...,:3].max(2); h,w=L.shape; k=S*s/max(h,w); L=cv2.resize(L,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); o=np.zeros((S,S),np.float32); y,x=(S-L.shape[0])//2,(S-L.shape[1])//2; o[y:y+L.shape[0],x:x+L.shape[1]]=L; return np.clip(o,0,1)
br=lambda n,s=.94,d='original_opacity':al([f for f in glob.glob(GB+'*/brush%03d.png'%n) if ('incre' in f)==(d!='original_opacity')][0],s)
ken=lambda n,s=1:al(K+n+'.png',s)
B=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
yy,xx=np.mgrid[0:S,0:S].astype(np.float32); RR=np.hypot(xx-S/2,yy-S/2)/(S/2)
def noise(sc,o=4):
    n=0;a=1
    for i in range(o): m=max(2,int(sc*2**i)); n=n+a*cv2.resize(rng.random((m,m)).astype(np.float32),(S,S),interpolation=cv2.INTER_CUBIC); a*=.5
    return (n-n.min())/(n.max()-n.min())
def rough(m,am,sc=9): # 가장자리를 물결치게
    dx=(noise(sc)-.5)*am; dy=(noise(sc)-.5)*am; return cv2.remap(m,xx+dx,yy+dy,cv2.INTER_LINEAR)
def liquid(m,depth,gloss,base,edge,ca=0):   # 덩어리 모양 → 가운데는 평평하고 가장자리만 볼록한 액체. ca = 물결 그물빛
    m=(B(m,3)>.5).astype(np.float32); d=cv2.distanceTransform((m*255).astype(np.uint8),cv2.DIST_L2,5); h=1-np.exp(-(d/depth)**1.3); h=B(h,depth*.45)+.1*B(noise(5,2),14)*m; k=depth*1.5; gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=5)/128*k*4; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=5)/128*k*4; n=np.sqrt(gx*gx+gy*gy+1); nx,ny,nz=-gx/n,-gy/n,1/n
    l=nx*-.5+ny*-.7; spec=np.power(np.clip(nx*-.42+ny*-.6+nz*.68,0,1),gloss); w=np.clip(1-np.minimum(np.abs(noise(7,3)-.5),np.abs(noise(8,3)-.5))/.05,0,1)**2; w=B(w,1.5)*np.clip(d/18,0,1)
    v=np.clip(base+l*.5+spec*.6+w*ca+np.clip(1-np.abs(d-4)/4,0,1)*edge,0,1); return v,B(m,1.2)
def put(v,a): v=cv2.resize(v,(256,256),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(256,256),interpolation=cv2.INTER_AREA); e=np.clip((1-cv2.resize(RR,(256,256)))/.05,0,1); a=a*e; a[a<.01]=0; v=np.clip(v,0,1); return np.dstack([v,v,v,a])
C=[]
for n,b,s in((24,86,.8),(3,81,.78)):   # 0·1 물웅덩이
    m=np.maximum(rough(al(sp(n),s),46),(br(b,.98,'i')>.5)*1.0*(RR>.45)); v,a=liquid(m,9,22,.4,.22,.3); C.append(put(v,a*np.clip(.6+.9*np.clip(v-.45,0,1),0,1)))
for n,s in((11,.92),(30,.92)):         # 2·3 끈적한 소스·크림
    v,a=liquid(rough(al(sp(n),s),14),17,14,.45,-.06); C.append(put(v,a*.97))
for n in(81,67):                       # 4·5 먹물
    m=br(n,.98); m2=br(n,.98,'i'); C.append(put(.22+.35*(1-m),np.clip(m2*.55+m*.6,0,1)))
for n,s in((72,.98),(58,.96)):         # 6·7 그을음
    m=np.clip(br(n,s)*1.2,0,1); g=np.exp(-(RR/.55)**2.4); C.append(put(.1+.35*noise(20),np.clip(B(m,2)*.8*np.clip(1.35-RR,0,1)+g*.55,0,1)*.9))
def frost(k):                          # 8·9 서리: 가지 뻗는 얼음 결
    im=np.zeros((S,S),np.float32); r=np.random.default_rng(k)
    def grow(x,y,a,l,w,dep):
        n=int(l/9)
        for i in range(n):
            a+=r.normal(0,.05); x2,y2=x+np.cos(a)*9,y+np.sin(a)*9; cv2.line(im,(int(x*8),int(y*8)),(int(x2*8),int(y2*8)),float(min(1,.55+w*.12)),max(1,int(round(w*(1-i/n*.7)))),cv2.LINE_AA,3); x,y=x2,y2
            if dep and i%2: 
                for sg in(-1,1): grow(x,y,a+sg*1.05,l*(.36 if dep>1 else .3)*(1-i/n*.8),max(1,w*.5),dep-1)
    for i in range(9): grow(S/2,S/2,i/9*6.283+r.random()*.3,S*(.36+r.random()*.12),4,2)
    base=np.clip(1-RR/.8,0,1)**.6*(.5+.5*noise(14)); m=np.clip(rough(np.clip((.86-RR)/.2,0,1),70,8),0,1); return put(np.clip(.5+im*.6+B(im,3)*.3,0,1),np.clip(im*.95+base*.5*m+B(im,5)*.35,0,1))
C+= [frost(3),frost(8)]
# 10 흙·자갈
d=np.maximum(ken('dirt_03',.98),ken('dirt_01',.8)); sh=B(d,3); C.append(put(np.clip(.3+(d-np.roll(sh,(5,5),(0,1)))*.8+.35*d,0,1),np.clip(d*1.1+np.exp(-(RR/.42)**2)*.35,0,1)))
# 11 달아오른 바닥: 식어 굳은 껍질 사이의 빛
n=noise(6,5); n2=noise(9,5); r=np.minimum(np.abs(n-.5),np.abs(n2-.5)); vein=np.clip(1-r/.035,0,1)**1.5; g=np.exp(-(RR/.5)**3); C.append(put(np.clip(.25+vein*.8+g*.25,0,1),np.clip((vein*.95+B(vein,6)*.5)*np.clip((.9-RR)/.35,0,1)+g*.35,0,1)))
o=np.zeros((768,1024,4),np.float32)
for i,c in enumerate(C): o[i//4*256:i//4*256+256,i%4*256:i%4*256+256]=c
Image.fromarray((o*255+.5).astype(np.uint8),'RGBA').save(sys.argv[1]+'/fx_ground.webp',quality=86,alpha_quality=92,method=6)
cols=[(74,180,255)]*2+[(214,50,30),(255,214,180)]+[(20,20,34)]*2+[(40,24,16)]*2+[(170,226,255)]*2+[(150,110,70),(255,110,20)]; bg=np.array([190,170,140],np.float32)/255; p=np.zeros((768,1024,3),np.float32)+bg
for i,c in enumerate(C):
    q=np.array(c and cols[i] if False else cols[i],np.float32)/255; v=c[...,:1]; t=np.where(v<.5,q*(.35+1.3*v),q+(1-q)*(v-.5)*2); a=c[...,3:]; y,x=i//4*256,i%4*256; p[y:y+256,x:x+256]=bg*(1-a)+t*a
Image.fromarray((np.clip(p,0,1)*255).astype(np.uint8)).save('/tmp/c9.jpg',quality=88)
