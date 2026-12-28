"""ของสองมิติของสามธีมกระดาษ: ขนนก ขอบกระดาษฉีก สีน้ำ ฉากหลัง ภาพหน้าซอง ออกที่ out/f/p3/"""
import sys,math,random,numpy as np,cv2
from scipy.ndimage import gaussian_filter as G, zoom
D='out/f/p3/'; W=sys.argv[1:]
rs=np.random.RandomState(5); 
def nz(h,w,s,seed,oct=5,p=.5):
    r=np.random.RandomState(seed); o=np.zeros((h,w),'f4'); a=1.;t=0
    for k in range(oct):
        g=r.rand(max(2,int(h/s*2**k)+3),max(2,int(w/s*2**k)+3)).astype('f4'); o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=p
    return o/t
hexc=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],'f4')
def save(n,rgb,a=None): 
    im=np.clip(rgb,0,255).astype('u1')[...,::-1]; im=im if a is None else np.dstack([im,np.clip(a*255,0,255).astype('u1')]); cv2.imwrite(D+n+'.png',im)
def feather():
    # ขนนกกระจอกเทศ: เส้นขนหลายพันเส้นโค้งห้อยจากก้านเดียว ปลายม้วน
    S=2; w,h=1000*S,620*S; A=np.zeros((h,w),'f4'); L=np.zeros((h,w),'f4'); rd=random.Random(4); n=1500
    def q(t): return np.array([ (90+800*t)*S, (520-420*math.sin(t*1.45)+60*t*t*2.2)*S ])
    cur=np.zeros((h,w),'f4'); lay=[]
    for i in range(n):
        t=.10+.90*(i/n)**.92; p=q(t); d=q(min(1,t+.01))-q(t-.01); a=math.atan2(d[1],d[0]); 
        for sg in(-1,1):
            ln=(40+190*math.sin(math.pi*min(1,t*.86+.10))**.75)*(1.0 if sg<0 else .82)*rd.uniform(.62,1.08)*S*(1-.35*max(0,t-.8)/.2); an=a+sg*rd.uniform(.55,1.0); P=[p.copy()]; k=14; curl=rd.uniform(.6,1.7)*(-sg if rd.random()<.72 else sg)
            for j in range(k): u=j/k; an+=curl*.10*u*2.2; an+=(.035 if sg<0 else .02)*u; P.append(P[-1]+np.array([math.cos(an),math.sin(an)])*ln/k)
            b=rd.uniform(.55,1.); 
            for (x0,y0),(x1,y1),j in zip(P,P[1:],range(k)): cv2.line(cur,(int(x0*8),int(y0*8)),(int(x1*8),int(y1*8)),b*(1-.35*j/k),max(1,int(2.6*(1-j/k)+.6)),cv2.LINE_AA,3)
            if i%10==0 and sg==1: A=1-(1-A)*(1-np.clip(cur,0,1)*.72); L=L*(1-np.clip(cur,0,1)*.6)+cur*rd.uniform(.80,1.0)*.6; cur[:]=0
    P=[tuple((q(t)*8).astype(int)) for t in np.linspace(0,1,80)]
    for i,(a_,b_) in enumerate(zip(P,P[1:])): cv2.line(A,a_,b_,1.,max(1,int(7*(1-i/80))+1),cv2.LINE_AA,3); cv2.line(L,a_,b_,.9,max(1,int(7*(1-i/80))+1),cv2.LINE_AA,3)
    A=cv2.resize(A,(w//S,h//S),interpolation=cv2.INTER_AREA); L=cv2.resize(L,(w//S,h//S),interpolation=cv2.INTER_AREA); c=hexc('#b9b4a8')+(hexc('#ffffff')-hexc('#b9b4a8'))*np.clip(L*1.7-.35,0,1)[...,None]; save('feather',c,np.clip(A*1.05,0,1))
def torn():
    # หน้ากากขอบฉีกต่อกันได้พอดีเมื่อปูซ้ำแนวนอน: สองชั้น เนื้อกระดาษ และเยื่อขาวที่โผล่
    w,h=1500,90; x=np.arange(w)/w*2*math.pi; r=np.random.RandomState(8); 
    def prof(seed,amp): r=np.random.RandomState(seed); return sum(amp/k**.62*np.sin(k*x+r.rand()*6.28)*(.4+r.rand()) for k in [1,2,3,5,7,9,12,17,23,31,43,61,89,120,160,220,290])
    a=prof(8,9.); a=(a-a.min())/(a.max()-a.min())*40+22; b=a-(7+5*np.abs(prof(3,1.))/2.2+4*np.maximum(0,prof(12,1.)))
    Y=np.arange(h)[:,None]
    for n,e in(('torn-a',a),('torn-b',np.maximum(3,b))): m=np.clip(Y-e[None]+.5,0,1); save(n,np.zeros((h,w,3)),m)
def wash():
    for n,seed,cols in(('wash',3,('#6f8fb8','#a9c1de')),):
        w,h=1100,900; N=nz(h,w,330,seed,6,.55); Y,X=np.mgrid[0:h,0:w].astype('f4'); f=N+ (Y/h-.52)*1.15; m=np.clip((f-.5)/.012,0,1); d=np.clip((f-.5)/.10,0,1); edge=np.exp(-((f-.512)/.010)**2); t=nz(h,w,150,seed+1,5,.6); g=nz(h,w,6,seed+2,2)
        a=m*(.20+.30*t**1.6*1.6+.10*(1-d)+.22*edge)*(.90+.2*(g-.5)); a*=np.clip((h-Y)/30,0,1)**0; c=hexc(cols[0])*(t[...,None])+hexc(cols[1])*(1-t[...,None]); save(n,c,np.clip(a,0,1))
def paperT(h,w,col,seed,k=9):
    n=nz(h,w,3,seed,2)-.5; f=nz(h,w,40,seed+1,5,.6)-.5; b=G(np.random.RandomState(seed).randn(h,w).astype('f4'),1.1); dx=np.gradient(b)[1]*26; return hexc(col)[None,None]+(n*k+f*k*1.2+dx*.55)[...,None]
def tint(sat,col,lo=.0,g=1.):
    s=sat.astype('f4').mean(-1)/255; s=(s-np.percentile(s,1))/(np.percentile(s,99.3)-np.percentile(s,1)); s=np.clip(s,0,1.15)**g; c=hexc(col); return c[None,None]*(lo+(1.25-lo)*s)[...,None]+np.clip(s-.86,0,1)[...,None]*90
def over(b,im,x,y,s=1.,rot=0,fx=False,a=1.,sh=.35,so=(6,14),sb=12):
    im=im[:,::-1] if fx else im; h,w=im.shape[:2]; im=im.astype('f4'); 
    M=cv2.getRotationMatrix2D((w/2,h/2),rot,s); H,W_=b.shape[:2]; M[0,2]+=x-w/2; M[1,2]+=y-h/2; pre=im.copy(); pre[...,:3]*=pre[...,3:]/255; o=cv2.warpAffine(pre,M,(W_,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); al=o[...,3]/255*a
    if sh: q=G(np.roll(np.roll(al,so[0],1),so[1],0),sb)*sh; b=b*(1-q[...,None])
    return b*(1-al[...,None])+o[...,2::-1]*a
rd=lambda n:cv2.imread(D+n+'.png',-1)
def bands():
    pass
if 'feather' in W: feather()
if 'torn' in W: torn()
if 'wash' in W: wash()
