"""스킨 효과음 묶기: transform_/move_/capture_/dance_ + {스킨}[_{기물}] 파일들을 스킨마다 한 파일(pack_{스킨}.mp3)로 합침
   → 작품 파일 수(최대 512) 절약. js/data/audio.js 의 해당 항목을 { sprite, start, dur } 로 바꿈.
   사용: python3 tools/pack_sfx.py            (새 스킨 효과음을 만든 뒤 다시 돌리면 그 스킨 묶음도 다시 만듦)
   원본 낱개 파일은 tools/sfx_singles/ 로 옮겨 보관"""
import os, re, json, subprocess, shutil, collections
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
SFX = 'assets/audio/sfx/'; KEEP = 'tools/sfx_singles/'; GAP = 0.25
js = open('js/data/audio.js', encoding='utf-8').read()
# 낱개(src) 또는 이미 묶인(sprite) 항목 모두 — 다시 돌리면 묶음을 새로 만듦
ent = re.compile(r"  \{ id: '((?:transform|move|capture|dance)_([a-z0-9-]+?)(?:_[A-Z])?)', buf: true, (?:src: '" + SFX + r"([^']+)'|sprite: '[^']+', start: [\d.]+, dur: [\d.]+) \},\n")
groups = collections.OrderedDict()
for m in ent.finditer(js):
    groups.setdefault(m.group(2), []).append((m.group(1), m.group(3) or m.group(1) + '.mp3'))
os.makedirs(KEEP, exist_ok=True)
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).strip())
done = 0
for skin, items in groups.items():
    srcs = []
    for sid, fn in items:
        p = SFX + fn
        if not os.path.exists(p) and os.path.exists(KEEP + fn): p = KEEP + fn
        if os.path.exists(p): srcs.append((sid, p))
    if not srcs: continue
    # 모두 같은 형식(44.1kHz 스테레오)으로 이어 붙이고 사이에 GAP 초 무음
    parts, t, out_items = [], 0.0, []
    lst = '/tmp/_sfx_list.txt'; tmp = []
    for i, (sid, p) in enumerate(srcs):
        w = f'/tmp/_sfx_{i}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ar', '44100', '-ac', '2', '-af', f'apad=pad_dur={GAP}', w], check=True)
        d = dur(p); out_items.append((sid, round(t, 3), round(d, 3))); t += dur(w); tmp.append(w)
    open(lst, 'w').write(''.join(f"file '{w}'\n" for w in tmp))
    out = f'{SFX}pack_{skin}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-b:a', '128k', out], check=True)
    for sid, st, d in out_items:
        line_re = re.compile(r"  \{ id: '" + re.escape(sid) + r"', buf: true, (?:src: '[^']+'|sprite: '[^']+', start: [\d.]+, dur: [\d.]+) \},\n")
        js = line_re.sub(f"  {{ id: '{sid}', buf: true, sprite: '{out}', start: {st}, dur: {d} }},\n", js)
    for sid, p in srcs:
        if p.startswith(SFX): shutil.move(p, KEEP + os.path.basename(p))
    done += 1; print(skin, len(srcs), '→', out)
open('js/data/audio.js', 'w', encoding='utf-8').write(js)
print('packs', done)
