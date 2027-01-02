"""ลูกไม้ดอกไม้ของธีมชุดที่ห้า วาดเป็นเส้นด้ายแล้วทำเงานูน สีงาช้าง : python p15lace.py <โฟลเดอร์ปลายทาง> [corner strip oval sprig ring]"""
import cv2,numpy as np,sys,math
O=sys.argv[1].rstrip('/')+'/'; ONLY=sys.argv[2:] or ['corner','strip','oval','sprig','ring']
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s); R=np.random.default_rng(7); pi=math.pi
class Lace:
    def __init__(s,w,h,z=3.): s.W,s.H,s.z=int(w*z),int(h*z),z; s.cov=np.zeros((s.H,s.W),'f4'); s.ht=np.zeros((s.H,s.W),'f4')
    def pt(s,P): return (np.array(P,'f4')*s.z*16).astype('i4')
    def box(s,P,pad):
        """ทำงานเฉพาะกรอบรอบเส้น ไม่ต้องคำนวณทั้งผืน"""
        q=np.array(P,'f4')*s.z; p=int(pad*s.z)+3; x0,y0=np.maximum(0,q.min(0).astype(int)-p); x1,y1=np.minimum((s.W,s.H),q.max(0).astype(int)+p); return (slice(y0,y1),slice(x0,x1)),((q-(x0,y0))*16).astype('i4') if x1>x0 and y1>y0 else None
    def line(s,P,w,h=1.,closed=False):
        b,q=s.box(P,w*2)
        if q is None: return
        a=np.zeros_like(s.cov[b]); cv2.polylines(a,[q],closed,1.,max(1,round(w*s.z)),cv2.LINE_AA,4); s.cov[b]=np.maximum(s.cov[b],a); s.ht[b]=np.maximum(s.ht[b],G(a,w*s.z*.28)*h)
    def mask(s,P): m=np.zeros_like(s.cov); cv2.fillPoly(m,[s.pt(P)],1.,cv2.LINE_AA,4); return m
    def fill(s,P,ang,gap=1.9,w=1.1,h=.55,dens=.80):
        """เนื้อผ้าแน่น เห็นเป็นเส้นด้ายเรียงตามทิศกลีบ"""
        b,q=s.box(P,2)
        if q is None: return
        m=np.zeros_like(s.cov[b]); cv2.fillPoly(m,[q],1.,cv2.LINE_AA,4); y,x=np.mgrid[b].astype('f4')/s.z; t=(x*math.cos(ang+pi/2)+y*math.sin(ang+pi/2))/gap; k=.5+.5*np.cos(t*2*pi); s.cov[b]=np.maximum(s.cov[b],m*(dens+(1-dens)*k)); e=np.clip(cv2.distanceTransform((m>.5).astype('u1'),cv2.DIST_L2,5)/(5*s.z),0,1)
        s.ht[b]=np.maximum(s.ht[b],m*(h*(.5+.5*e)+.12*k))
    def clear(s,P):
        b,q=s.box(P,2)
        if q is None: return
        m=np.zeros_like(s.cov[b]); cv2.fillPoly(m,[q],1.,cv2.LINE_AA,4); s.cov[b]*=1-m; s.ht[b]*=1-m
    def grid(s,gap,w):
        """ตาข่ายหกเหลี่ยมทั้งผืน จำไว้ใช้ซ้ำ"""
        k=(round(gap,1),w)
        if k not in s.__dict__.setdefault('g',{}):
            a=np.zeros_like(s.cov); dx=gap*1.732
            for j in range(-1,int(s.H/s.z/(gap*1.5))+2):
                for i in range(-1,int(s.W/s.z/dx)+2): x,y=(i+(j%2)*.5)*dx,j*gap*1.5; cv2.polylines(a,[s.pt([(x-dx/2,y+gap*1.5),(x,y+gap),(x+dx/2,y+gap*1.5)]),s.pt([(x,y),(x,y+gap)])],False,1.,max(1,round(w*s.z)),cv2.LINE_AA,4)
            s.g[k]=a
        return s.g[k]
    def mesh(s,P,gap,w=.7):
        b,q=s.box(P,2)
        if q is None: return
        m=np.zeros_like(s.cov[b]); cv2.fillPoly(m,[q],1.,cv2.LINE_AA,4); a=s.grid(round(gap*2)/2,w)[b]*m*.72; s.cov[b]=np.maximum(s.cov[b],a); s.ht[b]=np.maximum(s.ht[b],a*.22)
    def net(s,where,gap=6.,w=.75):
        """ตาข่ายหกเหลี่ยมบาง where = หน้ากาก 0..1"""
        a=s.grid(gap,w)*where*.72; s.cov=np.maximum(s.cov,a); s.ht=np.maximum(s.ht,a*.22)
    def flower(s,cx,cy,r,a0=0.,n=6,lay=2):
        pet=lambda a,r0,r1,w,nt=.10:[(cx+math.cos(a)*(r0+(r1-r0)*t)*1-math.sin(a)*q,cy+math.sin(a)*(r0+(r1-r0)*t)+math.cos(a)*q) for t,q in [(t,w*math.sin(min(1,t*1.06)*pi*.94)**.62*(1 if t<.97 else .7)) for t in np.linspace(0,1,18)]+[(1-nt,0)]+[(t,-w*math.sin(min(1,t*1.06)*pi*.94)**.62*(1 if t<.97 else .7)) for t in np.linspace(1,0,18)]]
        for k in range(lay):
            rr=r*(1 if k==0 else .58); w=rr*math.sin(pi/n)*.98
            for i in range(n):
                a=a0+(i+.5*k)/n*2*pi+R.uniform(-.06,.06); P=pet(a,rr*.14,rr*R.uniform(.93,1.05),w); s.clear(P); s.fill(P,a); hole=pet(a,rr*.42,rr*.80,w*.46,.0)
                if k==0: s.clear(hole); s.mesh(hole,max(2.6,r*.085))
                s.line(hole,.9,.75,True) if k==0 else None; s.line(P,1.9,1.,True); [s.line(q_,.8,.8) for q_ in [[(cx+math.cos(a+d)*rr*.18,cy+math.sin(a+d)*rr*.18),(cx+math.cos(a+d*.6)*rr*.46,cy+math.sin(a+d*.6)*rr*.46)] for d in(-.16,0,.16)]]
        for q in np.linspace(0,2*pi,9)[:-1]: cv2.circle(s.ht,(int((cx+math.cos(q)*r*.12)*s.z),int((cy+math.sin(q)*r*.12)*s.z)),max(1,int(r*.045*s.z)),1.25,-1,cv2.LINE_AA); cv2.circle(s.cov,(int((cx+math.cos(q)*r*.12)*s.z),int((cy+math.sin(q)*r*.12)*s.z)),max(1,int(r*.05*s.z)),1.,-1,cv2.LINE_AA)
        cv2.circle(s.cov,(int(cx*s.z),int(cy*s.z)),int(r*.09*s.z),1.,-1,cv2.LINE_AA); cv2.circle(s.ht,(int(cx*s.z),int(cy*s.z)),int(r*.07*s.z),1.4,-1,cv2.LINE_AA)
    def leaf(s,x,y,a,l,w=.34):
        P=[(x+math.cos(a)*l*t-math.sin(a)*l*w*q*math.sin(t*pi)**.8*.5*(1.2-t*.5),y+math.sin(a)*l*t+math.cos(a)*l*w*q*math.sin(t*pi)**.8*.5*(1.2-t*.5)) for q in(1,-1) for t in (np.linspace(0,1,16) if q==1 else np.linspace(1,0,16))]
        s.clear(P); s.fill(P,a+.5,1.7); s.line(P,1.5,1.,True); s.line([(x,y),(x+math.cos(a)*l*.92,y+math.sin(a)*l*.92)],1.2,1.1)
    def vine(s,P,lf=26,gap=.16,w=.4):
        P=np.array(P,'f4'); n=40*len(P); t=np.linspace(0,1,n); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; q=np.c_[np.interp(t*d[-1],d,P[:,0]),np.interp(t*d[-1],d,P[:,1])]; k=cv2.getGaussianKernel(31,9)[:,0]; q=np.c_[np.convolve(np.pad(q[:,0],15,'edge'),k,'valid'),np.convolve(np.pad(q[:,1],15,'edge'),k,'valid')]; i=.08; sg=1
        while i<.99: j=int(i*(n-1)); e=q[min(n-1,j+4)]-q[max(0,j-4)]; a=math.atan2(e[1],e[0]); s.leaf(*q[j],a+sg*.85,lf*(1-.35*i),w); sg=-sg; i+=gap
        s.line(q,2.1,1.1)
    def done(s,name,col=(236,246,253),q=88):
        h=G(s.ht,.5*s.z*.6)+G(s.ht,2.2*s.z)*.6; n=cv2.resize(R.random((s.H//2,s.W//2)).astype('f4'),(s.W,s.H)); h+=(G(n,1)-.5)*.16*(s.cov>.3); gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3); l=np.clip(.90-(gx*.55+gy*.8)*-.34-np.clip(.5-s.ht,0,.5)*.22,.42,1.08)
        w,hh=int(s.W/s.z*1.0),int(s.H/s.z); c=np.array(col,'f4')*l[...,None]; A=np.clip(s.cov,0,1)*255; pm=cv2.resize(np.dstack([c*A[...,None]/255,A]),(w,hh),interpolation=cv2.INTER_AREA); pm[...,:3]/=np.maximum(pm[...,3:],1)/255; cv2.imwrite(O+name+'.png',np.clip(pm,0,255).astype('u1')); print(name,w,hh,flush=True)
def scallop(s,P,r=7,w=1.6):
    """ขอบหยักเล็กตามเส้น"""
    P=np.array(P,'f4'); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; n=max(2,int(d[-1]/(r*1.7)))
    for i in range(n+1): x,y=np.interp(i/n*d[-1],d,P[:,0]),np.interp(i/n*d[-1],d,P[:,1]); s.line([(x+math.cos(q)*r,y+math.sin(q)*r) for q in np.linspace(0,2*pi,20)],w,1.,True); cv2.circle(s.cov,(int(x*s.z),int(y*s.z)),int(1.3*s.z),1.,-1,cv2.LINE_AA)
def blob(s,F,pad=14,cut=None):
    m=np.zeros_like(s.cov); [cv2.circle(m,(int(x*s.z),int(y*s.z)),int((r+pad)*s.z),1.,-1) for x,y,r in F]; m=(G(m,pad*s.z*.8)>.42).astype('f4'); return m*(cut if cut is not None else 1)
if 'corner' in ONLY:
    s=Lace(820,820); F=[(770,30,78),(640,58,70),(700,120,44),(520,40,62),(548,138,76),(420,96,66),(440,206,60),(318,58,58),(330,176,84),(212,150,58),(236,292,78),(130,232,60),(120,98,92),(300,340,40),(138,372,82),(52,330,60),(58,452,70),(158,490,46),(50,566,66),(112,632,50),(40,690,74),(36,786,56),(20,20,70),(400,10,52),(10,210,56)]; B=F; F=[(x,y,r*.80) for x,y,r in F]
    m=blob(s,B,20); s.net(m,6.2,.8); c,_=cv2.findContours((m>.5).astype('u1'),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); [scallop(s,k[:,0]/s.z,5.2,1.3) for k in c if len(k)>400]
    [s.vine(P,34,.13) for P in([(700,120),(600,190),(520,236),(450,262),(420,280)],[(560,140),(470,150),(400,220),(330,262),(300,340)],[(236,292),(262,392),(226,470),(190,560)],[(138,372),(150,460),(130,560),(146,660)],[(330,176),(260,210),(190,260)],[(420,96),(360,110),(260,100),(180,140)])]
    [s.flower(x,y,r,R.uniform(0,6),5+int(R.integers(0,3)),2) for x,y,r in sorted(F,key=lambda f:f[2])]; s.done('corner')
if 'strip' in ONLY: # ต่อกันได้ซ้ายขวา
    W,H=1200,230; s=Lace(W,H); F=[(0,92,60),(1200,92,60),(150,70,46),(300,96,64),(450,66,44),(600,92,60),(750,70,46),(900,96,64),(1050,66,44)]; e=[(x,158+26*abs(math.sin(x/W*pi*8))) for x in range(0,W+1,6)]; m=s.mask([(0,0),(W,0)]+e[::-1]); s.net(m,6.2,.8)
    for x in range(-150,W+150,300): s.vine([(x,110),(x+70,140),(x+150,122),(x+230,140),(x+300,110)],30,.15); s.vine([(x+20,40),(x+90,24),(x+150,30),(x+220,22),(x+280,42)],24,.18)
    [s.flower(x,y,r,.3 if x in(0,1200) else R.uniform(0,6),6,2) for x,y,r in F]; scallop(s,e,6,1.5); s.line([(0,5),(W,5)],2.4,1.); s.line([(0,13),(W,13)],1.2,.8); s.done('strip')
def ringed(name,W,H,a,b,N,rr,inner):
    s=Lace(W,H); cx,cy=W/2,H/2; E=lambda t,k:(cx+math.cos(t)*(a+k),cy+math.sin(t)*(b+k)); T=np.linspace(0,2*pi,400); m=s.mask([E(t,rr*.92+9*abs(math.sin(t*N))) for t in T])-s.mask([E(t,-rr*inner) for t in T]); s.net(np.clip(m,0,1),6,.8)
    # แบ่งตามความยาวเส้นรอบวง ดอกจะได้ห่างเท่ากันทั้งวงรี
    Q=np.array([E(t,0) for t in np.linspace(0,2*pi,2000)]); d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; at=lambda i:np.interp(i/N*d[-1],d,np.linspace(0,2*pi,2000))
    for i in range(N): t0,t1=at(i),at(i+1); s.vine([E(t0+(t1-t0)*k,rr*.34*math.sin(k*pi)) for k in np.linspace(0,1,7)],rr*.62,.2); s.vine([E(t0+(t1-t0)*k,-rr*.36*math.sin(k*pi)) for k in np.linspace(0,1,7)],rr*.5,.24)
    for i in range(N): s.flower(*E(at(i),0),rr*(.82 if i%2 else .64),at(i),6,2)
    scallop(s,[E(t,rr*.92+9*abs(math.sin(t*N))) for t in T],5.4,1.4); scallop(s,[E(t,-rr*inner) for t in T],3.6,1.2); s.done(name)
if 'oval' in ONLY: ringed('oval',1000,1300,430,580,30,62,.72)
if 'ring' in ONLY: ringed('ring',900,760,372,302,24,66,.74)
if 'sprig' in ONLY: # ช่อลูกไม้ชิ้นเดี่ยว วางทับผ้าโปร่ง
    s=Lace(900,460); F=[(450,220,92),(310,190,66),(590,250,70),(190,240,54),(710,214,54),(100,206,38),(800,262,40)]; [s.vine(P,40,.14) for P in([(450,220),(360,120),(250,110),(130,140),(40,120)],[(450,220),(560,130),(680,120),(790,160),(860,140)],[(450,240),(350,310),(230,330),(120,300),(50,330)],[(450,240),(570,340),(690,340),(800,350),(860,320)])]; [s.flower(x,y,r,R.uniform(0,6),6,2) for x,y,r in F[::-1]]; s.done('sprig')
