"""ท้องฟ้าภาพเขียน: เมฆจากนอยส์หลายชั้น ลงแสงจากซ้ายบน แล้วเกลี่ยเป็นรอยพู่กัน"""
import numpy as np,cv2
def noise(w,h,s,seed,oct=6,rough=.55):
    r=np.random.default_rng(seed); o=np.zeros((h,w),'f4'); a=1;t=0
    for i in range(oct):
        n=r.random((max(3,int(h/s)+3),max(3,int(w/s)+3))).astype('f4'); o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=rough; s=max(2,s/2)
    return o/t
def lin(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],'f4')/255
def fresco(w,h,seed=3,up=1.):
    Y,X=np.mgrid[:h,:w].astype('f4'); u,v=X/w,Y/w; wx,wy=noise(w,h,w*.30,seed+1,5)-.5,noise(w,h,w*.30,seed+2,5)-.5
    base=noise(w,h,w*.42,seed,7,.56); f=cv2.remap(base,X+wx*w*.34,Y+wy*w*.34,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    # เปิดฟ้าตรงกลาง เมฆกองริมสองข้างและด้านล่าง
    t=Y/h; mask=.17*np.abs(u-.5)**1.2*2+.20*np.clip(t-.62,0,1)*2.2-.07*np.exp(-((u-.5)/.23)**2-((t-.34)/.22)**2)
    d=np.clip((f+mask-.50)*5.2,0,1); d=d*d*(3-2*d); hgt=cv2.GaussianBlur((f+mask)*1.0,(0,0),w*.004); big=cv2.GaussianBlur(f+mask,(0,0),w*.035)
    s=w*.022; M=lambda a,dx,dy:cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(w,h),borderMode=cv2.BORDER_REFLECT)
    L=np.clip(.5+(hgt-M(hgt,s,s*1.3))*7.5+(big-M(big,s*3,s*4))*3.2,0,1)
    sky=lin('#7fa3d6')*(1-t[...,None])+lin('#c9d8ea')*t[...,None]; sky=sky*(1-.35*np.exp(-((u-.52)/.3)**2-((t-.36)/.25)**2)[...,None])+lin('#e8eef2')*(.35*np.exp(-((u-.52)/.3)**2-((t-.36)/.25)**2)[...,None])
    ramp=np.stack([np.interp(L,[0,.28,.5,.72,1],[lin(c)[k] for c in('#8d86a8','#b99aa4','#e3b49a','#f7d9b8','#fff6e6')]) for k in range(3)],-1); warm=np.clip(t*1.1+.05,0,1)[...,None]; ramp=ramp*(.90+.10*warm)+lin('#ffdfc0')*.06*warm
    o=sky*(1-d[...,None])+ramp*d[...,None]; veil=np.clip(noise(w,h,w*.5,seed+9,6)-.45,0,1)[...,None]*.9; o=o*(1-veil)+lin('#fbe9da')*veil
    im=(np.clip(o,0,1)*255).astype('u1'); im=kuwa(im,max(3,int(w*.0055))); a=im.astype('f4')/255
    g=noise(w,h,6,seed+20,2)-.5; b=noise(w,h,w*.02,seed+21,3)-.5; a+=g[...,None]*.045+b[...,None]*.05; return np.clip(a,0,1)
def kuwa(im,r):
    """รอยพู่กัน: เลือกย่านข้างเคียงที่สีเรียบที่สุดในแปดทิศ"""
    f=im.astype('f4'); g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype('f4'); H,W=g.shape; best=np.full((H,W),1e9,'f4'); out=f.copy(); wt=np.zeros((H,W,1),'f4'); acc=np.zeros_like(f)
    for k in range(8):
        a=k*np.pi/4; K=np.zeros((4*r+1,4*r+1),'f4'); c=2*r; cv2.ellipse(K,(int(c+np.cos(a)*r),int(c+np.sin(a)*r)),(int(r*1.1),int(r*.6)),np.degrees(a),0,360,1,-1); K/=K.sum(); m=cv2.filter2D(f,-1,K); v=cv2.filter2D(g*g,-1,K)-cv2.filter2D(g,-1,K)**2; w=1/(1+np.maximum(v,0))**4; acc+=m*w[...,None]; wt+=w[...,None]
    return np.clip(acc/wt,0,255).astype('u1')
def photo(w,h,f,cx=.5,zoom=1.,flip=False,calm=.5):
    """เมฆจากภาพถ่ายจริง (Pexels 531756) ลงสีใหม่เป็นเฟรสโกพีช-ฟ้าหม่น แล้วเกลี่ยเป็นรอยพู่กัน"""
    im=cv2.imread(f)[...,::-1]; H,W=im.shape[:2]; hh=int(H/zoom); ww=min(W,int(hh*w/h)); hh=int(ww*h/w); x=int((W-ww)*cx); y=(H-hh)//2; im=cv2.resize(im[y:y+hh,x:x+ww],(w,h),interpolation=cv2.INTER_CUBIC); im=im[:,::-1] if flip else im
    a=im.astype('f4')/255; Y,X=np.mgrid[:h,:w].astype('f4'); u,t=X/w,Y/h
    d=np.clip((a[...,0]/(a[...,2]+.02)-.12)/.62,0,1); d=d*d*(3-2*d); L=a.mean(2); lo=cv2.GaussianBlur(L,(0,0),w*.05); L=np.clip(.62+(L-.72)*1.5+(L-lo)*.5,0,1)
    sky=lin('#86a8d2')*(1-t[...,None])+lin('#bfd3e6')*t[...,None]; ramp=np.stack([np.interp(L,[0,.25,.5,.75,1],[lin(c)[k] for c in('#a493b4','#cda5a8','#ecbf9f','#fbe0c0','#fffaf0')]) for k in range(3)],-1)
    o=sky*(1-d[...,None])+ramp*d[...,None]; g=np.exp(-((u-.5)/.34)**2-((t-.33)/.24)**2)[...,None]*calm; o=o*(1-g)+(o*.35+lin('#eaf0f4')*.65)*g; o=o*.94+lin('#ffe6cf')*.06
    b=(np.clip(o,0,1)*255).astype('u1'); r=max(3,int(w*.0045)); a=kuwa(kuwa(b,r),max(2,r//2)).astype('f4')/255*.86+o*.14
    n=noise(w,h,5,seed:=20,2)-.5; b=noise(w,h,w*.02,21,3)-.5; return np.clip(a+n[...,None]*.05+b[...,None]*.05,0,1)
if __name__=='__main__':
    import sys; F=sys.argv[1]; wr=lambda n,a: cv2.imwrite('out/b/'+n,(a[...,::-1]*255).astype('u1'))
    wr('fresco.png',photo(1350,2925,F,.62)); wr('fresco2.png',photo(1200,1200,F,.3,1.6,True,.25))
