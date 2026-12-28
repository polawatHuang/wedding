# วาดภาพสีจากส่วนที่แยกแล้ว: ill.py <id> ออก il/<id>.png พื้นใส
import cv2,numpy as np,sys,os,importlib,cfg
from scipy.ndimage import gaussian_filter as G
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],'f4')
ROLE=['gown','suit','skin','hair','veil','shirt','shoe','gold','bloom','jacket','silk','sock']; K={n:i for i,n in enumerate(ROLE)}
#      เบลอเงา จุดตัดชั้นสี ความนุ่ม ความแรงของเส้นพับ
SET=dict(gown=(6,(.22,.48,.76),.06,.45),suit=(6,(.30,.60,.88),.05,.5),skin=(6,(.14,.36,.74),.07,.12),hair=(4,(.30,.60,.88),.05,.45),veil=(9,(.25,.55,.85),.10,.35),shirt=(5,(.15,.40,.70),.06,.4),shoe=(4,(.35,.65,.9),.05,.4),gold=(3,(.25,.50,.78),.05,.6),bloom=(3,(.22,.45,.72),.05,.6),jacket=(6,(.22,.50,.82),.06,.55),silk=(7,(.30,.58,.86),.05,.5),sock=(5,(.4,.7,.95),.05,.3))
def norm(L,m,lo=4,hi=96):
    v=L[m]; a,b=np.percentile(v,[lo,hi]); return np.clip((L-a)/(b-a+1e-4),0,1)
def flat(L,m,s,r=3):
    w=m.astype('f4'); x=G(L*w,s)/(G(w,s)+1e-3); u=(np.clip(x,0,1)*255).astype('u1')
    for _ in range(r): u=cv2.bilateralFilter(u,9,18,s*2.2)
    return u.astype('f4')/255
def ramp(t,cols,cut,soft):
    o=np.broadcast_to(hx(cols[0]),t.shape+(3,)).copy()
    for c,k in zip(cols[1:],cut): a=1/(1+np.exp(-(t-k)/soft*2.2)); o=o*(1-a[...,None])+hx(c)*a[...,None]
    return o
def ridge(L,s,th,amt): return np.clip((G(L,s*2.2)-G(L,s)-th)/amt,0,1)
def snap(im,poly,band):
    # ขอบที่จิ้มมือไม่ตรงเป๊ะ ให้เลื่อนเข้าหาขอบจริงในภาพ
    h,w=im.shape[:2]; p=np.zeros((h,w),'u1'); cv2.fillPoly(p,[(np.array(poly)*[w/100,h/100]).astype(int)],1); k=cv2.getStructuringElement(2,(band,band)); a,b=cv2.erode(p,k),cv2.dilate(p,k)
    if a.sum()<60: return p>0
    m=np.zeros((h,w),'i4'); m[b==0]=1; m[a>0]=2; cv2.watershed(cv2.GaussianBlur((im*255).astype('u1'),(0,0),1.5),m); return m==2
def labels(id,im,a,q):
    L=im@np.array([.3,.59,.11],'f4'); h,w=a.shape; q=np.dstack([G(q[...,i],2) for i in range(6)]); H=q[...,1]>.42; S=(q[...,2]+q[...,3]>.42)&~H; lab=np.zeros((h,w),'i4'); lab[S]=2; lab[H]=3; dk=G(L,2)<.34
    for n,md,*P in cfg.R[id]:
        if md=='d': p=np.zeros((h,w),'u1'); cv2.fillPoly(p,[(np.array(P)*[w/100,h/100]).astype(int)],1); m=(p>0)&dk&((lab!=2)|(n=='hair'))&(lab!=3)
        else: m=snap(im,P,15 if n in('gold','bloom','skin') else 25); m&=np.isin(lab,(2,3),invert=True) if md=='a' else True
        lab[m]=K[n]
    ks=np.unique(lab); M=np.dstack([G((lab==k).astype('f4'),2.2 if k in(2,3,7,8) else 4) for k in ks]); lab=ks[M.argmax(-1)]
    for _ in range(2):
        for k in ks:
            n,cc,st,_c=cv2.connectedComponentsWithStats((lab==k).astype('u1'))
            for j in range(1,n):
                if st[j,4]<(250 if k in(7,8) else 900): b=cc==j; r=cv2.dilate(b.astype('u1'),np.ones((9,9)))>0; o=lab[r&~b&(a>.5)]; lab[b]=np.bincount(o).argmax() if len(o) else k
    return lab
def go(id,P,out=None,extra=None):
    z=np.load(f'seg/{id}.npz'); im=z['im'].astype('f4')/255; a=z['a'].astype('f4')/255; q=z['q'].astype('f4')/255; h,w=a.shape
    if hasattr(cfg,'fix') and id in cfg.fix: im,a=cfg.fix[id](im,a)
    L=im@np.array([.3,.59,.11],'f4'); a=np.clip((G(a,1.6)-.42)/.2,0,1)
    n,cc,st,_=cv2.connectedComponentsWithStats((a>.3).astype('u1'))
    for j in range(1,n):
        if st[j,4]<3000: a[cc==j]=0
    ins=a>.4; lab=labels(id,im,a,q); ks=[k for k in np.unique(lab) if ((lab==k)&ins).sum()>120]
    M=np.dstack([G((lab==k).astype('f4'),1.2) for k in ks]); M=np.clip((M-.3)/.4,0,1); M/=M.sum(-1,keepdims=True)+1e-4
    C=np.zeros((h,w,3),'f4'); D=np.zeros((h,w),'f4'); ln=hx(P['line'])
    fm=np.zeros((h,w),'f4'); yy,xx=np.mgrid[:h,:w]
    for f in cfg.F.get(id,[]): fm=np.maximum(fm,np.clip(1.6-np.hypot(xx-f[1]*w/100,yy-f[2]*h/100)/(h*.022),0,1))
    for i,k in enumerate(ks):
        n=ROLE[k]; s,cut,so,o=SET[n]; m=(lab==k)&ins; t=norm(L,m); fl=flat(t,m,s); fl=fl*(1-fm)+flat(t,m,20)*fm if n=='skin' else fl; C+=ramp(fl,P.get(n) or P['gown'],cut,so)*M[...,i:i+1]
        D=np.maximum(D,(1-fm if n=='skin' else 1)*ridge(t,1.8,.02,.07)*(cv2.erode(m.astype('u1'),np.ones((9,9)))>0)*o)
        b=G(m.astype('f4'),1.5); gx,gy=np.gradient(b); e=np.hypot(gx,gy); D=np.maximum(D,np.clip(e*5.2-.4,0,1)*(.8 if n!='veil' else .3))
    D=G(D,.7)[...,None]; C=C*(1-D)+(C*.45+ln*.55)*D
    for f in getattr(cfg,'F',{}).get(id,[]): C=face(C,f,P)
    if K['bloom'] in ks: C,a=blooms(C,a,(lab==K['bloom'])&ins,P)
    rng=np.random.default_rng(3); n1=G(rng.normal(size=(h,w)),1.1); n2=G(rng.normal(size=(h,w)),14); C*=1+(.014*n1/n1.std()+.014*n2/n2.std())[...,None]
    if K['veil'] in ks and P.get('sheer',1): a=a*(1-.30*M[...,ks.index(K['veil'])])
    e=int(h*.0062)*2+1; pad=e+4; C=np.clip(C,0,1); C,a=[cv2.copyMakeBorder(x,pad,pad,pad,pad,cv2.BORDER_CONSTANT) for x in (C,a)]; b=np.clip((G(cv2.dilate((a>.3).astype('f4'),cv2.getStructuringElement(2,(e,e))),1.6)-.3)/.4,0,1); C=C*a[...,None]+hx(P.get('edge','#fffaf2'))*(1-a[...,None]); a=b
    o=np.dstack([C[...,::-1],a]); cv2.imwrite(out or f'il/{id}.png',(o*255+.5).astype('u1'))
def blooms(C,a,m,P):
    # ช่อดอกไม้: ใบรองด้านหลัง แล้วกุหลาบทีละดอก กลีบซ้อนวน
    h,w=m.shape; rng=np.random.default_rng(5); S=3; n,cc,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m.astype('u1'),cv2.MORPH_CLOSE,np.ones((25,25))))
    for j in range(1,n):
        if st[j,4]<250: continue
        b=cc==j; ys,xs=np.where(b); R=min(h*.0135,(st[j,4]/np.pi)**.5*.42); y0,y1,x0,x1=max(0,int(ys.min()-R*3)),min(h,int(ys.max()+R*3)),max(0,int(xs.min()-R*3)),min(w,int(xs.max()+R*3)); cv=np.zeros(((y1-y0)*S,(x1-x0)*S,3),'f4'); al=np.zeros(cv.shape[:2],'f4')
        col=lambda c:tuple(float(v) for v in hx(c)); pt=[]; idx=np.argwhere(b)
        for y,x in idx[rng.permutation(len(idx))[:6000]]:
            if all((y-v)**2+(x-u)**2>(R*1.38)**2 for v,u in pt): pt.append((y,x))
        c0=idx.mean(0); lf=P.get('leaf',['#3f6b4c','#6f9a68','#a7c08f'])
        def dr(poly,c): q=(np.array(poly)-[x0,y0])*S*16; cv2.fillPoly(cv,[q.astype('i4')],col(c),cv2.LINE_AA,4); cv2.fillPoly(al,[q.astype('i4')],1.,cv2.LINE_AA,4)
        T=np.linspace(0,1,14)
        for y,x in pt:
            for _ in range(2):
                d=np.array([x-c0[1],y-c0[0]]); g=np.arctan2(d[1],d[0])+rng.normal()*.7; u=np.array([np.cos(g),np.sin(g)]); v=np.array([-u[1],u[0]]); l=R*rng.uniform(1.6,2.2); z=[(x,y)+u*l*t+v*l*.24*np.sin(np.pi*t)*sg for sg,TT in((1,T),(-1,T[::-1])) for t in TT]; dr(z,lf[rng.integers(3)])
        for y,x in sorted(pt,key=lambda q:-((q[0]-c0[0])**2+(q[1]-c0[1])**2)):
            B=P['bloom']; k=rng.integers(2); r=R*rng.uniform(.85,1.1); ph=rng.uniform(0,6)
            blob=lambda cx,cy,r,ph,am=.1:[(cx+r*(1+am*np.cos(5*t+ph))*np.cos(t),cy+r*(1+am*np.cos(5*t+ph))*np.sin(t)) for t in np.linspace(0,6.283,40)]
            dr(blob(x,y,r,ph),B[k]); dr(blob(x-r*.06,y-r*.08,r*.86,ph+.4),B[k+1]); dr(blob(x-r*.08,y-r*.12,r*.58,ph+1.2),B[k]); dr(blob(x-r*.12,y-r*.16,r*.47,ph+2),B[k+1]); dr(blob(x-r*.1,y-r*.12,r*.24,ph),B[k]); dr(blob(x-r*.4,y-r*.46,r*.2,ph,.2),B[min(3,k+2)])
        cv=cv2.resize(cv,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); al=cv2.resize(al,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)[...,None]; C=C.copy(); a=a.copy(); C[y0:y1,x0:x1]=C[y0:y1,x0:x1]*(1-al)+cv*(al>0); a[y0:y1,x0:x1]=np.maximum(a[y0:y1,x0:x1],al[...,0])
        miss=b[y0:y1,x0:x1]&(al[...,0]<.5); C[y0:y1,x0:x1][miss]=hx(lf[0])
    return C,a
def face(C,f,P):
    # หน้าแบบภาพประกอบ: ตาหลับยิ้ม คิ้ว ปาก แก้มแดง ไม่เหมือนคนในรูปอ้างอิง
    h,w=C.shape[:2]; kd,x,y,s,*r=f; ang=np.deg2rad(r[0] if r else 0); x,y,s=x*w/100,y*h/100,s*h/100; X=8
    def rot(p): p=np.array(p,'f4')*s; return p@np.array([[np.cos(ang),np.sin(ang)],[-np.sin(ang),np.cos(ang)]])+[x,y]
    if kd=='blush': yy,xx=np.mgrid[:h,:w]; g=np.exp(-((xx-x)**2+((yy-y)*1.25)**2)/(2*s*s))[...,None]*.5; return C*(1-g)+hx(P.get('blush','#f0877f'))*g
    T=np.linspace(-1,1,24); pts={'eye':[(t,.42*(1-t*t)) for t in T],'brow':[(t,-.30*(1-t*t)) for t in T],'smile':[(t,.45*(1-t*t)) for t in T],'lip':[(t,.55*(1-t*t)) for t in T]}[kd]
    m=np.zeros((h*2,w*2),'u1'); wd=dict(eye=.30,brow=.22,smile=.24,lip=.34)[kd]*s*2; q=rot(pts)*2
    for i in range(len(q)-1): t=abs(i/(len(q)-2)*2-1); cv2.line(m,tuple(int(v*X) for v in q[i]),tuple(int(v*X) for v in q[i+1]),255,max(1,round(wd*(1-.65*t))),cv2.LINE_AA,3)
    m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype('f4')[...,None]/255*(.95 if kd!='brow' else .7); c=hx(P['line'] if kd in('eye','brow') else P.get('lip','#b8434f')); return C*(1-m)+c*m
BASE=dict(gown=['#b79db0','#dbc6cf','#f5e8e6','#fffaf4'],veil=['#c9b4c4','#e6d6dd','#faf0ef','#fffdfa'],suit=['#1d2340','#2d3760','#43508a','#6676b4'],skin=['#d98f78','#efb79c','#fbd3b9','#ffe6d4'],hair=['#241619','#41292c','#66443f','#94695a'],shirt=['#b9b3c8','#dcd8e6','#f4f1f6','#ffffff'],shoe=['#1c1420','#33253a','#55425c','#8a7690'],gold=['#8a5a1e','#c78f35','#f0c568','#fff0b8'],bloom=['#a03a56','#d9647c','#f59db0','#ffe0e4'],line='#4c2a3a')
S4=lambda s:['#'+c for c in s.split()]
THEME={
'rose':('5729048',dict(suit=S4('4a1428 74223f 9c3a58 c76a83'),gown=S4('cf9fa6 ecc7c7 fbe9e4 fffaf5'),veil=S4('dcb3b6 f2d7d5 fdf1ee fffdfa'),line='#5a2436')),
'blue':('5729048',dict(suit=S4('1f3354 34507c 5375a6 86a5cd'),gown=S4('a9b8d3 cedaeb eef3fb ffffff'),veil=S4('bccae0 dbe5f2 f3f7fd ffffff'),line='#2c3d60')),
'sage':('5729048',dict(suit=S4('33432f 4e6446 71896a 9db393'),gown=S4('b9b896 dad9bf f5f3e6 fffef8'),veil=S4('c9cab0 e3e4d2 f8f8ee fffffb'),line='#3a4431')),
'lavender':('5729048',dict(suit=S4('3b2a58 5a4480 7e66a8 aa94cf'),gown=S4('b8a4cd d9cbe7 f3edfa fffdff'),veil=S4('c8b8da e2d8ee f7f2fc ffffff'),line='#43305f')),
'lotus':('3992266',dict(jacket=S4('c4995e e6c68f f8e6bf fff8e4'),gown=S4('c9828f eab2b6 fad9d5 fff1ea'),silk=S4('7c1d4a a83367 cf5c8b eb93b2'),sock=S4('e6d6c8 f3e8dc fbf5ec ffffff'),line='#5b2440')),
'night':('6779920',dict(suit=S4('0f1a40 1f3066 35509a 6382c8'),gown=S4('8f9fcb b9c6e6 e2e9f8 fbfcff'),line='#202a58')),
'sky':('30138412',dict(suit=S4('4a78b0 6f9dd0 97bee6 c2dcf5'),gown=S4('a9bcdb cfdcef eef4fc ffffff'),veil=S4('b9cbe6 d9e5f5 f1f7fe ffffff'),shoe=S4('8fa6c8 c3d3e8 eef4fb ffffff'),line='#34507e')),
'villa':('9551800',dict(suit=S4('5b4a63 7d6a84 a08ca5 c6b5c8'),gown=S4('d6a9a5 f0cdc4 fdebe2 fffaf4'),hair=S4('4a2c24 75493a a06d54 cd9a78'),line='#5e3d50')),
'palace':('38019968',dict(suit=S4('4a0f1c 74202d 9d3a40 c86b62'),gown=S4('b98a48 deb976 f5dfac fff6dc'),bloom=S4('8f1f2e c23a45 e2706c f9b9a8'),line='#50201c')),
'vine':('5729047',dict(suit=S4('2c3f31 456049 6a8866 98b08c'),gown=S4('c5a585 e4cbaf f7e9d7 fffaf0'),line='#43302a')),
'coast':('14925426',dict(suit=S4('1c4384 2f62ad 5388cd 8bb4e6'),gown=S4('9fb9dc cddcf0 f0f5fc ffffff'),shirt=S4('a9c0de d3e0f0 f3f7fc ffffff'),shoe=S4('5a3a2a 86583c b17f58 d8ab80'),bloom=S4('d98a14 f2b62f fcd766 fff1b0'),line='#1f3c70')),
'forest':('6332752',dict(suit=S4('46624a 66856a 8fac8c bcd0b4'),gown=S4('b7ad8c d9d1b2 f3eeda fffdf2'),bloom=S4('c98a9a eab7bd f9dcdc fffaf5'),shoe=S4('6b4a34 94694a bd9068 e0ba92'),line='#33402f')),
'fair':('5729054',dict(suit=S4('16636b 24868c 4aabac 86d0ca'),gown=S4('e091a8 f7bccb fee0e4 fff8f5'),bloom=S4('d23a34 f0695a fba08c ffd9c4'),line='#4b2350')),
'space':('12706232',dict(suit=S4('2a2470 443c9c 6a60c4 9c94e6'),gown=S4('a79ad8 cbc1ee ebe5fb fffdff'),line='#332a6e')),
'zoo':('3650446',dict(suit=S4('6e4a2c 94683f bb8c59 dcb584'),gown=S4('c9b48a e6d6b0 f8efd8 fffdf4'),veil=S4('d2c3a0 eadfc4 faf4e6 fffdf6'),bloom=S4('dd6a2c f5914a fcbb74 ffe4b4'),line='#4e3520')),
}
if __name__=='__main__':
    os.makedirs('il',exist_ok=True)
    for t in sys.argv[1:]: id,p=THEME[t]; go(id,{**BASE,**p},f'il/{t}.png')
