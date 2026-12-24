# v4.81 스킨 카드 그림 만들기: 스킨마다 한 장(가로 차포마상사졸궁 순서 K R C H E A P, 위 초·아래 한, 한 칸 128)
# 꾸미기·도감·스킨 고르기가 큰 시트(한 장 10~19MB)를 풀지 않고 이 그림을 바로 씀. 새 스킨을 넣거나 시트를 고치면 다시 돌릴 것
# 쓰는 법: games/janggi 를 http.server 로 띄우고  python3 tools/thumbs_v481.py http://localhost:8765 [스킨id ...]  → 끝나면 filelist 에 줄을 넣고 filelist_sync.py
import sys,base64,os,json
from playwright.sync_api import sync_playwright
U=sys.argv[1]; O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','images','thumbs'); os.makedirs(O,exist_ok=True)
FIX={'origami':{'A':['move',0]}}   # 기본 자세 칸이 상반신뿐인 기물은 다른 칸을 씀
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800}); pg.goto(U+'/index.html'); pg.wait_for_timeout(3000)
    for s in sys.argv[2:] or pg.evaluate("()=>MJ.Registry.list('skin').filter(s=>s.sprite).map(s=>s.id)"):
        r=pg.evaluate("""async id=>{const FIX=FX,sk=MJ.Registry.get('skin',id),N=128,c=document.createElement('canvas');c.width=N*7;c.height=N*2;const g=c.getContext('2d');let j=0;
          for(const s of['cho','han']){let i=0;for(const t of'KRCHEAP'){const src=t==='K'?MJ.kingForSkin(id):null,K=src&&(src.id?src:MJ.Registry.get('king',src)),sp=MJ.spriteFor(((K&&K.sprite)||sk.sprite),s,t);if(sp){for(let q=0;q<200&&!MJ.Assets.img(sp.sheet);q++)await new Promise(r=>setTimeout(r,50));
            // 넓은 칸에 그린 뒤 캐릭터가 있는 자리만 재서 칸에 꼭 맞춤 → 발끝·날개가 안 잘림
            const M=640,d=document.createElement('canvas');d.width=d.height=M;const dg=d.getContext('2d',{willReadFrequently:true}),an=(FIX[id]||{})[t]||sp.thumb,dr=(q,o)=>MJ.PieceArt.draw(q,M/2,M/2,M*.16,{s,t},Object.assign({skin:t==='K'?null:sk,king:K,anim:an,noBadge:true},o));
            dr(dg,{aura:false});const D=dg.getImageData(0,0,M,M).data;let x0=M,x1=0,y0=M,y1=0;for(let y=0;y<M;y++)for(let x=0;x<M;x++)if(D[(y*M+x)*4+3]>150){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
            dg.clearRect(0,0,M,M);dr(dg,{});const k=Math.min((N-12)/(y1-y0),(N-8)/(x1-x0)),w=N/k;g.save();g.beginPath();g.rect(i*N,j*N,N,N);g.clip();g.imageSmoothingQuality='high';g.drawImage(d,(x0+x1)/2-w/2,(y0+y1)/2-w/2,w,w,i*N,j*N,N,N);g.restore()}i++}j++}
          return c.toDataURL('image/webp',.84).split(',')[1]}""".replace("FX",json.dumps(FIX)),s)
        open(f'{O}/{s}.webp','wb').write(base64.b64decode(r)); print(s,len(r)*3//4,flush=True)
    b.close()
