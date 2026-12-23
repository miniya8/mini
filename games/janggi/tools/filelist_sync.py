# 그림 목록(js/data/filelist.js)을 실제 파일 크기·내용에 맞춤. 배포 전에 항상 실행 (크기가 다르면 폰이 그림을 두 번 받고 저장도 못 함)
import re,hashlib,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); f='js/data/filelist.js'; s=open(f,encoding='utf8',newline='').read(); n=[0]; miss=[]
def g(m):
    p=m[1]
    if not os.path.exists(p): miss.append(p); return m[0]
    b=open(p,'rb').read(); v=f'"{p}":"{len(b)}:{hashlib.sha256(b).hexdigest()[:10]}"'; n[0]+=v!=m[0]; return v
t=re.sub(r'"(assets[^"]+)":"\d+:\w+"',g,s); open(f,'w',encoding='utf8',newline='').write(t); print('고침',n[0],'없는 파일',miss)
