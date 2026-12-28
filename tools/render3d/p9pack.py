"""ย้อมและย่อชิ้นสามมิติของธีมชุดสาม (mocha ... letter) : python p9pack.py <โฟลเดอร์ปลายทาง> [ธีม ...]   รันหลัง p3.sh (ซองเปล่า โบว์ ครั่ง) p9art.js และ p10flora.py (ดอกไม้จริง)"""
import sys,os; O=sys.argv[1]+'/'; ONLY=sys.argv[2:]; sys.argv=sys.argv[:1]
from p3art import *
def fit(im,w): k=w/im.shape[1]; a=im.astype('f4').copy(); a[...,:3]*=a[...,3:]/255; a=cv2.resize(a,(w,round(im.shape[0]*k)),interpolation=cv2.INTER_AREA); a[...,:3]/=np.maximum(a[...,3:],1)/255; return a
def put(n,im,q=80): os.makedirs(os.path.dirname(O+n),exist_ok=True); cv2.imwrite(O+n+'.webp',np.clip(im,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
lum=lambda a:(a[...,:3]@np.array([.11,.59,.3],'f4'))/255
def dye(im,col,lo=.0,g=1.,hi=.9):
    # ย้อมทั้งชิ้นเป็นสีเดียว เก็บแสงเงาเดิมและไฮไลต์
    a=im.astype('f4').copy(); l=lum(a); l=l/np.percentile(l[a[...,3]>200],90); a[...,:3]=np.clip(hexc(col)[::-1]*(lo+(1-lo)*np.clip(l,0,1.2)[...,None]**g)+np.clip(l-hi,0,1)[...,None]*110,0,255); return a
def leaf(im,col):
    a=im.astype('f4').copy(); l=lum(a); c=a[...,:3].max(-1)-a[...,:3].min(-1); m=np.clip((.66-l)/.16,0,1)*np.clip((22-c)/10,0,1); t=hexc(col)[::-1]*np.clip(l*2.2,.12,1.7)[...,None]; a[...,:3]=a[...,:3]*(1-m[...,None])+t*m[...,None]; return a
def tone(im,sel,col,g=1.):
    # เปลี่ยนสีเฉพาะกลีบที่เข้าเงื่อนไข sel(b,g,r,l)
    a=im.astype('f4').copy(); l=lum(a); m=np.clip(sel(a[...,0],a[...,1],a[...,2],l),0,1)[...,None]; t=hexc(col)[::-1]*np.clip(l*2.3,0,1.5)[...,None]**g; a[...,:3]=a[...,:3]*(1-m)+t*m; return a
def lay(base,top,x,y,w,a=1.,rot=0):
    # วางลายบนซอง ตัดตามรูปซอง
    t=fit(top,w); 
    if rot: h_,w_=t.shape[:2]; d=int(math.hypot(h_,w_)); p=np.zeros((d,d,4),'f4'); p[(d-h_)//2:(d-h_)//2+h_,(d-w_)//2:(d-w_)//2+w_]=t; t=cv2.warpAffine(p,cv2.getRotationMatrix2D((d/2,d/2),rot,1),(d,d))
    b=base.copy(); H,W=b.shape[:2]; h,w=t.shape[:2]; x=int(x-w/2); y=int(y-h/2); X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h); s=t[Y0-y:Y1-y,X0-x:X1-x]; k=s[...,3:]/255*a*b[Y0:Y1,X0:X1,3:]/255; b[Y0:Y1,X0:X1,:3]=b[Y0:Y1,X0:X1,:3]*(1-k)+s[...,:3]*k; return b
wp=lambda n:cv2.imread(O+n+'.webp',-1).astype('f4')
def rgba(im): return im if im.shape[2]==4 else np.dstack([im,np.full(im.shape[:2],255.,'f4')])
def envelope(t,col,liner,art=None,trim=None):
    # ซองเปล่า ย้อมตัวซอง แล้วบุด้านในฝาด้วยลายของธีม
    bk=fit(rd('p_gb'),760); fr=fit(rd('p_gf'),900); d=dye(bk,col,.12,1.1); H,W=bk.shape[:2]; f=round(H*.445)
    m=np.zeros((H,W),'f4'); P=np.array([[W*.5,H*.045],[W*.955,f],[W*.045,f]]); c=P.mean(0); cv2.fillConvexPoly(m,((c+(P-c)*.90)*8).astype(int),1.,cv2.LINE_AA,3); L=dye(bk,liner,.12,1.05); 
    for a in art or []: L=lay(L,rgba(wp(a[0])),*a[1:])
    if trim: e=np.clip(cv2.GaussianBlur(cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((7,7))),(0,0),.8),0,1)[...,None]; d[...,:3]=d[...,:3]*(1-e)+hexc(trim)[::-1]*e
    d[...,:3]=d[...,:3]*(1-m[...,None])+L[...,:3]*m[...,None]; put(t+'/gift-back',d); front=dye(fr,col,.12,1.1); return front
def seal(t,col,w=340):
    im=rd('wax').astype('f4'); l=im[...,:3].mean(-1); s=l/np.percentile(l[im[...,3]>200],82); im[...,:3]=np.clip(hexc(col)[::-1]*np.clip(s,0,1.3)[...,None]**1.25+np.clip(s-1.08,0,1)[...,None]*260,0,255); put(t+'/wax',fit(im,w),84); return im
def silk(t,col,n='satin',dark=.16,g=1.2,w=900,h=1500): s=rd('satin')[...,:3]; s=tint(s,col,dark,g); put(f'{t}/{n}',cv2.resize(s[...,::-1].astype('f4'),(w,h),interpolation=cv2.INTER_AREA),50)
def fray(a):
    # ขอบผ้าไหมดิบ: เส้นด้ายหลุดลุ่ยสั้นยาวไม่เท่ากันรอบขอบ
    r=np.random.default_rng(5); h,w=a.shape[:2]; m=(a[...,3]>128).astype('u1'); C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=a.copy(); gx=cv2.Sobel(cv2.GaussianBlur(m.astype('f4'),(0,0),4),cv2.CV_32F,1,0); gy=cv2.Sobel(cv2.GaussianBlur(m.astype('f4'),(0,0),4),cv2.CV_32F,0,1); T=np.zeros((h*2,w*2),'f4')
    for c in C:
        for x,y in c[:,0]:
            n=np.array([-gx[y,x],-gy[y,x]]); n/=np.hypot(*n)+1e-6; L=r.gamma(2,1.25); t=n+r.normal(0,.5,2); cv2.line(T,(int(x*2),int(y*2)),(int((x+t[0]*L)*2),int((y+t[1]*L)*2)),float(r.uniform(.45,1)),1,cv2.LINE_AA)
    T=cv2.resize(T,(w,h),interpolation=cv2.INTER_AREA)*(1-a[...,3]/255); B=cv2.dilate(a[...,:3]*(a[...,3:]/255),np.ones((15,15))); k=T[...,None]; o[...,:3]=a[...,:3]*(1-k)+B*k*.8; o[...,3]=np.maximum(a[...,3],T*255); return o
def flowers(t,k,f,names=('corner','posy')):
    for n in names: put(f'{t}/{n}',fit(f(rd(f'{k}_{n}')),{'corner':760,'posy':560,'band':1100}[n]))
def mocha():
    r=dye(rd('ribbon'),'#4a2a1e',.05,1.6,.93); put('mocha/ribbon',fray(fit(r,900)),84)
    silk('mocha','#4a2a1e','strap',.12,1.4,900,300); silk('mocha','#b98253','satin',.4,1.); seal('mocha','#c79a45'); f=envelope('mocha','#4a2a1e','#efe4d6',[('mocha/corner',250,250,420,.8),('mocha/corner',560,330,380,.7,180)]); put('mocha/gift-front',lay(f,rgba(wp('mocha/wax')),450,420,150))
def emerald():
    f=envelope('emerald','#0d3324','#e2ddce',[('emerald/corner',240,260,430,.9),('emerald/corner',560,300,400,.8,180)],'#b9a06a'); seal('emerald','#c8b07a'); put('emerald/gift-front',lay(f,rgba(wp('emerald/posy')),450,460,300)); silk('emerald','#082619','satin',.1,1.35)
def folk():
    f=envelope('folk','#7b5637','#5a3c25',[('folk/orn',380,260,250,.9)],'#e2cba0'); b=rgba(wp('folk/border')).transpose(1,0,2)[:, ::1]; row=np.concatenate([b]*7,1); f=lay(f,row,450,585,980,.9); seal('folk','#b5793f'); put('folk/gift-front',lay(f,rgba(wp('folk/wax')),450,420,140))
def meadow():
    f=envelope('meadow','#5f2833','#f7f3ea',[('meadow/fringe',380,290,640,.95)]); seal('meadow','#7a2f3d'); f=lay(f,rgba(wp('meadow/wax')),450,420,150); put('meadow/gift-front',f)
def olive():
    f=envelope('olive','#4d5439','#f4efe0',[('olive/branch',380,270,470,.95)]); seal('olive','#7d8259'); put('olive/gift-front',lay(f,rgba(wp('olive/branch')),450,480,430,.55))
def navy():
    f=envelope('navy','#182a52','#c9a557',None,'#e7c982'); seal('navy','#c79a45'); put('navy/front',f); f=lay(f,rgba(wp('navy/wax')),450,420,150); put('navy/gift-front',f); b=dye(rd('ribbon'),'#1c3163',.05,1.4,.93); put('navy/ribbon',fit(b,600),82)
def locket():
    silk('locket','#5c0a1a','satin',.10,1.35); b=dye(rd('ribbon'),'#7a0f22',.05,1.5,.93); put('locket/bow',fit(b,560),82)
    f=envelope('locket','#560a18','#f6efe3',[('locket/lace',380,330,760,.95)],'#c98a5e'); put('locket/gift-front',lay(f,rgba(wp('locket/wax')),450,420,170))
def glass():
    seal('glass','#8d9a72'); f=envelope('glass','#66754c','#f4eee2',[('glass/vines',380,190,760,.95)],'#d8cfae'); put('glass/gift-front',lay(f,rgba(wp('glass/posy')),450,450,300))
def gilt():
    seal('gilt','#c9a24e'); f=envelope('gilt','#4c5340','#efe9df',[('gilt/corner',430,250,820,.95)],'#c9a24e'); f=lay(f,rgba(wp('gilt/sprig')),700,470,300,.9); put('gilt/gift-front',lay(f,rgba(wp('gilt/wax')),450,420,140))
def euca():
    seal('euca','#8a9a78'); f=envelope('euca','#8c9b7c','#faf6ea',[('euca/top',400,260,680,.95)]); put('euca/gift-front',lay(lay(f,rgba(wp('euca/top')),330,330,620,.95),rgba(wp('euca/wax')),450,420,140))
def letter():
    im=seal('letter','#dcbfa6'); f=envelope('letter','#6484a6','#f3f5f6',[('letter/corner',500,260,520,.95)],'#dfe7ee'); put('letter/front',f); put('letter/gift-front',lay(f,rgba(wp('letter/wax')),450,420,150))
for t in ONLY or ['mocha','emerald','folk','meadow','olive','navy','locket','glass','gilt','euca','letter']: globals()[t]()
