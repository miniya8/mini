# v4.78 fx_river.webp(물빛 무늬 16장, 160칸 8x2: OpenGameArt 'caustic textures' CC0) · fx_items.webp(카드 4장·풀 2장, 128칸: OpenGameArt 'playing cards vector png' CC0, Poly Haven grass_medium_01·grass_bermuda_01 CC0)
import sys,glob,cv2,numpy as np
S,O=sys.argv[1],sys.argv[2]; N=160; sh=np.zeros((N*2,N*8,4),np.float32)
for i in range(16):
    a=cv2.imread(f'{S}/ca/caustics/caust{i*2:02d}.png',0).astype(np.float32)/255; a=np.clip((a-.52)/.48,0,1)**1.5; p=cv2.copyMakeBorder(a,8,8,8,8,cv2.BORDER_WRAP); q=cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
    y,x=(i//8)*N,(i%8)*N; sh[y:y+N,x:x+N,:3]=1; sh[y:y+N,x:x+N,3]=q
cv2.imwrite(O+'/fx_river.webp',(sh*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
C=128; it=np.zeros((C,C*6,4),np.float32)
def put(i,im,h,w=None):
    im=im.astype(np.float32)/255; im[...,:3]*=im[...,3:]; k=h/im.shape[0]; im=cv2.resize(im,(round(im.shape[1]*k),h),interpolation=cv2.INTER_AREA); y,x=(C-h)//2,(C-im.shape[1])//2; pad=np.zeros((C,C,4),np.float32); pad[y:y+h,x:x+im.shape[1]]=im
    s=cv2.GaussianBlur(np.roll(pad[...,3],3,0),(0,0),3)*.5; a=pad[...,3:]; al=a[...,0]+s*(1-a[...,0]); rgb=pad[...,:3]/np.maximum(al[...,None],1e-3); it[:,i*C:(i+1)*C]=np.dstack([np.clip(rgb,0,1),al])
for i,s in enumerate(('spades','hearts','diamonds','clubs')):
    f=[g for g in glob.glob(S+'/vc/**/*.png',recursive=True) if f'ace_of_{s}' in g.lower()][0]; im=cv2.imread(f,-1)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    put(i,im,112)
for i,f in enumerate(('grass1','grass2')):
    im=cv2.imread(f'{S}/{f}.png',-1); hs=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); hs[...,0]=hs[...,0]*.7+46*.3; hs[...,1]=np.clip(hs[...,1]*1.05,0,255); hs[...,2]=np.clip(hs[...,2]*2.3,0,255); im[...,:3]=cv2.cvtColor(hs.astype(np.uint8),cv2.COLOR_HSV2BGR)
    h,w=im.shape[:2]; im=im[:int(h*.56)].copy(); hh=im.shape[0]; yy,xx=np.mgrid[0:hh,0:w]; edge=hh*(.80+.16*np.sqrt(np.clip(1-((xx-w/2)/(w*.42))**2,0,1)))+6*np.sin(xx*.21)+4*np.sin(xx*.53); im[...,3]=(im[...,3]*np.clip((edge-yy)/10,0,1)).astype(np.uint8)   # 위쪽 풀만 남긴 납작한 잔디 뭉치
    put(4+i,im,66)
cv2.imwrite(O+'/fx_items.webp',(np.clip(it,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
b=np.full((C,C*6,3),(150,120,90),np.float32)/255; b=b*(1-it[...,3:])+it[...,:3]*it[...,3:]; r=np.full((N*2,N*8,3),(130,90,40),np.float32)/255; r=r+(1-r)*sh[...,3:]*.6
cv2.imwrite('/tmp/iv.jpg',(np.vstack([np.pad(b,((0,0),(0,N*8-C*6),(0,0))),r])*255).astype(np.uint8))
