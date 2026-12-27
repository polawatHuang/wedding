"""ลายปูนปั้นก้านขดใบอะแคนทัส เป็นแผนที่ความสูง (PNG 16 บิต) ใช้กดนูนบนกระดาษและปูน"""
import numpy as np,cv2,math
class Pad:
    def __init__(s,w,h,ppu): s.W,s.H,s.k=int(w*ppu),int(h*ppu),ppu; s.h=np.zeros((s.H,s.W),'f4')
    def dab(s,x,y,r,z=1.):
        k=s.k; X,Y,R=x*k,s.H-y*k,max(1.2,r*k); x0,x1,y0,y1=int(max(0,X-R-1)),int(min(s.W,X+R+2)),int(max(0,Y-R-1)),int(min(s.H,Y+R+2))
        if x0>=x1 or y0>=y1: return
        yy,xx=np.mgrid[y0:y1,x0:x1]; d=((xx-X)**2+(yy-Y)**2)/(R*R); v=np.sqrt(np.clip(1-d,0,1))*z*min(1.3,(r/.09)**.5); s.h[y0:y1,x0:x1]=np.maximum(s.h[y0:y1,x0:x1],v)
    def stroke(s,P,R,z=1.):
        P=np.array(P,float); R=np.array(R,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(2,int(L[-1]*s.k/1.3)); t=np.linspace(0,L[-1],n)
        for x,y,r in zip(np.interp(t,L,P[:,0]),np.interp(t,L,P[:,1]),np.interp(t,L,R)): s.dab(x,y,r,z)
def leaf(p,x,y,a,L,w,curl,z=.9):
    """ใบอวบปลายม้วน มีร่องกลางใบ"""
    P=[];R=[];b=a
    for j in range(26):
        t=j/25; P.append((x,y)); R.append(w*(math.sin(math.pi*min(1,t*.92+.08))**.75)*(1-.45*t)+.006); b+=curl*(.25+2.4*t*t)/25*1.5; x+=math.cos(b)*L/25; y+=math.sin(b)*L/25
    p.stroke(P,R,z); return P[-1],b
def scroll(p,x,y,a,L,turns,r,leaves=9,sg=1,rng=None,depth=0,tight=2.0):
    """ก้านโค้งม้วนเป็นขดหอย แตกใบสลับข้าง ปลายเป็นดอกตูม"""
    n=150; P=[];A=[];b=a; ds=L/n
    for j in range(n+1):
        t=j/n; P.append((x,y)); A.append(b); b+=sg*turns*6.2832*((tight+1)*t**tight)/n; x+=math.cos(b)*ds*(1.25-.75*t); y+=math.sin(b)*ds*(1.25-.75*t)
    p.stroke(P,[r*(1.15-.65*j/n) for j in range(n+1)],1); cx,cy=P[-1]; p.dab(cx,cy,r*1.9,1.15)
    for i in range(6): p.dab(cx+math.cos(i*1.047)*r*2.1,cy+math.sin(i*1.047)*r*2.1,r*1.05,.9)
    for i in range(leaves):
        t=.05+.72*i/max(1,leaves-1); j=int(t*n); s=1 if i%2 else -1; k=1-.45*t; leaf(p,*P[j],A[j]+s*.55*1,L*.17*k,r*1.75*k,s*1.5)
        if i%2==0: leaf(p,*P[j],A[j]-s*.35,L*.11*k,r*1.2*k,-s*1.9)
    return P,A
def blossom(p,x,y,r,n=6):
    for i in range(n):
        a=i*6.2832/n+.3
        for q in (.55,.8,1.0): p.dab(x+math.cos(a)*r*q*.75,y+math.sin(a)*r*q*.75,r*.36,.95)
    p.dab(x,y,r*.32,1.35)
def finish(h,blur=1.2,tex=.0,seed=1):
    h=cv2.GaussianBlur(h,(0,0),blur); 
    if tex: n=np.random.default_rng(seed).normal(0,1,h.shape).astype('f4'); h=h+tex*(cv2.GaussianBlur(n,(0,0),1.4)*2+cv2.GaussianBlur(n,(0,0),5)*6)
    return h
def save(h,f): a=np.clip((h+.2)/2,0,1); cv2.imwrite(f,(a*65535).astype('u2'))
def acan(p,x,y,a,L,w,sg=1,n=4):
    """ใบอะแคนทัส: นิ้วใบซ้อนกันเป็นพัด ปลายม้วนไปทางเดียวกัน"""
    for k in range(n):
        t=k/(n-1) if n>1 else 0; leaf(p,x-math.cos(a)*w*k*.2,y-math.sin(a)*w*k*.2,a+sg*(.15-.62*t*1.5),L*(1-.42*t),w*(1-.25*t),sg*(1.7-.5*t),.95-.08*k)
def volute(p,cx,cy,R,a0,sg,turns=1.75,r=.1,frm=None,leaves=5,bud=True):
    """ก้านจากจุด frm โค้งเข้าหาขดหอยรอบ (cx,cy)"""
    n=170; Sp=[]
    for j in range(n+1):
        t=j/n; a=a0+sg*turns*6.2832*t; q=R*((1-t)**1.05*.86+.14); Sp.append((cx+math.cos(a)*q,cy+math.sin(a)*q))
    P=[]
    if frm is not None:
        p0=np.array(frm[:2],float); p3=np.array(Sp[0]); d=np.array([-math.sin(a0),math.cos(a0)])*sg; D=np.linalg.norm(p3-p0); p1=p0+np.array([math.cos(frm[2]),math.sin(frm[2])])*D*.42; p2=p3-d*D*.42
        P=[tuple((1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3) for t in np.linspace(0,1,60)[:-1]]
    A=P+Sp; N=len(A); p.stroke(A,[r*(.75+.5*math.sin(math.pi*min(1,i/N*1.4)))*(1-.45*i/N) for i in range(N)],1.05)
    # ร่องบนก้านให้ดูเป็นแถบม้วน
    if bud: blossom(p,cx,cy,R*.26,6)
    for k in range(leaves): # ใบด้านนอกขด
        j=int((.02+.40*k/max(1,leaves-1))*n); x,y=Sp[j]; a=a0+sg*turns*6.2832*j/n+sg*1.57-sg*.75; acan(p,x,y,a,R*(.62-.05*k),R*.115,-sg*-1,4)
    m=len(P)
    for k,t in enumerate((.12,.34,.56,.78)): # ใบสองข้างก้าน
        if m:
            i=int(t*m); x,y=A[i]; dx,dy=A[i+2][0]-x,A[i+2][1]-y; b=math.atan2(dy,dx); s=1 if k%2 else -1; acan(p,x,y,b+s*.5,R*.58,R*.10,s,4)
    return A
def base():
    Q=Pad(6.4,8.6,140); V=lambda *a,**k: volute(Q,*a,**k)
    V(2.35,2.55,1.30,-.6,1,1.8,.125,(.35,.35,.35)); V(1.55,5.35,.98,-2.6,1*-1,1.7,.10,(.40,1.0,1.75)); V(4.55,1.25,.80,-1.9,1,1.6,.085,(1.6,.45,-.1)); V(1.15,7.55,.55,0.2,1,1.5,.066,(.55,4.6,1.35),leaves=4); V(5.75,.80,.38,2.2,-1,1.4,.05,(3.9,.55,-.15),leaves=3)
    acan(Q,.45,.45,.80,1.5,.15,1,5); acan(Q,.45,.45,.75,1.5,.15,-1,5); blossom(Q,.62,.62,.50,7); blossom(Q,3.35,.62,.24); blossom(Q,.52,3.45,.26)
    for i in range(7): Q.dab(3.6+i*.17,2.5+.10*i-.022*i*i,.075-.007*i,1); Q.dab(2.75+i*.10-.018*i*i,4.25+.17*i,.075-.007*i,1)
    return Q.h[::-1]
_B=None
def corner(p,x,y,s,fx=1,fy=1,big=True):
    """ลายมุม: วางลายแม่แบบ กลับด้านตามมุม"""
    global _B
    if _B is None: _B=base()
    s=s*p.k/140; h=cv2.resize(_B,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h=h[:,::fx][::fy]; H,W=h.shape; X=int(x*p.k)-(W if fx<0 else 0); Y=int(y*p.k)-(H if fy<0 else 0); g=p.h[::-1]
    x0,x1,y0,y1=max(0,X),min(p.W,X+W),max(0,Y),min(p.H,Y+H); g[y0:y1,x0:x1]=np.maximum(g[y0:y1,x0:x1],h[y0-Y:y1-Y,x0-X:x1-X])
if __name__=='__main__':
    O='out/b/'
    # บานประตูซ้าย 4.5x19.5 (บานขวาใช้กลับด้าน)
    p=Pad(4.5,19.5,110); corner(p,.12,.15,.66); corner(p,.12,19.35,.66,1,-1); corner(p,.12,10.1,.50); corner(p,.12,9.5,.50,1,-1)
    for X in (4.22,): p.stroke([(X,.3),(X,19.2)],[.022,.022],.7)
    p.stroke([(.06,.3),(.06,19.2)],[.03,.03],.7); save(finish(p.h,1.3,.012),O+'door.png')
    p=Pad(9,6,110); corner(p,.3,.35,.62); corner(p,8.7,.35,.62,-1); blossom(p,4.5,1.0,.4); scroll(p,4.5,1.0,.35,2.4,.95,.055,7,1); scroll(p,4.5,1.0,math.pi-.35,2.4,.95,.055,7,-1); p.stroke([(.2,.16),(8.8,.16)],[.025,.025],.8); save(finish(p.h,1.3,.012,2),O+'flap.png')
    p=Pad(9,19.5,110); corner(p,.12,19.35,.70,1,-1); corner(p,8.88,19.35,.70,-1,-1); corner(p,.12,.2,.62); corner(p,8.88,.2,.62,-1); save(finish(p.h,1.0),O+'skyorn.png')
    p=Pad(6.4,8.6,140); corner(p,0,0,1); save(finish(p.h,1.2),O+'corner.png')
