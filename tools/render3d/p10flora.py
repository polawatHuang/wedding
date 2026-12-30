"""ช่อดอกไม้จากภาพถ่ายจริงของธีมรูปถ่ายรุ่นใหม่ : python p10flora.py <โฟลเดอร์ cut> <โฟลเดอร์ pr> <ปลายทาง> [ธีม ...]
cut/<รหัสรูป Pexels>.png = ดอกที่ตัดฉากหลังแล้ว   pr/<nn>-<nn>.png = ดอกไม้ทับแห้งแยกดอก  (ดาวน์โหลดและตัดเอง ไม่ commit)"""
import cv2,numpy as np,sys,os,math
C,P,O=[a.rstrip('/')+'/' for a in sys.argv[1:4]]; ONLY=sys.argv[4:]
hx=lambda s:np.array([int(s[i:i+2],16) for i in(5,3,1)],'f4')
rng=np.random.default_rng(3)
def trim(a): ys,xs=np.where(a[...,3]>20); return a[ys.min():ys.max()+1,xs.min():xs.max()+1]
def rd(n,box=None,keep=None):
    a=cv2.imread((C+n if '-' not in n else P+n)+'.png',-1).astype('f4')
    if box: h,w=a.shape[:2]; x,y,X,Y=box; a=a[int(y*h):int(Y*h),int(x*w):int(X*w)]
    if keep:
        m=cv2.GaussianBlur((keep(a[...,0],a[...,1],a[...,2])).astype('f4'),(0,0),1.2); m=cv2.morphologyEx((m>.5).astype('u1'),cv2.MORPH_CLOSE,np.ones((25,25))); n_,lb,st,_=cv2.connectedComponentsWithStats(m); b=1+st[1:,4].argmax(); m=(lb==b).astype('u1'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((13,13))); a[...,3]*=cv2.GaussianBlur(m.astype('f4'),(0,0),1.6)
    return trim(a)
red=lambda b,g,r:r>g*1.35
SRC={'rose':lambda:rd('6492289'),'tea':lambda:rd('17993346',(.2,0,1,.5),red),'cream':lambda:rd('11673712',(.48,0,1,.265),lambda b,g,r:(r+g+b)>230),'old':lambda:rd('7291987',(.1,0,1,.5),red),'peony':lambda:rd('17568255',(0,0,1,.63),lambda b,g,r:b>g*.72),'ruff':lambda:rd('15169359'),'anem':lambda:rd('8606752'),'mag':lambda:rd('15843081',(0,0,1,.66)),'hyd':lambda:rd('10013405',(.30,0,.74,.34),lambda b,g,r:b>r*1.06),
 'leaf':lambda:rd('11673712',(.1,.18,.82,.82),lambda b,g,r:(r+g+b)<330),'soft':lambda:rd('17993346',(0,.25,1,1),lambda b,g,r:g>r*1.02),'euca':lambda:rd('40317045'),'fern':lambda:rd('15-11'),'spray':lambda:rd('15-03'),'round':lambda:rd('15-08'),'bough':lambda:rd('15-01'),'stem':lambda:rd('15-05'),'yar':lambda:rd('15-09'),'umb':lambda:rd('15-15'),'ball':lambda:rd('38527561'),'moon':lambda:rd('9859692'),'gyp':lambda:rd('20304136',(.0,.42,.85,1)),'bud':lambda:rd('5878459')}
_c={}
def src(n):
    if n not in _c: _c[n]=SRC[n]()
    return _c[n].copy()
lum=lambda a:(a[...,:3]@np.array([.11,.59,.3],'f4'))/255
def dye(a,dark,mid,hi,g=1.,lo=2,up=98):
    """ย้อมทั้งดอกเป็นไล่สามสี เก็บแสงเงาของกลีบจริงไว้ครบ"""
    l=lum(a); q=l[a[...,3]>200]; s=np.clip((l-np.percentile(q,lo))/(np.percentile(q,up)-np.percentile(q,lo)),0,1.05)**g; s=s[...,None]; D,M,H=map(hx,(dark,mid,hi)); a[...,:3]=np.where(s<.5,D+(M-D)*s*2,M+(H-M)*(s*2-1)); return a
def warm(a,col,k):
    """แต้มสีที่ใจกลางดอก ดอกขาวจึงไม่ดูเป็นปูน"""
    h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; m=np.clip(1-np.hypot((x-w/2)/(w*.34),(y-h*.48)/(h*.34)),0,1)[...,None]*k; a[...,:3]=a[...,:3]*(1-m)+a[...,:3]*hx(col)/255*m; return a
def gain(a,k,c=None,m=.3): a[...,:3]=np.clip(a[...,:3]*k,0,255); 
def fit(a,w,rot=0,flip=False):
    a=a.copy(); a[...,:3]*=a[...,3:]/255; k=w/max(a.shape[:2]); a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    if flip: a=a[:,::-1]
    if rot: h,w_=a.shape[:2]; d=int(math.hypot(h,w_))+2; M=cv2.getRotationMatrix2D((w_/2,h/2),-rot,1); M[:,2]+=[(d-w_)/2,(d-h)/2]; a=cv2.warpAffine(a,M,(d,d),flags=cv2.INTER_LINEAR)
    return a
class Pad:
    def __init__(s,w,h): s.a=np.zeros((h,w,4),'f4')
    def put(s,im,x,y,w,rot=0,flip=False,sh=.5,al=1.):
        t=fit(im,w,rot,flip); h_,w_=t.shape[:2]; x=int(x-w_/2); y=int(y-h_/2); H,W=s.a.shape[:2]
        def over(q,X,Y):
            X0,Y0,X1,Y1=max(0,X),max(0,Y),min(W,X+q.shape[1]),min(H,Y+q.shape[0])
            if X1<=X0 or Y1<=Y0: return
            q=q[Y0-Y:Y1-Y,X0-X:X1-X]; s.a[Y0:Y1,X0:X1]=q+s.a[Y0:Y1,X0:X1]*(1-q[...,3:]/255)
        if sh: # เงาตกเฉพาะบนดอกที่อยู่ข้างหลัง
            b=max(3,w*.045); p=int(b*3); d=cv2.GaussianBlur(np.pad(t[...,3],p),(0,0),b)*sh; X,Y=x-p+int(w*.015),y-p+int(w*.035); X0,Y0,X1,Y1=max(0,X),max(0,Y),min(W,X+d.shape[1]),min(H,Y+d.shape[0])
            if X1>X0 and Y1>Y0: s.a[Y0:Y1,X0:X1,:3]*=1-d[Y0-Y:Y1-Y,X0-X:X1-X,None]/255
        over(t*al,x,y); return s
    def out(s,n,q=84): a=s.a.copy(); a[...,:3]/=np.maximum(a[...,3:],1)/255; os.makedirs(os.path.dirname(O+n),exist_ok=True); cv2.imwrite(O+n+'.webp',np.clip(a,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q]); return s
def ring(p,leaves,x,y,r,n,z,a0=0,a1=360,j=14):
    """ใบแผ่ออกรอบจุดศูนย์กลาง โคนใบซ่อนอยู่ใต้ดอก"""
    for i in range(n):
        a=a0+(a1-a0)*(i+.5)/n+rng.uniform(-j,j); im,base=leaves[i%len(leaves)]; w=z*rng.uniform(.82,1.14); t=math.radians(a); p.put(im,x+math.cos(t)*(r+w*.36),y+math.sin(t)*(r+w*.36),w,a-base,bool(i%2) and False,.35)
def bunch(p,S,F): [p.put(S[k],x,y,w,r,fl,.55) for k,x,y,w,r,fl in F]
def kit(leaf,flowers): return leaf,flowers
# ---- ชุดสีของแต่ละธีม: ใบ (ภาพ,มุมที่ปลายใบชี้) และดอก ----
def white(n,cen='#f2e3a8',k=.55): return warm(dye(src(n),'#8d8874','#e4dfd0','#ffffff',.72),cen,k)
def anem(): a=src('anem'); l=lum(a); y=np.clip((a[...,2]-a[...,0]-30)/40,0,1)[...,None]; b=dye(src('anem'),'#a9a79c','#efece2','#ffffff',.8); b[...,:3]=b[...,:3]*(1-y)+a[...,:3]*np.array([.4,.62,.7])*y; return b
def green(n,d,m,h,g=1.): return dye(src(n),d,m,h,g)
T={
 'emerald':lambda:([(green('leaf','#020d09','#12362a','#5a8270'),90),(green('bough','#06150f','#1c4a39','#7d9e8c'),-60),(green('euca','#1b3a2c','#5f8470','#c4d6c4'),-90),(green('spray','#0a2418','#2f6a4d','#8fb39c'),-60)],{'a':dye(src('rose'),'#010a07','#0b2c22','#336b56',1.05),'b':white('rose'),'c':dye(src('old'),'#010a07','#0a271e','#2f6450',1.),'d':white('cream'),'e':white('peony'),'y':anem()}),
 'navy':lambda:([(green('bough','#4a3212','#b58d45','#f3dea6'),-60),(green('leaf','#0a1430','#2a4275','#8b9fc8'),90),(green('fern','#5a3d16','#c39a4e','#f7e6b4'),-35),(green('euca','#14224a','#50689c','#c3cfe6'),-90)],{'a':dye(src('rose'),'#02050f','#142450','#5270a8',1.1),'b':white('rose'),'c':dye(src('old'),'#02050f','#12204a','#4c699f',1.05),'d':white('cream'),'e':white('peony'),'y':anem()}),
 'mocha':lambda:([(green('bough','#6b5648','#a58e80','#ddd0c4'),-60),(green('euca','#8a7568','#bda99c','#e9dfd5'),-90),(green('spray','#7a6456','#b39c8e','#e6dace'),-60)],{'a':dye(src('mag'),'#5a3d3c','#b79a96','#f0e4de',.9),'b':dye(src('anem'),'#7d5c5c','#c4a8a4','#f3e8e2',.8),'c':dye(src('peony'),'#5a3a3a','#a88482','#e6d3cc',1.),'d':dye(src('mag'),'#6b4c48','#c9b0a8','#f8efe8',.8),'e':dye(src('ruff'),'#4a2e2e','#92706e','#d9c2bb',1.),'y':dye(src('anem'),'#8a6a68','#d6c0ba','#fbf4ef',.8)}),
}
def cool(n,k=1.): a=src(n); l=lum(a)[...,None]*255; a[...,:3]=np.clip((l+(a[...,:3]-l)*.5)*k+hx('#f6f8fb')*.0,0,255); return a
T.update({
 'locket':lambda:([(green('bough','#1c0207','#5a0f1c','#a8505a'),-60),(green('leaf','#120105','#470914','#8f3a44'),90),(green('euca','#2a0509','#6d1a28','#b8666c'),-90)],{'a':dye(src('anem'),'#1c0207','#6b0f22','#c65a66',1.15),'b':dye(src('ruff'),'#150105','#5a0a1b','#b0404e',1.05),'c':dye(src('old'),'#150105','#520917','#a83a48',1.05),'m':dye(src('mag'),'#240308','#6f1125','#c8636c',1.),'g':dye(src('gyp'),'#8a7a66','#ddd0bd','#fffaf0',.7)}),
 'glass':lambda:([(green('leaf','#0f1a0a','#46603a','#9db488'),90),(green('soft','#26351b','#6b8455','#b9c9a2'),-60),(green('bough','#1f2e17','#5d7549','#a9bb92'),-60),(green('euca','#4a5c3c','#8fa07a','#d3dcc2'),-90)],{'a':white('rose'),'h':dye(src('ball'),'#9aa184','#e8e6d4','#ffffff',.8),'c':white('cream'),'e':white('peony'),'b':white('bud'),'y':anem()}),
 'letter':lambda:([(green('leaf','#1a2a3a','#4c6a86','#a9bfd4'),90),(green('euca','#3f5870','#88a2bb','#d5e1ec'),-90),(green('bough','#33495e','#7590ab','#c5d4e2'),-60)],{'h':dye(src('ball'),'#294668','#6f92b8','#d3e2f1',1.05),'k':dye(src('ball'),'#5f7d9f','#a9c0d8','#f0f6fc',.9),'w':dye(src('ball'),'#9aa8b8','#e4eaf0','#ffffff',.8),'y':anem(),'g':dye(src('gyp'),'#7f8ea0','#dbe4ee','#ffffff',.7)}),
})
def locket():
    L,S=T['locket'](); p=Pad(900,900); [p.put(S['g'],x,y,w,r,f,.2) for x,y,w,r,f in((300,250,330,-30,0),(640,620,330,60,1))]; ring(p,L,640,250,60,11,270,80,290); bunch(p,S,[('c',800,520,230,60,0),('m',430,150,330,-20,0),('a',780,390,330,40,0),('b',800,120,300,0,0),('a',610,260,440,8,0)]); p.out('locket/corner')
    p=Pad(1400,640); [ring(p,L,x,330,60,8,230,a0,a1) for x,a0,a1 in((220,150,400),(1160,150,400),(700,20,160))]; [p.put(S['g'],x,y,300,r,f,.2) for x,y,r,f in((480,300,0,0),(900,330,180,1),(60,200,-40,0),(1330,480,30,1))]
    bunch(p,S,[('c',70,430,230,20,0),('m',420,430,280,30,0),('b',1330,250,260,60,0),('m',900,430,300,190,0),('a',1050,250,300,60,0),('a',230,290,480,0,0),('a',1180,380,440,150,0)]); p.out('locket/band',82)
    p=Pad(620,620); ring(p,L,310,310,80,11,210); [p.put(S['g'],310+math.cos(a)*190,310+math.sin(a)*190,220,a*57+90,False,.2) for a in(.4,2.3,4.4)]; bunch(p,S,[('c',430,400,210,0,0),('m',190,370,240,60,0),('b',400,190,210,0,0),('a',300,300,390,0,0)]); p.out('locket/posy')
def glass():
    L,S=T['glass'](); p=Pad(900,900); ring(p,L,640,260,60,14,300,80,290); ring(p,L,330,140,30,8,240,90,280); ring(p,L,790,620,30,8,250,60,250); bunch(p,S,[('e',300,120,210,0,0),('y',420,190,170,0,0),('a',800,540,250,60,0),('y',720,660,150,30,0),('h',500,150,300,0,0),('h',790,330,330,40,0),('a',650,240,350,0,0)]); p.out('glass/corner')
    p=Pad(620,620); ring(p,L,310,310,80,14,240); bunch(p,S,[('h',210,340,260,0,0),('e',410,230,210,0,0),('y',400,410,190,0,0),('y',250,200,150,40,0),('a',320,300,290,0,0)]); p.out('glass/posy')
    # เถาวัลย์ห้อยจากขอบบน
    p=Pad(1200,620); r=np.random.default_rng(6)
    for i in range(46): x=r.uniform(-40,1240); e=abs(x/1200-.62)*2; im,b=L[int(r.integers(0,4))]; w=r.uniform(170,300); p.put(im,x,r.uniform(-60,20)+min(e,1.2)**1.6*r.uniform(40,260),w,r.uniform(120,240)-b-90,False,.4)
    p.out('glass/vines',78)
def letter():
    L,S=T['letter'](); p=Pad(900,900); ring(p,L,640,260,60,12,260,80,290); ring(p,L,790,620,30,7,220,60,250); [p.put(S['g'],x,y,w,q,f,.2) for x,y,w,q,f in((250,150,300,-30,0),(660,700,300,60,1))]; bunch(p,S,[('y',330,130,190,0,0),('w',450,130,260,0,0),('k',800,560,300,60,0),('y',690,640,170,0,0),('y',520,330,170,40,0),('h',800,300,400,40,0),('h',620,200,440,0,0)]); p.out('letter/corner')
    p=Pad(620,620); ring(p,L,310,310,80,12,230); bunch(p,S,[('w',200,340,240,0,0),('k',420,220,240,0,0),('y',410,430,170,0,0),('y',230,190,150,40,0),('h',320,310,340,0,0)]); p.out('letter/posy')
    # ฉากหลังดอกไม้เบลอกับแสงเทียน
    W,H=720,1500; r=np.random.default_rng(8); p=Pad(W,H); p.a[...,3]=255; yy=np.linspace(0,1,H)[:,None,None]; p.a[...,:3]=hx('#3d556f')*(1-yy)+hx('#5d7894')*yy
    for i in range(80): k='hkwyk'[i%5]; x=r.uniform(-60,W+60); y=r.uniform(-60,H+60); e=abs(x/W-.5)*2; w=r.uniform(130,330)*(.4+.7*e); p.put(S[k],x,y,w,r.uniform(0,360),False,.5,.75)
    a=cv2.GaussianBlur(p.a[...,:3],(0,0),13); Y,X=np.mgrid[:H,:W]
    for i in range(16): x,y,z=r.uniform(0,W),r.uniform(H*.1,H),r.uniform(14,40); d=np.hypot(X-x,Y-y); a+=(np.clip(1-(d/z)**6,0,1)*.30+np.exp(-(d/z/2)**2)*.25)[...,None]*hx('#ffd9a0')*r.uniform(.3,.8)
    a=a*.86+hx('#4d6b8e')*.12; os.makedirs(O+'letter',exist_ok=True); cv2.imwrite(O+'letter/bokeh.webp',np.clip(a,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,58])
def emerald():
    L,S=T['emerald'](); p=Pad(620,620); ring(p,L,310,310,90,13,230); bunch(p,S,[('c',210,300,230,20,0),('d',405,235,190,-20,0),('e',395,395,220,10,0),('c',235,410,200,120,0),('a',310,300,330,0,0)]); p.out('emerald/posy')
    p=Pad(620,620); ring(p,L,310,310,90,12,220); bunch(p,S,[('a',215,360,230,60,0),('y',420,250,190,0,0),('c',400,400,220,200,0),('y',225,225,170,40,0),('b',310,305,320,0,0)]); p.out('emerald/pale')
    # แถบกลาง: กุหลาบเขียวดอกใหญ่กลาง ขนาบด้วยขาว เหมือนกองจริงบนรอยต่อ
    p=Pad(1400,640); [ring(p,L,x,330,60,9,250,a0,a1) for x,a0,a1 in((160,150,390),(430,180,360),(700,170,370),(970,180,360),(1240,150,390),(300,20,160),(700,20,160),(1100,20,160))]
    bunch(p,S,[('c',70,350,250,30,0),('d',215,240,200,0,0),('y',330,450,170,20,0),('a',250,370,300,40,0),('c',560,250,230,80,0),('c',850,250,230,190,1),('b',450,350,330,-15,0),('d',1185,240,200,0,1),('y',1080,450,170,70,0),('a',1160,370,300,200,1),('c',1335,350,250,160,1),('b',955,350,330,25,1),('y',590,480,150,0,0),('y',820,485,150,50,0),('a',700,345,420,0,0)]); p.out('emerald/band',82)
    p=Pad(420,1000); ring(p,L,120,500,40,14,260,-80,80); [ring(p,L,110,y,40,6,220,-70,70) for y in(190,810)]; bunch(p,S,[('c',90,170,200,10,0),('d',150,300,190,0,0),('a',80,480,330,30,0),('b',150,690,250,0,0),('c',70,850,210,80,0),('y',210,560,130,0,0)]); p.out('emerald/side')
    p=Pad(900,900); ring(p,L,610,290,60,10,260,90,280); ring(p,L,300,140,40,7,220,90,280); ring(p,L,760,600,40,7,220,60,250); bunch(p,S,[('c',250,110,200,0,0),('d',390,170,210,0,0),('c',800,500,250,90,0),('y',730,640,170,0,0),('b',520,170,290,0,0),('e',780,350,250,40,0),('a',650,250,400,0,0)]); p.out('emerald/corner')
def navy():
    L,S=T['navy'](); p=Pad(620,620); ring(p,L,310,310,90,14,240); bunch(p,S,[('c',205,320,220,20,0),('b',400,225,190,-20,0),('y',410,390,210,10,0),('y',225,425,180,60,0),('a',305,295,310,0,0)]); p.out('navy/posy')
    p=Pad(900,900); ring(p,L,620,280,60,12,280,80,290); ring(p,L,300,130,40,8,240,90,280); ring(p,L,770,600,40,8,240,60,250); bunch(p,S,[('c',250,110,190,0,0),('y',390,170,230,0,0),('c',800,520,240,90,0),('y',740,660,190,0,0),('b',500,150,220,0,0),('y',760,360,290,30,0),('a',640,220,370,0,0)]); p.out('navy/corner')
    # ผนังกุหลาบกรมท่าเต็มผืน ต่อขอบได้ทั้งสองทาง
    W,H=900,1200; p=Pad(W,H); p.a[...,3]=255; p.a[...,:3]=hx('#030817'); 
    F=[(k,x,y,w,rng.uniform(0,360)) for k,x,y,w in [('c',90,80,330),('a',370,170,390),('c',690,90,340),('a',820,340,360),('c',560,400,330),('a',240,470,380),('c',30,380,300),('a',720,660,400),('c',430,720,350),('a',120,800,390),('c',870,930,320),('a',560,1010,390),('c',270,1070,330),('a',30,1130,300)]]
    for k,x,y,w,r in F:
        for dx in(-W,0,W):
            for dy in(-H,0,H):
                if -w<x+dx<W+w and -w<y+dy<H+w: p.put(S[k],x+dx,y+dy,w,r,False,.8)
    p.a[...,:3]*=.80; os.makedirs(O+'navy',exist_ok=True); cv2.imwrite(O+'navy/satin.webp',np.clip(p.a[...,:3],0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,66])
def mocha():
    L,S=T['mocha']()
    def wc(p): # ให้ซึมเหมือนสีน้ำ: ขอบจาง ๆ มีคราบสีรอบช่อ
        a=p.a; b=cv2.GaussianBlur(a[...,3],(0,0),60)*.42; h,w=b.shape; n=cv2.resize(rng.random((h//60+2,w//60+2)).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC); b*=np.clip(.35+n,0,1.2); base=np.dstack([np.ones((h,w,3),'f4')*hx('#c9ad94')*(b/255)[...,None],b]); a*=.90; p.a=a+base*(1-a[...,3:]/255); return p
    p=Pad(900,900); ring(p,L,640,240,40,10,330,90,280); ring(p,L,360,130,20,6,250,100,270); ring(p,L,780,560,20,7,280,70,230); bunch(p,S,[('c',800,160,300,0,0),('b',480,130,210,0,0),('y',330,150,150,30,0),('e',790,420,260,40,0),('b',800,610,190,50,0),('a',640,240,330,20,0),('y',560,370,150,0,0)]); wc(p).out('mocha/corner')
    p=Pad(620,620); ring(p,L,310,310,50,12,250); bunch(p,S,[('c',250,250,220,0,0),('e',390,370,210,0,0),('b',400,230,170,0,0),('y',230,400,160,0,0),('a',310,310,250,0,0)]); wc(p).out('mocha/posy')
def meadow():
    """ดอกไม้ทับแห้งจริง เปลี่ยนม่วงกับแดงเป็นไวน์และกุหลาบแห้ง เจ็ดต้นสำหรับงอกทีละต้น แถบล่าง และแถบห้อยบน"""
    def ink(n,k=1.):
        a=cv2.imread(P+n+'.png',-1).astype('f4'); b,g,r=a[...,0],a[...,1],a[...,2]; hs=cv2.cvtColor(np.clip(a[...,:3],0,255).astype('u1'),cv2.COLOR_BGR2HSV).astype('f4'); H=hs[...,0]*2; Sx=hs[...,1]/255; l=lum(a)[...,None]
        m1=np.clip((Sx-.18)/.1,0,1)*((H>210)&(H<340)); m2=np.clip((Sx-.32)/.1,0,1)*((H<17)|(H>=340)); m3=np.clip((Sx-.4)/.1,0,1)*((H>=20)&(H<55)&(l[...,0]>.38))
        for m,d,h in((m1,'#3a0c1a','#a8586a'),(m2,'#6d2a36','#e0a49c'),(m3,'#8c5a50','#ecc9b4')): m=cv2.GaussianBlur(m.astype('f4'),(0,0),1)[...,None]; t=hx(d)+(hx(h)-hx(d))*np.clip(l*1.7-.2,0,1); a[...,:3]=a[...,:3]*(1-m)+t*m
        a[...,:3]=np.clip(a[...,:3]*1.08+6,0,255); return a
    def line(p,pts,c,w=2.2):
        m=np.zeros((p.a.shape[0]*2,p.a.shape[1]*2),'f4'); cv2.polylines(m,[(np.array(pts)*2*8).astype(int)],False,1.,max(1,round(w*2)),cv2.LINE_AA,3); m=cv2.resize(m,p.a.shape[1::-1],interpolation=cv2.INTER_AREA)[...,None]; p.a=p.a*(1-m)+np.dstack([np.ones(m.shape[:2]+(3,),'f4')*hx(c),np.full(m.shape[:2],255.,'f4')])*m
    def stalk(p,x,y0,y1,b=0,c='#66704a',w=2.2): line(p,[[x+b*math.sin(t*math.pi),y0+(y1-y0)*t] for t in np.linspace(0,1,40)],c,w)
    N=170; p=Pad(N*7,620)
    def plant(i,top,w,b,extra,head_y): 
        x=i*N+85; stalk(p,x,head_y,612,b); [line(p,[[x+dx*(1-t)**1.6,y+(ww*.42+34)*t] for t in np.linspace(0,1,24)],'#717a54',1.8) for n,dx,y,ww,r,f in extra if abs(dx)>22]; [p.put(ink(n),x+dx,y,ww,r,f,0) for n,dx,y,ww,r,f in extra]; p.put(ink(top),x,head_y-6,w,0,False,0)
    plant(0,'37-01',150,14,[('15-03',-26,470,250,-8,0),('37-11',26,430,190,12,0)],110)
    plant(1,'15-12',128,-12,[('37-13',18,440,150,0,0),('15-13',-46,250,84,20,0),('37-12',46,300,120,14,0),('15-05',-20,500,190,-8,0)],96)
    plant(2,'37-06',150,8,[('15-11',14,430,240,-50,0),('37-10',-14,270,150,-6,0)],100)
    plant(3,'15-09',160,0,[('15-08',-20,450,200,-6,0),('37-14',30,310,170,10,0)],104)
    plant(4,'37-00',156,-16,[('37-03',10,440,160,0,0),('37-02',44,270,130,22,0)],120)
    plant(5,'15-15',130,10,[('15-00',16,430,300,8,0),('37-20',-40,280,150,-14,0)],96)
    plant(6,'37-07',138,-8,[('37-08',12,380,170,0,0),('15-14',-22,500,170,-10,0)],110); p.out('meadow/plants')
    r=np.random.default_rng(12); names=['37-01','15-12','37-06','15-09','37-00','15-15','37-07','37-08','37-10','37-11','37-14','15-03','15-11','15-08','37-02','15-13','37-12','37-20','37-22','15-05']
    def row(fl,W=1200,H=420):
        q=Pad(W,H); soft=['15-03','15-05','15-11','15-14','15-01','37-13']
        for z in range(4):
            for i in range(17):
                n=names[int(r.integers(0,20))] if z else soft[int(r.integers(0,6))]; x=(i+.5+r.uniform(-.45,.45))*W/17; e=abs(x/W-.5)*2; w=r.uniform(64,112)*(.72+.5*e)*(1.35 if n in soft else 1); h=(96+190*e**1.6+r.uniform(-40,70))*(1.12-.2*z); y=H-h; b=r.uniform(-12,12); stalk(q,x,y,H+10,b,['#8c9470','#66704a','#7f8560','#58623f'][z],1.7); q.put(ink(n),x,y+(w*.06 if n[0]=='3' else 0),w,r.uniform(-24,24),bool(r.integers(0,2)),.10)
        q.a=q.a[::-1] if fl else q.a; q.out('meadow/'+('hang' if fl else 'fringe'),80)
    row(0); row(1)
SRC.update({'peach':lambda:petals('30060873b',550,450,440,425),'spk':lambda:rd('14953980'),'oak':lambda:rd('4055802'),'mapa':lambda:rd('14292739a'),'mapb':lambda:rd('14292739b'),'reda':lambda:rd('5533468a'),'redb':lambda:rd('5533468b'),'wild':lambda:rd('15-06'),'ber':lambda:rd('15-03')})
def petals(n,cx,cy,rx,ry):
    # ตัดดอกที่ซ้อนกับดอกข้าง ๆ ด้วยขอบหยักเหมือนกลีบ
    a=cv2.imread(C+n+'.png',-1).astype('f4'); y,x=np.mgrid[:a.shape[0],:a.shape[1]]; t=np.arctan2((y-cy)/ry,(x-cx)/rx); r=np.hypot((x-cx)/rx,(y-cy)/ry); R_=1+.035*np.abs(np.sin(t*4.5+.6))-.02*np.abs(np.sin(t*9)); a[...,3]*=np.clip((R_-r)*rx/2.5,0,1); return trim(a)
def tint(n,k): a=src(n); a[...,:3]=np.clip(a[...,:3]*np.array(k,'f4'),0,255); return a
T.update({
 'mauve':lambda:([(green('leaf','#3a2730','#8b6b78','#c9b0ba'),90),(green('soft','#4d3540','#98788a','#d3bcc6'),-60),(green('spray','#7a5f4a','#b89a78','#e6d3b4'),-60)],{'a':warm(dye(src('mag'),'#b8a4a4','#f0e4e0','#ffffff',.7),'#f2d9b8',.35),'b':warm(dye(src('wild'),'#b39c9c','#f2e8e4','#ffffff',.7),'#e8b98a',.8),'c':white('peony'),'y':dye(src('mag'),'#7a5564','#c9a6b2','#f6e8ea',.9)}),
 'terra':lambda:([(dye(src('oak'),'#5a1f0e','#b8552c','#eba878',.9),90),(green('soft','#4a4428','#8c8558','#c9c296'),-60),(green('leaf','#3f3a22','#7a7348','#b8b085'),90),(dye(src('redb'),'#5a1c10','#a83c22','#dd8258',.9),-45)],{'a':dye(src('peach'),'#a84a24','#e89a6c','#fde0c4',.85),'b':dye(src('peach'),'#8c3a1c','#d67c4c','#f8cda8',.95),'c':dye(src('old'),'#8c3a1c','#dd8656','#f9d3b0',.9),'g':dye(src('yar'),'#6a4420','#b98548','#e8c890',.9)}),
 'dusk':lambda:([(green('leaf','#2f3a2c','#6c7a5e','#b5bfa2'),90),(green('soft','#3a4433','#7a8768','#c0c8ab'),-60),(green('bough','#3f3a26','#867f58','#c8c09a'),-60)],{'h':dye(src('ball'),'#1d3358','#5a79ab','#c2d2e8',1.05),'k':dye(src('ball'),'#2b4470','#7391c0','#d8e4f4',.95),'y':warm(dye(src('wild'),'#a89c84','#f2ebda','#fffdf6',.7),'#e9c47a',.9),'w':warm(dye(src('mag'),'#a89c84','#efe7d6','#fffdf8',.7),'#ecd29a',.6),'b':dye(src('umb'),'#24406e','#6884b4','#ccd9ec',1.)}),
 'garden':lambda:([(green('euca','#3f5c48','#86a48c','#d3e0d2'),-90),(green('soft','#2f4a2c','#6b8c5e','#b9cfa8'),-60),(green('leaf','#1f3a22','#54784e','#a3bd96'),90),(green('bough','#33502f','#7a9a6c','#c3d5b4'),-60)],{'a':warm(dye(src('rose'),'#a9a58c','#efebdc','#ffffff',.65),'#f4e6b8',.5),'c':white('cream'),'e':warm(dye(src('peach'),'#b5ad98','#f3ecdf','#ffffff',.7),'#f2dcc0',.5),'b':white('bud'),'y':dye(src('wild'),'#b5b39c','#f3f0e2','#ffffff',.7)}),
 'toile':lambda:([(green('bough','#262a1a','#646c48','#b4ba94'),-60),(green('leaf','#23281a','#5a6242','#a8ae88'),90)],{}),
})
def mauve():
    L,S=T['mauve'](); p=Pad(900,900); ring(p,L,640,280,50,9,300,70,300); ring(p,L,360,150,20,5,220,120,260); ring(p,L,800,610,20,5,240,60,220); bunch(p,S,[('y',780,560,250,60,0),('b',420,200,190,20,0),('y',430,90,220,-40,0),('b',760,720,150,40,0),('a',800,340,330,40,0),('b',560,410,150,0,0),('a',620,240,420,0,0)]); p.out('mauve/corner')
    p=Pad(900,560); ring(p,L,640,300,40,9,250,110,330); ring(p,L,260,300,10,5,200,130,240); bunch(p,S,[('b',330,310,170,0,0),('y',470,380,230,-60,0),('b',500,220,170,40,0),('y',800,150,240,30,0),('b',800,430,170,70,0),('a',660,290,400,10,0)]); p.out('mauve/spray')
    p=Pad(620,620); ring(p,L,310,310,60,10,220); bunch(p,S,[('y',210,360,220,-30,0),('b',430,410,170,0,0),('b',400,190,160,30,0),('a',310,300,340,0,0)]); p.out('mauve/posy')
def terra():
    L,S=T['terra'](); p=Pad(620,620); ring(p,L,310,310,70,12,230); [p.put(S['g'],310+math.cos(a)*200,310+math.sin(a)*200,190,a*57+90,False,.3) for a in(-1.1,.5,2.5,3.9)]; bunch(p,S,[('c',420,420,190,40,0),('b',210,400,220,60,0),('a',320,290,310,0,0)]); p.out('terra/posy')
    p=Pad(620,760); ring(p,L,330,330,60,10,250,60,330); [p.put(S['g'],330+math.cos(a)*230,330+math.sin(a)*230,220,a*57+90,False,.3) for a in(-1.7,-.5,1.7,2.6)]; bunch(p,S,[('b',230,500,250,40,0),('c',430,470,190,0,0),('a',340,300,350,0,0)]); p.out('terra/spray')
    # กิ่งใบไม้เปลี่ยนสีมุมการ์ด ปลายบางเหมือนสีน้ำ
    K=[dye(src('oak'),*c,.85) for c in(('#7a2c14','#c4622f','#f0b384'),('#8a4a24','#cf8a52','#f6d3a6'),('#5f5432','#a39a68','#d8d0a4'))]; p=Pad(900,900)
    for k,x,y,w,r,f in [(2,300,250,380,20,0),(1,470,160,420,60,0),(1,160,470,420,-20,1),(0,200,190,460,30,0),(0,640,110,330,80,0),(0,110,690,330,-40,1),(1,330,360,260,45,0)]: p.put(K[k],x,y,w,r,f,.12,.93)
    p.out('terra/corner'); p=Pad(420,720); [p.put(K[k],x,y,w,r,f,.15,.95) for k,x,y,w,r,f in [(1,250,250,330,10,0),(0,180,430,360,-20,1),(2,230,590,260,20,0),(0,210,150,300,0,0)]]; p.out('terra/sprig')
def dusk():
    L,S=T['dusk'](); p=Pad(900,900); ring(p,L,640,270,60,12,270,80,290); ring(p,L,350,140,20,6,220,110,270); ring(p,L,790,620,20,6,230,60,240); bunch(p,S,[('w',300,130,240,-30,0),('k',470,130,230,0,0),('y',800,590,210,30,0),('b',800,720,140,0,0),('k',830,470,200,40,0),('y',420,250,170,0,0),('w',790,330,300,60,0),('h',760,120,280,0,0),('y',600,240,300,0,0)]); p.out('dusk/corner')
    p=Pad(1100,760); [ring(p,L,x,430,60,9,260,a0,a1) for x,a0,a1 in((300,150,380),(560,200,340),(820,160,390))]; bunch(p,S,[('w',220,430,270,-50,0),('w',900,420,270,50,1),('y',150,560,190,0,0),('y',960,560,190,40,0),('k',360,330,300,0,0),('k',760,320,300,60,1),('y',300,560,230,20,0),('y',810,560,240,50,0),('h',560,360,460,0,0)]); p.out('dusk/bouquet',82)
    p=Pad(620,620); ring(p,L,310,310,70,11,210); bunch(p,S,[('w',430,410,220,40,0),('k',210,390,250,0,0),('y',420,200,190,0,0),('h',300,280,320,0,0),('y',250,470,150,0,0)]); p.out('dusk/posy')
def garden():
    L,S=T['garden'](); p=Pad(900,900); ring(p,L,640,260,60,15,320,70,300); ring(p,L,330,140,30,8,260,90,280); ring(p,L,790,620,30,8,270,50,250); bunch(p,S,[('b',310,150,170,-40,0),('c',470,130,230,0,0),('y',420,250,150,0,0),('e',800,560,260,40,0),('b',760,720,170,60,0),('y',640,420,150,0,0),('e',800,240,300,60,0),('a',620,210,360,0,0)]); p.out('garden/corner')
    p=Pad(620,620); ring(p,L,310,310,70,15,250); bunch(p,S,[('c',210,330,220,0,0),('y',420,420,160,0,0),('b',250,190,150,-20,0),('e',410,240,240,30,0),('a',310,340,300,0,0)]); p.out('garden/posy')
    p=Pad(620,900); ring(p,L,330,330,50,11,280,60,320); ring(p,L,280,640,30,8,240,30,250); bunch(p,S,[('b',400,140,150,20,0),('c',250,640,250,0,0),('y',400,720,150,0,0),('e',380,480,280,40,0),('y',200,480,140,0,0),('a',290,320,320,0,0)]); p.out('garden/side')
def toile():
    L,_=T['toile'](); p=Pad(620,620); [p.put(im,x,y,w,a-b,False,.4) for (im,b),x,y,w,a in((L[0],260,330,420,200),(L[0],340,200,360,-100),(L[1],420,340,360,-20),(L[0],380,440,340,60),(L[1],200,220,300,230))]; p.out('toile/olive')
def big(a):
    """เก็บเฉพาะก้อนที่ต่อกันใหญ่สุด ตัดเศษพื้นหลังที่ติดมาทิ้ง"""
    n,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>40).astype('u1')); b=1+st[1:,4].argmax(); a=a.copy(); a[...,3]*=cv2.GaussianBlur((cv2.dilate((l==b).astype('u1'),np.ones((9,9)))).astype('f4'),(0,0),1.); return trim(a)
SRC.update({'jas':lambda:rd('38243668'),'gar':lambda:rd('38904117',(.27,0,1,1),lambda b,g,r:(r+g+b)>330),'ol':lambda:big(rd('3585648')),'gypa':lambda:big(rd('gypa',(0,0,1,.98))),'gypc':lambda:big(rd('gypc',(0,0,1,.80)))})
def star(n,c='#f1cf72'): return warm(dye(src(n),'#b9b096','#f1ecdf','#ffffff',.62),c,.75)
T.update({
 'arch':lambda:([(green('leaf','#101d09','#43602c','#a8bd86'),90),(green('soft','#1c2f12','#55733c','#b6c896'),-60),(green('ol','#1d3012','#5a7a40','#bccb9c'),-68)],{'j':star('jas'),'g':star('gar'),'h':dye(src('ball'),'#a9ad8e','#ece9da','#ffffff',.75),'c':white('cream')}),
 'podere':lambda:([(green('leaf','#1c210f','#59633a','#b3b88c'),90),(green('euca','#3c4429','#8a9168','#d0d3b4'),-90),(green('bough','#2a3017','#6d7646','#b9bd8e'),-60),(green('ol','#2a301a','#737c50','#c4c8a2'),-68)],{'a':warm(dye(src('rose'),'#a89c84','#efe6d6','#fffdf8',.62),'#f0d9ac',.6),'c':white('cream','#f0d9ac',.6),'e':warm(dye(src('peach'),'#b3a288','#f3e9da','#fffdf8',.68),'#f0d2a4',.6),'b':white('bud','#f0d9ac',.4),'j':star('jas')}),
 'etch':lambda:([(green('ol','#23281a','#666e4c','#b9bd9c'),-68),(green('bough','#262b1b','#5f6845','#aeb390'),-60)],{'j':star('jas'),'g':star('gar')}),
 'vellum':lambda:([(green('leaf','#17040a','#561724','#a35660'),90),(green('soft','#26070e','#6d2430','#b87078'),-60)],{'j':warm(dye(src('jas'),'#a58a72','#ecdccb','#fff8ee',.7),'#d9a869',.8),'g':warm(dye(src('gar'),'#a58a72','#ecdccb','#fff8ee',.7),'#d9a869',.7)}),
})
def arch():
    L,S=T['arch'](); p=Pad(900,900); ring(p,L,660,230,40,13,330,70,310); ring(p,L,360,130,20,7,270,90,280); ring(p,L,790,560,20,8,280,50,260); bunch(p,S,[('g',420,170,200,20,0),('j',560,360,170,40,0),('g',800,540,230,-30,0),('j',800,380,170,10,0),('g',670,200,270,0,0)]); p.out('arch/corner')
    p=Pad(620,1000); ring(p,L,330,300,20,9,270,40,330); ring(p,L,300,620,20,8,270,20,260); ring(p,L,380,860,10,4,210,30,170); bunch(p,S,[('j',260,430,150,0,0),('g',330,650,210,30,0),('j',420,560,140,60,0),('g',330,270,240,0,0)]); p.out('arch/side')
    p=Pad(620,620); ring(p,L,310,320,40,11,250); bunch(p,S,[('j',430,400,170,0,0),('j',220,220,150,40,0),('g',310,320,280,0,0)]); p.out('arch/posy')
    p=Pad(900,700); ring(p,L,260,430,120,12,300,150,400); ring(p,L,620,560,40,8,260,180,380); bunch(p,S,[('h',560,560,300,40,0),('h',150,520,330,0,0),('j',430,290,140,0,0),('h',330,420,380,20,1),('g',690,500,190,0,0)]); p.out('arch/hyd')
def podere():
    L,S=T['podere'](); p=Pad(900,900); ring(p,L,640,250,60,16,340,70,310); ring(p,L,330,140,30,8,280,90,280); ring(p,L,790,620,30,9,290,50,250); bunch(p,S,[('b',300,150,170,-40,0),('c',470,140,220,0,0),('j',400,260,120,0,0),('e',800,560,250,40,0),('j',640,440,130,0,0),('b',780,730,160,60,0),('e',800,240,290,60,0),('a',620,220,350,0,0)]); p.out('podere/corner')
    p=Pad(620,900); ring(p,L,330,330,50,13,290,60,320); ring(p,L,280,640,30,9,260,30,250); bunch(p,S,[('b',400,140,150,20,0),('c',250,650,230,0,0),('j',400,730,120,0,0),('e',380,490,270,40,0),('a',290,320,310,0,0)]); p.out('podere/side')
    p=Pad(620,620); ring(p,L,310,310,70,15,250); bunch(p,S,[('c',210,330,210,0,0),('j',430,420,140,0,0),('b',250,190,140,-20,0),('e',410,240,230,30,0),('a',310,340,290,0,0)]); p.out('podere/posy')
def etch():
    L,S=T['etch'](); ol=L[0][0]; p=Pad(700,1100); [p.put(ol,x,y,w,r,f,.4) for x,y,w,r,f in((350,820,520,-6,0),(300,520,520,-22,0),(420,480,480,18,1),(360,240,470,-10,0))]; bunch(p,S,[('j',300,700,130,0,0),('j',430,610,120,40,0),('g',330,430,150,20,0),('j',420,300,110,0,0)]); p.out('etch/branch')
    p=Pad(700,620); [p.put(im,x,y,w,a-b,False,.4) for (im,b),x,y,w,a in((L[0],230,330,430,190),(L[0],350,190,380,-100),(L[0],470,330,420,-10),(L[1],400,460,320,60),(L[0],240,470,330,140))]; bunch(p,S,[('j',400,250,130,0,0),('j',280,400,120,40,0),('g',360,340,170,0,0)]); p.out('etch/posy')
def vellum():
    L,S=T['vellum'](); p=Pad(900,900); ring(p,L,660,230,40,11,320,70,300); ring(p,L,380,140,20,5,250,100,270); ring(p,L,800,560,20,6,260,60,250); bunch(p,S,[('j',430,170,150,20,0),('j',570,370,140,40,0),('g',800,540,190,-30,0),('j',790,370,150,10,0),('g',660,210,230,0,0)]); p.out('vellum/corner')
    A=dye(src('gypa'),'#6d4a24','#c99e62','#f6e3c0',.8); C_=dye(src('gypc'),'#7a5a34','#dcc09a','#fff6e6',.7)
    p=Pad(640,900); p.put(A,320,450,880,0,0,0); p.out('vellum/gyp-a',88); p=Pad(800,700); p.put(C_,400,350,790,0,0,0); p.out('vellum/gyp-b',88)
    p=Pad(620,620); [p.put(k,x,y,w,r,f,.25) for k,x,y,w,r,f in((C_,200,250,430,-30,1),(C_,430,240,430,30,0),(A,320,220,430,0,0),(C_,320,420,380,180,0))]; ring(p,L,310,330,20,6,190); bunch(p,S,[('j',400,380,120,0,0),('j',220,300,110,0,0),('g',310,330,180,0,0)]); p.out('vellum/posy')
# ---- กำมะหยี่สีไวน์: กุหลาบแดงจากภาพถ่ายจริง แทนกุหลาบสามมิติที่ดูเป็นกระดาษ ----
def wine(n,g=1.): return dye(src(n),'#120105','#780819','#d8323f',g)
def solid(a): m=(a[...,3]>128).astype('u1'); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f=np.zeros_like(m); cv2.drawContours(f,c,-1,1,-1); a[...,3]=np.maximum(a[...,3],cv2.erode(f,np.ones((5,5)))*255.); return a # อุดรูเล็กกลางดอกที่การตัดฉากหลังเจาะทะลุ
def deep(n,g=1.1): return dye(src(n),'#0c0103','#4d0510','#a81e2c',g)
T.update({'velvet':lambda:([(green('leaf','#0a0f08','#2c3a26','#7f8f6c'),90),(green('euca','#2a3a30','#6f8576','#c3cfc0'),-90),(green('bough','#141a10','#43513a','#93a083'),-60),(green('spray','#3a0a14','#7a2030','#c97a80'),-60)],{'a':wine('rose'),'d':deep('rose'),'c':wine('old',1.05),'k':deep('old'),'t':solid(wine('tea',1.1)),'r':deep('ruff',1.),'w':warm(dye(big(src('cream')),'#8d8874','#e4dfd0','#ffffff',.72),'#f3dcc0',.6),'p':dye(src('peony'),'#4a1420','#b8606e','#f6cfcf',.95),'g':dye(src('gyp'),'#8a6a54','#e2cdb8','#fffaf2',.7)})})
def velvet():
    L,S=T['velvet']()
    p=Pad(620,620); ring(p,L,310,310,80,14,225); bunch(p,S,[('k',205,330,230,20,0),('w',420,240,185,0,0),('d',400,400,230,120,0),('p',235,430,150,0,0),('k',240,200,190,200,0),('a',312,305,325,0,0)]); p.out('velvet/posy')
    p=Pad(900,900); ring(p,L,640,270,60,14,290,80,290); ring(p,L,310,140,40,8,240,90,280); ring(p,L,780,610,40,8,240,60,250); [p.put(S['g'],x,y,w,r,f,.2) for x,y,w,r,f in((250,230,260,-30,0),(660,660,260,60,1))]
    bunch(p,S,[('k',260,120,220,0,0),('w',400,190,190,0,0),('d',810,520,270,90,0),('p',700,650,170,0,0),('k',800,700,190,40,0),('a',510,160,290,-20,0),('w',560,360,170,0,0),('d',790,310,320,40,0),('a',660,240,400,10,0)]); p.out('velvet/corner')
    # มุมซ้ายล่าง: กลับตำแหน่งแต่ไม่กลับดอก แสงจึงมาจากด้านบนเหมือนมุมขวาบน
    p=Pad(900,900); ring(p,L,260,640,60,14,290,-110,110); ring(p,L,600,770,40,8,240,-100,90); ring(p,L,120,300,40,8,240,-120,60); [p.put(S['g'],x,y,w,r,f,.2) for x,y,w,r,f in((640,680,260,150,0),(240,240,260,-20,1))]
    bunch(p,S,[('d',640,790,220,20,0),('w',500,715,190,0,0),('r',90,400,240,0,0),('p',200,265,170,0,0),('k',100,210,190,40,0),('t',385,745,270,-10,0),('w',335,540,170,0,0),('d',110,580,310,-14,0),('a',250,655,390,8,0)]); p.out('velvet/corner2')
    p=Pad(1400,620); [ring(p,L,x,320,60,9,245,a0,a1) for x,a0,a1 in((160,150,390),(430,180,360),(700,170,370),(970,180,360),(1240,150,390),(300,20,160),(700,20,160),(1100,20,160))]; [p.put(S['g'],x,y,260,r,f,.2) for x,y,r,f in((330,170,-10,0),(1070,170,10,1),(560,500,160,0),(850,500,200,1))]
    bunch(p,S,[('k',70,340,260,30,0),('w',215,230,190,0,0),('d',250,370,290,40,0),('k',560,240,230,80,0),('k',850,240,230,190,1),('p',345,450,160,0,0),('a',430,330,320,-15,0),('w',1185,230,190,0,1),('p',1060,450,160,70,0),('d',1160,370,290,200,1),('k',1335,340,260,160,1),('a',965,330,320,25,1),('w',585,440,170,0,0),('w',820,445,165,50,0),('a',700,320,400,0,0)]); p.out('velvet/band',82)
    # หน้าซอง: พุ่มกุหลาบเต็มขอบบนและขอบล่าง เว้นกลางไว้ให้ชื่อกับกุหลาบดอกใหญ่
    r=np.random.default_rng(21); W,H=1200,680
    def heap(up,n,F):
        """F = (ดอก,x,y,กว้าง,หมุน) y นับจากขอบจอเข้ามา ภาพล่างกลับเฉพาะตำแหน่ง แสงบนดอกจึงยังมาจากด้านบน"""
        p=Pad(W,H); Y=(lambda y:y) if up else (lambda y:H-y); edge=lambda x:np.interp(x,*n)
        for z in range(2):
            for i in range(26): x=(i+.5)*W/26+r.uniform(-26,26); im,b=L[int(r.choice([0,0,1,1,2,3]))]; w=r.uniform(210,320)*(1-.15*z); a=(90 if up else -90)+r.uniform(-50,50); p.put(im,x,Y(edge(x)-70*z),w,a-b,False,.4)
        for x in (90,330,860,1110): p.put(S['g'],x,Y(edge(x)+40),r.uniform(220,280),(180 if up else 0)+r.uniform(-40,40),False,.25)
        for k,x,y,w,q in F: p.put(S[k],x,Y(y),w,q,False,.75)
        return p
    heap(1,([0,260,600,900,1200],[430,250,140,270,470]),[('k',30,330,230,10),('r',170,250,210,0),('p',300,215,170,0),('k',430,150,210,40),('d',600,90,240,-14),('r',760,150,220,0),('w',880,235,190,0),('k',1010,290,220,-30),('t',1170,390,230,0),('t',60,190,260,-20),('d',250,110,270,16),('c',440,50,240,10),('c',760,40,250,-40),('d',930,120,280,-24),('a',1110,210,350,10),('a',95,40,330,-16),('t',1130,30,260,40)]).out('velvet/top')
    heap(0,([0,260,600,900,1200],[480,300,170,250,420]),[('t',30,410,230,0),('k',160,320,220,30),('w',290,265,190,0),('r',420,190,220,0),('d',590,130,240,18),('k',740,165,220,-20),('p',880,215,175,0),('r',1010,260,220,0),('k',1160,330,240,20),('c',250,140,260,10),('t',420,70,250,-10),('c',780,60,250,40),('d',930,110,270,22),('t',1120,190,270,0),('a',85,225,350,-8),('a',1090,50,320,20),('d',130,20,280,-20),('a',600,20,270,0)]).out('velvet/low')
    p=Pad(860,860); ring(p,L,430,430,190,16,240); ring(p,L,430,430,150,9,200); p.out('velvet/leaves',80); p=Pad(1000,1000); p.put(S['a'],500,500,990,0,False,0); p.out('velvet/rose',84)
    # แผ่นรวมดอกสำหรับอุโมงค์กุหลาบในฉากเปิด ช่องละ 512
    p=Pad(1536,1024); [p.put(S[k],256+512*(i%3),256+512*(i//3),500,0,False,0) for i,k in enumerate('actrw')]; q=Pad(512,512); ring(q,L,256,256,0,15,250); p.a[512:1024,1024:1536]=q.a; p.out('velvet/roses',82)
    # กลีบเดี่ยวหกแบบ: รูปทรงกลีบกุหลาบ โคนอมเหลือง มีสันกลางและเส้นใยบาง ๆ
    P_=Pad(960,160); z=640; Y,X=np.mgrid[:z,:z].astype('f4'); u=(X-z/2)/(z*.44); v=1-(Y-z*.05)/(z*.90)
    for i in range(6):
        wv=np.clip(v,0,1)**.62*np.sqrt(np.clip(1-np.clip(v,0,1)**(4.5+i%3),0,1))*1.22*(.92+.06*np.sin(i*2.)); wob=1+.035*np.sin(v*9+i)+.03*np.sin(u*6+i*1.7); notch=.05*np.exp(-(u/.22)**2)*(i%2)
        m=np.clip((wv*wob-np.abs(u+.10*np.sin(v*3+i)))*60,0,1)*np.clip((1-notch-v)*60,0,1)*np.clip(v*60,0,1); m=cv2.GaussianBlur(m.astype('f4'),(0,0),2)
        uu=u/np.maximum(wv,.05); l=.50+.26*v-.30*uu*np.cos(i*1.1)*(.5+.5*v)-.22*np.abs(uu)**3+.16*np.exp(-((v-.80)/.16)**2)*np.cos(uu*2+i)+.02*np.sin(uu*46/(1+v)+3*np.sin(v*4)); l=np.clip(l,0,1)[...,None]
        D,M,H_=map(hx,(('#2a0309','#860c1f','#e2505c') if i!=1 else ('#8a3a44','#cf8088','#f0bcbc'))); c=np.where(l<.5,D+(M-D)*l*2,M+(H_-M)*(l*2-1)); c=c+(hx('#e9b98a')-c)*np.clip(1-v*4.5,0,1)[...,None]*.6
        P_.put(np.dstack([c,m*255]).astype('f4'),i*160+80,80,150,[-24,18,60,-70,140,200][i],False,0)
    P_.out('velvet/petals',88)
    # ของเดิมที่ปั้นไว้: เก็บก้านกับโบว์ของช่อ และตัวซองของขวัญ แล้ววางดอกจริงทับดอกเก่าให้มิด
    A=os.path.dirname(os.path.abspath(__file__))+'/../../frontend/public/studio/assets/velvet/'
    o=cv2.imread(A+'bouquet.webp',-1).astype('f4'); p=Pad(640,696); t=o.copy(); t[:430]=0; t[...,:3]*=t[...,3:]/255; p.a=t; ring(p,L,320,235,90,16,190); [p.put(S['g'],x,y,170,q,False,.25) for x,y,q in((130,150,-50),(510,150,50),(320,60,0))]
    bunch(p,S,[('k',190,300,170,0,0),('r',440,320,170,0,0),('w',225,150,150,0,0),('d',430,170,190,20,0),('p',320,110,140,0,0),('c',320,385,190,0,0),('w',455,250,130,0,0),('t',185,220,170,0,0),('d',235,350,170,-20,0),('a',325,245,260,0,0)]); p.out('velvet/bouquet',86)
    def over(n,f,q=82): # วางดอกจริงทับดอกที่ปั้นไว้
        o=cv2.imread(A+n+'.webp',-1).astype('f4'); o=o if o.shape[2]==4 else np.dstack([o,np.full(o.shape[:2],255.,'f4')]); o[...,:3]*=o[...,3:]/255; p=Pad(o.shape[1],o.shape[0]); p.a=o; f(p); p.out('velvet/'+n,q)
    def front(p):
        for m in (0,1): X=lambda x:900-x if m else x; ring(p,L,X(128),500,50,12,120); bunch(p,S,[('w',X(70),408,100,0,0),('r',X(232),560,120,0,0),('k',X(205),478,120,0,0),('d',X(84),566,150,0,0),('a',X(124),492,196,-12 if m else 10,0)])
    over('gift-front',front)
    def plate(p): ring(p,L,300,350,70,9,100,150,400); ring(p,L,470,350,60,8,100,140,400); bunch(p,S,[('w',205,352,74,0,0),('k',262,372,84,0,0),('w',500,368,78,0,0),('r',428,376,86,0,0),('d',470,335,84,0,0),('d',295,330,90,0,0),('p',540,350,60,0,0),('w',345,376,72,0,0),('r',585,362,84,0,0),('w',650,352,82,0,0),('d',612,330,86,0,0),('a',375,335,112,0,0)]); ring(p,L[:1],505,525,30,4,60); p.put(S['a'],505,520,104,0,False,.5)
    over('table',plate)
for t in ONLY or ['emerald','navy','mocha','meadow']: globals()[t](); print(t,flush=True)
