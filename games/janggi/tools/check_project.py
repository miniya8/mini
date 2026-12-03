"""프로젝트 점검: 업데이트한 뒤 한 번 돌리면 빠진 파일·안 쓰는 파일·파일 수를 알려 줌
   python3 tools/check_project.py
   - 등록된 스킨·왕·장기판·효과음이 가리키는 파일이 실제로 있는지
   - index.html 에 안 들어간 데이터 파일(js/data/*.js, js/data/packs/*.js)
   - 어디서도 안 쓰는 그림·소리 (지워도 되는 후보)
   - 작품(웹) 올리기 파일 수: 최대 512 (tools/ 와 README 는 안 올라감)"""
import os, re, json, glob, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); os.chdir(ROOT)
html = re.sub(r'<!--.*?-->', '', open('index.html', encoding='utf-8').read(), flags=re.S)   # 주석 속 예시는 빼고
scripts = re.findall(r'<script src="([^"]+)"', html)
data = [s for s in scripts if s.startswith(('js/core/registry.js', 'js/config.js', 'js/data/'))]
node = r"""
const fs=require('fs'),vm=require('vm');
const ctx={console,setTimeout,clearTimeout,setInterval,clearInterval,navigator:{userAgent:'',deviceMemory:8},screen:{width:1920,height:1080},
  document:{createElement:()=>({getContext:()=>null,style:{}}),addEventListener(){},documentElement:{style:{setProperty(){}},classList:{toggle(){}}}},
  localStorage:{getItem:()=>null,setItem(){}},location:{search:'',protocol:'http:'},matchMedia:()=>({matches:false})};
ctx.window=ctx; vm.createContext(ctx);
for (const f of JSON.parse(process.argv[1])) { try { vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f}); } catch(e){ console.error('ERR',f,e.message); } }
const MJ=ctx.MJ, out={sheets:[],images:[],sfx:[],ids:{}};
const T=['K','R','C','H','E','A','P'];
const fill=(p,v)=>p.replace(/\{(\w+)\}/g,(_,k)=>v[k]!=null?v[k]:'');
const sp=(s,who)=>{ if(!s) return; if(s.manifest){ for(const k in s.manifest) out.sheets.push([s.base+s.manifest[k].file+'.webp',who]); }
  else if(s.sheet){ for(const side of ['cho','han']) for(const t of T) out.sheets.push([fill(s.sheet,{side,type:t}),who,'opt']); } };
for (const kind of ['skin','king','board','sfx','skill']) {
  const L=MJ.Registry.list(kind); out.ids[kind]=L.map(x=>x.id);
  for (const x of L) {
    const who=kind+':'+x.id;
    sp(x.sprite,who); sp(x.kingSprite,who);
    // 그림 자리(슬롯): 코드로 그리는 판·왕은 그림이 없어도 됨 → 'slot' 으로 표시
    if (x.image) out.images.push([x.image,who,(x.image.includes('{')||x.texture||x.colors)?'slot':'']);
    if (x.portrait) out.images.push([x.portrait,who,(x.sprite||x.piece)?'slot':'opt']);
    if (kind==='sfx') out.sfx.push([x.src||x.sprite||'',who,x.synth?'opt':'']);
  }
}
console.log(JSON.stringify(out));
"""
r = subprocess.run(['node', '-e', node, json.dumps(data)], capture_output=True, text=True)
if r.stderr.strip(): print(r.stderr.strip())
D = json.loads(r.stdout)
bad = 0
def exists(p, opt):
    if '{' in p:   # 패턴은 진영·기물 넣어 하나라도 있으면 됨
        return any(os.path.exists(p.replace('{side}', s).replace('{type}', t).replace('{id}', '')) for s in ('cho', 'han') for t in 'KRCHEAP') or opt
    return os.path.exists(p)
print('■ 등록 수:', {k: len(v) for k, v in D['ids'].items()})
miss = [(p, w) for p, w, *o in D['sheets'] if not o and not os.path.exists(p)]
miss += [(p, w) for p, w, *o in D['images'] if not (o and o[0] == 'slot') and not exists(p, bool(o and o[0]))]
slots = [(p, w) for p, w, *o in D['images'] if o and o[0] == 'slot' and '{' not in p and not os.path.exists(p)]
miss += [(p, w) for p, w, o in D['sfx'] if p and not o and not os.path.exists(p)]
print('■ 빠진 파일:', len(miss)); [print('   ', p, '←', w) for p, w in miss[:40]]; bad += len(miss)
print('■ 비어 있는 그림 자리(넣으면 그 그림으로 바뀜 · 없어도 코드 그림으로 나옴):', len(slots)); [print('   ', p, '←', w) for p, w in slots[:20]]
# 작은 시트 목록
small = re.findall(r'"([^"]+)"', open('js/data/small_sheets.js', encoding='utf-8').read())
nos = [p for p in small if not os.path.exists(re.sub(r'\.(webp|png)$', '_s.webp', p))]
print('■ 작은 시트 목록에 있는데 _s 파일이 없음:', len(nos)); [print('   ', p) for p in nos[:20]]; bad += len(nos)
# index.html 에 안 들어간 데이터 파일
notin = [f for f in glob.glob('js/data/*.js') + glob.glob('js/data/packs/*.js') if f.replace(os.sep, '/') not in scripts]
print('■ index.html 에 안 넣은 데이터 파일:', notin or '없음')
# 안 쓰는 파일 후보
code = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('js/**/*.js', recursive=True) + ['index.html', 'css/style.css', 'manifest.webmanifest'])
used = set(p for p, *_ in D['sheets'] + D['images']) | set(p for p, *_ in D['sfx'])
unused = []
for f in glob.glob('assets/**/*', recursive=True):
    if os.path.isdir(f) or f.endswith('README.txt') or '/bgm/' in f: continue
    f2 = f.replace(os.sep, '/'); stem = os.path.splitext(os.path.basename(f2))[0]
    if f2 in used or f2 in code: continue
    if f2.endswith('_s.webp') and re.sub(r'_s\.webp$', '.webp', f2) in small: continue
    if re.search(r'pieces/[^/]+/(cho|han)_[KRCHEAP]\.(webp|png)$', f2) and any('{side}_{type}' in p and f2.startswith(p.split('{')[0]) for p, *_ in D['sheets']): continue
    if stem in code: continue
    unused.append(f2)
print('■ 안 쓰는 것 같은 파일(지워도 되는 후보):', len(unused)); [print('   ', u) for u in unused[:40]]
# 올릴 파일 수
deploy = [f for f in glob.glob('**/*', recursive=True) if os.path.isfile(f) and not f.startswith(('tools', '.')) and not f.endswith(('README.txt', '.md'))]
nb = len([f for f in deploy if '/bgm/' in f])
print(f'■ 올릴 파일 수: {len(deploy)} / 512  (배경음 {nb}개 포함 · 배경음 빼면 {len(deploy) - nb})')
if len(deploy) > 490: print('   ⚠️ 거의 다 찼어요 — 안 쓰는 파일을 지우거나 효과음을 묶으세요(tools/pack_sfx.py)')
print('\n결과:', '문제 없음 ✅' if not bad else f'고칠 것 {bad}개 ❌')
