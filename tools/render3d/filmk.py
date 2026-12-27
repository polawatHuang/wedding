"""ซองกับหนังเปิดการ์ดของธีม 7-10 ประกอบจากภาพเรนเดอร์: filmk.py <ธีม> env | <a-b>"""
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import sys,cv2,numpy as np,math
TH,W=sys.argv[1:3]; D=f'out/f/{TH}/'; P=D+'p/'; ENV=W=='env'; w,h=(1080,2340) if ENV else (640,1387); N=64
Y,X=np.mgrid[0:h,0:w].astype('f4'); U=X/w; V=Y/h; AR=h/w; cv2.setNumThreads(2)
def rd(p,s=None):
    a=cv2.imread(p,-1).astype('f4')/255; a=a if a.shape[2]==4 else np.dstack([a,np.ones(a.shape[:2],'f4')]); a[...,:3]*=a[...,3:]; s=s or (w,h); return cv2.resize(a,s,interpolation=cv2.INTER_AREA if a.shape[1]>s[0] else cv2.INTER_CUBIC)
over=lambda b,a:a[...,:3]+b*(1-a[...,3:]); C=lambda s:np.array([int(s[i:i+2],16)/255 for i in(5,3,1)],'f4'); cl=lambda x,a=0.,b=1.:max(a,min(b,x)); ss=lambda x:(lambda t:t*t*(3-2*t))(cl(x)); eo=lambda x:1-(1-cl(x))**3
def warp(a,M,inter=cv2.INTER_LINEAR): return cv2.warpPerspective(a,M.astype('f8'),(w,h),flags=inter,borderMode=cv2.BORDER_CONSTANT)
def quad(src,dst): return cv2.getPerspectiveTransform(np.array(src,'f4'),np.array(dst,'f4'))
def zoom(a,s,cx=.5,cy=.5,dx=0,dy=0): M=np.array([[s,0,cx*w*(1-s)+dx*w],[0,s,cy*h*(1-s)+dy*h]],'f8'); return cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE if a.shape[2]==3 else cv2.BORDER_CONSTANT)
def shadow(al,b,dx,dy,k): s=cv2.GaussianBlur(al,(0,0),b*w); return np.roll(np.roll(s,int(dx*w),1),int(dy*w),0)[...,None]*k if dx or dy else s[...,None]*k
def sv(i,a): cv2.imwrite(P+'env.png' if ENV else D+f'{i:03d}.png',(np.clip(a,0,1)*255).round().astype('u1'))
def sdf(cx,cy,rx,ry,r): # กล่องมุมมนวัดเป็นหน่วยความกว้างจอ
    qx=abs(U-cx)-rx+r; qy=abs(V-cy)*AR-ry+r; return np.minimum(np.maximum(qx,qy),0)+np.hypot(np.maximum(qx,0),np.maximum(qy,0))-r
aa=lambda d:np.clip(.5-d*w,0,1)
rng=np.random.default_rng(5); T=[0] if ENV else range(*map(int,W.split('-')))
if TH!='fair': HERO=rd(D+'hero.png')[...,:3]
if TH=='vine':
    B=rd(P+'envb.png'); F=rd(P+'envf.png'); pt=[(rng.random(),rng.random(),rng.random(),rng.random()) for _ in range(150)]
    for i in T:
        t=i/(N-1); th=math.radians(150*ss((t-.02)/.42)); go=ss((t-.30)/.34); hz=1.22-.22*eo((t-.20)/.80); bl=ss((t-.06)/.26)*(1-ss((t-.42)/.50))
        im=zoom(HERO,hz,.5,.42) if t>.05 else np.zeros((h,w,3),'f4')
        # ตัวซองเลื่อนลงพ้นจอ ขยายเข้าหากล้องเล็กน้อย
        if go<1:
            b=zoom(B,1+.16*go,.5,1.,0,go*1.08) if go else B; lin_=ss((t-.10)/.26)*.92*np.clip(1.15-(V-go*1.08)*.95,0,1)[...,None]; b=b.copy() if not go else b; fo=np.clip((b[...,:3].max(2,keepdims=True)-.30)*4,0,1); b[...,:3]=b[...,:3]*(1-lin_*(1-fo*.6))+b[...,3:]*C('#f6dcae')*lin_*(1-fo*.6)
            if go: b=b*np.clip((V-go*1.08+.02)/(.02+.30*go),0,1)[...,None]
            c=over(im,b)
            ins=(1-go)*ss((t-.02)/.16); k=np.exp(-((V-.10-go*1.08)*2.1)**2-((U-.5)*1.25)**2)[...,None]; c=c+b[...,3:]*k*ins*C('#ffc46a')*1.05; im=c
        # แสงทองที่ล้นออกจากซอง
        if bl>0: g=np.exp(-(((U-.5)/.62)**2+((V-.36)/.40)**2))[...,None]; a=C('#ffd48a')*(g*1.25+.22)*bl; im=1-(1-np.clip(im,0,1))*(1-np.clip(a,0,1))
        if th<math.radians(149):
            L=1.35; d=.62*AR; y1=d*math.cos(th); z1=d*math.sin(th); q=L*1.9/(L*1.9-z1) if L*1.9-z1>.12 else 99
            if y1>-.55 and q<14:
                y0=y1*q; m=quad([(0,0),(w,0),(0,d*w),(w,d*w)],[(0,0),(w,0),(w*(.5-.5*q),y0*w),(w*(.5+.5*q),y0*w)]); f=F.copy(); f[int(d*w):]=0; f=warp(f,m)
                lt=1-.55*math.sin(th)*(1 if th<math.pi/2 else 1.3); 
                if th>math.pi/2: f[...,:3]=f[...,3:]*C('#d8b98a')*.8
                sh=shadow(f[...,3],.012+.05*math.sin(th),0,.03+.12*math.sin(th),.55*(1-go)); im=im*(1-sh*(1-f[...,3:])); f[...,:3]*=lt; im=over(im,f)
        # ละอองทอง
        A=ss((t-.12)/.2)*(1-ss((t-.80)/.2))
        if A>0:
            pa=np.zeros((h,w),'f4')
            for a,b_,c_,e in pt: x=.5+(a-.5)*(.4+1.3*t); y=.62-(t*(.35+.9*b_))+.30*(c_-.5); cv2.circle(pa,(int(x*w*16),int(y*h*16)),int(w*(.0016+.0036*e)*16),float(.4+.6*abs(math.sin(i*.35+a*40))),-1,cv2.LINE_AA,4)
            pa=pa+cv2.GaussianBlur(pa,(0,0),w*.008)*1.6; im=im+pa[...,None]*C('#ffdf9a')*A
        sv(i,HERO if i==N-1 else im)
if TH=='coast':
    B=rd(P+'envb.png')[...,:3]; F=rd(P+'envf.png'); half=np.clip((.5-U)*w+.5,0,1)[...,None]; nx=6; s=1/nx; ny=int(AR/s)+1; cx,cy=.5,.42
    # ป้ายเซรามิกเคลือบขาวขอบคราม
    dd=sdf(cx,cy,.39,.43,.10); pl=np.ones((h,w,3),'f4')*C('#fdfaf2'); pl*=(1.03-.10*(V-.2)/.45)[...,None]
    for a,b_,c in((-.030,-.022,'#2f63b2'),(-.044,-.040,'#e8b93a')): pl=pl*(1-(aa(dd-b_)*(1-aa(dd-a)))[...,None])+(aa(dd-b_)*(1-aa(dd-a)))[...,None]*C(c)
    ed=np.clip(1+dd*w/(w*.012),0,1); pl=np.clip(pl*(1-.16*ed[...,None]*np.clip((V-cy)*3+.3,0,1)[...,None])+.05*ed[...,None],0,1); pa=aa(dd)[...,None]
    psh=lambda k:(shadow(aa(dd),.016,.008,.022,.42)*k)
    lay=lambda a,k:(a*half,a*(1-half)) # แยกพวงซ้ายขวา
    FL,FR=lay(F,0)
    for i in T:
        t=i/(N-1); hz=1.14-.14*eo((t-.10)/.90); h0=zoom(HERO,hz,.5,.42) if t<1 else HERO; im=B*(1-psh(1)) if i==0 else B*(1-psh(1-ss(t/.18)))
        if i>0:
            im=im.copy(); hs=h0
            for r in range(ny):
                for c in range(nx):
                    x0,x1=c*s*w,(c+1)*s*w; y0,y1=r*s*w,min(h,(r+1)*s*w); mx,my=(x0+x1)/2/w,(y0+y1)/2/w; dist=math.hypot(mx-cx,my-cy*AR); k=ss((t-.10-dist*.40-.02*((c*7+r*3)%5)/5)/.24)
                    if k<=0: continue
                    X0,X1,Y0,Y1=map(int,map(round,(x0,x1,y0,y1)))
                    if Y1<=Y0: continue
                    tile=im[Y0:Y1,X0:X1]; ht=hs[Y0:Y1,X0:X1]
                    if k>=1: im[Y0:Y1,X0:X1]=ht; continue
                    a=k*math.pi; q=abs(math.cos(a)); W_=X1-X0; ww=max(1,int(W_*q)); face=tile if k<.5 else ht; lum=(1-.45*math.sin(a)) if k<.5 else 1-.40*math.sin(a)+.25*math.exp(-((k-.72)/.09)**2); under=ht*(.45+.55*max(0,2*k-1)); g=cv2.resize(face,(ww,Y1-Y0),interpolation=cv2.INTER_AREA)*lum; o=under.copy(); xo=(W_-ww)//2; o[:,xo:xo+ww]=g; 
                    e=max(1,int(W_*.035*math.sin(a))); o[:,max(0,xo-e):xo]=C('#f4efe2')*.9; im[Y0:Y1,X0:X1]=o
        k=ss(t/.26)
        if k<1: # ป้ายพลิกเปิดเป็นชิ้นแรก
            q=max(.004,math.cos(k*math.pi/2)); M=np.array([[q,0,cx*w*(1-q)],[0,1+.05*k,-.05*k*cy*h]],'f8'); pp=np.dstack([pl*pa,pa[...,0]]); pp=cv2.warpAffine(pp,M,(w,h)); pp[...,:3]*=1-.35*k; im=over(im,pp)
        k=ss((t-.12)/.55)
        if k<1:
            for sg,f in((-1,FL),(1,FR)): f=zoom(f,1+.25*k,.5+.5*sg,.0,sg*.62*k,-.03*k) if k else f; im=im*(1-shadow(f[...,3],.012,.004,.014,.35*(1-k))); im=over(im,f)
        sv(i,HERO if i==N-1 else im)
if TH=='forest':
    lw=int(w*760/640); LF=[rd(P+f'leaf{k}.png',(lw,h)) for k in range(4)]; mist=np.zeros((h,w),'f4')
    for k,s_ in((.5,.22),(.3,.10),(.2,.05)): mist+=k*cv2.normalize(cv2.GaussianBlur(rng.random((h//4,w//4)).astype('f4'),(0,0),s_*w/4),None,0,1,cv2.NORM_MINMAX).repeat(4,0).repeat(4,1)[:h,:w] if h%4==0 and w%4==0 else k*cv2.resize(cv2.normalize(cv2.GaussianBlur(rng.random((h//4,w//4)).astype('f4'),(0,0),s_*w/4),None,0,1,cv2.NORM_MINMAX),(w,h))
    # ป้ายกระดาษรูปไข่ขอบลูกไม้ทอง
    ex,ey,rx,ry=.5,.42,.355,.50; e=np.hypot((U-ex)/rx,(V-ey)*AR/ry); ang=np.arctan2((V-ey)*AR/ry,(U-ex)/rx); er=(e-1)*min(rx,ry); lace=er-.020-.012*np.abs(np.sin(ang*22)); pc=np.ones((h,w,3),'f4')*C('#fcfaee'); hol=aa(np.abs(er-.012)-.006)*(np.sin(ang*44)>.1); pc*=1-(hol*.22)[...,None]; ring=aa(np.abs(er+.018)-.0016)+aa(np.abs(er+.028)-.0008); pc=pc*(1-ring[...,None])+ring[...,None]*C('#c2a24e'); pa=aa(lace)[...,None]
    for i in T:
        t=i/(N-1); hz=1.20-.20*eo(t/1.); im=zoom(HERO,hz,.5,.45); m=(1-ss((t-.18)/.70)); im=im*(1-.86*m*(.55+.45*mist)[...,None])+.86*m*(.55+.45*mist)[...,None]*C('#dfeadd')
        for k in range(4):
            g=ss((t-.04-.05*(3-k))/(.62-.03*k)); 
            if g>=1: continue
            f=LF[k]; sc=1+g*(.35+.35*k); dx=-g*(.95+.22*k)
            for sg in(-1,1):
                if sg>0: f=f[::-1].copy()
                M=np.array([[sc*(1 if sg<0 else -1),0,(dx*w if sg<0 else w-dx*w)-(0 if sg<0 else 0)],[0,sc,h*.45*(1-sc)+.012*w*math.sin(i*.16+k)*(k+1)*.35*ss(t*6)]],'f8'); q=cv2.warpAffine(f,M,(w,h),flags=cv2.INTER_LINEAR); 
                if g>.02 and k>=2: b=.9+g*w*.010*(k-1); q=cv2.GaussianBlur(q,(0,0),b)
                lum=(.80,.86,.94,1.0)[k]; hz_=(.26,.16,.06,0)[k]; q[...,:3]=q[...,:3]*lum*(1-hz_)+q[...,3:]*C('#d5e4d2')*hz_*.8; im=im*(1-shadow(q[...,3],.02,-.01*sg*-1,.02,.38*(1-g))); im=over(im,q)
            if k==1 and i<30: pass
        k=ss(t/.20)
        if k<1: pp=np.dstack([pc*pa,pa[...,0]]); pp=zoom(pp,1+.10*k,.5,.42)*(1-k); im=im*(1-shadow(pp[...,3],.022,.0,.026,.45)*(1-k)); im=over(im,pp)
        sv(i,HERO if i==N-1 else im)
if TH=='fair':
    from fairlight import tone,night,GR,KL
    E={g:cv2.resize(np.load(D+'lg/'+g+'.npy').astype('f4'),(w,h),interpolation=cv2.INTER_AREA) for g in GR}; A=E['amb'][...,3:]; NI=night(h,w)*(1-np.clip(A,0,1)); E={g:e[...,:3] for g,e in E.items()}
    def fl(t,t0,d=.10): # หลอดไส้: กะพริบสองครั้งแล้วค่อยสว่างเต็ม
        x=(t-t0)/d; return 0. if x<0 else 1. if x>1 else (.55*(x<.12)+.10*(.12<=x<.25)+.8*(.25<=x<.38)+.25*(.38<=x<.5)+(.25+.75*ss((x-.5)/.5))*(x>=.5))
    # ล้อหมุนสว่างไล่เป็นวง
    wa=(np.arctan2(U-.5,-(V-.31)*AR)/math.tau)%1.; far=np.exp(-((np.hypot(U-.5,(V-.31)*AR)-.43)/.10)**2)
    sx,sy=.5,.735; d1=sdf(sx,sy,.115,.165,.03); brass=C('#d9a75a'); 
    def switch(im,k,on): # สวิตช์คันโยกทองเหลืองโบราณ
        a=aa(d1)[...,None]*k; g=(.80+.45*np.exp(-(((U-sx+.05)/.09)**2+((V-sy)*AR+.10)**2/.012))-.25*np.clip((V-sy)*AR/.17,-1,1))[...,None]; b=brass*g; ln=aa(np.abs(d1+.013)-.0016)[...,None]; b=b*(1-ln*.45); im=im*(1-shadow(aa(d1),.02,.0,.02,.6)*k)
        for yy in(-.135,.135): r=np.hypot(U-sx,(V-sy)*AR-yy); b=b*(1-aa(r-.011)[...,None]*.45)+aa(np.hypot(U-sx+.002,(V-sy)*AR-yy+.002)-.007)[...,None]*.18; 
        sl=sdf(sx,sy,.030,.062,.030); b=b*(1-aa(sl)[...,None])+aa(sl)[...,None]*C('#1b1420'); ty=.045 if not on else -.045; L=sdf(sx,sy+ty*.55/AR,.017,.045,.017); kn=np.hypot(U-sx,(V-sy)*AR-ty*1.35)-.030; b=b*(1-aa(L)[...,None])+aa(L)[...,None]*brass*.75; hl=np.exp(-((U-sx+.010)**2+((V-sy)*AR-ty*1.35+.012)**2)/.00018)[...,None]; b=b*(1-aa(kn)[...,None])+aa(kn)[...,None]*(C('#f3e3c4')*(.85-.25*np.clip(((V-sy)*AR-ty*1.35)/.03,-1,1))[...,None]+hl*.3)
        return im*(1-a)+b*a
    for i in T:
        t=i/(N-1); K=dict(amb=.55+.45*ss((t-.2)/.6),str=KL['str']*fl(t,.10,.16),stall=KL['stall']*fl(t,.28,.16),car=KL['car']*fl(t,.42,.18),wheel=1.); sweep=np.clip((ss((t-.52)/.36)*1.12-wa)/.06,0,1)*far+ss((t-.62)/.26)*(1-far); wh=E['wheel']*(KL['wheel']*sweep*(1+.9*math.exp(-((t-.90)/.05)**2)))[...,None]; L=E['amb']*K['amb']+E['str']*K['str']+E['stall']*K['stall']+E['car']*K['car']+wh+NI*(.75+.25*ss(t*2)); im=tone(L)
        if i==N-1: im=cv2.imread(D+'hero.png')[...,:3].astype('f4')/255; im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
        else:
            z=1.10-.10*eo(t); im=zoom(im,z,.5,.42); k=1-ss((t-.10)/.14)
            if k>0: im=im*(1-.20*k); g=np.exp(-(((U-sx)/.26)**2+((V-sy)*AR/.34)**2))[...,None]; im=im+g*C('#ffc27a')*.20*k; im=switch(im,k,t>.03)
        sv(i,im)
