import json,sys
src=open('/home/claude/t/ov.py').read(); exec(src.split("CHK=")[0]); OUT=sys.argv[1]; ids=sys.argv[2].split(',')
with sync_playwright() as p:
    b=p.chromium.launch(); res={}
    for sk in ids:
        cx=b.new_context(viewport={'width':750,'height':832},device_scale_factor=1,is_mobile=True,has_touch=True); pg=cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_timeout(1200)
        pg.evaluate("(id)=>{const S=MJ.Store.get().settings;Object.assign(S,{vsIntro:false,boardIntro:false,skinPickStart:false,autoQ:false});const L=MJ.Store.get().loadout;MJ.applySkinSide(L,'cho',id);MJ.applySkinSide(L,'han',id);const f=Object.keys(MJ.CONFIG.formations);MJ.Game.start({mode:'local',mySide:'cho',myForm:f[0],oppForm:f[1],time:0})}",sk); pg.wait_for_function("MJ.Game.state()&&MJ.UI.current()==='game'",timeout=60000); pg.wait_for_timeout(9000)
        left=pg.evaluate("MJ.Warm._info().left")
        pg.evaluate("""()=>{let T0=performance.now(),Q=[];window.__adv=ms=>{T0+=ms;const q=Q;Q=[];q.forEach(f=>f(T0))};performance.now=()=>T0;window.requestAnimationFrame=f=>{Q.push(f);return 1};
          window.__go=(ft,f0,to,s)=>{const rd=MJ.Game.rd(),B=rd.state.board,a={id:900+f0,s,t:ft},v={id:950+to,s:s==='cho'?'han':'cho',t:'R'};B[f0]=null;const m={from:f0,to,cap:v};B[to]=a;rd.state.lastMove=m;window.__done=0;MJ.UnitFX.depart(rd,m,a,s,rd.state.loadout);rd.animateMove(m,a,{check:ft==='R',arrive(){MJ.UnitFX.land(rd,m,a,s,rd.state.loadout)},impact(){MJ.UnitFX.capture(rd,m,a,s,rd.state.loadout,false);MJ.Ground.capture(rd,m,a,s,rd.state.loadout,false)},done(){window.__done=1}})}}""")
        for i,ft in enumerate('RCHEAPK'):
            s='cho' if i%2==0 else 'han'
            pg.evaluate("([ft,f0,to,s])=>{for(let i=0;i<4;i++)__adv(20);__go(ft,f0,to,s);let n=0;while(n<420&&!window.__done){__adv(26);n++}for(let i=0;i<110;i++)__adv(33)}",[ft,56 if i%2 else 58,38 if i%2 else 40,s]); pg.wait_for_timeout(60)
        L=pg.evaluate("id=>MJ.Warm._info().D[id]||[]",sk); res[sk]=L; print(sk,len(L),'남음',left,er[:2],flush=True); json.dump(res,open(OUT,'w'),ensure_ascii=False); cx.close()
    b.close()
