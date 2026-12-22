// v4.63 기물별 고유 이펙트 그림 (밝기+투명도) : 9줄 x 8칸, 칸 192 + 길 무늬 3장
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 192
#define SS 2
typedef float f;
static unsigned hs(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static f rn(int x,int y,int s){return (hs(x,y,s)&0xffffff)/16777215.f;}
static f vn(f x,f y,int s){int a=floorf(x),b=floorf(y);f u=x-a,v=y-b;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);return (rn(a,b,s)*(1-u)+rn(a+1,b,s)*u)*(1-v)+(rn(a,b+1,s)*(1-u)+rn(a+1,b+1,s)*u)*v;}
static f fbm(f x,f y,int s,int o){f a=.5,r=0,t=0;for(int i=0;i<o;i++){r+=a*vn(x,y,s+i*17);t+=a;a*=.5;x=x*2.03f+1.7f;y=y*2.03f+9.2f;}return r/t;}
static f sm(f a,f b,f x){f t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
static f cl(f x){return x<0?0:x>1?1:x;}
static f ga(f x,f w){return expf(-x*x/(w*w));}
// 각도 방향으로 이어지는 잡음
static f pn(f a,f r,f k,int s,int o){return fbm(cosf(a)*k+20,sinf(a)*k+r+20,s,o);}
#define PI 3.14159265f
static void px(int row,f u,f x,f y,f*L,f*A){
  f r=hypotf(x,y),a=atan2f(y,x),v=0,al=0,e=1-powf(1-u,2.4f),fd=1-sm(.55f,1.f,u);
  if(row==0){ // cone: 차 — 앞으로 뚫고 나가는 활 모양 충격
    f hd=-.55f+1.35f*e; f w=.12f+.62f*sqrtf(cl((hd-x)/1.5f)); f d=fabsf(y)-w*(.35f+.65f*e); f bow=ga(d,.05f+.05f*u)*sm(-1.f,.1f,x+ .4f)*sm(hd+.03f,hd-.05f,x);
    f st=fbm(x*2.2f-u*5,y*17,3,4), body=sm(.02f,-.12f,d)*sm(hd,hd-.12f,x)*sm(-1.05f+u*.9f,-.2f+u*.6f,x);
    f str=powf(cl(st*1.7f-.42f),1.6f)*body; f core=ga(y,.05f+.10f*cl(hd-x))*body*(1-u*.8f); f tip=ga(hypotf(x-hd+.05f,y*1.4f),.13f)*(1-u);
    v=.35f+.75f*bow+.9f*core+tip; al=cl(bow*1.1f+str*1.15f+core+tip*1.3f)*fd;
  } else if(row==1){ // bloom: 포 — 꽃처럼 피는 폭발
    f R=.2f+.68f*e, n=pn(a,r*2.4f-u*2.2f,2.2f,11,5), n2=pn(a,r*5-u*3,5,31,4), pet=.5f+.5f*cosf(a*9+n*5); f ed=R*(.72f+.22f*pet+.3f*(n-.5f));
    f d=r-ed; f in=sm(.05f,-.10f,d); f hollow=u<.3f?1:sm(ed-.55f*u*1.4f-.02f,ed-.1f,r); f heat=cl(1.25f-u*1.1f-(r/ed)*.45f+(n2-.5f)*1.1f); f rim=ga(d+.03f,.05f);
    f ray=powf(cl(.5f+.5f*cosf(a*14+rn((int)((a+PI)*2.2f),0,4)*6)),14)*sm(ed*.8f,ed,r)*sm(ed+.38f*e,ed+.05f,r)*(1-u);
    v=heat*.95f+rim*.35f+ray; al=cl(in*hollow*(.55f+.75f*n2)+rim*.8f*(1-u)+ray*1.2f)*fd;
  } else if(row==2){ // claw: 마 — 휘몰아치는 발차기 초승달 셋
    for(int i=0;i<3;i++){ f R=.86f-i*.2f, hd=-2.6f+5.0f*(1-powf(1-cl(u*1.35f-i*.07f),2.2f))+i*.5f, da=hd-a; while(da<0)da+=2*PI; while(da>=2*PI)da-=2*PI; f ln=2.6f*(1-u*.25f); f t=cl(1-da/ln); f w=.085f*powf(t,.7f)*sm(0,.75f,da+.06f)*(1-.25f*i)+.002f; f rr=R-.10f*(1-t)*(1-t); f d=(r-rr); f nn=pn(a,r*7,6,51+i,3);
      f q=(d<0?ga(d,w*1.9f*(.6f+.8f*nn)):ga(d,w*.55f))*sm(0,.12f,t)*sm(ln,ln*.4f,da); if(u*1.35f-i*.07f<=0)q=0; v+=q*(.35f+t*.9f); al=1-(1-al)*(1-cl(q*1.35f)); }
    al*=fd;
  } else if(row==3){ // quake: 상 — 솟구치는 땅 가시 고리
    f R=.22f+.62f*e, k=17, id=floorf((a+PI)/(2*PI)*k), fr=(a+PI)/(2*PI)*k-id-.5f; f h=(.13f+.20f*rn((int)id,1,7))*sinf(PI*cl(u*1.15f+.12f)); f base=R+(rn((int)id,2,7)-.5f)*.07f; f ax=fr/k*2*PI*r; f w=.075f*(1-cl((r-base)/h)); int on=r>base-.03f&&r<base+h; f sp=on?sm(w,w-.018f,fabsf(ax)):0; f face=ax>0?.95f:.42f;
    f n=fbm(x*7,y*7,61,4), rg=ga(r-R+.05f,.06f)*(.5f+n), crk=powf(cl(1-fabsf(fbm(x*4,y*4,71,4)-.5f)*16),1.5f)*sm(R,R-.3f,r)*(1-u*.7f);
    v=sp*(face*(.55f+.5f*n))+rg*.7f+crk*.8f; al=cl(sp*1.1f+rg*.85f+crk*.8f)*fd;
  } else if(row==4){ // hex: 사 — 육각 방패가 펼쳐졌다 조각조각 꺼짐
    f s=.155f, qx=x/s, qy=y/s; f h1=qx*.57735f*1.f, bx,by; { f px=qx,py=qy; f A1=fmodf(px+100*1.7320508f,1.7320508f)-.8660254f,B1=fmodf(py+100*3,3.f)-1.5f, A2=fmodf(px+.8660254f+100*1.7320508f,1.7320508f)-.8660254f,B2=fmodf(py+1.5f+100*3,3.f)-1.5f; if(A1*A1+B1*B1<A2*A2+B2*B2){bx=A1;by=B1;}else{bx=A2;by=B2;} } (void)h1;
    f gx=qx-bx,gy=qy-by, gr=hypotf(gx,gy)*s; f hd=fmaxf(fabsf(bx),fabsf(bx)*.5f+fabsf(by)*.8660254f); f edge=sm(.70f,.80f,hd)*sm(.87f,.84f,hd); f rnk=rn((int)roundf(gx*3),(int)roundf(gy*3),9); f open=sm(gr*.45f,gr*.45f+.12f,u), off=sm(.45f+rnk*.5f,.53f+rnk*.5f,u); f vis=open*(1-off)*sm(.9f,.86f,gr+.06f);
    f fl=ga(u-gr*.45f-.08f,.07f), rim=ga(r-.90f,.035f)*open*(1-sm(.6f,.95f,u)); f fres=.14f+.5f*r*r;
    v=(edge*.75f+fres*.5f+fl*.9f)*vis+rim; al=cl((edge*.85f+fres*.5f+fl*.6f)*vis+rim);
  } else if(row==5){ // lance: 졸 — 찌르기 창끝 + 고리 셋
    f hd=-.9f+1.8f*(1-powf(1-cl(u*1.5f),2.6f)), tl=-.95f+1.75f*powf(u,1.4f); f t=cl((x-tl)/(hd-tl+.001f)); int in=x>tl&&x<hd; f w=.075f*powf(t,1.3f)*(1-powf(t,14)); f n=fbm(x*3-u*6,y*22,81,4); f q=in?ga(y,w+.004f):0, q2=in?ga(y,w*2.4f+.01f)*powf(cl(n*1.8f-.4f),1.3f):0; f tip=ga(hypotf((x-hd+.04f)*.8f,y),.075f)*(1-u); f rg=0;
    for(int i=0;i<3;i++){ f c=-.45f+i*.42f, uu=cl((u-.12f-i*.1f)/.6f); if(uu<=0||uu>=1)continue; f R=.10f+.30f*uu; f d=hypotf((x-c)*2.9f,y)-R; rg+=ga(d,.035f)*(1-uu)*(1-.2f*i); }
    v=q*1.05f+q2*.5f+tip*1.3f+rg*.75f; al=cl(q*1.2f+q2*.8f+tip*1.5f+rg)*(1-sm(.7f,1.f,u));
  } else if(row==6){ // royal: 궁 — 금빛 만다라
    f sc=.55f+.45f*e; f R=r/sc, b=a+u*.5f; f p1=.5f+.5f*cosf(b*8), p2=.5f+.5f*cosf(b*16+PI), c=a-u*.8f; f k=0; k+=ga(R-.88f,.016f)+ga(R-.80f,.009f)+ga(R-.34f,.012f); k+=ga(R-(.46f+.28f*p1),.017f); k+=ga(R-(.40f+.20f*p2),.010f)*.8f; f sp=powf(.5f+.5f*cosf(c*24),26); k+=sp*sm(.80f,.82f,R)*sm(.88f,.86f,R)*.9f; k+=powf(.5f+.5f*cosf(b*8),60)*sm(.9f,.93f,R)*sm(1.02f,.94f,R);
    f ray=powf(cl(pn(a+u*.3f,0,5,91,3)*1.7f-.35f),2)*sm(1.f,.1f,R)*.55f; f core=ga(R,.17f)*(1-u); f in=sm(0,.12f,u);
    v=k*.95f+ray*.6f+core; al=cl(k+ray+core)*in*fd*sm(1.02f,.98f,r);
  } else if(row==7){ // skirt: 바닥으로 퍼지는 먼지 치마
    f R=.12f+.78f*e, n=pn(a,r*3-u*2.4f,3.2f,101,5), th=.10f+.18f*u; f d=r-R-(n-.5f)*.22f; f b=d>0?ga(d,th*.45f):ga(d,th*1.25f); f li=cl(.5f+(n-.5f)*2.2f-y*.35f); v=.25f+li*.75f; al=cl(b*(.35f+1.1f*n))*(1-powf(u,1.5f));
  } else { // vortex: 회오리
    f sp=a*2+logf(r+.08f)*5.5f-u*7; f n=fbm(cosf(a)*3+r*3,sinf(a)*3-u*3,111,4); f arm=powf(.5f+.5f*cosf(sp+n*2.4f),2.2f); f R=.35f+.6f*e; f m=sm(R,R*.55f,r)*sm(.02f,.16f,r); v=.25f+arm*.95f; al=cl(arm*1.25f*(.4f+n))*m*fd*sm(0,.1f,u);
  }
  al*=sm(1.f,.93f,r); *L=cl(v); *A=cl(al);
}
int main(){
  int W=N*8,H=N*9+64; unsigned char*o=calloc(W*H,4);
  for(int row=0;row<9;row++)for(int fr=0;fr<8;fr++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){ f L=0,A=0; for(int s=0;s<SS*SS;s++){ f x=((i+(s%SS+.5f)/SS)/N*2-1),y=((j+(s/SS+.5f)/SS)/N*2-1),l,a; px(row,(fr+.5f)/8,x,y,&l,&a); L+=l*a; A+=a; } unsigned char*p=o+((row*N+j)*W+fr*N+i)*4; int g=A>0?L/A*255:0; p[0]=p[1]=p[2]=g; p[3]=A/(SS*SS)*255; }
  // 길 무늬 3장 512x64 (오른쪽이 머리): 바퀴 불길 · 비단 · 바람
  for(int k=0;k<3;k++)for(int j=0;j<64;j++)for(int i=0;i<512;i++){ f x=(i+.5f)/512,y=((j+.5f)/64)*2-1,v,a; f hd=sm(0,.7f,x)*sm(1.f,.97f,x);
    if(k==0){ f n=fbm(x*9,y*3.5f,5,5),n2=fbm(x*26,y*6,8,4); f w=.12f+.34f*(1-x)*n; f t=ga(fabsf(y)-.42f,w*.55f); v=.3f+.8f*x*n2+.35f*t; a=cl(t*(.35f+1.2f*n2)+ga(y,.5f)*.35f*powf(cl(n*1.8f-.5f),2))*hd; }
    else if(k==1){ f wv=.12f*sinf(x*14); f d=fabsf(y-wv*.5f); f pat=powf(.5f+.5f*cosf(x*70),8)*powf(cl(1-d*2.2f),1); v=.45f+.4f*sm(.62f,.70f,d)+.5f*pat+.2f*fbm(x*30,y*4,4,3); a=sm(.80f,.74f,d)*(.42f+.5f*sm(.60f,.68f,d)+.45f*pat)*hd; }
    else { a=0;v=0; for(int q=0;q<5;q++){ f c=-.62f+q*.31f+.16f*sinf(x*7+q*1.9f); f w=.035f+.05f*rn(q,3,3); f st=rn(q,1,3)*.35f; f t=ga(y-c,w)*sm(st,st+.4f,x)*sm(1.f,.9f-rn(q,2,3)*.15f,x); a=1-(1-a)*(1-t*.9f); v+=t; } v=.4f+cl(v)*.6f; }
    unsigned char*p=o+((N*9+j)*W+k*512+i)*4; p[0]=p[1]=p[2]=cl(v)*255; p[3]=cl(a)*255; }
  printf("P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",W,H); fwrite(o,4,W*H,stdout); return 0; }
