# v4.80 유성 왕 두 벌의 큰 그림: 원본 해상도에서 바로 뽑아 4배로 키운 뒤 480x400 으로 (hd_v473 의 up·down 을 씀)
import sys,os,json,re; sys.path[:0]=['/home/claude/mt','/home/claude/tools','/home/claude/mini/games/janggi/tools']
import numpy as np; from PIL import Image
G='/home/claude/mini/games/janggi/'
src=open(G+'tools/hd_v473.py').read(); src=src[:src.index('mode,i,n=')].replace("os.path.dirname(os.path.abspath(__file__))","'"+G+"tools'").replace('intra_op_num_threads=1','intra_op_num_threads=2'); exec(src); G='/home/claude/mini/games/janggi/'
import run_mt as M
k=188/122
for m in (M,M.build2): m.FW,m.FH,m.FEET,m.TARGET,m.CX=round(240*k),round(200*k),168*k,188,120*k
sh={a:M.S3('/home/claude/sk/raw/'+M.O[i],188,a=='G','K',a) for a,i in M.IDX['K'].items()}; b,w=M.specs('K'); hd={}
for nm,sp in (('meteor',b),('meteorw',w)):
    rows=[('still',sp['dance'][:1] if nm=='meteorw' else ['A0.0']),('dance',sp['dance']),('attack',sp['attack']),('taunt',sp['dance'] if nm=='meteorw' else sp['taunt'])]; nc=max(len(r[1]) for r in rows); o=np.zeros((400*4,480*nc,4),np.uint8); C={}
    if nm=='meteorw': rows[0]=('still',['E0.0'])
    for y,(a,l) in enumerate(rows):
        for x,q in enumerate(l):
            if q not in C: C[q]=down(up(np.array(M.fr(sh,'K',q,'unit')).copy()),480,400)
            o[y*400:y*400+400,x*480:x*480+480]=C[q]
    f=G+f'assets/images/kings/hd/pieces_{nm}_cho_K'; Image.fromarray(o).save(f+'.webp',quality=80,method=4,alpha_quality=88); Image.fromarray(o[:400,:480]).save(f+'_s.webp',quality=86,method=6); hd[f'pieces_{nm}_cho_K']={'w':480,'h':400,'r':[[a,len(l)] for a,l in rows]}; print(nm,o.shape,os.path.getsize(f+'.webp'))
    bg=Image.new('RGB',(480*3,400),(60,56,84)); 
    for i,(yy,xx) in enumerate(((0,0),(2,3),(1,1))): im=Image.fromarray(o[yy*400:yy*400+400,xx*480:xx*480+480]); bg.paste(im,(i*480,0),im)
    bg.save(f'/home/claude/mt/k_{nm}.png')
p=G+'js/data/king_hd.js'; T=open(p,encoding='utf8').read(); T=re.sub(r'  "pieces_meteorw?_cho_K".*\n','',T); at='  "pieces_hanbok_cho_K"'; T=T.replace(at,''.join(f'  "{k}": {json.dumps(v,separators=(",",":"))},\n' for k,v in hd.items())+at); open(p,'w',encoding='utf8').write(T)
