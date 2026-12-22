# v4.73 왕 큰 그림(2배 시트 + 서 있는 그림), 기본 스킨 시트, 작은 장기판 화질 올리기. 쓰는 법: hd_v473.py [kings|warlord|boards] 몫 전체
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sr import *; import sr,cv2; from PIL import Image
G='/home/claude/proj/'; o=ort.SessionOptions(); o.intra_op_num_threads=1; build('/tmp/realesr-general-x4v3.pth','/tmp/photo.onnx') if not os.path.exists('/tmp/photo.onnx') else 0
sr.S['photo']=ort.InferenceSession('/tmp/photo.onnx',o,providers=['CPUExecutionProvider'])
def up(fr,er=0):   # 투명 그림 4배 (er: 하얀 테두리 두께만큼 안쪽 색으로 덮음)
    a=fr[...,3]; ys,xs=np.where(a>8)
    if not len(ys): return np.zeros((fr.shape[0]*4,fr.shape[1]*4,4),np.uint8)
    y0,y1,x0,x1=max(0,ys.min()-4),min(a.shape[0],ys.max()+5),max(0,xs.min()-4),min(a.shape[1],xs.max()+5); c=fr[y0:y1,x0:x1].copy()
    if er:
        A=c[...,3]; inn=cv2.erode((A>150).astype(np.uint8),np.ones((3,3),np.uint8)); lum=c[...,:3].min(2); bad=(inn==0)&(lum>120); s=cv2.blur((c[...,:3]*inn[...,None]).astype(np.float32),(5,5)); b=cv2.blur(inn.astype(np.float32),(5,5)); m=bad&(b>.02); c[m,:3]=(s[m]/b[m][:,None]).clip(0,255); A2=A.copy(); A2[bad&(A<150)]=0; c[...,3]=A2
    r=np.zeros((fr.shape[0]*4,fr.shape[1]*4,4),np.uint8); r[y0*4:y1*4,x0*4:x1*4]=up4a(c,'photo'); return r
def down(x,w,h): # 곱한 알파로 줄이기
    f=x.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA); a=f[...,3:]; f[...,:3]=np.where(a>0,f[...,:3]*255/np.maximum(a,1e-3),0); return f.clip(0,255).astype(np.uint8)
mode,i,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
if mode=='kings':
    K={}
    for k in json.load(open('/tmp/kings.json')): K.setdefault(k['sheet'],k)
    M={}; os.makedirs(G+'assets/images/kings/hd',exist_ok=True)
    for q,(sh,k) in enumerate(sorted(K.items())):
        if q%n!=i: continue
        nm=sh.replace('assets/images/','').replace('.webp','').replace('/','_'); im=np.array(Image.open(G+sh).convert('RGBA')); fw,fh=k['fw'],k['fh']; A=k['anims']
        def cell(an,f): a=A[an]; c=a['map'][f] if a.get('map') else f; return im[a['row']*fh:(a['row']+1)*fh,c*fw:(c+1)*fw]
        S=480 if fw==240 else 420; H=S*fh//fw; er=1 if 'warlord' in sh else 0; rows=[('still',[k['thumb']])]+[(an,[[an,f] for f in range(A[an]['n'])]) for an in ('dance','attack','taunt') if an in A]; nc=max(len(r[1]) for r in rows); o=np.zeros((H*len(rows),S*nc,4),np.uint8); seen={}
        for y,(an,fs) in enumerate(rows):
            for x,(a,f) in enumerate(fs):
                c=cell(a,f); key=c.tobytes(); 
                if key not in seen: seen[key]=down(up(c,er),S,H)
                o[y*H:(y+1)*H,x*S:(x+1)*S]=seen[key]
        Image.fromarray(o).save(G+f'assets/images/kings/hd/{nm}.webp',quality=80,method=4,alpha_quality=88); Image.fromarray(o[:H,:S]).save(G+f'assets/images/kings/hd/{nm}_s.webp',quality=86,method=6)
        json.dump({nm:{'w':S,'h':H,'r':[[an,len(fs)] for an,fs in rows]}},open(f'/tmp/hd_{nm}.json','w')); print(nm,o.shape,os.path.getsize(G+f'assets/images/kings/hd/{nm}.webp'),flush=True)
if mode=='warlord':
    import glob
    L=sorted(glob.glob(G+'assets/images/pieces/warlord/*.webp')+glob.glob(G+'assets/images/kings/warlord/*_K.webp'))
    for q,f in enumerate(L):
        if q%n!=i: continue
        im=np.array(Image.open(f).convert('RGBA')); 
        if im.shape[1]!=1120: print('건너뜀',f,im.shape); continue
        o=np.zeros((im.shape[0]*2,im.shape[1]*2,4),np.uint8)
        for y in range(0,im.shape[0],140):
            for x in range(0,1120,140): o[y*2:y*2+280,x*2:x*2+280]=down(up(im[y:y+140,x:x+140],1),280,280)
        Image.fromarray(o).save(f.replace('.webp','.new'),format='WEBP',quality=84,method=5); print(f,o.shape,os.path.getsize(f.replace('.webp','.new')),flush=True)
if mode=='boards':
    import glob
    for q,f in enumerate(sorted(glob.glob(G+'assets/images/boards/*.webp'))):
        if q%n!=i: continue
        im=np.array(Image.open(f).convert('RGB'))
        if im.shape[1]>800: continue
        r=(up4(im.astype(np.float32)/255,'photo')*255).astype(np.uint8); r=cv2.resize(r,(im.shape[1]*2,im.shape[0]*2),interpolation=cv2.INTER_AREA); l=np.array(Image.fromarray(im).resize((im.shape[1]*2,im.shape[0]*2),Image.LANCZOS)); r=cv2.addWeighted(r,.82,l,.18,0); Image.fromarray(r).save(f.replace('.webp','.new'),format='WEBP',quality=86,method=6); print(f,r.shape,os.path.getsize(f.replace('.webp','.new')),flush=True)
