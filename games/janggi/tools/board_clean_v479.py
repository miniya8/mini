# v4.79 장기판 그림 속 옛 격자 흔적 지우기 (LaMa 복원 모델)
import sys,json,cv2,numpy as np,torch
T='/home/claude/mini/games/janggi/assets/images/boards/'
torch.set_num_threads(2)
net=torch.jit.load('/home/claude/lama/big-lama.pt',map_location='cpu').eval()
B={b['id']:b for b in json.load(open('<작업폴더>/b.json'))}
#      선 반폭, 점 반지름, X 반폭
CF={'dragon-wood':(6,20,8),'sakura-valley':(6,19,8),'cyber-holo':(9,20,12),'stone-dragon':(8,22,12),'spring-garden':(7,20,9),
 'steampunk':(17,24,14),'heaven-palace':(6,20,9),'moon-sakura':(8,20,9),'neon-dragon':(15,24,18),'fire-dragon':(12,20,17),'ocean-palace':(6,20,16),'fairy-forest':(8,20,17)}
def lama(im,m):
    h,w=m.shape;H=(h+7)//8*8;W=(w+7)//8*8
    a=cv2.copyMakeBorder(im,0,H-h,0,W-w,cv2.BORDER_REFLECT);k=cv2.copyMakeBorder(m,0,H-h,0,W-w,cv2.BORDER_REFLECT)
    x=torch.from_numpy(a[...,::-1].copy()).permute(2,0,1)[None].float()/255;y=torch.from_numpy((k>0).astype('f4'))[None,None]
    with torch.no_grad():o=net(x,y)[0].permute(1,2,0).numpy()
    o=np.clip(o*255,0,255).astype('u1')[:h,:w,::-1]
    s=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),'u1')),(0,0),1.6).astype('f4')[...,None]/255
    return (o*s+im*(1-s)).round().astype('u1')
if __name__=='__main__':
  for n in (sys.argv[1:] or CF):
    im=cv2.imread(f'<작업폴더>/orig/{n}.webp');h,w=im.shape[:2];g=B[n]['grid'];k=w/g['w'];xs=[int(v*k) for v in g['xs']];ys=[int(v*k) for v in g['ys']]
    a,r,d=CF[n];m=np.zeros((h,w),'u1')
    for x in xs:cv2.line(m,(x,ys[0]-12),(x,ys[-1]+12),255,a*2)
    for y in ys:cv2.line(m,(xs[0]-12,y),(xs[-1]+12,y),255,a*2)
    for x in xs:
        for y in ys:cv2.circle(m,(x,y),r,255,-1)
    for y0,y1 in((0,2),(7,9)):
        cv2.line(m,(xs[3],ys[y0]),(xs[5],ys[y1]),255,d*2);cv2.line(m,(xs[5],ys[y0]),(xs[3],ys[y1]),255,d*2)
    cv2.imwrite(f'<작업폴더>/clean/{n}.png',lama(im,m));print(n,flush=True)

# ===== 2차: 가장자리 줄·눈금·얼룩 (clean2.py) =====
# import cv2,numpy as np
# from clean import lama
# def go(n,f):
#     p=f'clean/{n}.png';im=cv2.imread(p);m=np.zeros(im.shape[:2],'u1');f(m);cv2.imwrite(p,lama(im,m))
# def sv(m):
#     for x,a,b in((57,272,842),(954,240,938)):
#         cv2.line(m,(x,a),(x,b),255,11)
#         for y in range(a,b,1):
#             pass
#         for y in(372,464,554,647,738,830,922):
#             if a<y<b+5:cv2.circle(m,(x,y),13,255,-1)
# go('sakura-valley',sv)
# def dw(m):
#     for y in(192,283,373,464,555,645,735,825):cv2.line(m,(82,y),(113,y),255,13)
#     for y in(188,279,371,463,553,643,732,825):cv2.line(m,(928,y),(959,y),255,13)
#     cv2.rectangle(m,(625,910),(670,930),255,-1)
# go('dragon-wood',dw)
# def sd(m):
#     for a in((440,268,625,308),(440,526,570,554),(500,192,560,252),(245,374,290,398),(118,205,172,300),(846,205,908,278),(130,505,182,572),(866,518,912,575)):cv2.rectangle(m,a[:2],a[2:],255,-1)
# go('stone-dragon',sd)
# p='clean/cyber-holo.png';im=cv2.imread(p).astype('f4');x0,x1,y0,y1=78,936,86,930
# R=im[y0:y1,x0:x1]
# for ax in(0,1):
#     pr=np.median(R,axis=ax,keepdims=True)
#     s=cv2.GaussianBlur(pr,(0,0),sigmaX=90 if ax==0 else .01,sigmaY=90 if ax==1 else .01,borderType=cv2.BORDER_REFLECT).reshape(pr.shape)
#     L=R.shape[1-ax];t=np.minimum(np.arange(L),L-1-np.arange(L))/14.;w=np.clip(t,0,1).reshape((1,-1,1) if ax==0 else (-1,1,1))
#     R=R+(s-pr)*w
# im[y0:y1,x0:x1]=np.clip(R,0,255);cv2.imwrite(p,im.astype('u1'))
# o=[]
# for n in ['sakura-valley','dragon-wood','cyber-holo','stone-dragon']:
#     im=cv2.imread(f'clean/{n}.png');o.append(cv2.resize(im,(700,700)))
# cv2.imwrite('z.png',np.vstack([np.hstack(o[:2]),np.hstack(o[2:])]))
# o=[]
# for n in 'spring-garden steampunk heaven-palace moon-sakura neon-dragon fire-dragon ocean-palace fairy-forest'.split():
#     im=cv2.imread(f'clean/{n}.png');o.append(np.hstack([im[:,:200],im[:,-200:]]))
# cv2.imwrite('z2.png',np.vstack([np.hstack([cv2.resize(x,(400,1000)) for x in o[:4]]),np.hstack([cv2.resize(x,(400,1000)) for x in o[4:]])]))

# ===== 마무리: 원본 7종 다시 저장·강 띠·격자 표 (build.py) =====
# import re,json,cv2,numpy as np,os
# from PIL import Image
# G='/home/claude/mini/games/janggi/';D=G+'assets/images/boards/'
# def save(a,n,q=90):Image.fromarray(a[...,::-1]).save(D+n+'.webp',quality=q,method=6)
# P2='dragon-wood sakura-valley cyber-holo stone-dragon spring-garden steampunk heaven-palace moon-sakura neon-dragon fire-dragon ocean-palace fairy-forest'.split()
# for n in P2:
#     im=cv2.imread(f'clean/{n}.png')
#     if n=='cyber-holo':   # 가운데 고리: 선과 헷갈리지 않게 은은하게
#         b=cv2.GaussianBlur(im,(0,0),40);m=np.zeros(im.shape[:2],'f4');cv2.circle(m,(509,544),118,1,-1);m=cv2.GaussianBlur(m,(0,0),8)[...,None]*.5
#         im=(im*(1-m)+b*m).astype('u1')
#     save(im,n)
# M=dict(zip('dokkaebi-market royal-court heaven-clouds dragon-sea ink-scroll lava-forge snow-glacier'.split(),'2d893bf0 db0b33f0 3c98bda3 e7726663 f804785e e0a5df7e 8446f5f7'.split()))
# for n,s in M.items():
#     im=cv2.imread(G+f'tools/board_src/{s}-image.jpg')
#     if n=='royal-court':  # 돌바닥 이음매를 옅게 (판 선처럼 보이지 않게)
#         b=cv2.GaussianBlur(cv2.medianBlur(im,21),(0,0),6);m=np.zeros(im.shape[:2],'f4');cv2.rectangle(m,(100,265),(732,985),1,-1);m=cv2.GaussianBlur(m,(0,0),14)[...,None]*.68
#         im=(im*(1-m)+b*m).astype('u1')
#     save(im,n,91)
# # 강 띠의 또렷한 위아래 모서리를 녹임
# for n,(y0,y1) in {'circuit':(500,775),'billiard':(528,668)}.items():
#     im=cv2.imread(f'orig/{n}.webp');b=cv2.GaussianBlur(im,(0,0),sigmaX=1,sigmaY=15);m=np.zeros(im.shape[:2],'f4');cv2.rectangle(m,(46,y0),(788,y1),1,-1);m=cv2.GaussianBlur(m,(0,0),7)[...,None]
#     save((im*(1-m)+b*m).astype('u1'),n)
# p=G+'js/data/boards_all.js';t=open(p).read()
# def ed(i,f):
#     global t
#     a=t.index(f"id: '{i}'");e=t.index('\n  },',a);t=t[:a]+f(t[a:e])+t[e:]
# def lin(a,b,n):return '['+', '.join(f'{a+(b-a)*k/(n-1):.1f}' for k in range(n))+']'
# def grid(s,x=None,y=None):
#     X=[float(v) for v in re.search(r'xs: \[(.*?)\]',s)[1].split(',')];Y=[float(v) for v in re.search(r'ys: \[(.*?)\]',s)[1].split(',')]
#     x=x or (X[0],X[-1]);y=y or (Y[0],Y[-1])
#     s=re.sub(r'xs: \[.*?\]','xs: '+lin(*x,9),s);return re.sub(r'ys: \[.*?\]','ys: '+lin(*y,10),s)
# HALO={'dragon-wood':'#ffe9bd','sakura-valley':'#1b2c4a','cyber-holo':'#02101f','stone-dragon':'#f4efe6','spring-garden':'#f4ffd0','steampunk':'#140d04','heaven-palace':'#3a1c08','moon-sakura':'#140a30','neon-dragon':'#050822','fire-dragon':'#260404','ocean-palace':'#04243c','fairy-forest':'#141030',
#  'dokkaebi-market':'#04060f','royal-court':'#f6f1e8','heaven-clouds':'#fffaf0','dragon-sea':'#e4fff8','ink-scroll':'#fbf3e0','lava-forge':'#120602','snow-glacier':'#f4fbff'}
# for i,h in HALO.items():
#     def f(s):
#         s=re.sub(r"(mark: '#\w+')",rf"\1, halo: '{h}'",s)
#         if i in M:s=s.replace('fitMargin: 1.25,','fitMargin: 1.25, ownLines: true,')
#         else:s=grid(s)
#         return s
#     ed(i,f)
# ed('heaven-palace',lambda s:s.replace('#f3c55a','#ffdc7a'))
# ed('season-summer',lambda s:grid(s,(112,720)))
# ed('season-autumn',lambda s:grid(s,(120,712),(284,1010)))
# ed('season-winter',lambda s:grid(s,(140,692),(270,975)))
# t=t.replace(""" *  - fitMargin 을 1.25""",""" *  - v4.79: 선이 구워진 그림 대신 선 없는 원본을 쓰고 ownLines 로 게임이 선을 그림 (바깥 겹테두리가 줄 하나 더 있는 것처럼 보이던 것 고침)
#  *  - fitMargin 을 1.25""").replace(""" *       ownLines: true 로 선·궁성·포졸 자리를 게임이 직접 그림
#  * =""",""" *       ownLines: true 로 선·궁성·포졸 자리를 게임이 직접 그림
#  * v4.79: 그림에 남아 있던 옛 격자 흔적을 지우고(tools/board_clean_v479.py) 줄 간격을 똑같이 맞춤, halo 로 선을 또렷하게
#  * =""",1)
# open(p,'w').write(t)
# p=G+'js/ui/gfx2.js';t=open(p).read()
# a="const yy = cy + (i / (n - 1) - 0.5) * hh * 1.6, ph = t * sp * (i % 2 ? -1 : 1) + i * 1.7;"
# assert a in t
# t=t.replace(a,"const yy = cy + (i / (n - 1) - 0.5) * hh * 1.05, ph = t * sp * (i % 2 ? -1 : 1) + i * 1.7, c0 = cols[i % cols.length], lg = g.createLinearGradient(x0, 0, x0 + w, 0);   // v4.79 물결이 판 선처럼 보이지 않게: 가운데로 모으고 양 끝을 녹임\n        lg.addColorStop(0, c0 + '00'); lg.addColorStop(0.18, c0); lg.addColorStop(0.82, c0); lg.addColorStop(1, c0 + '00');")
# t=t.replace("g.strokeStyle = cols[i % cols.length]; g.globalAlpha = a * (0.55 +","g.strokeStyle = lg; g.globalAlpha = a * (0.55 +")
# assert "waves(['#c8c8ff', '#ffffff'], 0.12, 0.4, 0.03, 3)" in t and "0.2, 1.4, 0.015, 3)" in t
# t=t.replace("0.12, 0.4, 0.03, 3)","0.12, 0.4, 0.07, 3)").replace("0.2, 1.4, 0.015, 3)","0.2, 1.4, 0.05, 3)")
# open(p,'w').write(t)
