# 유성 각성 이웃들 시트 순서표 (v4.80). run_mt_v480.py 가 meas.py 라는 이름으로 불러 씀. 원본은 사용자 zip 의 시간순 49장
import sys,json,pickle;sys.path.insert(0,'/home/claude/tools')
from build2 import *
O=json.load(open('/home/claude/sk/order.json'))
SEQ={'K':'ABCDEFG','R':'ABDCEFG','C':'ABDCEFG','H':'ABCDEFG','E':'ABCDEFG','A':'ABCDEFG','P':'ABCDEFG'}
IDX={t:{k:i*7+j for j,k in enumerate(SEQ[t])} for i,t in enumerate('KRCHEAP')}
if __name__=="__main__":
    for t in 'KRCHEAP':
        for k in 'ABCDEF':
            s=Sheet('/home/claude/sk/raw/'+O[IDX[t][k]],[(0,0)])
            o=[]
            for r in range(4):
                b=[s.bb(s.cell(r,c)) for c in (0,4,5)]
                o.append(' '.join(f'{x[3]-x[1]}@{x[3]-80}/{(x[0]+x[2])//2}' if x else '-' for x in b))
            print(t,k,s.ry,'|'.join(o),flush=True)
