import cv2,numpy as np
O='/home/claude/proj/assets/images/ui/vs';W,H=1120,840
p=cv2.imread('/tmp/bg/p_1976.92.1.jpg')[78:930,1080:2216]; g=cv2.cvtColor(cv2.resize(p,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
m=np.zeros_like(g)
for x in (56,605): m[:,x-5:x+6]=255
g=cv2.inpaint(g,m,5,cv2.INPAINT_TELEA).astype(np.float32); r=np.zeros_like(g)
for a,b in ((0,56),(56,605),(605,W)):
    q=g[:,a:b]; paper=np.percentile(q,82); bk=cv2.GaussianBlur(np.maximum(q,paper*.82),(0,0),90,borderType=cv2.BORDER_REPLICATE); r[:,a:b]=np.clip((q/bk-.34)/.62,0,1)
for x in (56,605):   # 이음새 둘레 부드럽게
    for k in range(-14,15): r[:,x+k]=r[:,x+k]*(abs(k)/14)+(r[:,x-16]*(14-k)/28+r[:,x+16]*(14+k)/28)*(1-abs(k)/14)
v=np.array([30,24,24])*(1-r[...,None])+np.array([198,224,238])*r[...,None]; v=np.clip(v,0,255).astype(np.uint8)
cv2.imwrite(O+'/ink.webp',v,[cv2.IMWRITE_WEBP_QUALITY,66]); cv2.imwrite('/tmp/bg/ink.jpg',cv2.resize(v,(560,420)))
