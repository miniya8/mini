import cv2,numpy as np,glob,sys
cv2.setNumThreads(2)
def persp(im,yaw,pitch,fov,W,H):
    h,w=im.shape[:2]; f=W/2/np.tan(np.radians(fov)/2)
    x,y=np.meshgrid(np.arange(W,dtype=np.float32)-W/2,np.arange(H,dtype=np.float32)-H/2); z=np.full_like(x,f)
    p=np.radians(pitch); y2=y*np.cos(p)-z*np.sin(p); z2=y*np.sin(p)+z*np.cos(p)
    lon=np.arctan2(x,z2)+np.radians(yaw); lat=np.arctan2(-y2,np.hypot(x,z2))
    return cv2.remap(im,(((lon/(2*np.pi)+.5)%1)*w).astype(np.float32),((.5-lat/np.pi)*h).astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
if __name__=='__main__':
    rows=[]
    for f in sorted(glob.glob('*.jpg')):
        if f.startswith('p_') or f in('nebula.jpg','sheet.jpg'): continue
        im=cv2.imread(f)
        if im is None: print('bad',f); continue
        im=cv2.resize(im,(2048,1024),interpolation=cv2.INTER_AREA)
        r=np.hstack([persp(im,y,6,95,230,150) for y in range(-180,180,45)]); cv2.putText(r,f[:-4],(4,14),0,.45,(0,255,255),1); rows.append(r)
    n=len(rows)//2+1; 
    cv2.imwrite('sheet1.jpg',np.vstack(rows[:n])); cv2.imwrite('sheet2.jpg',np.vstack(rows[n:]))
