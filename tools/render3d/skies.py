"""ฟ้าเขียนมือของสามธีม: skies.py → out/b/sky_{vine,coast,forest}.png"""
import numpy as np,cv2
from fresco import noise,lin,kuwa
def ramp(t,K): xs=[k for k,_ in K]; C=np.array([lin(c) for _,c in K]); return np.stack([np.interp(t,xs,C[:,i]) for i in range(3)],-1)
def clouds(w,h,seed,sx=3.2,sc=.34,oct=7):
    n=noise(int(w/sx)+2,h,h*sc,seed,oct,.55); n=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); wy=noise(w,h,w*.25,seed+1,4)-.5; Y,X=np.mgrid[:h,:w].astype('f4'); return cv2.remap(n,X+wy*w*.05,Y+wy*h*.05,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def light(f,dx,dy,k): g=cv2.GaussianBlur(f,(0,0),3); M=cv2.warpAffine(g,np.float32([[1,0,dx],[0,1,dy]]),(f.shape[1],f.shape[0]),borderMode=cv2.BORDER_REFLECT); return np.clip(.5+(g-M)*k,0,1)
def brush(o,r,grain=.03,seed=5):
    b=(np.clip(o,0,1)*255).astype('u1'); a=kuwa(b,r).astype('f4')/255; h,w=a.shape[:2]; n=noise(w,h,4,seed,2)-.5; return np.clip(a+n[...,None]*grain,0,1)
wr=lambda n,a: cv2.imwrite('out/b/'+n,(np.clip(a,0,1)[...,::-1]*255).astype('u1'))
W,H=1400,1700
Y,X=np.mgrid[:H,:W].astype('f4'); u=X/W; t=Y/H # t=1 คือเส้นขอบฟ้า
# ไร่องุ่น: ตะวันตกดินสีทอง เมฆแถบรับแสงจากด้านล่าง
o=ramp(t,[(0,'#5d6d9b'),(.28,'#9a8fa6'),(.52,'#dba58c'),(.74,'#f6bf82'),(.90,'#ffd894'),(1,'#ffe6b0')]); f=clouds(W,H,4,2.6,.24); d=np.clip((f-.50+.10*np.exp(-((t-.55)/.3)**2)-.07*np.exp(-((u-.5)/.3)**2-((t-.3)/.22)**2))*5.5,0,1); d=d*d*(3-2*d); L=light(f,0,-16,9)
c=ramp(L,[(0,'#7d6b8c'),(.4,'#c98f8a'),(.65,'#f7b98a'),(1,'#fff0cf')]); a=(.86*d*(1-.35*t))[...,None]; o=o*(1-a)+c*a; g=np.exp(-((u-.74)/.34)**2-((t-1.0)/.26)**2)[...,None]; o=o+g*lin('#ffcf80')*.42; g=np.exp(-((u-.74)/.07)**2-((t-.985)/.05)**2)[...,None]; o=o*(1-g*.9)+lin('#fffbe6')*g*.9; wr('sky_vine.png',brush(o,5))
# ชายฝั่ง: ฟ้าใสจัด เมฆปุยขาวต่ำ ๆ
o=ramp(t,[(0,'#3f86cf'),(.35,'#78b1e6'),(.7,'#b8d9f3'),(1,'#eaf4f8')]); f=clouds(W,H,24,1.5,.30); d=np.clip((f-.515+.12*np.clip(t-.45,0,1)-.10*np.exp(-((u-.5)/.32)**2-((t-.4)/.25)**2))*6,0,1); d=d*d*(3-2*d); L=light(f,14,-20,10); c=ramp(L,[(0,'#9fb9dd'),(.4,'#d5e2f2'),(.7,'#fdf8f0'),(1,'#ffffff')]); a=(.93*d)[...,None]; wr('sky_coast.png',brush(o*(1-a)+c*a,4))
# สวนหมอก: เช้ามืดครึ้มหมอก เขียวหม่นอมทอง
o=ramp(t,[(0,'#a9bdb4'),(.4,'#cdd6c6'),(.75,'#efe6cf'),(1,'#f8efda')]); f=clouds(W,H,33,2.6,.3); L=light(f,10,-18,7); c=ramp(L,[(0,'#aebdb8'),(.5,'#dfe0d2'),(1,'#fffaf0')]); a=(np.clip((f-.45)*3.4,0,1)*.65)[...,None]; o=o*(1-a)+c*a; g=np.exp(-((u-.35)/.3)**2-((t-.5)/.25)**2)[...,None]; wr('sky_forest.png',brush(o+g*.10*lin('#fff0c8'),6))
