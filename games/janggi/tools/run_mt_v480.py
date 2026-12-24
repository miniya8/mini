"""유성 각성 이웃들 가공 (v4.80): 기물마다 A 기본·B 기술·C 변신·D 위기+각성 3줄·E 각성 기본·F 각성 기술·G 이펙트
 → 평소 시트(meteor) + 각성 시트(meteorw). build2_v465.py 를 build2 로 씀
 - 옆 칸으로 뻗은 검·창 끝은 덩어리째 가져옴(칸 경계에서 안 잘림), 배율·발 높이는 기물마다 한 값
 - 각성 변신(그림 없음)은 장기알 금 가기 + 유성 폭발 + D 시트 마지막 줄로 새로 짬, 각성 쓰러짐은 힘이 풀려 평소 모습으로"""
import sys,json,os; sys.path.insert(0,'/home/claude/tools')
import build2; from build2 import *
from PIL import ImageDraw,ImageFilter
from meas import O,IDX
HB=dict(K=188,R=183,C=181,H=191,E=187,A=181,P=184); ZZ=dict(R=1.03,H=1.04)
COL=dict(K=(255,150,40),R=(255,92,30),C=(255,90,220),H=(90,200,255),E=(120,130,255),A=(255,50,60),P=(80,190,255))
class S3(Sheet):
    def __init__(s,path,h,fx,t,k):
        s.t,s.k=t,k
        super().__init__(path,None,True); s.fx=fx; s.h=h; s.c=103; s.b=202; s.warm(); s.sep()
        if not fx:
            for r in range(4):
                v=[b[3]-80 for b in (s.bb(s.cell(r,c)) for c in range(6)) if b and 195<=b[3]-80<=208]; s.br[r]=80+(np.median(v) if v else 202)
    def warm(s):   # 초록 배경에 섞여 물든 빛을 기물의 원래 빛깔로 되돌림
        a=s.im.astype(np.float32); t,k=s.t,s.k; H4=s.H//4; aw=np.zeros(a.shape[:2],bool)
        if k in 'DEF': aw[:]=True
        if k=='G': aw[H4*(1 if t in 'KR' else 2):]=True
        r,g,b,al=[a[...,i].copy() for i in range(4)]; L=np.maximum(np.maximum(r,g),1); hot=np.clip((r-b-20)/40,0,1)*np.clip(((1.12 if s.fx else .98)-al/255)/.2,0,1)*np.clip((g/np.maximum(r,1)-.4)/.2,0,1)
        hot*=np.clip((.74-b/np.maximum(r,1))/.2,0,1)
        gr=np.where(aw,dict(K=.62,R=.50,A=.20).get(t,.66),.66); q=255/L; na=al*np.clip(L/255*1.12,0,1)
        W=hot*(~aw|np.isin(t,list('KRA'))); 
        for i,v in enumerate((np.clip(np.maximum(r,g)*q,0,255),np.clip(np.maximum(r,g)*q*gr,0,255),np.clip(b*q*np.where(aw&(t=='A'),.35,1),0,255),na)): a[...,i]=a[...,i]*(1-W)+v*W
        if t=='C':
            w=aw*np.clip(((1.15 if s.fx else .97)-al/255)/.22,0,1)*np.clip((L-50)/60,0,1); m=np.minimum(255,L*1.25); wh=np.clip((np.minimum(np.minimum(r,g),b)-170)/60,0,1)
            for i,v in enumerate((m,m*(.42+.55*wh),m*.92)): a[...,i]=a[...,i]*(1-w)+v*w
        if t in 'HPE':
            w=aw*np.clip((np.maximum(g,b)-r-12)/40,0,1); B=np.clip(np.maximum(b,g*1.28),0,255); G=np.minimum(g,B*(.66 if t=='E' else .8)); Rr=np.maximum(r,G*.72) if t=='E' else r
            for i,v in enumerate((Rr,G,B)): a[...,i]=a[...,i]*(1-w)+v*w
        s.im=np.clip(a,0,255).astype(np.uint8)
    def sep(s):
        A=s.im[...,3]>26; s.lab,n=ndi.label(A); s.box=ndi.find_objects(s.lab); s.sz=ndi.sum(A,s.lab,range(1,n+1)) if n else []; s.cm=ndi.center_of_mass(A,s.lab,range(1,n+1)) if n else []
    def cell(s,r,c,unit=True):   # 이 칸에 중심이 있는 덩어리만, 칸 밖으로 60px 까지
        M=60; x0=round(c*s.cw)-M; x1=round((c+1)*s.cw)+M; y0,y1=round(r*s.ch)-80,round((r+1)*s.ch)+80; H,W=s.lab.shape
        keep=np.zeros(len(s.box)+1,bool); cut=False; big=0
        for i,o in enumerate(s.box,1):
            cy,cx=s.cm[i-1]
            if s.sz[i-1]<14: continue
            wide=o[1].stop-o[1].start>s.cw*1.42; tall=o[0].stop-o[0].start>s.ch*1.3
            inside=int(cx//s.cw)==c and int(cy//s.ch)==r
            if wide or tall:
                if o[1].start<(c+1)*s.cw-20 and o[1].stop>c*s.cw+20 and o[0].start<(r+1)*s.ch-30 and o[0].stop>r*s.ch+30: keep[i]=True; cut=True
                continue
            if inside:
                if (o[0].stop-o[0].start)<=5 and (o[1].stop-o[1].start)>s.cw*.15: continue
                keep[i]=True
        X0,X1,Y0,Y1=max(0,x0),min(W,x1),max(0,y0),min(H,y1); im=np.zeros((y1-y0,x1-x0,4),np.uint8); sub=s.im[Y0:Y1,X0:X1].copy()
        k=ndi.binary_dilation(keep[s.lab[Y0:Y1,X0:X1]],iterations=3)&((s.lab[Y0:Y1,X0:X1]==0)|keep[s.lab[Y0:Y1,X0:X1]]); A=sub[...,3]*k
        if s.fx: k=ndi.binary_dilation(keep[s.lab[Y0:Y1,X0:X1]],iterations=9)&((s.lab[Y0:Y1,X0:X1]==0)|keep[s.lab[Y0:Y1,X0:X1]]); A=sub[...,3]*k
        sub[...,3]=A; im[Y0-y0:Y1-y0,X0-x0:X1-x0]=sub
        if cut or s.fx:
            ramp=np.zeros(x1-x0,np.float32); n=26; ramp[M:-M]=1
            if not s.fx: ramp[M:M+n]=np.linspace(0,1,n); ramp[-M-n:-M]=np.linspace(1,0,n)
            else: ramp[M-10:M]=np.linspace(0,1,10); ramp[-M:-M+10]=np.linspace(1,0,10)
            im[...,3]=(im[...,3]*ramp[None]).astype(np.uint8)
        edge=[c==0 and (im[M:-M,M+1,3]>120).sum()>3, c==5 and (im[:,-M-2,3]>120).sum()>3]   # 원본 그림 끝에서 잘린 것은 흐리게
        if edge[0]: im[:,M:M+16,3]=(im[:,M:M+16,3]*np.linspace(0,1,16)).astype(np.uint8)
        if edge[1]: im[:,-M-16:-M,3]=(im[:,-M-16:-M,3]*np.linspace(1,0,16)).astype(np.uint8)
        return im
def fr(sh,t,q,kind):
    s0,*mods=q.split('!'); S=sh[s0[0]]; r,c=map(int,s0[1:].split('.')); M={m[0]:float(m[1:] or 1) for m in mods}; im=Image.fromarray(S.cell(r,c,kind=='unit'))
    if kind!='unit':
        bb=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); im=im.crop(bb); z=M.get('s',150); sc=min(z/max(im.size),(FW-6)/im.width,(FH-6)/im.height)
        im=bright(prs(im,(max(1,int(im.width*sc)),max(1,int(im.height*sc))))); F=Image.new('RGBA',(FW,FH)); F.paste(im,((FW-im.width)//2,(FH-im.height)//2))
        if kind.startswith('boom') and (t in 'CHEP' or (t=='K' and r!=1)) and not (t=='P' and r in(1,3)):   # 칸에 꽉 차서 네모나게 잘린 폭발을 둥글게
            a=np.asarray(F).astype(np.float32).copy(); Y,X=np.mgrid[:FH,:FW]; q=np.hypot((X-FW/2)/(im.width/2+1),(Y-FH/2)/(im.height/2+1)); a[...,3]*=np.clip((1.1-q)/.34,0,1)**.8; F=Image.fromarray(a.astype(np.uint8),'RGBA')
        return F
    sc=TARGET/S.h*ZZ.get(t,1)*M.get('z',1); im=prs(im,(round(im.width*sc),round(im.height*sc))); cx=S.c+60
    if 'm' in M: im=im.transpose(Image.FLIP_LEFT_RIGHT); cx=S.cw+120-cx
    F=Image.new('RGBA',(FW,FH)); F.paste(im,(round(CX-cx*sc+M.get('x',0)),round(FEET-S.br.get(r,282)*sc-M.get('u',0))))
    if q.startswith('D2.3'): F=soft(F)
    if 'k' in M: F=F.rotate(-M['k'],resample=Image.BICUBIC,center=(CX,FEET))
    return F
def soft(F):   # 네모나게 잘린 후광을 둥글게
    a=np.asarray(F).astype(np.float32).copy(); Y,X=np.mgrid[:FH,:FW]; r=np.hypot((X-CX)/72,(Y-104)/72); hz=np.clip((235-a[...,3])/70,0,1); a[...,3]*=1-hz*np.clip((r-.62)/.36,0,1); a[...,3]*=np.clip((1.32-r)/.16,0,1); cool=np.clip((a[...,2]-a[...,0]-50)/50,0,1)*np.clip((a[...,1]-70)/50,0,1); a[...,3]*=1-cool*np.clip((r-.6)/.34,0,1); return Image.fromarray(a.astype(np.uint8),'RGBA')
def over(*L):
    F=Image.new('RGBA',(FW,FH))
    for x in L: F.alpha_composite(x)
    return F
def fade(F,k): a=F.getchannel('A').point(lambda v:int(v*k)); F=F.copy(); F.putalpha(a); return F
def crack(tok,col,lv,seed):   # 장기알이 숯빛으로 식으며 유성 빛 금이 감
    a=np.asarray(tok).astype(np.float32); L=a[...,:3].mean(-1,keepdims=True); dark=np.concatenate([L*.34+10,L*.28+8,L*.34+20],-1); a[...,:3]=a[...,:3]*(1-lv*.85)+dark*lv*.85; T=Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
    S=4; rg=np.random.default_rng(seed); ln=Image.new('L',(FW*S,FH*S)); d=ImageDraw.Draw(ln); bb=tok.getchannel('A').getbbox(); cx,cy,R=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2,(bb[2]-bb[0])/2
    for i in range(9):
        an=i/9*6.283+rg.uniform(-.2,.2); x,y=cx,cy; n=6; p=[(x*S,y*S)]
        for j in range(1,n+1):
            if j/n>.45+lv*.6: break
            r=R*j/n*.98; q=an+rg.uniform(-.26,.26); p.append(((cx+np.cos(q)*r)*S,(cy+np.sin(q)*r)*S))
            if j in(3,4) and rg.random()<.6: d.line([p[-1],((cx+np.cos(q+.5)*r*1.25)*S,(cy+np.sin(q+.5)*r*1.25)*S)],fill=255,width=int(S*1.3))
        d.line(p,fill=255,width=int(S*(1.6+lv*1.4)),joint='curve')
    ln=ln.resize((FW,FH),Image.LANCZOS); m=np.minimum(np.asarray(ln),255).astype(np.float32); gl=np.asarray(Image.fromarray(m.astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)*2.2
    al=np.clip(gl*.8*lv+0,0,220); G=np.dstack([np.full_like(m,c) for c in col]+[al]); C=np.dstack([np.full_like(m,min(255,c+150)) for c in col]+[m])
    return over(T,Image.fromarray(np.clip(G,0,255).astype(np.uint8),'RGBA'),Image.fromarray(np.clip(C,0,255).astype(np.uint8),'RGBA'))
def specs(t):
    far=t in 'CHE'; sp='ranged' if far else 'ult'
    b=dict(transform=['C0.0']+R('C',0,1)+R('C',1),move=R('A',1),attack=R('A',2)+R('A',3,0,4),hit=R('B',2,0,3),death=R('B',3,0,4)); b[sp]=R('B',0)+R('B',1); b.update(dance=R('C',2),taunt=R('C',3,0,4),crisis=R('D',0,0,4))
    w=dict(transform='W',move=R('E',1),attack=R('E',2)+R('E',3,0,4),hit=R('F',2,0,3),death='D'); w[sp]=R('F',0)+R('F',1); w.update(dance=R('F',3,0,4),awake=R('D',1)+R('D',2)+R('D',3,0,4),bidle=R('E',0,0,4))
    if far: b.update(proj=SZ(R('G',0,0,4),88,125),boom=SZ(R('G',1,0,4),90,175)); w.update(proj=SZ(R('G',2,0,4),100,150),boom=SZ(R('G',3,0,4),105,190))
    elif t in 'KR': b.update(boom=SZ(R('G',0,0,4),70,175)); w.update(boom3=SZ(R('G',1,0,4),90,180),boom=SZ(R('G',2,0,4),100,190),trail=SZ(R('G',3,0,4),110,188))
    else: b.update(boom=SZ(R('G',0,0,4),80,170),boom3=SZ(R('G',1,0,4),90,170)); w.update(boom=SZ(R('G',2,0,4),95,190),boom3=SZ(R('G',3,0,4),95,185))
    return b,w
OV=json.load(open('ov.json')) if os.path.exists('ov.json') else {}
OUT='/home/claude/mini/games/janggi/assets/images/pieces/'
AL={'KR':{'meteor':{'boom2':'boom','boom3':'boom'},'meteorw':{'boom2':'boom'}},'AP':{'meteor':{'boom2':'boom3'},'meteorw':{'boom2':'boom','trail':'boom3'}},'CHE':{'meteor':{'boom2':'boom'},'meteorw':{'boom2':'boom','proj2':'proj'}}}
if __name__=='__main__':
    man={}
    for t in 'KRCHEAP':
        if sys.argv[1:] and t not in sys.argv[1]: continue
        sh={k:S3('/home/claude/sk/raw/'+O[i],HB[t],k=='G',t,k) for k,i in IDX[t].items()}; U=lambda q:fr(sh,t,q,'unit'); tok=U('C0.0'); _b=tok.getchannel('A').getbbox(); _c=tok.crop(_b); _z=78/max(_c.size); _c=_c.resize((round(_c.width*_z),round(_c.height*_z)),Image.LANCZOS); tok=Image.new('RGBA',(FW,FH)); tok.paste(_c,(CX-_c.width//2,102-_c.height//2)); bst=[fr(sh,t,f'G{3 if t in "CHE" else 2}.{i}!s{z}','boom') for i,z in ((0,110),(1,150),(2,190),(3,190),(4,190))]
        for nm,sp in zip(('meteor','meteorw'),specs(t)):
            sp.update(OV.get(nm,{}).get(t,{})); rows=[]
            for a,l in sp.items():
                if l=='W':
                    e=OV.get('W',{}).get(t,['D3.0','D3.1','D3.2','D3.3','D3.4']); F=[tok,crack(tok,COL[t],.45,3),crack(tok,COL[t],1,3),over(fade(crack(tok,COL[t],1,3),.5),bst[1]),over(U(e[0]),fade(bst[2],.85)),over(U(e[0]),fade(bst[3],.8)),over(U(e[1]),fade(bst[4],.7))]+[U(q) for q in e[2:]]
                elif l=='D': F=[U('F2.2'),over(U('B3.0'),fade(bst[3],.75)),over(U('B3.1'),fade(bst[4],.6)),U('B3.2'),U('B3.3'),U('B3.4')]
                else: F=[fr(sh,t,q,a if a.startswith(('proj','boom','trail')) else 'unit') for q in l]
                rows.append((a,F))
            m={};use=[]
            for a,F in rows:
                for j,f in enumerate(F):
                    A=np.asarray(f)[...,3]; e=max((A[:,0]>120).sum(),(A[:,-1]>120).sum(),(A[0]>120).sum(),(A[-1]>120).sum())
                    if e>4: print('  끝에 닿음',nm,t,a,j,e)
                slot=next((i for i,u in enumerate(use) if len(F)<=6 and len(u)==6),None) if len(F)<=6 else None
                if slot is not None: m[a]={'row':slot,'n':len(F),'map':list(range(6,6+len(F)))}; use[slot]=use[slot]+F+[None]*(6-len(F))
                else:
                    K=max(12,len(F)); 
                    if len(F)>12:   # 긴 각성 줄은 두 줄 폭 대신 칸을 골라 12칸으로
                        ix=np.linspace(0,len(F)-1,12).round().astype(int); F=[F[i] for i in ix]
                    m[a]={'row':len(use),'n':len(F)}; use.append(F+[None]*(6-len(F)) if len(F)<=6 else F)
            n=len([1 for _ in m]); T=m['transform']['n']; m['revert']={'row':m['transform']['row'],'n':T,'map':list(range(T))[::-1]}
            if 'awake' in m: m['calm']={'row':m['awake']['row'],'n':12,'map':list(range(12))[::-1]}
            for g,al in AL.items():
                if t in g:
                    for k,v in al[nm].items(): m[k]=m[v]
            if nm=='meteorw': m['taunt']=m['dance']
            S=Image.new('RGBA',(12*FW,len(use)*FH))
            for i,F in enumerate(use):
                for j,f in enumerate(F):
                    if f is not None: S.paste(f,(j*FW,i*FH))
            d=OUT+nm; os.makedirs(d,exist_ok=True); S.save(f'{d}/cho_{t}.webp',quality=80,alpha_quality=88,method=5)
            bg=Image.new('RGBA',S.size,(72,66,96,255)); bg.alpha_composite(S); bg.convert('RGB').resize((S.width//2+1,S.height//2),Image.LANCZOS).save(f'c_{nm}_{t}.jpg',quality=86)
            man.setdefault(nm,{})['cho_'+t]={'file':'cho_'+t,'anims':m,'tokenFrames':{'transform':[0],'revert':[0]}}; print(nm,t,S.size,os.path.getsize(f'{d}/cho_{t}.webp')//1000,flush=True)
    p='man.json'; old=json.load(open(p)) if os.path.exists(p) else {}
    for k,v in man.items(): old.setdefault(k,{}).update(v)
    json.dump(old,open(p,'w'))
