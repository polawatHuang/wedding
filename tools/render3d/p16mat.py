"""ย้อมผ้า โบว์ ม่าน ลูกไม้ ครั่ง และกรอบทองเป็นสีของธีมชุดที่ห้า : python p16mat.py <เรนเดอร์ p15cloth> <ลูกไม้ p15lace> <รูปผ้า hi> <กรอบ png> <assets เดิม> <ปลายทาง> [ธีม ...]"""
import cv2,numpy as np,sys,os,math
R,L,H,F,A,O=[a if a.endswith('.png') else a.rstrip('/')+'/' for a in sys.argv[1:7]]; ONLY=sys.argv[7:]
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],'f4'); G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
rd=lambda p:(lambda a:a if a.shape[2]==4 else np.dstack([a,np.full(a.shape[:2],255,'u1')]))(cv2.imread(p,-1)).astype('f4')
lum=lambda a:(a[...,:3]@np.array([.11,.59,.3],'f4'))/255
def dye(a,d,m,h,g=1.,lo=1.5,up=99,w=.55):
    """ไล่สามสีตามแสงเงาเดิม w = ความสว่างที่สีกลางตกอยู่"""
    a=a.copy(); l=lum(a); q=l[a[...,3]>200]; q=q if q.size else l.ravel(); A_,B=np.percentile(q,lo),np.percentile(q,up); s=(np.clip((l-A_)/(B-A_),0,1.06)**g)[...,None]; D,M,X=map(hx,(d,m,h)); a[...,:3]=np.clip(np.where(s<w,D+(M-D)*s/w,M+(X-M)*(s-w)/(1-w)),0,255); return a
def size(a,w,h=None):
    k=w/a.shape[1]; p=a.copy(); p[...,:3]*=p[...,3:]/255; p=cv2.resize(p,(w,h or round(a.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); p[...,:3]/=np.maximum(p[...,3:],1)/255; return p
def trim(a): y,x=np.where(a[...,3]>10); return a[y.min():y.max()+1,x.min():x.max()+1]
def put(n,a,q=80):
    os.makedirs(os.path.dirname(O+n),exist_ok=True); a=np.clip(a,0,255).astype('u1'); a=a[...,:3] if a[...,3].min()>=254 else a; cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
def crop(a,W,Hh,x=.5,y=.5,z=1.):
    h,w=a.shape[:2]; cw=min(w,h*W/Hh)*z; ch=cw*Hh/W; X,Y=int((w-cw)*x),int((h-ch)*y); return size(a[Y:Y+int(ch),X:X+int(cw)],W,Hh)
ph=lambda i:rd(H+i+'.jpg')
WINE=('#170208','#5e0c20','#c9546b'); WDK=('#0d0105','#430817','#96304a'); OLV=('#0c0e04','#3d4520','#98a062'); IVO=('#9c8d7a','#e6dccb','#fffdf7'); BLU=('#233a58','#7897bd','#e3eefa'); ROSE=('#9c5565','#e3a3ae','#fff0f0'); GRN=('#101a08','#4f6a30','#b6cc8a'); BRN=('#120905','#4a2c1b','#b98a66'); ICE=('#7d98bb','#c4d5e8','#fbfdff')
def wax(t,src,c,w=340): put(t+'/wax',size(dye(rd(A+src+'/wax.webp'),*c),w),86)
def gift(t,c,liner):
    """ซองของขวัญ ใช้ทรงซองเดิม ย้อมสี ลบตราที่ฝังมากับรูป แล้วปูด้านในฝาใหม่"""
    b=rd(A+'locket/gift-back.webp'); h,w=b.shape[:2]; f=round(h*.445); body=dye(b[f+30:h-14,30:w-30],*c); d=b.copy(); m=np.array(c,object); flat=hx(c[1]); d[...,:3]=flat*(.94+.06*G(np.random.default_rng(4).random((h,w)).astype('f4'),1)[...,None]*2)
    P=np.array([[w*.5,h*.045],[w*.955,f],[w*.045,f]]); q=P.mean(0); k=np.zeros((h,w),'f4'); cv2.fillConvexPoly(k,((q+(P-q)*.90)*8).astype(int),1.,cv2.LINE_AA,3); k=k[...,None]; T=size(liner,w,h)[...,:3] if liner.shape[0]>10 else liner; sh=(1-.28*np.exp(-np.abs(np.arange(h)-f)/40.))[:,None,None]; d[...,:3]=(d[...,:3]*(1-k)+T*k)*sh; put(t+'/gift-back',d)
    fr=rd(A+'locket/gift-front.webp'); l=lum(fr); H_,W=l.shape; x0,x1,y0,y1=int(W*.38),int(W*.62),int(H_*.44),int(H_*.90); y,x=np.mgrid[:H_,:W]; hole=np.clip(1.6-np.hypot((x-W*.5)/(W*.115),(y-H_*.635)/(H_*.24)),0,1)*(fr[...,3]>200); base=float(np.median(l[int(H_*.8):int(H_*.95),int(W*.2):int(W*.35)])); l=l*(1-hole)+base*hole; e=np.clip(G(l/base,1.6),.5,1.5)[...,None]; fr[...,:3]=np.clip(flat*(.62+.36*e),0,255); return fr
def lay(b,t,x,y,w,rot=0,al=1.,sh=.35):
    t=size(t,int(w)); t[...,:3]*=t[...,3:]/255
    if rot: h,w_=t.shape[:2]; d=int(math.hypot(h,w_))+2; M=cv2.getRotationMatrix2D((w_/2,h/2),-rot,1); M[:,2]+=[(d-w_)/2,(d-h)/2]; t=cv2.warpAffine(t,M,(d,d))
    h,w_=t.shape[:2]; BH,BW=b.shape[:2]; full=np.zeros((BH,BW,4),'f4'); X,Y=int(x-w_/2),int(y-h/2); a,c,e,f=max(0,X),max(0,Y),min(BW,X+w_),min(BH,Y+h)
    if e<=a or f<=c: return b
    full[c:f,a:e]=t[c-Y:f-Y,a-X:e-X]*al; o=b.copy(); o[...,:3]*=o[...,3:]/255
    if sh: s=np.roll(G(full[...,3],max(2,w*.02)),int(w*.02),0)/255*sh*o[...,3]/255; o[...,:3]*=(1-s)[...,None]
    o=full+o*(1-full[...,3:]/255); o[...,:3]/=np.maximum(o[...,3:],1)/255; return o
wp=lambda n:rd(O+n+'.webp')
def front(t,c,liner,posy=None,w=300): f=gift(t,c,liner); f=lay(f,wp(t+'/wax'),f.shape[1]/2,f.shape[0]*.64,f.shape[1]*.20) if not posy else lay(f,wp(posy),f.shape[1]/2,f.shape[0]*.66,w); put(t+'/gift-front',f)
def frame(t,n='frame',c=None,w=620):
    """กรอบทองวงรีจากกระจกถือจริง ใช้ครึ่งบนกลับด้านเป็นครึ่งล่าง ด้ามจึงหายไป แล้วเจาะช่องกลาง"""
    a=rd(F); h,w0=a.shape[:2]; cy=int(h*.487); top=a[:cy]; a=np.vstack([top,top[::-1]]); H_,W=a.shape[:2]; y,x=np.mgrid[:H_,:W]; r=np.hypot((x-W*.492)/(W*.290),(y-H_/2)/(H_*.262)); a[...,3]*=np.clip((r-1)*60,0,1); s=np.clip((r-1)/.05,0,1)[...,None]; a[...,:3]*=.55+.45*s; a=dye(a,*(c or ('#2a1605','#a8752f','#ffe9ae')),.85); put(t+'/'+n,size(trim(a),w),86)
def petals(t): 
    import shutil; shutil.copy(A+{'satin':'velvet','bordeaux':'velvet','candela':'velvet','keepsake':'velvet','lace':'velvet','lily':'velvet','aisle':'velvet','blush':'mauve','crystal':'letter','cocoa':'garden'}[t]+'/petals.webp',O+t+'/petals.webp')
cloth=lambda n,c,W,g=1.,q=82,to=None,t=None,w=.55:put(f'{t}/{to or n}',size(dye(rd(R+n+'.png'),*c,g,w=w),W),q)
def tul(n,t,w,to=None): put(f'{t}/{to or n}',size(rd(R+n+'.png'),w),74)
def lace(n,t,w,c=None,to=None): a=rd(L+n+'.png'); put(f'{t}/{to or "l-"+n}',size(dye(a,*c,1.) if c else a,w),78)
flat=lambda c:np.full((1,1,3),hx(c),'f4')
def curt(t,n,c,g=1.,to='curt'):
    a=rd(R+n+'.png'); gold=np.clip((a[...,2]-a[...,0]-22)/20,0,1)[...,None] if n=='velcurt' else 0; d=dye(a,*c,g); d[...,:3]=d[...,:3]*(1-gold)+a[...,:3]*1.35*gold; put(t+'/'+to,size(d,520),80)
def env(t,c,liner,emb=None,lace=None,W=1000,Hh=690):
    """ซองปิดเต็มใบแยกชิ้น: env-in ด้านใน, env-front กระเป๋าหน้า, env-flap ฝา, env-lin ด้านในฝา (ปลายชี้ลง หน้าเว็บกลับหัวเอง)"""
    rng=np.random.default_rng(7); n=G(rng.random((Hh,W)).astype('f4'),1.1); n=(n-n.mean())/n.std()*.012; y,x=np.mgrid[:Hh,:W].astype('f4'); base=hx(c[1])[None,None]; hi=hx(c[2]); S=4
    def poly(P,r=16):
        m=np.zeros((Hh*2,W*2),'f4'); cv2.fillPoly(m,[np.array([[int(a*2*8),int(b*2*8)] for a,b in P])],1.,cv2.LINE_AA,3); m=G(m,r); return cv2.resize(np.clip((m-.5)*r*.9+.5,0,1),(W,Hh),interpolation=cv2.INTER_AREA)
    R_=poly([(3,3),(W-3,3),(W-3,Hh-3),(3,Hh-3)],5); tip=Hh*.66; fl=poly([(0,2),(W,2),(W*.5,tip)],13)*R_
    def paper(k,sh): a=np.zeros((Hh,W,4),'f4'); a[...,:3]=np.clip(base*(sh+n)[...,None],0,255); a[...,3]=k*255; return a
    def edge(m,d=5): g=G(m,2.2); gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1); return -(gx*.5+gy)*.10*d
    L1=crop(liner,W,Hh)[...,:3]; i=paper(R_,.80+.1*y/Hh); k=np.clip(R_,0,1)[...,None]; i[...,:3]=L1*(.62+.3*(y/Hh))[...,None]; put(t+'/env-in',i)
    low=poly([(0,Hh),(W*.5,Hh*.50),(W,Hh)],13); side=np.maximum(poly([(0,0),(W*.53,Hh*.60),(0,Hh)],13),poly([(W,0),(W*.47,Hh*.60),(W,Hh)],13)); k=np.maximum(side,low)*R_; sh=.965+.05*(1-y/Hh)+edge(side,.7)*(1-low)+edge(low,1)-.16*np.clip(G(low,13)-low,0,1)*side*(1-low); put(t+'/env-front',paper(k,sh),86)
    b=paper(fl,1.0+.05*(1-y/tip)-.03+edge(fl,1))
    if emb is not None: e=size(trim(emb),int(W*.44)); eh,ew=e.shape[:2]; m=np.zeros((Hh,W),'f4'); Y,X=int(Hh*.05),int(W*.5-ew/2); eh=min(eh,Hh-Y); m[Y:Y+eh,X:X+ew]=e[:eh,:,3]/255; m=G(m,1.1); b[...,:3]=np.clip(b[...,:3]*(1+(np.roll(m,(2,2),(0,1))-np.roll(m,(-2,-2),(0,1)))*-.13)[...,None]+m[...,None]*3,0,255)
    put(t+'/env-flap',b,86); q=paper(fl,.97+edge(fl,.8)); z=poly([(W*.055,18),(W*.945,18),(W*.5,tip*.925)],13)[...,None]; T=L1[::-1]; q[...,:3]=q[...,:3]*(1-z)+T*z; put(t+'/env-lin',q)
def emb_(): return rd(A+'jade/laurel.webp')
folds=lambda t,n,c,g=1.:put(f'{t}/{n}',crop(dye(ph('7946560'),*c,g),900,1950,.5,.4),62)
def candela():
    t='candela'; M=('#6d5a63','#cbb7bd','#fbf3f3'); put(t+'/silk',crop(dye(ph('7946560'),*M,1.1),900,1950,.5,.4),62); cloth('swag',WINE,1100,t=t); [put(t+'/'+n,size(rd(R+n+'.png'),760),86) for n in('candles','candlesoff')]; wax(t,'relief',WINE); front(t,WDK,crop(dye(ph('7946560'),*M),760,760)); put(t+'/cloth',crop(dye(ph('13049903'),*WDK),900,600),60)
def keepsake():
    t='keepsake'; wax(t,'relief',WINE); frame(t); env(t,('#a2907c','#ebe2d4','#fffaf0'),dye(ph('17325398'),*IVO),emb_()); cloth('bow',WINE,520,t=t); put(t+'/silk',crop(dye(ph('7717488'),'#b7a594','#eadfd0','#fffaf1'),900,1400),60); front(t,('#a2907c','#e9dfcf','#fffaf0'),crop(dye(ph('17325398'),*IVO),760,760)); put(t+'/cloth',crop(dye(ph('13049903'),*WDK),900,600),60)
def satin():
    t='satin'; folds(t,'drape',('#090b03','#39411c','#8d9656'),.9); curt(t,'velcurt',OLV,.85); put(t+'/satin',crop(dye(ph('13049903'),'#120105','#5c0b1e','#c0455c',1.1),900,1950,.3,.5),62); cloth('bow',WINE,900,1.05,86,t=t); tul('tulle',t,900); tul('tulswag',t,1200); [lace(n,t,w) for n,w in(('corner',820),('sprig',800),('strip',1100))]; put(t+'/glass',size(trim(rd(R+'hourglass.png')),520),88); wax(t,'jade',('#4a2f0c','#c39a4a','#ffeab0')); front(t,WDK,crop(dye(ph('7232401'),*OLV),760,760)); put(t+'/olive',crop(dye(ph('7232401'),'#0b0d04','#343b1a','#7d8550'),900,900,.3,.5),60)
def bordeaux():
    t='bordeaux'; curt(t,'velcurt',('#070902','#2b301a','#7f8657'),.9); put(t+'/olive',crop(dye(ph('7232401'),'#060803','#262b17','#686f48'),900,1950,.1,.5),60); cloth('bowlong',WDK[:2]+('#b0425a',),760,1.,86,t=t); tul('tulle',t,900); tul('tulswag',t,1200); [lace(n,t,w,('#8a7a68','#dccdb8','#fff8ea')) for n,w in(('corner',820),('sprig',800),('strip',1100))]; put(t+'/stands',size(trim(rd(R+'stands.png')),620),88); wax(t,'jade',('#4a2f0c','#b98e44','#ffe6ae')); front(t,WDK,crop(dye(ph('7232401'),'#060803','#262b17','#686f48'),760,760))
def blush():
    t='blush'; env(t,('#a05c6c','#eec3ca','#ffecec'),dye(ph('17325398'),'#a86a78','#e3a3ae','#fff0f0'),emb_()); cloth('swag',ROSE,1300,.95,84,t=t,w=.5); cloth('swag2',ROSE,1300,.95,84,t=t,w=.5); put(t+'/silk',crop(dye(ph('7717488'),'#c48f9a','#eec6cb','#fff6f5'),900,1400),60); wax(t,'relief',('#7a3a4a','#d28c9a','#ffe6e6')); front(t,('#a05c6c','#e0a5af','#ffecec'),crop(dye(ph('17325398'),*ROSE),760,760))
def crystal():
    t='crystal'; put(t+'/silk',crop(dye(ph('17325398'),'#8ba6c6','#cbdaeb','#fbfdff'),900,1950,.5,.5),64); put(t+'/lustre',size(trim(rd(R+'lustre.png')),900),88); wax(t,'seal',('#5f6d80','#b9c5d4','#ffffff')); front(t,('#54708f','#a9c0da','#f1f7fd'),crop(dye(ph('7717488'),*ICE),760,760)); cloth('swag',ICE,1300,.95,84,t=t,w=.5)
def lace_():
    t='lace'; put(t+'/silk',crop(dye(ph('7717488'),'#b5a48f','#e8ddcd','#fffbf3'),900,1950,.2,.5),64); tul('tulle',t,900); [lace(n,t,w) for n,w in(('corner',820),('ring',820),('strip',1100),('sprig',800))]; cloth('swag2',('#20260f','#6d7a4a','#c6d09e'),1300,.95,84,t=t,w=.5); wax(t,'relief',WINE); front(t,('#9b8a76','#e4d8c6','#fffaf0'),crop(dye(ph('17325398'),*IVO),760,760)); put(t+'/rings',size(rd(A+'dusk/rings.webp'),420),88); put(t+'/fold',crop(dye(ph('17325398'),'#a5937e','#e2d6c5','#fffaf2'),800,560,.6,.6,.6),66)
def lily():
    t='lily'; put(t+'/silk',crop(dye(ph('17325398'),'#b09b85','#e6d8c5','#fffaf0'),900,1950,.35,.5),64); tul('tulle',t,900); tul('tulswag',t,1200); cloth('bowthin',WINE,800,1.,86,t=t); wax(t,'jade',('#1d0708','#5c1f1e','#b9736a')); front(t,('#9b8467','#dccab0','#fff6e4'),crop(dye(ph('7717488'),*IVO),760,760)); put(t+'/laurel',size(dye(rd(A+'jade/laurel.webp'),'#3f4a2c','#7d8c5c','#c3cda0'),420),84)
def aisle():
    t='aisle'; folds(t,'drape',BLU); env(t,WDK[:1]+('#5c0f22','#a03a50'),dye(ph('17325398'),*BLU),emb_()); curt(t,'satcurt',BLU); put(t+'/wine',crop(dye(ph('13049903'),*WDK),900,1200),60); cloth('swag',BLU,1300,.95,84,t=t,w=.5); cloth('swag2',BLU,1300,.95,84,t=t,w=.5); put(t+'/lustre',size(trim(rd(R+'lustreg.png')),900),88); wax(t,'relief',WINE); front(t,WDK,crop(dye(ph('17325398'),*BLU),760,760)); put(t+'/wall',crop(dye(ph('7946560'),'#a9b3c2','#e6e6ea','#ffffff'),900,1950,.5,.4),62)
def cocoa():
    t='cocoa'; folds(t,'drape',GRN); env(t,('#a2907c','#eadfcd','#fffaf0'),dye(ph('17325398'),*BRN)); put(t+'/choc',crop(dye(ph('17325398'),'#1a0d06','#3e2416','#8a5f44'),900,1950,.5,.5),62); curt(t,'satcurt',GRN); cloth('swag',BRN,1300,1.,84,t=t,w=.5); cloth('swag2',('#6b5140','#b79a80','#f4e6d4'),1300,1.,84,t=t,w=.5); lace('oval',t,1000); lace('corner',t,820); lace('strip',t,1100); frame(t); put(t+'/lustre',size(trim(rd(R+'lustreg.png')),900),88); wax(t,'jade',('#16240c','#5c7a3c','#c5dca0')); front(t,('#131c0a','#48602c','#93aa68'),crop(dye(ph('17325398'),*IVO),760,760))
    for i,(p,c) in enumerate((('13049903',('#0c0503','#2f1a10','#7d5640')),('7717488',('#2b1a10','#7a5740','#d0ab8a')),('17325398',('#6b5347','#b79c8c','#f0dfd3')),('7232401',GRN))): put(f'{t}/sw{i+1}',crop(dye(ph(p),*c),300,400,.4,.5,.6),70)
for t in ONLY or ['candela','keepsake','satin','bordeaux','blush','crystal','lace','lily','aisle','cocoa']: globals()['lace_' if t=='lace' else t](); petals(t); print(t,flush=True)
