import subprocess,numpy as np
SR=44100
def rd(n): 
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{n}.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
S=[('warcall',2780,2.6,.15,.5),('warhorn',2785,2.8,.13,.7),('bigboom',788,2.6,.2,.8),('glass',759,1.5,.15,.4),('heart',498,1.3,.2,.3),('deepwh',1143,1.8,.17,.4),('arrows',1487,0.8,.12,.2)]
out=[np.zeros((2205,2),np.float32)]; pos=.05
for id,n,d,rms,fo in S:
    a=rd(n); e=np.abs(a).max(1); st=max(0,int(np.argmax(e>e.max()*.04))-200); a=a[st:st+int(d*SR)]; f=int(fo*SR); f=min(f,len(a)//2); a[-f:]*=np.linspace(1,0,f)[:,None]**1.5; a[:60]*=np.linspace(0,1,60)[:,None]
    r=np.sqrt((a**2).mean()); a*=min(rms/r,.92/np.abs(a).max()); print(f"  {{ id: '{id}', preload: true, sprite: 'assets/audio/sfx/pack_vs.mp3', start: {pos:.3f}, dur: {len(a)/SR:.3f} }},"); out+=[a,np.zeros((int(.12*SR),2),np.float32)]; pos+=len(a)/SR+int(.12*SR)/SR
x=np.concatenate(out); p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k','/home/claude/proj/assets/audio/sfx/pack_vs.mp3'],input=x.astype(np.float32).tobytes())
