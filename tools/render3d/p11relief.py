"""งานนูนต่ำและสีน้ำที่ปั้นจากแผนที่ความสูง : python p11relief.py <โฟลเดอร์หน้ากากจาก p11art.js> <รูปครั่ง wax.png> <ปลายทาง> [ชิ้น ...]"""
import cv2,numpy as np,sys,os,math
M,WAX,O=sys.argv[1]+'/',sys.argv[2],sys.argv[3]+'/'; ONLY=sys.argv[4:]; rng=np.random.default_rng(4)
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],'f4'); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def save(n,a,q=84): os.makedirs(os.path.dirname(O+n),exist_ok=True); cv2.imwrite(O+n+'.webp',np.clip(a,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
def ramp(t,*C): C=[hx(c) for c in C]; t=np.clip(t,0,1)*(len(C)-1); i=np.minimum(t.astype(int),len(C)-2); f=(t-i)[...,None]; A=np.stack(C); return A[i]*(1-f)+A[i+1]*f
def lit(h,k,az=-128,el=46):
    """แสงจากซ้ายบน คืนค่าความสว่างกับประกาย"""
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*k; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*k; n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); a,e=math.radians(az),math.radians(el); L=np.array([math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e)]); d=np.clip(n@L,0,1); H=L+[0,0,1]; H/=np.linalg.norm(H); return d,np.clip(n@H,0,1),n
def fbm(w,h,s,o=5,sd=1):
    r=np.random.default_rng(sd); a=np.zeros((h,w),'f4'); k=1.
    for i in range(o): z=max(2,s/2**i); a+=k*cv2.resize(r.random((int(h/z)+3,int(w/z)+3)).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC); k*=.5
    return a/(2-2*.5**o)
def heart(n,pad=20):
    y,x=np.mgrid[:n*2,:n*2].astype('f4'); s=n*2-pad*4; X=(x-n)/s*2.42; Y=(n*1.06-y)/s*2.42; v=(X*X+Y*Y-1)**3-X*X*Y**3; m=cv2.resize((v<0).astype('f4'),(n,n),interpolation=cv2.INTER_AREA); return m,cv2.distanceTransform((m>.5).astype('u1'),cv2.DIST_L2,5)
def tube(d,c,r): return np.sqrt(np.clip(1-((d-c)/r)**2,0,1))*r
def metal(h,m,cols,k=1.,gloss=60,sp=230,env=.5):
    d,s,n=lit(G(h.astype('f4'),.9),k); e=.5+.5*np.sin(n[...,1]*5.2+n[...,0]*2.6+.5); a=ramp(d*(1-env)+e*env,*cols)+(s**gloss)[...,None]*sp; return np.dstack([np.clip(a,0,255),m*255])
def locket():
    n=560; m,d=heart(n); y,x=np.mgrid[:n,:n].astype('f4'); W=62.
    # ขอบนอกมน ร่อง ลายลูกปัดกับเถาวัลย์ แล้วขอบในรอบรูป
    h=tube(d,11,11)*1.1+tube(d,W-7,7)*1.2; th=np.arctan2(y-n*.47,x-n/2); u=th*150; b=(np.cos(u/7.6)**2)*np.clip(1-((d-27)/5.5)**2,0,1); h+=b*5.5; sc=np.abs(np.sin(u/20+np.sin((d-42)/6)*.9)); h+=np.clip(1-((d-43)/8)**2,0,1)*(sc**3)*6
    a=metal(h,m*(1-np.clip((d-W)/1.5,0,1)),('#1c0207','#4a0713','#7d1022','#b52f40','#f0a09a'),1.05,46,190,.42); sh=np.clip(1-(d-W)/26,0,1)*(d>W)*.55; a[...,3]=np.maximum(a[...,3],sh*255*m); a[...,:3]*=np.where(d>W+1,.08,1)[...,None]
    save('locket/heart',a[8:-8,8:-8],88)
    m,d=heart(n); D=G(d,16); h=np.sqrt(np.clip(D/150,0,1))*70; f=fbm(n,n,40,3,9); X=np.abs(x-n/2); sw=np.sin(np.hypot(X-90,y-210)/9.)*np.clip(1-np.hypot(X-90,y-210)/86,0,1)+np.sin(np.hypot(X-52,y-338)/8.)*np.clip(1-np.hypot(X-52,y-338)/62,0,1); h+=G(sw.astype('f4'),2)*2.2*(d>26)+tube(d,14,7)*.8+f*2
    save('locket/charm',cv2.resize(metal(h,m,('#4a2c0c','#8f6420','#c9983f','#f0d28a','#fff4cf'),1.,40,200,.5)[8:-8,8:-8],(300,300),interpolation=cv2.INTER_AREA),86)
    # ครั่งสีกุหลาบอ่อน ปั๊มหงส์คู่
    w=cv2.imread(WAX,-1).astype('f4'); H,W_=w.shape[:2]; l=w[...,:3].mean(-1); l/=np.percentile(l[w[...,3]>200],84); s=cv2.imread(M+'swans.png',0).astype('f4')/255; z=int(W_*.60); s=cv2.resize(s,(z,z),interpolation=cv2.INTER_AREA); e=np.zeros((H,W_),'f4'); y0,x0=int(H*.485-z/2),int(W_*.497-z/2); e[y0:y0+z,x0:x0+z]=s
    yy,xx=np.mgrid[:H,:W_]; r=np.hypot((xx-W_*.497)/W_,(yy-H*.485)/H); l=l*(1-np.clip((.335-r)/.02,0,1))+np.clip((.335-r)/.02,0,1)*np.clip(1.0+(-(xx/W_-.5)-(yy/H-.5))*.16,0,2)
    g=G(e,W_*.004)*W_*.016+G(e,W_*.0016)*W_*.004; dd,sp,_=lit(g,1.5); l=l*(.30+.98*dd); a=hx('#e9c1b0')*np.clip(l,0,1.25)[...,None]**1.12+((sp**50)*np.clip((.335-r)/.02,0,1)*60+np.clip(l-1.1,0,1)*200)[...,None]; save('locket/wax',cv2.resize(np.dstack([a,w[...,3]]),(420,int(420*H/W_)),interpolation=cv2.INTER_AREA),86)
    # ผนังปูนนูนสีครีม
    s=cv2.imread(M+'damask.png',0).astype('f4')/255; s3=np.tile(s,(3,3)); g=G(s3,6)*8+G(s3,2)*2.4+np.tile(fbm(480,840,30,4,3),(3,3))*1.2; dd,_,_=lit(g,1.0,-125,52); hh,ww=s.shape; dd=dd[hh:2*hh,ww:2*ww]; dd=dd/np.median(dd); save('locket/damask',hx('#f6efe3')*np.clip(dd,.55,1.08)[...,None]**.62,72)
def gilt():
    """แผ่นหินสีเสจกับรอยร้าวทอง: มุมบน แถบล่าง และแผ่นเต็มสำหรับฉากเปิด"""
    def side(w,h,f,cols,name,al=.95,q=80,gold=1.):
        y,x=np.mgrid[:h,:w].astype('f4'); u=x/w; v=y/w; b=f(u,v)+(fbm(w,h,w*.30,6,11)-.5)*.34; m=1/(1+np.exp(-b*w*.55)); t=fbm(w,h,w*.5,6,5)*.7+fbm(w,h,w*.13,4,6)*.3; c=ramp(np.clip((t-.3)/.42,0,1),*cols); edge=np.exp(-np.clip(b,0,None)*16)*.25; c=c*(1-edge[...,None]*.6)
        a=m*al*(.80+.20*np.clip((t-.3)/.3,0,1)); th=(.0016+.006*np.clip(fbm(w,h,w*.09,3,8)-.38,0,1)*2.4)*gold; g=np.clip(1-np.abs(b)/(th*3.2),0,1); g=np.clip(g*2,0,1)*np.clip((fbm(w,h,w*.18,2,21)-.30)*7,0,1); sp=(rng.random((h,w))>.9993).astype('f4'); sp=np.clip(G(sp,1.1)*6,0,1)*np.exp(-np.abs(b)*22); g=np.maximum(g,sp); gc=ramp(np.clip(fbm(w,h,26,3,31)*1.7-.35,0,1),'#7d5418','#c9983f','#fff0b8','#b98a36'); al2=a+g*(1-a); C=(c*(a*(1-g))[...,None]+gc*g[...,None])/np.maximum(al2,.001)[...,None]; save(name,np.dstack([C,al2*255]),q)
    S=('#6f7763','#8d957f','#a8ae98','#c0c3b0'); side(900,760,lambda u,v:.40-(u*.62+v*1.02)+.12*np.sin(u*5),S,'gilt/corner',.80); D=('#3a4032','#4a5140','#5b624f','#6c735e'); side(900,620,lambda u,v:v*.9-.30+.16*(1-u)-.05*np.sin(u*6),D,'gilt/base',.98)
    # แผ่นเต็มจอ แตกสองซีกตามรอยร้าวเดียวกัน
    w,h=720,1500; y,x=np.mgrid[:h,:w].astype('f4'); cur=np.zeros(h,'f4'); 
    for k,a,p in((1.1,.13,.4),(2.7,.07,1.9),(6.1,.032,.7),(13,.016,2.2),(31,.007,.3)): cur+=a*np.sin(np.linspace(0,math.tau*k/2,h)+p)
    b=(x/w-.5-cur[:,None]); t=fbm(w,h,360,6,5)*.7+fbm(w,h,90,4,6)*.3; c=ramp(np.clip((t-.3)/.42,0,1),*S)*.98; gc=ramp(np.clip(fbm(w,h,26,3,31)*1.7-.35,0,1),'#7d5418','#c9983f','#fff0b8','#b98a36')
    for s,n in((-1,'l'),(1,'r')): m=np.clip(b*s*w+.5,0,1); th=4+9*np.clip(fbm(w,h,70,3,8)-.35,0,1)*2; g=np.clip((th-b*s*w)/1.5,0,1); save('gilt/slab-'+n,np.dstack([c*(1-g[...,None])+gc*g[...,None],m*255]),78)
def euca():
    # แถบสีน้ำเขียวขอบฉีก และหน้ากากพู่กันรอบรูปถ่าย
    w,h=900,1000; y,x=np.mgrid[:h,:w].astype('f4'); n=fbm(w,h,260,6,2)-.5; b=np.minimum(y/h-.055,1-y/h-.055)+n*.085; m=np.clip(b*h/3,0,1); t=fbm(w,h,330,6,7)*.65+fbm(w,h,60,4,3)*.35; e=np.exp(-np.clip(b,0,None)*70); c=ramp(np.clip((t-.28)/.44-e*.30,0,1),'#a3b294','#b9c5aa','#ccd5c0','#dde3d3'); save('euca/wash',np.dstack([c,m*(.86+.14*e)*255]),66)
    w,h=600,660; y,x=np.mgrid[:h,:w].astype('f4'); n=fbm(w,h,150,6,12)-.5; b=np.minimum(y/h-.045,1-y/h-.045)+n*.10; br=fbm(w,h,16,3,5); m=np.clip(b*h/4+(br-.5)*4,0,1); save('euca/brush',np.dstack([np.zeros((h,w,3),'f4'),m*255]),60)
def glass():
    # ผ้าโปร่งรวบซ้าย รอยจีบแผ่จากราว
    w,h=620,1300; y,x=np.mgrid[:h,:w].astype('f4'); v=y/h; r=.97-.34*np.sin(np.clip(v,0,1)*math.pi*.92)**1.3+.10*v**3; u=x/w/r; f=np.zeros_like(u); rr=np.random.default_rng(3)
    for k in(5,8,13,21,34): f+=np.sin(u*k*math.tau*(.5+.1*rr.random())+rr.random()*6+np.sin(v*3+k)*.7)/k**.5
    f/=np.abs(f).max(); d=cv2.Sobel(G(f.astype('f4'),3),cv2.CV_32F,1,0,ksize=3); d/=np.abs(d).max(); L=np.clip(.86+d*.34+f*.05,0,1.08); a=np.clip((1-u)*w*r/14,0,1)*(.50+.34*np.abs(f)+.18*np.exp(-((u-.97)/.03)**2)); a*=np.clip(1.02-.25*v,0,1); save('glass/veil',np.dstack([hx('#fffaf0')*L[...,None],np.clip(a,0,.97)*255]),70)
for t in ONLY or ['locket','gilt','euca','glass']: globals()[t]()
