# v4.81 '단풍 계곡' 장기판을 실제 사진으로: 사암 바닥(Poly Haven sandstone_cracks) + 단풍잎(ambientCG LeafSet027·028), 모두 CC0
# 쓰는 법: python3 board_autumn_v481.py <내려받은 그림 폴더> <나갈 webp>
import sys,cv2,numpy as np
S,O=sys.argv[1:3]; W,H=1100,1240; rs=np.random.RandomState(11); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); e=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))
b=cv2.imread(f'{S}/dirt.jpg')[200:1440,300:1400].astype(np.float32)/255; l=b.mean(2,keepdims=True); lo=cv2.GaussianBlur(l,(0,0),60)[...,None]; d=l/lo   # 큰 얼룩은 고르게, 돌결만 남김
k=np.array([142,196,236],np.float32)/255*(1+(d-1)*.3); k*=(1.05-.12*(xx/W*.4+yy/H*.6))[...,None]; k*=(1-.34*np.exp(-e/70))[...,None]; k=np.clip(k,0,1)
L=[]
for n in('027','028'):
    c=cv2.imread(f'{S}/L{n}/LeafSet{n}_1K-JPG_Color.jpg').astype(np.float32)/255; a=cv2.morphologyEx(cv2.imread(f'{S}/L{n}/LeafSet{n}_1K-JPG_Opacity.jpg',0),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); m,lab,st,_=cv2.connectedComponentsWithStats((a>90).astype(np.uint8))
    for i in range(1,m):
        x,y,w,h,ar=st[i]
        if ar<6000: continue
        q=c[y:y+h,x:x+w].copy(); al=(a[y:y+h,x:x+w]/255.*(lab[y:y+h,x:x+w]==i)).astype(np.float32); al=cv2.GaussianBlur(al,(0,0),.6)
        hs=cv2.cvtColor(q,cv2.COLOR_BGR2HSV); g=np.clip((hs[...,0]-46)/30,0,1); hs[...,0]=hs[...,0]*(1-g)+(30-g*8)*g; hs[...,1]=np.clip(hs[...,1]*1.08,0,1); hs[...,0]*=.9; L.append((cv2.cvtColor(hs,cv2.COLOR_HSV2BGR),al))   # 초록 잎은 주황으로 물들임
def put(j,cx,cy,w,ang):
    global k
    q,al=L[j]; h0,w0=al.shape; s=w/max(w0,h0); M=cv2.getRotationMatrix2D((w0/2,h0/2),ang,s); M[:,2]+=[cx-w0/2,cy-h0/2]; f=dict(flags=cv2.INTER_AREA); A=np.clip(cv2.warpAffine(al,M,(W,H),**f),0,1); C=cv2.warpAffine(q*al[...,None],M,(W,H),**f)
    sh=cv2.GaussianBlur(np.roll(np.roll(A,int(w*.05),0),int(w*.03),1),(0,0),w*.035)[...,None]*.5; k=k*(1-sh*np.array([.85,.75,.6],np.float32)); A=A[...,None]; k=k*(1-A)+C*rs.uniform(.86,1.04)
P=[]
for i in range(150):   # 가장자리와 네 모서리에 모이게, 판 가운데는 비움
    s=rs.randint(4); t=rs.rand(); r=abs(rs.normal(0,1))*17-12; c=min(t,1-t)*2; r+=(1-c)**3*46; x,y=[(r,t*H),(W-r,t*H),(t*W,r),(t*W,H-r)][s]; P.append((x,y,rs.uniform(62,104)))
for x,y,w in sorted(P,key=lambda p:p[2]): put(rs.randint(len(L)),x,y,w,rs.uniform(0,360))
cv2.imwrite(O,(np.clip(k,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
