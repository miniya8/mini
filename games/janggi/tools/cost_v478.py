# 스킨마다 차·포·상으로 차를 잡는 장면을 시계를 멈춰 놓고 한 장씩 그리며, 칠한 넓이(화면 배수)·그리기 횟수·새 캔버스·픽셀 읽기를 셈
import os,json,sys
src=open('/home/claude/t/ov.py').read(); exec(src.split("CHK=")[0]); OUT=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
INIT="""(()=>{const P=CanvasRenderingContext2D.prototype,Z=window.__Z={on:false,cur:'기타',m:{},mk:0,rd:0,sh:0,mkBy:{}};const hit=(g,a)=>{if(!Z.on)return;const o=Z.m[Z.cur]||(Z.m[Z.cur]=[0,0]);o[0]++;const c=g.canvas,t=g.getTransform(),k=Math.abs(t.a*t.d-t.b*t.c);o[1]+=Math.min(a*k,c.width*c.height)/Z.px;if(g.shadowBlur>0)Z.sh++};
const D=P.drawImage;P.drawImage=function(...a){let w,h;if(a.length>=9){w=a[7];h=a[8]}else if(a.length>=5){w=a[3];h=a[4]}else{w=a[0].width||0;h=a[0].height||0}hit(this,Math.abs(w*h));return D.apply(this,a)};
const R=P.fillRect;P.fillRect=function(x,y,w,h){hit(this,Math.abs(w*h));return R.call(this,x,y,w,h)};['fill','stroke','fillText','strokeText'].forEach(k=>{const f=P[k];P[k]=function(...a){hit(this,0);return f.apply(this,a)}});
const G=P.getImageData;P.getImageData=function(...a){if(Z.on){Z.rd++;Z.mkBy['읽기 '+Z.cur]=(Z.mkBy['읽기 '+Z.cur]||0)+1}return G.apply(this,a)};const C=document.createElement;document.createElement=function(t,...r){if(Z.on&&t==='canvas'){Z.mk++;const s=(new Error().stack.split('\\n')[2]||'').replace(/.*\\/(\\w+\\.js).*?:(\\d+):\\d+.*/,'$1:$2')+' '+Z.cur;Z.mkBy[s]=(Z.mkBy[s]||0)+1}return C.call(this,t,...r)}})()"""
WRAP="""()=>{const Z=__Z;Z.px=(()=>{const c=document.querySelector('#gameCanvas');return c.width*c.height})();const w=(o,k,n)=>{if(!o||!o[k])return;const f=o[k];o[k]=function(...a){const p=Z.cur;Z.cur=n;try{return f.apply(this,a)}finally{Z.cur=p}}};
w(MJ.Ground,'draw','여운');w(MJ.Effects,'step','Effects');for(const n of['GFX','GFX3','GFX4','VFX','Zodiac','SkinFX','ThemeFX','UnitFX'])w(MJ[n],'under',n);w(MJ.GFX5,'over','GFX5');w(MJ.GFX5,'tail','꼬리');w(MJ.Glow,'draw','Glow.light');w(MJ.Glow,'finish','Glow.finish');w(MJ.PieceArt,'draw','기물')}"""
with sync_playwright() as p:
    b=p.chromium.launch(); res={}
    pg0=None
    ids=None
    k=0
    while True:
        cx=b.new_context(viewport={'width':750,'height':832},device_scale_factor=1.5,is_mobile=True,has_touch=True); pg=cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.add_init_script(INIT)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_timeout(1200)
        if ids is None: ids=pg.evaluate("Object.keys(MJ.Ground.MAP||{})") or 'warlord gundam wuxia bleach greek mukbang demon jujutsu soccer2 kof2 base2 hero2 doll2 dessert origami steampunk zodiac paladin xmas beasts dragons cards halloween magical joseon clockwork splash hanbok'.split(); ids=ONLY or ids
        if k>=len(ids): break
        sk=ids[k]; k+=1
        pg.evaluate("(id)=>{const S=MJ.Store.get().settings;Object.assign(S,{vsIntro:false,boardIntro:false,skinPickStart:false,autoQ:false});const L=MJ.Store.get().loadout;MJ.applySkinSide(L,'cho',id);MJ.applySkinSide(L,'han',id==='joseon'?'hanbok':'joseon');const f=Object.keys(MJ.CONFIG.formations);MJ.Game.start({mode:'local',mySide:'cho',myForm:f[0],oppForm:f[1],time:0})}",sk); pg.wait_for_function("MJ.Game.state()&&MJ.UI.current()==='game'",timeout=60000); pg.wait_for_timeout(7000); pg.evaluate(WRAP)
        pg.evaluate("""()=>{const N=performance.now.bind(performance);let T0=N(),Q=[];window.__adv=ms=>{T0+=ms;const q=Q;Q=[];q.forEach(f=>f(T0))};performance.now=()=>T0;window.requestAnimationFrame=f=>{Q.push(f);return 1};window.__real=N;
          window.__go=(ft,f0,to)=>{const rd=MJ.Game.rd(),B=rd.state.board,a={id:900+f0,s:'cho',t:ft},v={id:950+to,s:'han',t:'R'};B[f0]=null;B[to]=v;const m={from:f0,to,cap:v};B[to]=a;rd.state.lastMove=m;window.__done=0;rd._shot={kind:'low'};rd.animateMove(m,a,{check:false,impact(){MJ.UnitFX.capture(rd,m,a,'cho',rd.state.loadout,false);MJ.Ground.capture(rd,m,a,'cho',rd.state.loadout,false)},done(){window.__done=1}})}}""")
        pg.wait_for_timeout(200); one={}
        for ft,f0,to in (('R',58,40),('C',56,38),('E',60,42)):
            r=pg.evaluate("""([ft,f0,to])=>{const Z=__Z;for(let i=0;i<6;i++)__adv(16);Z.m={};Z.mk=Z.rd=Z.sh=0;Z.mkBy={};Z.on=true;__go(ft,f0,to);let n=0,max=0,at=0,top={},t0=__real();while(n<700&&!window.__done){const s=JSON.stringify(Z.m);const b=Object.values(Z.m).reduce((a,x)=>a+x[1],0);__adv(16.7);n++;const c=Object.values(Z.m).reduce((a,x)=>a+x[1],0)-b;if(c>max){max=c;at=n;const o=JSON.parse(s);top={};for(const k in Z.m)top[k]=+(Z.m[k][1]-((o[k]||[0,0])[1])).toFixed(2)}}Z.on=false;const js=__real()-t0;const m={};for(const k in Z.m)m[k]=[+(Z.m[k][0]/n).toFixed(1),+(Z.m[k][1]/n).toFixed(2)];for(let i=0;i<90;i++)__adv(16.7);return {n,avg:+Object.values(m).reduce((a,x)=>a+x[1],0).toFixed(2),calls:+Object.values(m).reduce((a,x)=>a+x[0],0).toFixed(0),max:+max.toFixed(1),at,top,m,mk:Z.mk,rd:Z.rd,sh:Z.sh,by:Z.mkBy,ms:+(js/n).toFixed(1)}}""",[ft,f0,to]); one[ft]=r
            print(sk,ft,'장',r['n'],'평균',r['avg'],'최대',r['max'],'호출',r['calls'],'새캔버스',r['mk'],'읽기',r['rd'],'번짐',r['sh'],'ms',r['ms'],er[:1],flush=True)
        res[sk]=one; cx.close()
    json.dump(res,open(OUT,'w'),ensure_ascii=False); b.close()
