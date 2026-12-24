# v4.84 글꼴을 게임 안에: 구글 글꼴 5종(모두 SIL OFL)을 두 묶음으로 나눔 → assets/fonts/*.woff2 + css/fonts.css
#  _a = 게임에 실제로 나오는 글자(먼저 받음) · _b = 그 밖의 한글 2350자·기호(채팅·별명·직접 쓴 대사에 나올 때만 받음)
#  새 대사·화면 글자를 많이 넣었으면 다시 돌릴 것(안 돌려도 _b 에서 나오므로 글자가 깨지지는 않음)
#  쓰는 법: python3 tools/fonts_v484.py <ttf 폴더>   (github.com/google/fonts 의 ofl 폴더. pip: fonttools brotli)
import sys,os,glob
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
S=sys.argv[1]; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.chdir(R); os.makedirs('assets/fonts',exist_ok=True)
F=[('Black Han Sans','blackhan','BlackHanSans-Regular.ttf','400',None),('Jua','jua','Jua-Regular.ttf','400',None),('Nanum Brush Script','brush','NanumBrushScript-Regular.ttf','400',None),('Noto Sans KR','sans','NotoSansKRVF.ttf','400 900',(400,900)),('Noto Serif KR','serif','NotoSerifKRVF.ttf','700 900',(700,900))]
T=''.join(open(f,encoding='utf8').read() for f in ['index.html']+glob.glob('js/**/*.js',recursive=True)+glob.glob('css/*.css'))
use={ord(c) for c in T if ord(c)>=0x20}|set(range(0x20,0x7f))
ks=set()
for a in range(0xb0,0xc9):
    for b in range(0xa1,0xff): ks.add(ord(bytes([a,b]).decode('euc-kr')))
for a in range(0xa1,0xa4):
    for b in range(0xa1,0xff):
        try: ks.add(ord(bytes([a,b]).decode('euc-kr')))
        except Exception: pass
ks|=set(range(0x3131,0x3164))
def rng(s):
    s=sorted(s); o=[]; i=0
    while i<len(s):
        j=i
        while j+1<len(s) and s[j+1]==s[j]+1: j+=1
        o.append(f'U+{s[i]:X}' if i==j else f'U+{s[i]:X}-{s[j]:X}'); i=j+1
    return ','.join(o)
css=['/* v4.84 자동 생성: tools/fonts_v484.py — 글꼴 5종(SIL Open Font License, assets/fonts/OFL.txt) */']; tot=0
for fam,k,ttf,w,lim in F:
    base=TTFont(f'{S}/{ttf}'); cm=set(base.getBestCmap()); base.close()
    for part,want in (('b',(ks-use)&cm),('a',use&cm)):   # 두 묶음의 범위는 겹치면 안 됨(겹치면 document.fonts.check 가 늘 '아직'이라고 답함)
        f=TTFont(f'{S}/{ttf}'); o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga','palt'] if 0 else ['kern']; o.hinting=False; o.notdef_outline=True; o.name_IDs=[0,1,2,13,14]; o.drop_tables+=['DSIG','STAT','vhea','vmtx','VORG','VVAR','MVAR']
        sb=subset.Subsetter(o); sb.populate(unicodes=want); sb.subset(f)
        if lim: f=instancer.instantiateVariableFont(f,{'wght':lim})
        p=f'assets/fonts/{k}_{part}.woff2'; f.flavor='woff2'; f.save(p); n=os.path.getsize(p); tot+=n; print(p,len(want),n//1024,'KB',flush=True)
        css.append(f"@font-face {{ font-family: '{fam}'; font-style: normal; font-weight: {w}; font-display: swap; src: url(../{p}) format('woff2'); unicode-range: {rng(want)}; }}")
open('css/fonts.css','w').write('\n'.join(css)+'\n'); print('합',tot//1024,'KB, css',os.path.getsize('css/fonts.css')//1024,'KB')
