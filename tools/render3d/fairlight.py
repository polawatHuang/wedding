import cv2,numpy as np
D='out/f/fair/'
GR=('amb','str','stall','car','wheel')
def tone(L):
    """แสงจริงเป็นภาพ: เรืองรอบหลอดไฟ แล้วกดโทนให้หลอดไม่ขาวทั้งดวง"""
    h,w=L.shape[:2]; br=np.clip(L-.9,0,14); g=0
    for s,k in((.006,.30),(.020,.13),(.06,.07)): g=g+k*cv2.GaussianBlur(br,(0,0),w*s)
    L=(L+g)*1.05; x=np.clip(L,0,None); y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return np.clip(y,0,1)**(1/2.2)
def night(h,w):
    Y,X=np.mgrid[0:h,0:w].astype('f4'); Y/=h; X/=w; t=np.clip(Y/.56,0,1)[...,None]; c=lambda s:np.array([int(s[i:i+2],16)/255 for i in(5,3,1)],'f4')**2.2; a=c('#0d0c2e')*(1-t)**1.5+c('#3a2a72')*t*(1-t)*2+c('#8a4a7c')*t**2.2; rg=np.random.default_rng(3)
    st=np.zeros((h,w),'f4')
    for i in range(int(420)): y=int(rg.random()**1.3*h*.5); x=int(rg.random()*w); r=w/900*(.6+rg.random()*1.1); cv2.circle(st,(x,y),max(1,int(r)),float(.25+.9*rg.random()**3),-1,cv2.LINE_AA)
    st=cv2.GaussianBlur(st,(0,0),w/1100); return a*.55+st[...,None]*np.array([1,.94,.9],'f4')*(1-t)
def compose(k,f=D+'lg/'):
    """k = ความสว่างของแต่ละกลุ่ม"""
    a=1; L=0
    for g in GR:
        e=np.load(f+g+'.npy').astype('f4'); L=L+e[...,:3]*k[g]; a=e[...,3:] if g=='amb' else a
    h,w=L.shape[:2]; return tone(L+night(h,w)*(1-np.clip(a,0,1)))
KL=dict(amb=1.,str=1.,stall=.8,car=.9,wheel=.85)
