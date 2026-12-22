# v4.73 Real-ESRGAN(작은 만화용 모델)을 torch 없이 onnxruntime 으로: up4(rgb float 0..1) → 4배
import zipfile,pickle,numpy as np,onnx,onnxruntime as ort,os
from onnx import helper as H,TensorProto as T,numpy_helper as N
def load(p):
    z=zipfile.ZipFile(p); r=[n for n in z.namelist() if n.endswith('data.pkl')][0]; root=r[:-8]
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a:(np.lib.stride_tricks.as_strided(st[off:],size,[q*st.itemsize for q in stride]) if size else st[off]).copy()
            if n=='OrderedDict': from collections import OrderedDict; return OrderedDict
            if m=='torch': return n
            raise Exception((m,n))
        def persistent_load(s,i): return np.frombuffer(z.read(root+'data/'+i[2]),{'FloatStorage':np.float32,'HalfStorage':np.float16}[i[1]]).astype(np.float32)
    d=U(z.open(r)).load(); return d.get('params_ema') or d.get('params') or d
def build(p,out):
    d=load(p); nodes=[];ini=[];x='x';ks=sorted({int(k.split('.')[1]) for k in d})
    for i in ks:
        w=d[f'body.{i}.weight']
        if w.ndim==4: ini+=[N.from_array(w,f'w{i}'),N.from_array(d[f'body.{i}.bias'],f'b{i}')]; nodes.append(H.make_node('Conv',[x,f'w{i}',f'b{i}'],[f'o{i}'],pads=[1]*4,kernel_shape=[3,3]))
        else: ini.append(N.from_array(w.reshape(-1,1,1),f's{i}')); nodes.append(H.make_node('PRelu',[x,f's{i}'],[f'o{i}']))
        x=f'o{i}'
    ini+=[N.from_array(np.array([1,1,4,4],np.float32),'sc')]
    nodes+=[H.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'),H.make_node('Resize',['x','','sc'],['up'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric'),H.make_node('Add',['ps','up'],['y'])]
    g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],ini)
    m=H.make_model(g,opset_imports=[H.make_opsetid('',13)]); m.ir_version=8; onnx.save(m,out)
S={}
def up4(im,model='anime'):
    if model not in S:
        o=f'/tmp/{model}.onnx'
        if not os.path.exists(o): build({'anime':'/tmp/realesr-animevideov3.pth','photo':'/tmp/realesr-general-x4v3.pth'}[model],o)
        S[model]=ort.InferenceSession(o,providers=['CPUExecutionProvider'])
    return np.clip(S[model].run(None,{'x':im.transpose(2,0,1)[None].astype(np.float32)})[0][0].transpose(1,2,0),0,1)
def up4a(rgba,model='anime'):   # 투명 그림: 테두리 색을 바깥으로 번지게 한 뒤 키우고, 투명도는 따로 키움
    import cv2; a=rgba[...,3].astype(np.float32)/255; c=rgba[...,:3].astype(np.float32)/255; w=(a>.6).astype(np.float32); s=c*w[...,None]; b=w.copy(); f=c.copy(); done=w>0
    for r in (3,7,15,31,63):
        n=cv2.blur(s,(r,r)); q=cv2.blur(b,(r,r)); m=(~done)&(q>1e-4); f[m]=n[m]/q[m][:,None]; done|=m
    f[~done]=.5; R=up4(f,model); A=up4(np.repeat(a[...,None],3,2),model).mean(2); A=np.clip((A-.06)/.9,0,1); return (np.dstack([R,A])*255+.5).astype(np.uint8)
