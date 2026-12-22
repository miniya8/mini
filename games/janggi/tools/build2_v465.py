"""시트 가공 (v4.43 도구 + v4.65 다듬기): 1248x832 4줄x6칸 초록 배경 → 240x200 칸"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
FW,FH,FEET,TARGET,CX=240,200,168,122,120
def R(s,r,a=0,b=5): return [f'{s}{r}.{c}' for c in range(a,b+1)]
def SZ(l,a,b): n=len(l); return [x+'!s%d'%int(a+(b-a)*i/max(1,n-1)) for i,x in enumerate(l)]
class Sheet:
    def __init__(s,path,refs,fx=False):
        a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32); s.H,s.W=a.shape[:2]; s.cw,s.ch=s.W/6,s.H/4
        gx=a[...,1]-np.maximum(a[...,0],a[...,2]); m=gx>190; G=np.array([np.median(a[...,i][m]) for i in range(3)],np.float32); g0=G[1]-max(G[0],G[2])
        al=np.clip(1-gx/g0,0,1); al=np.clip((al-0.09)/0.89,0,1); aa=np.maximum(al,0.06)[...,None]
        F=np.clip((a-(1-al[...,None])*G)/aa,0,255); F[...,1]=np.minimum(F[...,1],np.maximum(F[...,0],F[...,2])*1.02+2)
        w=np.clip((1-al)*2.2,0,1)*np.clip((F[...,0]-F[...,2]-25)/50,0,1)
        F[...,1]=F[...,1]*(1-w)+np.minimum(F[...,1],F[...,0]*0.78+F[...,2]*0.14)*w
        hot=np.clip((F[...,0]-F[...,2]-60)/60,0,1)*(al>=0.5); F[...,1]=F[...,1]*(1-hot)+np.minimum(F[...,1],F[...,0]*0.9+10)*hot
        s.im=np.dstack([F,al*255]).astype(np.uint8)
        pr=ndi.uniform_filter1d((al>0.3).mean(1),5); s.ry=[0]
        for i in (1,2,3): m0=round(i*s.ch); lo=m0-30; seg=pr[lo:m0+76]+np.abs(np.arange(106)-30)*2e-4; s.ry.append(lo+int(np.argmin(seg)) if pr[m0]>0.004 else m0)
        s.ry.append(s.H); s.br={}; hs=[];bs=[];cs=[]
        if fx: return
        for r in refs:
            b=s.bb(s.cell(*r)); hs.append(b[3]-b[1]); bs.append(b[3]); s.br[r[0]]=b[3]; cs.append((b[0]+b[2])/2)
        s.h,s.b,s.c=np.median(hs),np.median(bs),np.median(cs)
    def cell(s,r,c,unit=True):
        x0,x1=round(c*s.cw),round((c+1)*s.cw); Y0=round(r*s.ch)-80; im=np.zeros((round(s.ch)+160,x1-x0,4),np.uint8); y0,y1=s.ry[r],s.ry[r+1]
        im[max(0,y0-Y0):y1-Y0]=s.im[max(y0,Y0):y1,x0:x1]; A=im[...,3].astype(np.float32)
        lab,n=ndi.label(A>26)
        if n:
            sz=ndi.sum(A>26,lab,range(1,n+1)); keep=np.zeros(n+1,bool); keep[1:]=sz>=16; h,w=A.shape; big=sz.max()
            for i,o in enumerate(ndi.find_objects(lab),1):
                y,x=o; edge=x.start<=1 or x.stop>=w-1 or y.start<=y0-Y0+1 or y.stop>=y1-Y0-1
                if unit and edge and sz[i-1]<big*0.06 and (x.stop-x.start<w*0.3) and (y.stop-y.start)<h*0.3: keep[i]=False
                if unit and edge and x.stop-x.start<=7: keep[i]=False   # 옆 칸 물줄기가 남긴 세로 실선
                if (y.stop-y.start)<=5 and (x.stop-x.start)>w*0.15: keep[i]=False
            A*=ndi.binary_dilation(keep[lab],iterations=1)
        for side in (0,1):
            col=A[:,-2] if side else A[:,1]
            if (col>120).sum()>4:
                k=int(w*0.13); ramp=np.linspace(0,1,k)**0.8
                if side: A[:,-k:]*=ramp[::-1]
                else: A[:,:k]*=ramp
        im[...,3]=A.astype(np.uint8); return im
    @staticmethod
    def bb(im):
        ys,xs=np.where(im[...,3]>140); return (xs.min(),ys.min(),xs.max(),ys.max()) if len(ys) else None
def prs(im,size):   # 투명 가장자리에 검은 때가 끼지 않게 (색에 투명도를 곱해서 줄임)
    a=np.asarray(im).astype(np.float32); a[...,:3]*=a[...,3:]/255
    ch=[Image.fromarray(a[...,i]).resize(size,Image.LANCZOS) for i in range(4)]; b=np.dstack([np.asarray(c) for c in ch]); al=np.clip(b[...,3:],0,255)
    b[...,:3]=np.where(al>0.5,b[...,:3]/np.maximum(al,0.5)*255,0); b[...,3:]=al; return Image.fromarray(np.clip(b,0,255).astype(np.uint8),'RGBA')
def bright(im):   # 물보라·거품이 초록 제거 뒤 칙칙해지는 것: 어두운 회색만 맑은 색으로 올림
    a=np.asarray(im).astype(np.float32); L=a[...,:3].max(-1,keepdims=True); mn=a[...,:3].min(-1,keepdims=True); grey=np.clip(1-(L-mn)/np.maximum(L,1)*2.2,0,1); k=1+(np.clip(225/np.maximum(L,40),1,2.6)-1)*grey
    a[...,:3]=np.clip(a[...,:3]*k,0,255); return Image.fromarray(a.astype(np.uint8),'RGBA')
def frame(sh,spec,kind,z=1):
    s0,*mods=spec.split('!'); S=sh[s0[0]]; r,c=map(int,s0[1:].split('.')); M={m[0]:float(m[1:] or 1) for m in mods}
    im=Image.fromarray(S.cell(r,c,kind=='unit'))
    if kind!='unit':
        bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); im=im.crop(bb); t=M.get('s',185 if kind.startswith('boom') else 105); sc=min(t/max(im.size),(FW-6)/im.width,(FH-6)/im.height)
        im=bright(prs(im,(max(1,int(im.width*sc)),max(1,int(im.height*sc))))); F=Image.new('RGBA',(FW,FH)); F.paste(im,((FW-im.width)//2,(FH-im.height)//2)); return F
    sc=TARGET/S.h*z*M.get('z',1); im=prs(im,(round(im.width*sc),round(im.height*sc)))
    F=Image.new('RGBA',(FW,FH)); F.paste(im,(round(CX-S.c*sc+M.get('x',0)),round(FEET-S.br.get(r,S.b)*sc-M.get('u',0))))
    if 'k' in M: F=F.rotate(-M['k'],resample=Image.BICUBIC,center=(CX,FEET))
    return F
