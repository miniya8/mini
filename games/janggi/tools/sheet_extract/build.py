"""추출한 프레임 → 게임용 표준 시트(행: 변신/이동/공격/피격/사망/복귀/원거리/투사체) + 매니페스트"""
import pickle, json, os, numpy as np
from PIL import Image
FW, FH = 240, 200          # 프레임 칸 크기 (v2.4: 200x150 → 240x200, 큰 이펙트가 잘리지 않게)
BASE = 151                 # 캐릭터 발 위치(y) — 칸 가운데에서 51px 아래 (예전과 같은 비율)
CHAR_H = 92                # 이동 프레임 캐릭터 평균 키
TOK = 66                   # 장기알 지름
ORDER = ['transform','move','attack','hit','death','revert','ranged','proj','dance']
OUT='/home/claude/mini-janggi/assets/images/pieces'

def pil(f): return Image.fromarray(f['img'])
def centroid_x(a):
    m=a[...,3]>180
    if m.sum()<10: m=a[...,3]>40
    ys,xs=np.where(m); return xs.mean() if len(xs) else a.shape[1]/2
def place(canvas, img, mode, k, fit=False):
    w,h=img.size
    if fit:   # 칸을 넘으면 그 프레임만 줄여서 맞춤 (변신·사망 같은 이펙트 프레임)
        if mode=='center': k=min(k,(FW-4)/w,(FH-4)/h)
        else:
            cx=centroid_x(np.array(img)); k=min(k,(BASE-2)/h,(FW/2-2)/max(cx,w-cx,1))
    nw,nh=max(1,round(w*k)),max(1,round(h*k))
    im=img.resize((nw,nh),Image.LANCZOS)
    a=np.array(im)
    if mode=='center': x=FW/2-nw/2; y=FH/2-nh/2
    else:
        cx=centroid_x(a)*1.0
        x=FW/2-cx; y=BASE-nh
    canvas.alpha_composite(im,(int(round(x)),int(round(y)))) if 0<=x and 0<=y and x+nw<=FW and y+nh<=FH else paste_clip(canvas,im,int(round(x)),int(round(y)))
def paste_clip(canvas, im, x, y):
    sx,sy=max(0,-x),max(0,-y); x2,y2=max(0,x),max(0,y)
    w=min(im.width-sx, FW-x2); h=min(im.height-sy, FH-y2)
    if w<=0 or h<=0: return
    canvas.alpha_composite(im.crop((sx,sy,sx+w,sy+h)),(x2,y2))

RAMP=np.minimum(1,np.minimum.outer(np.minimum(np.arange(FH),np.arange(FH)[::-1]),np.minimum(np.arange(FW),np.arange(FW)[::-1]))/12.0)
def feather(cv):
    """칸 가장자리 12px은 부드럽게 사라지게 — 잘린 곳이 곧은 줄로 보이지 않음"""
    a=np.array(cv); a[...,3]=(a[...,3]*RAMP).astype(np.uint8); return Image.fromarray(a)

from scipy import ndimage as _nd
def _runs1(v):
    d=np.diff(np.concatenate([[0],v.astype(np.int8),[0]])); return zip(np.where(d==1)[0],np.where(d==-1)[0])
def tidy(f, dewhite=False):
    """프레임 다듬기: 양옆이 빈 세로 잔선, 흩어진 작은 점, (선택) 흰 테두리 얼룩 제거"""
    a=f['img'].copy(); A=a[...,3]>30; px=a[...,:3].astype(int); sat=px.max(2)-px.min(2); val=px.max(2)
    if dewhite:
        a[(sat<34)&(val>165)&(a[...,3]<235)]=0
        wh=(sat<42)&(val>178)
        for _ in range(4):   # 바깥쪽부터 흰 테두리를 한 겹씩 벗김
            A=a[...,3]>30; edge=A&~_nd.binary_erosion(A,structure=np.ones((3,3)))
            k=edge&wh
            if not k.any(): break
            a[k]=0
        A=a[...,3]>30
    H,W=A.shape; g=5 if dewhite else 3; P=np.pad(A,g)
    lf=P[g:H+g,0:W]|P[g:H+g,1:W+1]; rt=P[g:H+g,2*g-1:W+2*g-1]|P[g:H+g,2*g:W+2*g]
    vm=A&~lf&~rt&(sat<60)
    kill=np.zeros_like(A)
    for x in range(W):
        for s0,e0 in _runs1(vm[:,x]):
            if e0-s0>=max(24,H*0.22): kill[s0:e0,x]=True
    kill=_nd.binary_dilation(kill,structure=np.ones((3,3)))&(sat<60)
    a[kill]=0
    m=a[...,3]>30; lab,n=_nd.label(m,structure=np.ones((3,3)))
    if n>1:
        area=_nd.sum(m,lab,range(1,n+1)); big=area.max()
        small=[k+1 for k in range(n) if area[k]<(14 if dewhite else 6)]
        if small: a[np.isin(lab,small)]=0
    ys,xs=np.where(a[...,3]>20)
    if not len(ys): return f
    return dict(f,img=a[ys.min():ys.max()+1,xs.min():xs.max()+1].copy())

def build(name, phases, tok_tr=1, plain_token=None, proj=None, out_dir='x', file='x', tok_mult=1.0, dewhite=False, norm_tr=False):
    ph={k:[tidy(f,dewhite) for f in v if f] for k,v in phases.items() if v}
    def rh(f):
        m=(f['img'][...,3]>160).sum(1)>=3
        ys=np.where(m)[0]
        return (ys.max()-ys.min()+1) if len(ys) else f['img'].shape[0]
    def rw(f):
        m=(f['img'][...,3]>160).sum(0)>=3
        xs=np.where(m)[0]
        return (xs.max()-xs.min()+1) if len(xs) else f['img'].shape[1]
    mv=[rh(f) for f in ph.get('move',[])]
    sc=CHAR_H/np.median(mv)
    tk=plain_token or ph['revert'][-1]
    st=TOK*tok_mult/max(rh(tk),rw(tk))
    rows=[]
    anims={}
    for p in ORDER:
        frs=ph.get(p)
        if not frs: continue
        cells=[]
        for j,f in enumerate(frs):
            cv=Image.new('RGBA',(FW,FH),(0,0,0,0))
            if p=='proj':
                im=pil(f); k=min(sc, (FW-4)/im.width)
                place(cv,im,'center',k)
            elif (p=='transform' and j<tok_tr) or p=='revert':
                place(cv,pil(f),'center',st if (p=='revert' or j<tok_tr) else sc,fit=True)
            else:
                k=sc
                if norm_tr and p=='transform': k=min(sc, CHAR_H*1.12/max(1,rh(f)))   # 시트에서 더 크게 그려진 변신 프레임은 평소 키로
                place(cv,pil(f),'bottom',k,fit=p in ('transform','death'))
            cells.append(feather(cv))
        anims[p]={'row':len(rows),'n':len(cells)}
        rows.append(cells)
    cols=max(len(r) for r in rows)
    sheet=Image.new('RGBA',(cols*FW,len(rows)*FH),(0,0,0,0))
    for r,cells in enumerate(rows):
        for c,cv in enumerate(cells): sheet.alpha_composite(cv,(c*FW,r*FH))
    os.makedirs(f'{OUT}/{out_dir}',exist_ok=True)
    sheet.save(f'{OUT}/{out_dir}/{file}.webp',quality=86,alpha_quality=90,method=6)
    nrev=anims['revert']['n']
    tf={'transform':list(range(tok_tr)),'revert':[nrev-1]}
    return {'file':file,'anims':anims,'tokenFrames':tf}
