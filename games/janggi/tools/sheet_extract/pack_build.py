"""새 기물 스킨 팩 한 번에 만들기
   python3 tools/sheet_extract/pack_build.py tools/packs/<팩>.json [단계…]
   단계(생략하면 전부): seg  build  js  sfx  small
     seg   : 올린 시트(업로드 id) → 프레임 자르기 (cache/<팩>_seg.pkl 에 저장, 다시 안 잘라도 됨)
     build : 프레임 고르기(sel)·투사체(proj)·글자 바꾸기 → assets/images/pieces/<팩>/ 시트 + 매니페스트
     js    : js/data/packs/<팩>.js 쓰기 + index.html PACKS 자리에 <script> 넣기
     sfx   : 효과음 만들기(make_skin_sfx) → audio.js 등록 → 스킨 묶음 파일로 합치기(pack_sfx)
     small : 휴대폰용 절반 크기 시트 목록 다시 만들기(make_small_sheets)
   설정 파일 예: tools/packs/_template.json (자세한 설명은 EXTENDING.md)"""
import sys, os, json, pickle, subprocess, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE); os.chdir(HERE)
import army_seg
from packlib import *

cfg_path = sys.argv[1]; C = json.load(open(cfg_path, encoding='utf-8'))
steps = sys.argv[2:] or ['seg', 'build', 'js', 'sfx', 'small']
PID = C['id']; TYPES = 'KRCEHAP'
os.makedirs('cache', exist_ok=True)
SEG = f'cache/{PID}_seg.pkl'

def rule(x):   # JSON 규칙 → packlib.apply 규칙 (["REV",i] / ["from",줄,[…]] / ["drop",[…]])
    if isinstance(x, list) and x and x[0] in ('drop', 'from'): return tuple(x)
    if isinstance(x, list): return [tuple(v) if isinstance(v, list) else v for v in x]
    return x

if 'seg' in steps:
    res = pickle.load(open(SEG, 'rb')) if os.path.exists(SEG) else {}
    army_seg.HOLE_MAXD = C.get('hole_maxd', 9)
    for t, S in C['sheets'].items():
        if len(steps) > 1 and steps[0] == 'seg' and len(steps) > 1 and t not in steps[1:] and any(s in TYPES for s in steps[1:]): continue
        army_seg.NO_BOX = bool(S.get('nobox'))
        r = army_seg.proc(S['upload'], S['x'], [tuple(p) for p in S['rows']], **S.get('opts', {}))
        res[t] = r; print('seg', t, {k: len(v) for k, v in r.items()})
    pickle.dump(res, open(SEG, 'wb'))
    print('검수용: 위 프레임 수를 보고 sel(고를 프레임)을 정하세요')

if 'build' in steps:
    f = pickle.load(open(SEG, 'rb')); M = {}
    out_dir = C.get('folder', PID); O = f'{ROOT}/assets/images/pieces/{out_dir}/'
    skip = set(C.get('skip_rows', ['ult', 'death2']))
    for t in TYPES:
        if t not in f: continue
        R = {k: [clean(x) for x in v] for k, v in f[t].items() if k not in skip}
        d = dict(R)
        for k, r in C.get('sel', {}).get(t, {}).items(): d[k] = apply(R, rule(r), k)
        d['revert'] = d['revert'][:-1] + [biggest(d['revert'][-1])]
        d['transform'] = [biggest(d['transform'][0])] + d['transform'][1:]
        if t in C.get('proj', {}):
            i = C['proj'][t]; d['proj'] = [d['ranged'][i]]; d['ranged'] = d['ranged'][:i] + d['ranged'][i + 1:]
        m = build(t, d, tok_tr=1, out_dir=out_dir, file='cho_' + t, norm_tr=True)
        if 'hit' not in m['anims']: m['anims']['hit'] = {'row': m['anims']['death']['row'], 'n': 2}   # 피격 줄이 없으면 쓰러짐 앞 두 장
        M['cho_' + t] = m; M['han_' + t] = m
        print('build', t, {k: v['n'] for k, v in m['anims'].items()})
    rs = C.get('restamp', {'K': True, 'P': True})
    if rs.get('K') and 'cho_K' in M:
        restamp(O + 'cho_K.webp', O + 'han_K.webp', M['cho_K'], '漢', (150, 18, 28))
        restamp(O + 'cho_K.webp', O + 'cho_K.webp', M['cho_K'], '楚', (22, 112, 62))
        M['han_K'] = dict(M['cho_K'], file='han_K')
    if rs.get('P') and 'cho_P' in M:
        restamp(O + 'cho_P.webp', O + 'han_P.webp', M['cho_P'], '兵', (150, 18, 28))
        M['han_P'] = dict(M['cho_P'], file='han_P')
    json.dump(M, open(f'cache/{PID}_manifest.json', 'w'), separators=(',', ':'))

if 'js' in steps:
    M = json.load(open(f'cache/{PID}_manifest.json'))
    out_dir = C.get('folder', PID); VAR = 'SPRITE_' + re.sub(r'\W', '_', PID).upper()
    sk = {'id': PID, 'name': C['name'], 'desc': C.get('desc', ''), 'tags': C.get('tags', []),
          'shape': 'octagon', 'face': ['#f6dfae', '#c8955a'], 'rim': '#6b4220', 'rimWidth': 0.08, 'inner': True,
          'glyphSet': 'hanja', 'glyphColor': 'side', 'font': '"Noto Serif KR", serif', 'codeToken': True}
    sk.update(C.get('skin_extra', {}))
    J = lambda o: json.dumps(o, ensure_ascii=False, separators=(', ', ': '))
    js = [f'/* 기물 스킨 팩 — {C["name"]}  (tools/packs/{os.path.basename(cfg_path)} 로 자동 생성: 직접 고치지 말고 설정을 고친 뒤 다시 만드세요) */',
          f"MJ.{VAR} = {{ base: 'assets/images/pieces/{out_dir}/', frameW: 240, frameH: 200, tokenDiam: 66, fps: {C.get('fps', 11)}, face: 1,",
          f"  manifest: {json.dumps(M, separators=(',', ':'))} }};",
          f"MJ.register('skin', Object.assign({J(sk)}, {{ sprite: MJ.{VAR} }}));"]
    K = C.get('king')
    if K:
        kd = {'id': K['id'], 'side': 'any', 'name': K['name'], 'title': K.get('title', ''), 'glyph': {'cho': '楚', 'han': '漢'}, 'emoji': K.get('emoji', '👑'),
              'colors': {'face': ['#f6dfae', '#c8955a'], 'rim': '#6b4220', 'glyph': '#3a2410', 'aura': K.get('aura', '#ffd34d')},
              'quotes': K.get('quotes', {}), 'set': PID}
        if K.get('theme'): kd['theme'] = K['theme']
        js.append(f"MJ.register('king', Object.assign({J(kd)}, {{ sprite: {{ base: MJ.{VAR}.base, frameW: 240, frameH: 200, tokenDiam: 66, fps: {C.get('fps', 11)}, face: 1, manifest: {{ cho_K: MJ.{VAR}.manifest.cho_K, han_K: MJ.{VAR}.manifest.han_K }} }} }}));")
    os.makedirs(f'{ROOT}/js/data/packs', exist_ok=True)
    open(f'{ROOT}/js/data/packs/{PID}.js', 'w', encoding='utf-8').write('\n'.join(js) + '\n')
    h = open(f'{ROOT}/index.html', encoding='utf-8').read(); tag = f'<script src="js/data/packs/{PID}.js"></script>'
    if tag not in h: h = h.replace('<!-- PACKS:END -->', tag + '\n<!-- PACKS:END -->'); open(f'{ROOT}/index.html', 'w', encoding='utf-8').write(h)
    print('js', f'js/data/packs/{PID}.js')

if 'sfx' in steps and C.get('sfx'):
    # 1) tools/make_skin_sfx.py 표에 이 팩 효과음 추가  2) 만들기  3) audio.js 등록  4) 묶음 파일로
    T = open(f'{ROOT}/tools/make_skin_sfx.py', encoding='utf-8').read()
    for k, v in C['sfx'].items():
        key = f"{k.split('/')[0]}_{PID}" + (('_' + k.split('/')[1]) if '/' in k else '')
        if f"'{key}':" not in T: T = T.replace("  # 대기 댄스 기본\n", f"  '{key}': ({v[0]}, {v[1]}, {v[2]}),\n  # 대기 댄스 기본\n")
    open(f'{ROOT}/tools/make_skin_sfx.py', 'w', encoding='utf-8').write(T)
    subprocess.run([sys.executable, 'make_skin_sfx.py'], cwd=f'{ROOT}/tools', check=True)
    A = open(f'{ROOT}/js/data/audio.js', encoding='utf-8').read()
    add = ''
    for k in C['sfx']:
        key = f"{k.split('/')[0]}_{PID}" + (('_' + k.split('/')[1]) if '/' in k else '')
        if f"id: '{key}'" not in A: add += f"  {{ id: '{key}', buf: true, src: 'assets/audio/sfx/{key}.mp3' }},\n"
    if add:
        i = A.rindex('\n]);'); A = A[:i + 1] + add + A[i + 1:]   # 마지막 sfx 목록 끝에
        open(f'{ROOT}/js/data/audio.js', 'w', encoding='utf-8').write(A)
    subprocess.run([sys.executable, 'pack_sfx.py'], cwd=f'{ROOT}/tools', check=True)

if 'small' in steps:
    subprocess.run([sys.executable, 'tools/make_small_sheets.py'], cwd=ROOT, check=True)
print('끝 — python3 tools/check_project.py 로 빠진 파일이 없는지 확인하세요')
