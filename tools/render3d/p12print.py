"""ภาพพิมพ์โลหะ ภาพเขียน กระดาษฉลุนูน เชือกปอ และซองของธีม mauve terra dusk garden toile relief
รัน: python p12print.py <โฟลเดอร์รูป hi> <โฟลเดอร์ดอกไม้ cut> <โฟลเดอร์หน้ากากจาก p11art.js> <โฟลเดอร์เรนเดอร์ p3> <ปลายทาง> [ธีม ...]   รูปต้นทางดาวน์โหลดเอง ไม่ commit"""
import sys,types
HI,CUT,M,P3,O=[a.rstrip('/')+'/' for a in sys.argv[1:6]]; TODO=sys.argv[6:]
sys.argv=['p11relief.py',M,P3+'wax.png',O,'-']
import re; src=open(__file__.replace('p12print','p11relief')).read(); exec(src[:src.index('\nfor t in ONLY')]); ONLY=TODO
def load(i,w,box=None):
    a=cv2.imread(HI+i+'.jpg').astype('f4')
    if box: h_,w_=a.shape[:2]; x,y,X,Y=box; a=a[int(y*h_):int(Y*h_),int(x*w_):int(X*w_)]
    return cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC)
def cut(i,w): a=cv2.imread((CUT+'../pr/' if '-' in i else CUT)+i+'.png',-1).astype('f4'); return cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC)
L=lambda a:(a[...,:3]@np.array([.11,.59,.30],'f4'))/255
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def clahe(l,c=2.4,n=6): return cv2.createCLAHE(c,(n,n)).apply((np.clip(l,0,1)*255).astype('u1')).astype('f4')/255
def xdog(l,s=1.1,p=16,eps=.62,phi=9): D=(1+p)*G(l,s)-p*G(l,s*1.6); return np.where(D>=eps,0,np.tanh(phi*(eps-D)))
def hatch(l,ln=21,base=22,wd=1.,edge=.55,gain=1.1):
    """ลายแกะโลหะ: เส้นขีดไหลตามรูปทรง ยิ่งมืดยิ่งถี่"""
    h,w=l.shape; n=np.random.default_rng(2).normal(0,1,(h,w)).astype('f4'); n=G(n,wd*.62); gx=cv2.Sobel(G(l,2),cv2.CV_32F,1,0); gy=cv2.Sobel(G(l,2),cv2.CV_32F,0,1); a,b,c=G(gx*gx,7),G(gx*gy,7),G(gy*gy,7); th=.5*np.arctan2(2*b,a-c)+math.pi/2; co=np.sqrt((a-c)**2+4*b*b)/(a+c+1e-5); bs=math.radians(base); v=np.stack([np.cos(2*th)*co+np.cos(2*bs)*.35,np.sin(2*th)*co+np.sin(2*bs)*.35]); th=.5*np.arctan2(v[1],v[0])%math.pi
    N=16; out=np.zeros_like(l); W=np.zeros_like(l); 
    for i in range(N):
        t=i/N*math.pi; k=np.zeros((ln,ln),'f4'); m=ln//2; dx,dy=math.cos(t)*m,math.sin(t)*m; cv2.line(k,(round(m-dx),round(m-dy)),(round(m+dx),round(m+dy)),1.,1,cv2.LINE_AA); k/=k.sum(); d=np.abs((th-t+math.pi/2)%math.pi-math.pi/2); q=np.clip(1-d/(math.pi/N),0,1); out+=cv2.filter2D(n,-1,k)*q; W+=q
    r=out/np.maximum(W,1e-3); r=(r-r.mean())/r.std(); r=1/(1+np.exp(-1.7*r)); d=(1-l)*gain; return np.clip(np.maximum(np.clip((d-r)/.16,0,1),xdog(l,1.)*edge),0,1)
def kuwa(a,r=6):
    k=r+1; f=a/255; bl=lambda z:cv2.boxFilter(z,-1,(k,k)); m=bl(f); s=bl(f*f)-m*m; s=s.sum(2); h,w=s.shape; best=np.full((h,w),9.,'f4'); o=np.zeros_like(a)
    for dx in(-1,1):
        for dy in(-1,1): T=np.float32([[1,0,dx*r/2],[0,1,dy*r/2]]); S=cv2.warpAffine(s,T,(w,h),borderMode=cv2.BORDER_REFLECT); Q=cv2.warpAffine(m,T,(w,h),borderMode=cv2.BORDER_REFLECT); b=S<best; best=np.where(b,S,best); o=np.where(b[...,None],Q,o)
    return o*255
def paint(a,sat=1.05,sh='#2a1a10',hi='#f3dfb8',k=.42):
    """ภาพเขียนสีน้ำมันเก่า เคลือบเหลือง มีลายผืนผ้าใบ"""
    a=kuwa(kuwa(a,8),5); l=L(a)[...,None]; a=l*255+(a-l*255)*sat; a=a*(1-k)+(hx(sh)*(1-l)+hx(hi)*l)*k; h,w=l.shape[:2]; y,x=np.mgrid[:h,:w]; c=1+.03*(np.sin(x*1.9)*np.sin(y*1.9))+(fbm(w,h,5,2,3)[...,None][...,0]-.5)*.10; return np.clip(a*c[...,None],0,255)
def ink(m,col): return np.dstack([np.ones(m.shape+(3,),'f4')*hx(col),np.clip(m,0,1)*255])
def thin(m,k=9): o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))); return np.clip(m-o,0,1)
def edgefade(h,w,t=.1,b=.1,s=.08,k=.05):
    y,x=np.mgrid[:h,:w].astype('f4'); n=(fbm(w,h,w*.22,4,9)-.5)*k*4; return sm(y/h+n,0,t+1e-4)*sm(1-y/h+n,0,b+1e-4)*sm(x/w+n,0,s+1e-4)*sm(1-x/w+n,0,s+1e-4)
def over(b,t,x=0,y=0,al=1.):
    H,W=b.shape[:2]; h,w=t.shape[:2]; x,y=int(x),int(y); X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if X1<=X0 or Y1<=Y0: return b
    s=t[Y0-y:Y1-y,X0-x:X1-x]; q=b[Y0:Y1,X0:X1]; a=s[...,3:]/255*al
    if b.shape[2]==3: q[:]=q*(1-a)+s[...,:3]*a; return b
    A=q[...,3:]/255; o=a+A*(1-a); q[...,:3]=(s[...,:3]*a+q[...,:3]*A*(1-a))/np.maximum(o,1e-4); q[...,3:]=o*255; return b
def spin(a,r,s=1.): h,w=a.shape[:2]; p=a.copy(); p[...,:3]*=p[...,3:]/255; d=int(math.hypot(h,w)*s)+4; T=cv2.getRotationMatrix2D((w/2,h/2),-r,s); T[:,2]+=[d/2-w/2,d/2-h/2]; p=cv2.warpAffine(p,T,(d,d)); p[...,:3]/=np.maximum(p[...,3:],1)/255; return p
def mid(b,t,x,y,al=1.): return over(b,t,x-t.shape[1]/2,y-t.shape[0]/2,al)
def shade(m,s=14,k=.5,dy=8): a=G(np.roll(m,dy,0),s)*k; return np.dstack([np.zeros(m.shape+(3,),'f4'),a*255])
def paper(m,col,bev=1.6,gr=.06,r=3.5,seed=3,lit_k=.55):
    """แผ่นกระดาษหนามีขอบหนาและเนื้อกระดาษ m = หน้ากาก 0..1"""
    h,w=m.shape; e=G(m,r)*r*bev*2+fbm(w,h,7,3,seed)*gr*22; d,_,_=lit(e,1.,-125,50); d/=math.sin(math.radians(50)); n=1+(fbm(w,h,w*.4,4,seed+5)-.5)*.16; c=hx(col)*np.clip(1+(d-1)*lit_k*1.6,.35,1.55)[...,None]*n[...,None]; return np.dstack([c,m*255])
def mask(n,w,h=None): s=cv2.imread(M+n+'.png',0).astype('f4')/255; return cv2.resize(s,(w,h or round(s.shape[0]*w/s.shape[1])),interpolation=cv2.INTER_AREA)
def stamp(t,m,col,z=.62,out_='wax',w_=380,g=1.12):
    """ครั่งปั๊มลายจากหน้ากาก"""
    w=cv2.imread(WAX,-1).astype('f4'); H,W=w.shape[:2]; l=w[...,:3].mean(-1); l/=np.percentile(l[w[...,3]>200],84); k=int(W*z); s=mask(m,k,k); e=np.zeros((H,W),'f4'); y0,x0=int(H*.485-k/2),int(W*.497-k/2); e[y0:y0+k,x0:x0+k]=s; yy,xx=np.mgrid[:H,:W]; r=np.hypot((xx-W*.497)/W,(yy-H*.485)/H); q=np.clip((.335-r)/.02,0,1); l=l*(1-q)+q*np.clip(1.-(xx/W+yy/H-1)*.16,0,2); d,sp,_=lit(G(e,W*.004)*W*.016+G(e,W*.0016)*W*.004,1.5); l=l*(.30+.98*d); a=hx(col)*np.clip(l,0,1.25)[...,None]**g+((sp**50)*q*70+np.clip(l-1.05,0,1)*230)[...,None]; o=np.dstack([a,w[...,3]]); save(f'{t}/{out_}',cv2.resize(o,(w_,int(w_*H/W)),interpolation=cv2.INTER_AREA),86); return o
def rope(P,r,H,W,cols=('#7a5228','#cfa066','#f6e2ba'),seed=1):
    """เชือกปอสองเกลียว ลากตามจุด P"""
    P=np.array(P,'f4'); seg=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; n=int(seg[-1]/1.0); u=np.linspace(0,seg[-1],n); X=np.interp(u,seg,P[:,0]); Y=np.interp(u,seg,P[:,1]); X,Y=[cv2.GaussianBlur(a[None].astype('f4'),(0,0),6,borderType=cv2.BORDER_REPLICATE)[0] for a in(X,Y)]
    b=np.zeros((H*2,W*2,4),'f4'); y,x=np.mgrid[:H*2,:W*2]; R_=np.random.default_rng(seed); tx,ty=np.gradient(X),np.gradient(Y); q=np.hypot(tx,ty)+1e-5; nx,ny=-ty/q,tx/q; al=np.zeros((H*2,W*2),'f4'); 
    for o in np.linspace(-1,1,int(r*4)+1):
        for i in range(0,n): 
            s=math.sqrt(max(0,1-o*o)); v=.5+.5*math.sin((u[i]*1.0/r*1.35+o*1.6)*2); k=(.25+.75*s)*(.45+.55*v)+(-o*ny[i]*.10); k*=.88+.24*R_.random(); px,py=int((X[i]+nx[i]*o*r)*2),int((Y[i]+ny[i]*o*r)*2)
            if 0<=px<W*2 and 0<=py<H*2: b[py,px,:3]=ramp(np.array([[k]],'f4'),*cols)[0,0]; al[py,px]=1; b[py,px,3]=255
    for _ in range(int(n/5)): i=int(R_.integers(0,n)); a=R_.uniform(0,6.28); c=hx(cols[2 if R_.random()<.5 else 1]); p=(int((X[i]+math.cos(a)*r)*2),int((Y[i]+math.sin(a)*r)*2)); e=(int(p[0]+math.cos(a+R_.normal(0,.8))*r*1.6),int(p[1]+math.sin(a+R_.normal(0,.8))*r*1.6)); cv2.line(b,p,e,(*map(float,c),150.),1,cv2.LINE_AA)
    return cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA)
def env(col,liner,sl=.12,edge=None):
    """ซองเปล่าจาก Blender: คืนด้านหลังที่บุลาย liner (ภาพ BGR) กับด้านหน้า"""
    def dy(im,c,k=1.1): a=im.astype('f4').copy(); l=L(a); l/=np.percentile(l[a[...,3]>200],90); a[...,:3]=np.clip(hx(c)*(sl+(1-sl)*np.clip(l,0,1.2)[...,None]**k)+np.clip(l-.9,0,1)[...,None]*110,0,255); return a
    bk=cv2.imread(P3+'p_gb.png',-1); fr=cv2.imread(P3+'p_gf.png',-1); H,W=bk.shape[:2]; b=dy(bk,col); f_=round(H*.445); m=np.zeros((H,W),'f4'); P=np.array([[W*.5,H*.045],[W*.955,f_],[W*.045,f_]]); c=P.mean(0); cv2.fillConvexPoly(m,((c+(P-c)*.88)*8).astype(int),1.,cv2.LINE_AA,3); l=L(bk.astype('f4')); l/=np.percentile(l[bk[...,3]>200],90); li=cv2.resize(liner,(W,H)); b[...,:3]=b[...,:3]*(1-m[...,None])+li*np.clip(l,.5,1.05)[...,None]*m[...,None]
    if edge: e=np.clip(G(cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((7,7))),.8),0,1)[...,None]; b[...,:3]=b[...,:3]*(1-e)+hx(edge)*e
    return b,dy(fr,col)
def small(a,w): return cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
wp=lambda n:cv2.imread(O+n+'.webp',-1).astype('f4')
def dyec(a,D,M_,H_,g=1.): l=L(a); q=l[a[...,3]>200]; s=np.clip((l-np.percentile(q,2))/(np.percentile(q,98)-np.percentile(q,2)),0,1.05)**g; o=a.copy(); o[...,:3]=ramp(s,D,M_,H_); return o
def scallop(m,r,step):
    """ขอบหยักโค้งแบบกระดาษฉลุ: วงกลมเรียงตามเส้นรอบรูป"""
    o=(m>.5).astype('u1'); C,_=cv2.findContours(np.pad(o,2),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); q=np.zeros((o.shape[0]*2,o.shape[1]*2),'f4'); q[:]=cv2.resize(m,q.shape[::-1]); r_=np.random.default_rng(5)
    for c in C:
        c=c[:,0]-2; i=0
        while i<len(c): cv2.circle(q,(int(c[i][0]*2),int(c[i][1]*2)),int(r*2*r_.uniform(.8,1.2)),1.,-1,cv2.LINE_AA); i+=int(step*r_.uniform(.85,1.15))
    return cv2.resize(q,o.shape[::-1],interpolation=cv2.INTER_AREA)

# ---------------- ตวลเบอร์กันดี ----------------
def toile():
    W,H=900,1700; S=2; base=hx('#e9e0d1')*np.ones((H,W,3),'f4'); st=fbm(W,H,420,5,3)[...,None]; base=base*(.90+.18*st); K=np.zeros((H,W),'f4')
    for i,w,box,x,y,fl in [('4169604',900,(0,.02,1,.62),-120,-60,0),('28546322',620,(0,.22,1,.95),330,470,0),('33719590',760,(0,0,1,.8),-260,640,1),('36604901',640,(0,.25,1,1),-90,1120,0),('32647226',760,(.1,.2,1,.95),260,1010,0),('4169604',820,(0,.02,1,.62),200,-20,1),('33719590',720,(0,0,1,.7),360,1330,0)]:
        a=load(i,w*S,box); a=a[:,::-1] if fl else a; l=clahe(L(a)); m=hatch(l,25,24,1.5,.5,1.02); m=cv2.resize(m,(w,a.shape[0]//S),interpolation=cv2.INTER_AREA); h=m.shape[0]; f=edgefade(h,w,.26,.26,.24,.07)
        for dy in(-H,0,H):
            Y0,Y1=max(0,y+dy),min(H,y+dy+h); X0,X1=max(0,x),min(W,x+w)
            if Y1>Y0: q=slice(Y0-y-dy,Y1-y-dy); r=slice(X0-x,X1-x); K[Y0:Y1,X0:X1]=K[Y0:Y1,X0:X1]*(1-f[q,r])+(m*1.)[q,r]*f[q,r]
    o=base*(1-K[...,None]*.80)+hx('#54453b')*K[...,None]*.80; cv2.imwrite(M+'t_paper.png',o); save('toile/paper',small(o,800),56)
    sc=paint(load('32647226',1400,(.20,.04,1,.84)),1.1,'#2e1c12','#f7d3a4',.46); cv2.imwrite(M+'t_scene.png',sc)
    # ซองฝาหยักโค้งแบบโบราณ บุภาพเขียน
    W,H=760,900; y,x=np.mgrid[:H,:W].astype('f4'); u=np.abs(x-W/2)/(W/2); 
    def ogee(k): # ความสูงขอบบนของฝา ตามระยะจากกลาง
        U=np.clip(u/k,0,1.2); d=np.where(U<.48,.02+.115*(1-np.sqrt(np.clip(1-(U/.50)**2,0,1))),np.where(U<.60,.20,.20+.10*np.clip((U-.60)/.38,0,1)**1.7)); return d
    sh=np.clip((y/H-ogee(.98))*H/1.4,0,1)*np.clip((.985-u)*W/2.8,0,1); sh[int(H*.985):]=0; B=paper(sh,'#4a0c18',1.8,.05); ins=np.clip((y/H-ogee(.90)-.035)*H/1.4,0,1)*np.clip((.90-u)*W/2.8,0,1); s=cv2.resize(sc,(W,round(W*sc.shape[0]/sc.shape[1]))); s=cv2.resize(sc[:, :],(round(H*.80*sc.shape[1]/sc.shape[0]),round(H*.80))); x0=(s.shape[1]-W)//2; can=np.ones((H,W,3),'f4')*hx('#2c0710'); can[:s.shape[0]]=s[:, max(0,x0):max(0,x0)+W] if x0>=0 else cv2.resize(s,(W,s.shape[0])); e=np.clip(G(ins,7)*2-.2,.45,1)[...,None]; B[...,:3]=B[...,:3]*(1-ins[...,None])+can*e*ins[...,None]
    save('toile/env-back',B,82); v=np.clip((y/H-(.42+.30*(1-u)))*H/1.4,0,1)*np.clip((.985-u)*W/2.8,0,1); v[int(H*.985):]=0; v[:int(H*.40)]=0; F=paper(v,'#5a1220',2.2,.05); ln=np.zeros((H,W),'f4'); 
    for a in(0,1): cv2.line(ln,(int(W*(.02+.96*a)),int(H*.98)),(int(W*.5),int(H*.70)),1.,2,cv2.LINE_AA)
    F[...,:3]*=(1-.4*G(ln,1.2)*(v>.5))[...,None]; save('toile/env-front',F,82)
    fl=np.clip((.0+(1-ogee(.98)/.62)-y/(H*.62))*H/1.4,0,1); fh=int(H*.56); yy=y[:fh]/H; prof=.52-ogee(.98)[:fh]*.98; m=np.clip((prof-yy)*H/1.4,0,1)*np.clip((.985-u[:fh])*W/2.8,0,1); save('toile/env-flap',paper(m,'#5e1322',2.4,.05),82)
    # คฤหาสน์แกะโลหะบนกระดาษ และโปสต์การ์ด
    a=load('28546322',1500,(.02,.24,1,.86)); m=hatch(clahe(L(a),2.2),23,14,1.5,.75,.98); f=edgefade(*m.shape,.34,.20,.16,.09); m=small(m*f,760); save('toile/villa',ink(m,'#4a3a33'),66)
    a=load('36604901',1500,(0,.30,1,.86)); m=small(hatch(clahe(L(a),2.2),23,14,1.5,.7,1.0),760); c=hx('#efe6d6')*(.94+.1*fbm(760,m.shape[0],300,4,2))[...,None]; c=c*(1-m[...,None]*.8)+hx('#4f4038')*m[...,None]*.8; q=cv2.copyMakeBorder(c,26,26,26,26,cv2.BORDER_CONSTANT,value=[*map(float,hx('#f1e9da'))]); cv2.rectangle(q,(22,22),(q.shape[1]-23,q.shape[0]-23),tuple(map(float,hx('#8a7a6c'))),2,cv2.LINE_AA); save('toile/card',q,64)
    # ป้ายมุมเว้าขอบทองคู่ ใช้เป็น border-image
    def notch(n,c,lc,al): 
        n=360; k=np.zeros((n*2,n*2),'f4'); 
        def pl(z,r): q=np.zeros((n*2,n*2),'f4'); cv2.rectangle(q,(int(z*2),int(z*2)),(int((n-z)*2),int((n-z)*2)),1.,-1); [cv2.circle(q,(int(X*2),int(Y*2)),int(r*2),0.,-1,cv2.LINE_AA) for X in(z,n-z) for Y in(z,n-z)]; return cv2.resize(q,(n,n),interpolation=cv2.INTER_AREA)
        a=pl(4,34); o=paper(a,c,1.2,.045); g=np.clip(pl(12,36)-pl(14.4,36.5),0,1)+.7*np.clip(pl(20,38)-pl(21.4,38.3),0,1); o[...,:3]=o[...,:3]*(1-g[...,None]*al)+hx(lc)*g[...,None]*al; return o
    save('toile/plaque',notch(0,'#4a0c18','#b98d5e',.9),84); save('toile/plate',notch(0,'#efe6d6','#8a7a6c',.7),80)
    # เหรียญทองสัมฤทธิ์รูปไข่
    w,h=300,400; y,x=np.mgrid[:h,:w].astype('f4'); r=np.hypot((x-w/2)/(w*.47),(y-h/2)/(h*.475)); m=np.clip((1-r)*w/3,0,1); e=np.zeros((h,w),'f4'); k=mask('leafseal',250,250); e[75:325,25:275]=k; hh=np.sqrt(np.clip(1-np.clip((r-.80)/.2,0,1)**2,0,1))*9*(r>.78)+np.clip(1-((r-.86)/.05)**2,0,1)*5+G(e,1.6)*8; save('toile/medal',metal(hh.astype('f4'),m,('#2b2210','#5d4a22','#8f7436','#cdb06a','#f4e3a8'),1.1,34,130,.42),84)
    stamp('toile','leafseal','#b98d3c')
    # มะเดื่อผ่าซีกกับใบมะกอก
    for n,i,k in(('fig-a','13427448a',1.),('fig-b','13427448b',1.)): a=cut(i,420); l=L(a)[...,None]*255; a[...,:3]=np.clip((l+(a[...,:3]-l)*.92)*np.array([.72,.70,.86])*.92,0,255); save('toile/'+n,a,84)
# ---------------- กระดาษฉลุโบตั๋น ----------------
def lineart(n,w): a=cv2.imread(M+n+'.png',-1).astype('f4'); a=cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA); return a[...,2]/255*(a[...,3]/255),a[...,3]/255
def relief():
    BG,FG='#5a0f1d','#c4525a'
    A={k:lineart('l-'+n,w) for k,n,w in(('p','peony',900),('m','bloom',860),('l','spray',480))}
    def plate(m,items,name,q=80,shw=.6):
        H,W=m.shape; m2=scallop(m,22,34); back=scallop(G(m2,1),17,27); ln=np.zeros((H,W),'f4'); hh=np.zeros((H,W),'f4')
        for k,x,y,z,r,f in items:
            a,b=A[k]; t=np.dstack([a,a,a,b*255]); t=t[:,::-1] if f else t; z_=z/max(b.shape); t=spin(t,r,z_); h,w=t.shape[:2]; X,Y=int(x-w/2),int(y-h/2); X0,Y0,X1,Y1=max(0,X),max(0,Y),min(W,X+w),min(H,Y+h)
            if X1<=X0 or Y1<=Y0: continue
            s=(slice(Y0-Y,Y1-Y),slice(X0-X,X1-X)); v=t[s][...,3]/255; ln[Y0:Y1,X0:X1]=ln[Y0:Y1,X0:X1]*(1-v)+t[s][...,0]*v; hh[Y0:Y1,X0:X1]=hh[Y0:Y1,X0:X1]*(1-v)+(G(v,9)*v*1.)*v
        e=G(m2,3)*13+G(hh,2)*10+G(ln,1.)*3.5+fbm(W,H,6,3,4)*2.2; d,sp,_=lit(e,1.,-125,50); d/=math.sin(math.radians(50)); c=hx(BG)*np.clip(1+(d-1)*1.25,.3,1.9)[...,None]; k=np.clip(ln*1.1,0,1)[...,None]; c=c*(1-k)+hx(FG)*np.clip(.55+.5*d,.4,1.25)[...,None]*k; top=np.dstack([c,m2*255]); bk=paper(back,'#470a16',2.,.06); o=np.zeros((H,W,4),'f4'); over(o,shade(back,16,shw,9)); over(o,bk); s=shade(m2,9,.55,6); s[...,3]*=back; over(o,s); over(o,top); save(name,o,q); return o
    def shape(W,H,f): y,x=np.mgrid[:H,:W].astype('f4'); return np.clip(f(x/W,y/H)*min(W,H)+.5,0,1)
    sy=lambda I,W:[(k,W-x,y,z,-r,1-f) for k,x,y,z,r,f in I]
    # มุมบนซ้าย ตัดโค้งเข้าหาเนื้อกระดาษ
    C=[('l',560,60,480,76,0),('l',70,600,520,172,0),('l',330,250,400,128,0),('p',170,170,560,128,0)]
    plate(shape(860,900,lambda x,y:.80-(np.clip(x,0,1)**.72+(y*.92)**.72)*.80),C,'relief/corner',80)
    # แถบคาดกลางสองปีกบรรจบใต้ครั่ง
    W,H=1100,720; I=[('l',330,250,430,66,0),('l',330,500,430,112,1),('p',120,370,600,88,0)]
    plate(shape(W,H,lambda x,y:.10+.42*np.abs(x-.5)**.85*1.7-np.abs(y-.5)),I+sy(I,W),'relief/band',78)
    # แผ่นปิดเต็มจอสองซีก ขอบในหยัก
    W,H=640,1500; J=[('l',480,110,460,30,0),('l',110,560,500,-14,0),('l',430,700,520,24,1),('l',120,1120,480,-10,1),('l',470,1300,500,30,0),('p',250,260,660,24,0),('m',290,900,660,-12,0),('p',220,1390,560,30,0)]
    r=fbm(8,1500,300,2,8)
    plate(shape(W,H,lambda x,y:(.80+.035*np.sin(y*13)+.03*np.sin(y*29+1)-x)*(1)),J,'relief/door',76)
    J2=[('l',190,230,520,8,0),('m',150,620,430,20,0),('l',200,960,520,8,1),('p',150,1330,430,40,0)]; b0=BG,FG; BG,FG='#b86a66','#f0c4b8'
    def plate2(): return plate(shape(420,1500,lambda x,y:.70+.05*np.sin(y*17+2)-x),J2,'relief/inner',74,.45)
    plate2(); BG,FG=b0
    a=load('36198214',1600,(.06,.18,.94,.66)); m=hatch(clahe(L(a),2.4),23,8,1.4,.8,1.0); f=edgefade(*m.shape,.40,.22,.14,.09); save('relief/villa',ink(small(m*f,840),'#7a332f'),66); stamp('relief','roseseal','#5c0f1e',.60)
    p=hx('#f3dfd3')*(.965+.07*fbm(700,900,260,5,6))[...,None]; e=fbm(700,900,5,3,7)*2.4; d,_,_=lit(e,1.,-125,50); save('relief/paper',p*np.clip(d/.766,.8,1.12)[...,None]**.8,56)
# ---------------- ซองอิฐ ใบเมเปิล ----------------
LV=[('14292739a','#7a2c14','#c4582a','#eba05c'),('14292739b','#8a4a1c','#cf8238','#f2c888'),('5533468a','#5a1c10','#a83c22','#dd8258'),('5533468b','#6d2a16','#b8502c','#e59a6c'),('14292739a','#4d4f2c','#8b8a54','#c8c493'),('14292739b','#a8603a','#dc9a68','#f7d3a8')]
def leaves(W,H,n,z,bg,sd=3,al=.92):
    r=np.random.default_rng(sd); o=hx(bg)*np.ones((H,W,3),'f4'); o*= (.97+.05*fbm(W,H,300,4,2))[...,None]; P=[]
    for i in range(n*40):
        p=(r.uniform(0,W),r.uniform(0,H))
        if all(math.hypot(p[0]-q[0],p[1]-q[1])>z*.62 for q in P): P.append(p)
        if len(P)>=n: break
    for i,(x,y) in enumerate(P): k=LV[i%6]; a=dyec(cut(k[0],int(z*r.uniform(.6,1.05))),*k[1:],.9); a[...,3]*=al*(.75+.25*fbm(a.shape[1],a.shape[0],60,3,i)); mid(o,spin(a,r.uniform(0,360)),x,y)
    return o
def terra():
    li=leaves(900,1071,46,190,'#f6ead8'); cv2.imwrite(M+'x_liner.png',li); b,f=env('#a9482b',li,.14); save('terra/gift-back',small(b,760),82); save('terra/liner',small(li,600),60); w=stamp('terra','leafseal','#8f5a30')
    H,W=f.shape[:2]; tw=rope([(-10,H*.485),(W*.3,H*.53),(W*.5,H*.56),(W*.72,H*.52),(W+10,H*.47)],8,H,W); tw2=rope([(-10,H*.56),(W*.28,H*.575),(W*.5,H*.575),(W*.7,H*.565),(W+10,H*.57)],8,H,W,seed=4); m=f[...,3:]/255
    for t in(tw,tw2): q=shade(t[...,3]/255,5,.6,5); q[...,3:]*=m; over(f,q); t[...,3:]*=m; over(f,t)
    save('terra/front',small(f,900),84); g=f.copy(); mid(g,small(w,230),W*.5,H*.56); mid(g,small(wp('terra/posy'),300),W*.70,H*.60); save('terra/gift-front',small(g,900),82)
    t=rope([(0,26),(260,34),(520,24),(780,36),(1040,26)],11,60,1040); save('terra/twine',t,84); t=rope([(30,0),(26,140),(34,280),(24,420)],10,420,60); save('terra/twine-v',t,84)
    # ป้ายกลมขอบหยักปั๊มนูน
    n=760; y,x=np.mgrid[:n,:n].astype('f4'); a=np.arctan2(y-n/2,x-n/2); r=np.hypot(x-n/2,y-n/2)/(n/2); R=.93+.030*np.abs(np.cos(a*14)); m=np.clip((R-r)*n/2.4,0,1); e=G(m,4)*12+np.clip(1-((r-R+.075)/.018)**2,0,1)*5+np.clip(1-((r-R+.13)/.012)**2,0,1)*3+(np.abs(np.sin(a*42))**6)*np.clip(1-((r-R+.103)/.012)**2,0,1)*4+fbm(n,n,6,3,3)*2; d,_,_=lit(e,1.,-125,50); o=np.zeros((n,n,4),'f4'); over(o,shade(m,13,.42,9)); over(o,np.dstack([hx('#fbf3e6')*np.clip(d/.766,.5,1.06)[...,None],m*255])); save('terra/doily',o,82)
    lin_=hx('#eadcc8')*(.95+.1*fbm(700,900,300,4,5))[...,None]; yy,xx=np.mgrid[:900,:700]; wv=1+.045*np.sin(xx*2.2)*np.sin(yy*.9)+.045*np.sin(yy*2.2)*np.sin(xx*.7)+(fbm(700,900,4,2,8)-.5)*.10; fold=np.sin((xx*.8+yy*.45)/95+fbm(700,900,420,2,3)*5)*.055; save('terra/linen',lin_*(wv+fold)[...,None],58)
# ---------------- โพล้เพล้ไฮเดรนเยีย ----------------
def dusk():
    stamp('dusk','leafseal','#b98a3c')
    # แหวนทองสองวงคล้องกัน
    w,h=520,360; o=np.zeros((h*2,w*2,4),'f4'); y,x=np.mgrid[:h*2,:w*2].astype('f4')
    def ring(cx,cy,a,b,r,tl,half=None):
        c,s=math.cos(tl),math.sin(tl); X=(x-cx)*c+(y-cy)*s; Y=-(x-cx)*s+(y-cy)*c; q=np.hypot(X/a,Y/b); t=np.arctan2(Y/b,X/a); g=np.hypot(np.cos(t)*a,np.sin(t)*b); wd=r*(.72+.5*np.abs(np.sin(t))); d=(q-1)*g/wd; m=np.clip((1-np.abs(d))*wd/1.6,0,1); v=.5+.5*np.sin(d*2.3+1.0+np.cos(t+.8)*1.2)*np.where(np.sin(t)>0,1,-.7); c_=ramp(np.clip(v,0,1),'#5d3f12','#a8782c','#dcb35c','#fff0bd','#c99b45')+ (np.clip(1-((d+.35)/.18)**2,0,1)*np.clip(np.cos(t-4.2)*1.4-.3,0,1)*110)[...,None]
        if half is not None: m=m*(np.sin(t-half)>0)
        return np.dstack([np.clip(c_,0,255),m*255])
    A=(400,390,270,170,30,-.12); B=(650,350,250,190,28,.22)
    for q in(ring(*A),ring(*B)): over(o,shade(q[...,3]/255,14,.5,16)); over(o,q)
    over(o,ring(*A,half=-.9)); save('dusk/rings',small(o,w),84)
# ---------------- สวนเสจ ----------------
def garden():
    w,h=900,1000; y,x=np.mgrid[:h,:w].astype('f4'); r=np.hypot((x-w*.5)/w,(y-h*.5)/h); n=fbm(w,h,300,6,2)-.5; b=.33-r+n*.42; r_=np.random.default_rng(7)
    for i in range(70): a=r_.uniform(0,6.28); q=r_.uniform(.30,.50); z=r_.uniform(.002,.012)*(1.4-q*1.6); b=np.maximum(b,z-np.hypot((x/w-.5-math.cos(a)*q),(y/h-.5-math.sin(a)*q)))
    m=np.clip(b*w/3,0,1); t=fbm(w,h,360,6,7)*.65+fbm(w,h,60,4,3)*.35; e=np.exp(-np.clip(b,0,None)*60); c=ramp(np.clip((t-.28)/.44-e*.32,0,1),'#a9bda8','#c0d0bf','#d3dfd2','#e4ece3'); save('garden/splash',np.dstack([c,m*(.80+.2*e)*(.72+.28*np.clip((t-.3)*3,0,1))*255]),66)
    b,f=env('#fbfaf6',np.ones((1071,900,3),'f4')*hx('#f1f1ec'),.30); save('garden/gift-back',small(b,760),80); w=stamp('garden','leafseal','#cfa348'); save('garden/front',small(f,900),80); g=f.copy(); mid(g,small(w,220),f.shape[1]*.5,f.shape[0]*.56); save('garden/gift-front',small(g,900),80)
    rb=cv2.imread(P3+'ribbon.png',-1).astype('f4'); l=L(rb); l/=np.percentile(l[rb[...,3]>200],90); rb[...,:3]=np.clip(hx('#f6f1e6')*(.35+.65*np.clip(l,0,1.15)[...,None]**1.3),0,255); save('garden/bow',small(rb,480),82)
# ---------------- แมกโนเลียชมพูควัน ----------------
def mauve():
    li=np.ones((1071,900,3),'f4')*hx('#f6eeee'); c=wp('mauve/corner'); mid(li,cv2.resize(c,(560,round(560*c.shape[0]/c.shape[1]))),600,230); b,f=env('#8a6672',li,.14,'#c9a45c'); save('mauve/gift-back',small(b,760),82); w=stamp('mauve','leafseal','#c49a52'); g=f.copy(); mid(g,small(w,220),f.shape[1]*.5,f.shape[0]*.56); save('mauve/gift-front',small(g,900),82)
def gifts():
    for t,c,l,e,p in(('dusk','#34496b','#f1e6d8','#c9a45c',0),('relief','#5a0f1d','#f3dfd3',None,0),('toile','#4a0c18','#e9e0d1','#b98d5e',0)):
        li=np.ones((1071,900,3),'f4')*hx(l)
        if t=='toile': li=cv2.resize(cv2.imread(M+'t_scene.png').astype('f4'),(900,560)); li=np.concatenate([li,li[::-1]])[:1071]
        if t=='relief': q=wp('relief/peony'); mid(li,cv2.resize(q,(640,round(640*q.shape[0]/q.shape[1]))),450,300)
        if t=='dusk': q=wp('dusk/corner'); mid(li,cv2.resize(q,(520,520)),620,240)
        b,f=env(c,li,.14,e); save(t+'/gift-back',small(b,760),82); g=f.copy(); w=wp(t+'/wax'); mid(g,small(w,220),f.shape[1]*.5,f.shape[0]*.56); save(t+'/gift-front',small(g,900),82)
# ---------------- ชิ้นเสริม: กระดาษฉีก จดหมายเก่า โบว์ ผ้าต่วน ใบไม้ปลิว ----------------
def tornmask(w,h,pad,amp,sd):
    y,x=np.mgrid[:h,:w].astype('f4'); n=(fbm(w,h,70,5,sd)-.5)*amp*2.2+(fbm(w,h,12,3,sd+1)-.5)*amp*.7; d=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y))-pad+n; return np.clip(d+.5,0,1),d
def bits():
    w,h=760,900; m,d=tornmask(w,h,22,16,4); o=np.zeros((h,w,4),'f4'); over(o,shade(m,10,.55,7)); inn=np.clip((d-9-(fbm(w,h,16,3,9)-.5)*16)/3,0,1); e=G(m,2)*7+G(inn,2)*5+fbm(w,h,7,4,3)*3.2; a,_,_=lit(e,1.,-125,50); c=(hx('#fbf6ec')*(1-inn[...,None])+hx('#ece3d3')*inn[...,None])*np.clip(.35+.65*a/.766,.5,1.1)[...,None]*(.95+.1*fbm(w,h,300,4,5))[...,None]; over(o,np.dstack([c,m*255])); save('toile/scrap',o,82)
    w,h=640,900; m,d=tornmask(w,h,8,5,14); c=hx('#dcc7a0')*(.82+.34*fbm(w,h,240,5,7))[...,None]; ln=np.zeros((h*2,w*2),'f4'); r=np.random.default_rng(3); y=90
    while y<h*2-80:
        x=70+r.uniform(0,14)
        while x<w*2-120:
            n=int(r.integers(4,11)); P=[]; X=x
            for i in range(n):
                hi=22 if r.random()<.22 else 11; lo=14 if r.random()<.16 else 0
                for t in np.linspace(0,6.28,14): P.append((X+t*1.5+math.sin(t)*4.5,y-(hi if math.cos(t)<0 else 9)*(.5-.5*math.cos(t))+(lo*max(0,math.sin(t*.5+.4)-.75)*4)))
                X+=11
            cv2.polylines(ln,[np.array(P,'i4')],False,1.,2,cv2.LINE_AA); x=X+r.uniform(18,30)
            if r.random()<.05: break
        y+=52+r.uniform(-3,3)
    ln=cv2.resize(ln,(w,h),interpolation=cv2.INTER_AREA); c=c*(1-ln[...,None]*.68)+hx('#4a3018')*ln[...,None]*.68; o=np.zeros((h,w,4),'f4'); over(o,np.dstack([c,m*255])); save('toile/note',o,70)
    rb=cv2.imread(P3+'ribbon.png',-1).astype('f4'); save('toile/bow',small(dyec(rb,'#1c0208','#5e0f1f','#c4687a',1.25),520),84)
    st=cv2.imread(P3+'satin.png',-1).astype('f4'); st=st if st.shape[2]==4 else np.dstack([st,np.full(st.shape[:2],255.,'f4')]); save('mauve/satin',small(dyec(st,'#5f454e','#94747f','#d3b9c1',1.)[...,:3],800),62)
    o=np.zeros((200,1200,4),'f4')
    for i in range(6): k=LV[i]; mid(o,spin(dyec(cut(k[0],168),*k[1:],.9),[10,-20,30,-8,18,-30][i]),i*200+100,100)
    save('terra/leaves',o,82)
for t in ONLY: globals()[t](); print(t,flush=True)
