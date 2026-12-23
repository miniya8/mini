# v4.77 기본 장기판 4종을 실제 사진으로: 원목(Poly Haven teak/oak), 바다(NASA 바하마), 밤하늘(NASA 스피처 은하수 중심), 벚꽃(ambientCG 대리석 + Poly Haven 꽃나무)
import sys,cv2,numpy as np
S,O=sys.argv[1],sys.argv[2]; W,H=1100,1240; rs=np.random.RandomState(5)
rd=lambda n,f=1: cv2.imread(f'{S}/{n}',f)
def fit(a):
    h,w=a.shape[:2]; s=max(W/w,H/h); a=cv2.resize(a,(round(w*s),round(h*s)),interpolation=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA); y,x=(a.shape[0]-H)//2,(a.shape[1]-W)//2; return a[y:y+H,x:x+W].astype(np.float32)/255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); e=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))
vig=lambda k,r: (1-k*np.exp(-e/r))[...,None]
def save(n,a,q=84): cv2.imwrite(f'{O}/{n}.webp',(np.clip(a,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
bgr=lambda r,g,b: np.array([b,g,r],np.float32)/255
# 원목: 티크 결을 비자나무 색으로
t=fit(cv2.rotate(rd('w_teak_veneer.jpg')[300:1700,300:1550],cv2.ROTATE_180)); l=t.mean(2,keepdims=True); l=l/l.mean(); m=fit(rd('w_oak_veneer_03.jpg')[:1240,:1100]).mean(2,keepdims=True); m=m/m.mean()
w=bgr(224,178,112)*(1+(l-1)*.55)*(1+(m-1)*.8); w=w+(t/t.mean((0,1))-1)*.05; light=1.06-.16*((xx/W*.4+yy/H*.6))[...,None]; save('wood',w*light*vig(.32,60),86)
# 바다: 바하마 얕은 바다
b=rd('n_bah4.jpg'); b=fit(b[700:1880,60:1105]); b=cv2.GaussianBlur(b,(0,0),1.0); b=np.clip((b-.06)*1.7,0,1); hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV); hs[...,1]*=.9; b=cv2.cvtColor(hs,cv2.COLOR_HSV2BGR); b=b*.75+bgr(60,190,226)*.3; save('ocean',b*vig(.3,80),84)
# 밤하늘: 은하수 중심 (세로로)
n=cv2.rotate(rd('n_mw.jpg'),cv2.ROTATE_90_CLOCKWISE); n=fit(n[330:1590]); g=cv2.GaussianBlur(n,(0,0),40).mean(2,keepdims=True); n=np.clip(n,0,1)**.86/(1+np.maximum(g-.24,0)*1.6)*1.12; n=n*np.array([1.08,.86,.96],np.float32); save('night',n*vig(.45,90),86)
# 벚꽃
m=fit(rd('Marble012_1K-JPG_Color.jpg')[:,:908]); l=m.mean(2,keepdims=True); l=l/l.mean(); k=bgr(253,222,231)*(1+(l-1)*.35); gl=np.exp(-((xx-W*.5)**2+(yy-H*.45)**2)/(W*.55)**2)[...,None]; k=k*(.93+.09*gl)
tr=rd('jac.png',-1).astype(np.float32)/255; al=tr[...,3]; ys,xs=np.where(al>.05); tr=tr[ys.min():ys.max()+1,xs.min():xs.max()+1]; hh=tr.shape[0]; tr=tr[:int(hh*.68)]; qh,qw=tr.shape[:2]; tr[...,3]*=np.clip((qh-1-np.arange(qh))/170,0,1)[:,None]**1.2
hs=cv2.cvtColor(tr[...,:3].copy(),cv2.COLOR_BGR2HSV); purple=(hs[...,0]>42); hs[...,0]=np.where(purple,342,hs[...,0]); hs[...,1]=np.where(purple,np.clip(hs[...,1]*.75,0,.5),hs[...,1]); hs[...,1]=np.where(purple,.16+.3*(1-np.clip(hs[...,2]*1.7,0,1)),hs[...,1]); hs[...,2]=np.where(purple,np.clip(.62+hs[...,2]*.75,0,1),hs[...,2]); tr[...,:3]=cv2.cvtColor(hs,cv2.COLOR_HSV2BGR)
def put(im,cx,cy,w,ang,fl,op=1,sh=.25):
    global k
    if fl: im=im[:,::-1]
    h0,w0=im.shape[:2]; s=w/w0; M=cv2.getRotationMatrix2D((w0/2,h0/2),ang,s); M[:,2]+=[cx-w0/2,cy-h0/2]; p=im.copy(); p[...,:3]*=p[...,3:]; o=cv2.warpAffine(p,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); o=np.clip(o,0,1)*op
    sd=cv2.GaussianBlur(np.roll(np.roll(o[...,3],int(w*.03)+2,0),int(w*.02)+1,1),(0,0),max(1,w*.015))[...,None]*sh; k=k*(1-sd*(1-bgr(150,60,95))); k=k*(1-o[...,3:])+o[...,:3]
f5=cv2.imread('/home/claude/proj/assets/images/ui/fx_pack5.webp',-1).astype(np.float32)/255
for i in range(70):
    c=rs.randint(8); p=f5[768:832,1024+c*64:1088+c*64].copy(); p[...,:3]=np.clip(p[...,:3]*.55+.5,0,1)*bgr(255,176+rs.randint(40),205+rs.randint(25)); ed=rs.rand()**1.8; side=rs.randint(4); x,y=[(ed*W*.35,rs.rand()*H),(W-ed*W*.35,rs.rand()*H),(rs.rand()*W,ed*H*.3),(rs.rand()*W,H-ed*H*.3)][side]; put(p,x,y,rs.uniform(26,50),rs.uniform(0,360),rs.rand()<.5,.95,.3)
put(tr,60,30,620,-28,False); put(tr,W-40,H-20,560,150,False); put(tr,W-10,10,360,30,True); put(tr,10,H-5,340,-150,True)
save('sakura',k*vig(.1,60),86)
cv2.imwrite('/tmp/b4.jpg',cv2.resize(np.hstack([cv2.imread(f'{O}/{n}.webp') for n in('wood','ocean','night','sakura')]),(2000,563)))
