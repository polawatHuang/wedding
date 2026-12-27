"""หนังเปิดการ์ดธีมทะยานสู่ดวงจันทร์: films.py env | a-b [step]
ปุ่มปล่อย → จุดเครื่อง → ทะลุเมฆ → อวกาศ → ลงจอดบนดวงจันทร์"""
import sys,cv2,numpy as np,math
W=sys.argv[1]; D='out/f/space/'; P=D+'p/'; ENV=W=='env'; w,h=(1080,2340) if ENV else (640,1387); N=64; cv2.setNumThreads(2)
Y,X=np.mgrid[0:h,0:w].astype('f4'); U=X/w; V=Y/h; AR=h/w
def rd(p,s=None):
    a=cv2.imread(p,-1).astype('f4')/255; a=a if a.shape[2]==4 else np.dstack([a,np.ones(a.shape[:2],'f4')]); a[...,:3]*=a[...,3:]; s=s or (w,h); return cv2.resize(a,s,interpolation=cv2.INTER_AREA if a.shape[1]>s[0] else cv2.INTER_CUBIC)
C=lambda s:np.array([int(s[i:i+2],16)/255 for i in(5,3,1)],'f4'); cl=lambda x,a=0.,b=1.:max(a,min(b,x)); ss=lambda x:(lambda t:t*t*(3-2*t))(cl(x)); eo=lambda x:1-(1-cl(x))**3; ei=lambda x:cl(x)**2.2
aa=lambda d:np.clip(.5-d*w,0,1)
def put(im,a,cx,cy,sw,rot=0,al=1.,tint=None,sh=None):
    """วางภาพตัดพื้น ศูนย์กลาง (cx,cy) เป็นสัดส่วนจอ กว้าง sw เท่าของจอ"""
    if al<=0: return im
    k=sw*w/a.shape[1]; c,s=math.cos(rot)*k,math.sin(rot)*k; ky=1 if sh is None else sh; H,W_=a.shape[:2]; ex=(abs(c)*W_+abs(s)*H)/2+2; ey=(abs(s)*W_+abs(c)*H)/2*max(1,ky)+2; x0,x1=int(max(0,cx*w-ex)),int(min(w,cx*w+ex)); y0,y1=int(max(0,cy*h-ey)),int(min(h,cy*h+ey))
    if x1<=x0 or y1<=y0: return im
    M=np.array([[c,-s,cx*w-x0-c*W_/2+s*H/2],[s*ky,c*ky,cy*h-y0-(s*W_/2+c*H/2)*ky]]); src=a
    if k<.6: f=max(k,.05); src=cv2.resize(a,(max(1,int(W_*f)),max(1,int(H*f))),interpolation=cv2.INTER_AREA); q=np.diag([W_/src.shape[1],H/src.shape[0]]); M=np.c_[M[:,:2]@q,M[:,2]]
    b=cv2.warpAffine(src,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR)*al
    if tint is not None: b[...,:3]=b[...,:3]*tint
    im[y0:y1,x0:x1]=b[...,:3]+im[y0:y1,x0:x1]*(1-b[...,3:]); return im
def zoom(a,s,cx=.5,cy=.5,dx=0,dy=0): M=np.array([[s,0,cx*w*(1-s)+dx*w],[0,s,cy*h*(1-s)+dy*h]],'f8'); return cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def flame(im,cx,cy,L,wd,i,k=1.):
    """เปลวไฟพุ่งลง ปลายไหว"""
    v=(V-cy)*AR/L; on=(v>-.05)&(v<1.25)&(abs(U-cx)<wd*3.5); u=(U-cx+.010*np.sin(v*9-i*1.9)*v)/wd; vv=np.clip(v,0,1.2); W1=np.sqrt(np.clip(vv,0,1))*(1-vv*.80)*1.55+.42*(1-vv); g=lambda s_: np.exp(-(np.abs(u)/(np.maximum(W1,.02)*s_))**2.4)*np.clip((v+.03)/.04,0,1)*np.clip((1.12-v)/.5,0,1)*on; fl_=.92+.08*math.sin(i*2.7); a=g(1.)[...,None]*C('#ff7a33')*.95+g(.68)[...,None]*C('#ffb14f')*.9+g(.36)[...,None]*C('#fff3d0')*1.1; gl=np.exp(-(((U-cx)/(wd*4.2))**2+((v-.25)*L/(wd*4.5))**2))[...,None]*C('#ff9a50')*.55; a=np.clip((a+gl)*fl_*k,0,None); return 1-(1-np.clip(im,0,1))*(1-np.clip(a,0,1))
def crop(a): y,x=np.where(a[...,3]>.02); return a[y.min():y.max()+1,x.min():x.max()+1],((x.min()+x.max())/2/a.shape[1],(y.min()+y.max())/2/a.shape[0],np.ptp(x)/a.shape[1],np.ptp(y)/a.shape[0])
PAD=rd(P+'pad.png')[...,:3]; raw=cv2.imread(P+'padrk.png',-1).astype('f4')/255; raw[...,:3]*=raw[...,3:]; RK,(rx,ry,rw,rh)=crop(raw)
if W=='info': print(rx,ry,rw,rh); sys.exit()
def button(im,k,press,i=0):
    """แท่นปุ่มปล่อยจรวด: แผ่นน้ำเงินขอบทอง ปุ่มโดมสีคอรัลสลักหัวใจ"""
    sx,sy=.5,.845; dx,dy=U-sx,(V-sy)*AR; r=np.hypot(dx,dy); q=np.maximum(np.abs(dx)-.115,0); pl=np.hypot(q,np.maximum(np.abs(dy)-.115,0))-.045; gold=C('#e7b25a'); im=im*(1-(cv2.GaussianBlur(aa(pl),(0,0),.022*w)*.55*k)[...,None]); a=aa(pl)[...,None]*k; b=(C('#2b3272')*(1.05-dy*1.6)[...,None])*1.; e=aa(np.abs(pl+.010)-.0045)[...,None]; b=b*(1-e)+gold*(1.05-dy*2.2)[...,None]*e
    for a_,c_ in((-1,-1),(1,-1),(-1,1),(1,1)): z=np.hypot(dx-a_*.122,dy-c_*.122)-.0085; m=aa(z)[...,None]; b=b*(1-m)+gold*(1-dy*0)[...,None]*m*.9
    rg=aa(np.abs(r-.108)-.012)[...,None]; b=b*(1-rg)+gold*(.98-dy*3.0+.5*np.exp(-((dx+.06)**2+(dy+.085)**2)/.0009))[...,None]*rg; R=.090; dm=aa(r-R)[...,None]; nzz=np.sqrt(np.clip(1-(r/R)**2,0,1)); lt=np.clip((-.45*dx/R-.62*dy/R)+.75*nzz,0,1.4); sp=np.exp(-((dx+.030)**2+(dy+.042-.004*press)**2)/.00030); b=b*(1-dm)+(C('#ff6a48')*(.42+.66*lt)[...,None]*(1-.18*press)+sp[...,None]*.55)*dm
    hx,hy=dx/.036,-(dy-.002)/.036+.12; hf=(hx*hx+hy*hy-1)**3-hx*hx*hy**3; hm=cv2.GaussianBlur((hf<0).astype('f4'),(0,0),max(.6,w/900))[...,None]*dm; b=b*(1-hm)+C('#fff6ea')*(.80+.25*lt)[...,None]*hm; return im*(1-a)+np.clip(b,0,1.2)*a
def base(): return PAD.copy()
if ENV:
    im=put(base(),RK,rx,ry,rw); g=np.exp(-(((U-.5)/.30)**2+((V-.845)*AR/.30)**2))[...,None]; im=im*(1-.25*np.clip((V-.62)/.3,0,1)[...,None]); im=im+g*C('#ff9a60')*.16; im=button(im,1.,0); cv2.imwrite(P+'env.png',(np.clip(im,0,1)*255).round().astype('u1')); sys.exit()
HN=rd(D+'heron.png')[...,:3]; HE=rd(D+'hero.png')[...,:3]; SK=rd('tex/sky.png')[...,:3]; MO=crop(rd(P+'moon.png',(1000,1000)))[0]; EA=crop(rd(P+'earth.png',(900,900)))[0]; PF=[crop(rd(P+f'puff{k}.png',(620,440)))[0] for k in range(3)]
PB=[cv2.blur(cv2.copyMakeBorder(p,60,60,0,0,cv2.BORDER_CONSTANT),(1,34)) for p in PF] # เมฆเบลอแนวตั้งตามความเร็ว
PT=PAD[:6].mean((0,1))
# จรวดในฉากจบ วัดตำแหน่งจากส่วนที่ต่างกันของสองภาพ
df=np.abs(HE-HN).max(2)>.10; df=cv2.morphologyEx(df.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5),'u1')); ys,xs=np.where(df[:int(h*.78)]); hy0=ys.min()/h; top=np.where(df[ys.min():ys.min()+30])[1]; hx=float(np.median(top))/w
x_=int(hx*w); m_=int(.03*w); RS=(np.where(df[:,x_-m_:x_+m_].any(1))[0].max()/h-hy0)/rh # ขนาดเทียบกับจรวดบนลาน
rng=np.random.default_rng(4); SM=[dict(a=rng.uniform(-1,1),r=rng.random(),k=int(rng.integers(3)),s=rng.uniform(.7,1.3),t=rng.random(),q=rng.uniform(0,6)) for _ in range(90)]; CL=[dict(x=(rng.uniform(.0,1.) if n<11 else (-.02 if n%2 else 1.02)+rng.uniform(-.06,.06)),y0=n/11*.95+rng.uniform(0,.1) if n<11 else (n-11)/7*.95+rng.uniform(0,.1),k=n%3,s=rng.uniform(.42,.72) if n<11 else rng.uniform(.70,.95),q=rng.uniform(-.2,.2),v=1. if n<11 else 1.35,c=('#ffe3d6','#fbd3e0','#e9d8f8')[n%3],f=n>=11) for n in range(18)]; ST=[(rng.random(),rng.random()*2.4,rng.uniform(.5,1.8),rng.uniform(.6,1.5)) for _ in range(110)]
hot=C('#ffb27a'); cool=C('#e6daf6'); base_y=ry+rh/2
def smoke(im,t0,t,dy,front):
    """ควันเดือดออกสองข้างฐานจรวด"""
    for n,p in enumerate(SM):
        if (n%3==0)!=front: continue
        a=t-t0-p['t']*.16; 
        if a<=0: continue
        g=1-math.exp(-a*9); sx=.5+p['a']*(.08+.60*g)*(.5+.5*p['r']); sy=base_y+.012+dy-(.02+.13*g*p['r']*(1.2-abs(p['a'])))+(.05*g if front else 0); sz=(.13+.42*g)*p['s']; heat=math.exp(-((sx-.5)/.20)**2-a*3); im=put(im,PF[p['k']],sx,sy,sz,p['q']*.25+a*.8,cl(a*14)*.96,(cool*(1-heat)+hot*1.25*heat)*(.96+.1*p['r'])); 
    return im
def clouds(im,t,front):
    for c in CL:
        if c['f']!=front: continue
        y=-.32+((t-.215)*4.4-c['y0']*.95)*c['v']
        if y<-.33 or y>1.35 or t>.56: continue
        lum=1.24-.10*cl(y); L=PB[c['k']]
        for a_ in(1.,): im=put(im,L,c['x'],y,c['s'],c['q'],a_*(.97 if front else .92)*(1-ss((t-.50)/.06)),C(c['c'])*lum)
    return im
a,b=map(int,W.split('-')); st=int(sys.argv[2]) if len(sys.argv)>2 else 1
for i in range(a,b,st):
    t=i/(N-1)
    if i==N-1: im=HE.copy()
    elif t<.70:
        lift=ei((t-.13)/.42); cam=ss((t-.20)/.30); up=cam*2.3; ig=ss((t-.05)/.06); shake=ig*(1-cam)*.0035; sxk,syk=shake*math.sin(i*4.1),shake*math.cos(i*5.3)
        ry_=ry-lift*1.6*(1-cam)-(.02)*cam; ry_=max(ry_,.44) if cam>0 else ry_; ry_=ry_*(1-ss((t-.30)/.2))+.47*ss((t-.30)/.2); sc=1+.18*ss((t-.24)/.2)
        # ฟ้า: พลบค่ำ → เหนือเมฆ → อวกาศ
        sp=ss((t-.36)/.16); im=zoom(PAD,1.0+.02*ig,.5,.6,sxk,up+syk) if up<1.05 else np.zeros((h,w,3),'f4')
        if up>0:
            m=np.clip((up+.10-V)/.10,0,1)[...,None]*min(1,up/.05); v=np.clip((V-up)/1.4+1,0,1)[...,None]; dusk=C('#0e1038')*(1-v)+PT*v; im=im*(1-m)+dusk*m
        if sp>0: im=im*(1-sp)+zoom(SK,1.18,.5,.2,0,-.02+.10*(t-.36))*sp*1.0
        str_=ss((t-.34)/.10)*(1-ss((t-.60)/.08))
        if str_>0: # ดาวยืดเป็นเส้นตามความเร็ว
            L=np.zeros((h,w,3),'f4')
            for x,y,s_,v_ in ST: yy=((y+t*5.5*v_)%1.3-.15)*h; l=h*.075*v_*str_; cv2.line(L,(int(x*w*8),int(yy*8)),(int(x*w*8),int((yy+l)*8)),(1.,.94,.88),max(1,int(s_)),cv2.LINE_AA,3)
            im=1-(1-np.clip(im,0,1))*(1-np.clip(L*.42*str_,0,1))
        # โลกจมลงด้านล่าง ดวงจันทร์โตขึ้นด้านบน
        e=ss((t-.40)/.30)
        if t>.38: im=put(im,EA,.5,1.02+.10*(1-ss((t-.38)/.1))*6+e*.62,2.3-1.0*e,-.3+t*.4)
        mk=ss((t-.42)/.29)
        if t>.42: im=put(im,MO,.5+.10*(1-mk),.17+.20*mk**2,.10+2.3*mk**3.2,.2*(1-mk),cl((t-.42)/.05),np.array([1.06,1.0,1.02],'f4'))
        # เมฆที่จรวดพุ่งทะลุ
        if t<.53:
            im=smoke(im,.055,t,up+syk,False)
        im=clouds(im,t,False)
        fly=ss((t-.50)/.20); rs=rw*sc*(1-.72*fly); rcy=ry_-.10*fly; rcx=rx+sxk*.6+.03*math.sin(t*9)*sp*(1-fly); rot=.05*math.sin(t*8)*sp
        L=(.10+.34*ss((t-.12)/.14))*(1-.70*fly)*ig; tail=rcy+rh*sc*(1-.72*fly)/2*.93
        # ไฟต้องส่องจากหลังจรวด
        if ig>0: im=flame(im,rcx-rot*.2,tail,max(L,.02),.034*sc*(1-.72*fly),i,ig)
        im=put(im,RK,rcx,rcy,rs,rot,1.,1+np.array([.0,.03,.10],'f4')*ig*(1-sp))
        if t<.53: im=smoke(im,.055,t,up+syk,True)
        im=clouds(im,t,True)
        bl=ig*(1-ss((t-.26)/.12)) # แสงไฟย้อมควันกับลานตอนจุดเครื่อง
        if bl>0: g=np.exp(-(((U-rx)/.42)**2+(((V-base_y-up-.01)*AR)/.34)**2))[...,None]*C('#ff9448')*.85*bl*(.92+.08*math.sin(i*2.9))+np.exp(-(((U-rx)/.13)**2+(((V-base_y-up)*AR)/.11)**2))[...,None]*C('#fff0c4')*.75*bl; im=1-(1-np.clip(im,0,1))*(1-np.clip(g,0,1))
        k=1-ss((t-.03)/.07)
        if k>0: im=im*(1-.25*k*np.clip((V-.62)/.3,0,1)[...,None]); im=button(im,k,1. if t<.06 else .6)
        wh=ss((t-.62)/.08); im=im*(1-wh)+C('#f3ecff')*wh
    else:
        z=1.30-.30*eo((t-.70)/.29); im=zoom(HN,z,.5,.55); d=1-eo((t-.70)/.235); land=ss((t-.905)/.03); full=ss((t-.925)/.05)
        sc=RS
        cx=(hx-.5)*z+.5; cy=((hy0+rh*sc/2)-.55)*z+.55-d*1.05; 
        if full<1:
            if land<1: im=flame(im,cx,cy+rh*sc*z*.465,.18*(1-land*.9)+.02,.034*sc*z*rw/rw,i,1-land)
            im=put(im,RK,cx,cy,rw*sc*z,0,1.,np.array([1.08,1.0,1.0],'f4'))
        if full>0: im=im*(1-full)+zoom(HE,z,.5,.55)*full
        du=ss((t-.80)/.06)
        if du>0:
            for n,p in enumerate(SM[:46]):
                a_=t-.80-p['t']*.07
                if a_<=0: continue
                g=1-math.exp(-a_*11); im=put(im,PF[p['k']],cx+p['a']*(.05+.42*g),cy*0+((hy0+rh*sc)-.55)*z+.55+.012-.05*g*p['r'],(.06+.20*g)*p['s'],p['q']*.2,cl(a_*20)*(1-ss((t-.88)/.10))*.85,C('#efe6f4')*1.02)
        wh=1-ss((t-.70)/.07); im=im*(1-wh)+C('#f3ecff')*wh
    cv2.imwrite(D+f'{i:03d}.png',(np.clip(im,0,1)*255).round().astype('u1'))
