import cv2,numpy as np,os
from crop import persp
O='/home/claude/proj/assets/images/ui/vs'; os.makedirs(O,exist_ok=True); W,H=1120,840
def grade(im,sat=1.15,mul=(1,1,1),add=(0,0,0),gam=1.0,con=1.1):
    f=im.astype(np.float32)/255; f=np.power(f,gam); g=f.mean(2,keepdims=True); f=g+(f-g)*sat; f=(f-.5)*con+.5; f=f*np.array(mul,np.float32)+np.array(add,np.float32); return np.clip(f*255,0,255).astype(np.uint8)
def vig(im,k=.45):
    y,x=np.mgrid[0:im.shape[0],0:im.shape[1]].astype(np.float32); d=((x/im.shape[1]-.5)**2+(y/im.shape[0]-.5)**2)*2; return np.clip(im*(1-k*d)[...,None],0,255).astype(np.uint8)
def paint(im): 
    a=cv2.edgePreservingFilter(im,flags=1,sigma_s=22,sigma_r=.28); b=cv2.stylization(im,sigma_s=30,sigma_r=.25); return cv2.addWeighted(a,.55,b,.45,0)
def sky(im,top,bot,h,k):   # 위쪽 하늘에 색 입히기
    y=np.clip(np.linspace(0,1,im.shape[0])/h,0,1)[:,None,None]; c=np.array(top)*(1-y)+np.array(bot)*y; m=np.clip((h*1.05-np.linspace(0,1,im.shape[0]))/(h*.35),0,1)[:,None,None]*k
    return np.clip(im*(1-m)+c*m*(.35+im.mean(2,keepdims=True)/255*.9),0,255).astype(np.uint8)
def moon(im,x,y,r):
    o=im.astype(np.float32); yy,xx=np.mgrid[0:H,0:W]; d=np.hypot(xx-x,yy-y); o+=(np.exp(-(d/(r*2.6))**2)*95)[...,None]*np.array([1,.95,.8]); m=np.clip(r-d,0,1)[...,None]; return np.clip(o*(1-m)+np.array([205,238,250])*m,0,255).astype(np.uint8)
S={ # 이름: 파일, yaw, pitch, fov, 색
'fort':('zhengyang_gate',96,13,72,dict(sat=1.1,mul=(.6,.85,1.3),gam=.62,con=1.15)),
'palace':('chinese_garden',62,12,78,dict(sat=1.15,mul=(1.1,.9,1.15),gam=.68)),
'mist':('champagne_castle_1',-70,10,80,dict(sat=.7,mul=(1.15,.95,.8),gam=1.05)),
'greek':('colosseum',128,14,82,dict(sat=1.2,mul=(.8,1,1.12),gam=.85)),
'stadium':('stadium_01',-90,8,95,dict(sat=1.2,mul=(.95,.62,.45),gam=1.5,con=1.2)),
'night':('bellapais_abbey_ruins',-148,14,92,dict(sat=.7,mul=(1.0,.55,.42),gam=1.5,con=1.2)),
'snow':('blaubeuren_church_square',8,10,85,dict(sat=1.2,mul=(1.05,.8,.72),gam=1.7)),
'sea':('spiaggia_di_mondello',-85,8,80,dict(sat=1.35,mul=(1.1,1.02,.98),gam=.85)),
'lava':('rogland_moonlit_night',50,10,85,dict(sat=.8,mul=(.22,.42,1.15),gam=1.5,con=1.35)),
'church':('bellapais_abbey_ruins',-148,14,92,dict(sat=1.1,mul=(.72,.98,1.25),gam=.85)),
'gear':('machine_shop_02',40,8,85,dict(sat=.45,mul=(.5,.78,1.12),gam=1.3)),
'casino':('pretville_cinema',95,10,90,dict(sat=1.15,mul=(.72,.7,1.0),gam=1.7)),
'neon':('shanghai_bund',5,10,75,dict(sat=1.4,mul=(1.15,.8,1.05),gam=1.05,con=1.2)),
'dream':('umhlanga_sunrise',50,14,85,dict(sat=.9,mul=(1.08,.92,1.12),add=(.07,.03,.1),gam=.8)),
'arena':('circus_arena',0,6,95,dict(sat=1.2,gam=1.3,con=1.15)),
}
out=[]
for k,(f,yaw,pt,fov,g) in S.items():
    im=cv2.imread(f+'.jpg'); 
    if im.shape[1]>6144: im=cv2.resize(im,(6144,3072),interpolation=cv2.INTER_AREA)
    v=persp(im,yaw,pt,fov,W,H); v=grade(v,**g)
    if k=='fort': v=sky(v,(70,40,120),(40,140,255),.62,.75)
    if k=='palace': v=sky(v,(120,50,70),(150,130,255),.5,.7)
    if k=='mist': v=sky(v,(190,120,90),(235,215,190),.6,.6)
    if k=='lava': v=sky(v,(20,10,60),(20,70,235),.55,.85)
    if k=='stadium': v=sky(v,(70,20,10),(130,60,30),.42,.95)
    if k=='night': v=moon(sky(v,(80,30,20),(120,60,40),.4,.35),W*.24,H*.13,44)
    if k=='fort':
        m=np.zeros((H,W),np.uint8); m[530:675,430:790]=255; m[:,:]=np.where(cv2.dilate(((np.abs(v.astype(int)-cv2.medianBlur(v,45).astype(int)).max(2)>14)).astype(np.uint8),np.ones((15,15)))>0,m,0); m[530:612,585:720]=0; v=cv2.inpaint(v,m,9,cv2.INPAINT_TELEA)
    v=vig(paint(v)); cv2.imwrite(f'{O}/{k}.webp',v,[cv2.IMWRITE_WEBP_QUALITY,74]); out.append(cv2.putText(cv2.resize(v,(373,280)),k,(8,24),0,.8,(0,255,255),2))
n=cv2.imread('nebula.jpg'); h,w=n.shape[:2]; s=max(W/w,H/h); n=cv2.resize(n,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); x=(n.shape[1]-W)//2; n=vig(grade(n[:H,x:x+W],sat=1.25,mul=(1.15,.95,1),gam=1.15)); cv2.imwrite(f'{O}/space.webp',n,[cv2.IMWRITE_WEBP_QUALITY,78]); out.append(cv2.resize(n,(373,280)))
p=cv2.imread('p_1976.92.1.jpg'); p=p[70:940,560:1720]; g=cv2.cvtColor(cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32); bgk=cv2.GaussianBlur(g,(0,0),70); r=np.clip((g/bgk-.42)/.55,0,1)**1.25
v=np.clip(np.array([24,20,20])*(1-r[...,None])+np.array([196,222,236])*r[...,None],0,255).astype(np.uint8); cv2.imwrite(f'{O}/ink.webp',v,[cv2.IMWRITE_WEBP_QUALITY,70]); out.append(cv2.resize(v,(373,280)))
while len(out)%4: out.append(np.zeros((280,373,3),np.uint8))
cv2.imwrite('sheet3.jpg',np.vstack([np.hstack(out[i:i+4]) for i in range(0,len(out),4)]))
