# ตัดคนออกจากพื้นหลัง + แยกผม ผิวหน้า ผิวตัว เสื้อผ้า ลง seg/<id>.npz
import cv2,numpy as np,sys,onnxruntime as ort
from ai_edge_litert.interpreter import Interpreter
o=ort.SessionOptions(); o.intra_op_num_threads=4; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False; bi=None; it=Interpreter('m/mc.tflite',num_threads=4); it.allocate_tensors(); I,O=it.get_input_details()[0],it.get_output_details()[0]
def matte(im):
    global bi; bi=bi or ort.InferenceSession('m/BiRefNet-portrait-epoch_150.onnx',o)
    x=(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).astype('f4')/255-[.485,.456,.406])/[.229,.224,.225]; y=bi.run(None,{bi.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('f4')})[0].squeeze(); y=1/(1+np.exp(-y)); return cv2.resize(y,im.shape[1::-1],interpolation=cv2.INTER_CUBIC)
def mc(im): it.set_tensor(I['index'],(cv2.resize(im,(256,256),interpolation=cv2.INTER_AREA)/255).astype('f4')[None]); it.invoke(); y=it.get_tensor(O['index'])[0]; y=np.exp(y-y.max(-1,keepdims=True)); return y/y.sum(-1,keepdims=True)
def parts(im):
    # ภาพเต็มหยาบเกินไป จึงซอยเป็นหน้าต่างสี่เหลี่ยมจัตุรัสซ้อนกันแล้วเฉลี่ย
    h,w=im.shape[:2]; A=np.zeros((h,w,6),'f4'); W=np.zeros((h,w,1),'f4')
    for s in (min(h,w),int(min(h,w)*.62),int(min(h,w)*.40)):
        for y in [*range(0,h-s,max(1,s//2)),h-s]:
            for x in [*range(0,w-s,max(1,s//2)),w-s]:
                y0,x0=min(y,h-s),min(x,w-s); p=cv2.resize(mc(im[y0:y0+s,x0:x0+s]),(s,s)); k=np.minimum.outer(np.hanning(s+2)[1:-1]+.02,np.hanning(s+2)[1:-1]+.02)[...,None].astype('f4')*(min(h,w)/s)**.5+1e-4; A[y0:y0+s,x0:x0+s]+=p*k; W[y0:y0+s,x0:x0+s]+=k
    return A/W
for i in sys.argv[1:]:
    import os
    if os.path.exists(f'seg/{i}.npz'): z=np.load(f'seg/{i}.npz'); c=z['im']; q=parts(c); np.savez_compressed(f'seg/{i}.npz',im=c,a=z['a'],q=(q*255).astype('u1')); print(i,'q'); continue
    im=cv2.imread(f'hi/{i}.jpg')[...,::-1]; a=matte(im); ys,xs=np.where(a>.5); p=30; y0,y1,x0,x1=max(0,ys.min()-p),ys.max()+p,max(0,xs.min()-p),xs.max()+p; c=im[y0:y1,x0:x1]; k=1500/c.shape[0]; c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); a=np.clip(cv2.resize(a[y0:y1,x0:x1],c.shape[1::-1]),0,1); q=parts(c); np.savez_compressed(f'seg/{i}.npz',im=c.astype('u1'),a=(a*255).astype('u1'),q=(q*255).astype('u1'))
    C=np.array([[0,0,0],[90,50,30],[240,190,160],[255,150,120],[90,120,220],[255,220,60]]); v=C[q.argmax(-1)]*a[...,None]; cv2.imwrite(f'seg/{i}.jpg',np.hstack([c,(c*a[...,None]+255*(1-a[...,None])),v]).astype('u1')[...,::-1]); print(i,c.shape)
