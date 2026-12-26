"""อบชุดสีของธีม: ย้ายเฉดเฉพาะโทนกุหลาบ (แดง-ชมพู-พีช) เก็บใบไม้ ทอง และผิวคนไว้
รันใหม่เมื่อแก้รูปต้นฉบับใน frontend/public/studio/assets: python3 tools/bake_skins.py (ต้องมี numpy, opencv-python-headless, pillow)"""
import cv2,numpy as np,os,sys
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../frontend/public/studio/assets/')
L=[f'open-{i}' for i in range(12)]+['envelope','petals','palms','backdrop','frame-top','frame-bottom','wisteria','gift-back','gift-front','spray','watch-roses','cheers-roses','table','dance','barn']
S=dict(lavender=(268,.75,.80,1.0,.96),blue=(212,.70,.78,1.0,.97),sage=(38,.3,.30,.60,1.0))
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def skin(im,s,n):
    hue,spread,sat,lift,val=S[s]; a=im.astype('f4')/255; h,sa,v=np.moveaxis(cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV),-1,0); d=(h+180)%360-180
    hi=(26,38) if n.startswith('open') else (21,29) if n=='table' else (30,44); w=ss(d,-75,-50)*(1-ss(d,*hi)); w=np.maximum(w,(1-ss(v,.05,.16))*(np.abs(d)<150)*(n!='table')*(s=='sage')); w*=ss(sa,.015,.05)
    # แสงทองตอนเปิดซองสว่างจ้า ต้องคงเป็นทอง
    if n.startswith('open'): w*=1-ss(sa*v,.42,.62)*ss(d,18,28)
    nh=(hue+(d-12)*spread)%360; ns=np.clip(sa*sat,0,1); nv=np.clip((1-(1-v)*lift)*val,0,1)
    if s=='sage':
        if n=='wisteria': w=np.maximum(w,ss(np.abs(d),60,80)*(1-ss(np.abs(d),150,170))*ss(sa,.03,.1)*(h>190)) # ดอกม่วงต้องขาวตามชุดสี
        if n=='envelope' or n.startswith('open'): sat=.52; nv=np.clip((1-(1-v)*1.45)*val,0,1) # ขาวล้วนแล้วตราประทับจม ต้องเพิ่มเงา
        ns=np.clip(sa*sat+.02,0,.24)
    o=cv2.cvtColor(np.dstack([nh,ns,nv]).astype('f4'),cv2.COLOR_HSV2RGB); r=a.copy(); r[...,:3]=a[...,:3]*(1-w[...,None])+o*w[...,None]; return (np.clip(r,0,1)*255).round().astype('u1')
def run(n):
    im=np.asarray(Image.open(A+n+'.webp').convert('RGBA')); shade=n in('dance','barn')
    for s in S:
        os.makedirs(A+s,exist_ok=True); r=skin(im,s,n)
        if shade: k=1-ss(im[...,3:]/255.,.8,.97); r=(im*(1-k)+r*k).round().astype('u1') # เงาบนพื้นเท่านั้น ห้ามแตะผิวและชุด
        o=Image.fromarray(r); o=o if im[...,3].min()<255 else o.convert('RGB'); o.save(A+s+'/'+n+'.webp',quality=76,alpha_quality=75,method=4)
if __name__=='__main__':
    from multiprocessing import Pool
    Pool(4).map(run,L)
