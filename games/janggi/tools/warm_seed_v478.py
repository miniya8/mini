# 뽑은 목록(json 여러 개) → js/data/warm_seed.js. 열 스킨 넘게 쓰는 것은 '*' 한 줄로
import sys,json
from collections import Counter
D={}
for f in sys.argv[2:]: D.update(json.load(open(f)))
C=Counter(k for v in D.values() for k in set(v)); com=[k for k,n in C.items() if n>=10]
o=['/* v4.78 스킨마다 공격할 때 쓰는 이펙트 그림 목록 (MJ.Warm 이 대국 시작 때 미리 만듦). t/seed.py 로 실제 장면을 돌려 자동으로 뽑음 */','MJ.WARM_SEED = {',"  '*': '"+' '.join(com)+"',"]
o+=[f"  {k}: '"+' '.join(x for x in v if x not in com)+"'," for k,v in D.items()]; open(sys.argv[1],'w').write('\n'.join(o+['};',''])); print(len(com),sum(len(x) for x in o))
u={k:{x for x in v if x[0]=='u'}|{x for x in com if x[0]=='u'} for k,v in D.items()}; print('돌파·회오리 그림 최대',max(len(u[a]|u[b]) for a in u for b in u)); x={k:{y for y in v if y[0]=='x'}|{y for y in com if y[0]=='x'} for k,v in D.items()}; print('별·꼬리',max(len(x[a]|x[b]) for a in x for b in x)); w={k:{y for y in v if y[0]=='v'}|{y for y in com if y[0]=='v'} for k,v in D.items()}; print('v',max(len(w[a]|w[b]) for a in w for b in w)); s={k:{y for y in v if y[0]=='s'}|{y for y in com if y[0]=='s'} for k,v in D.items()}; print('s',max(len(s[a]|s[b]) for a in s for b in s))
