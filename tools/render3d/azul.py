"""ลายกระเบื้องเขียนครามขาว วาดเองด้วยเส้นโค้งสมมาตร: ออก out/b/az*.png"""
import numpy as np,cv2,math,random
from fresco import noise,lin
from PIL import Image,ImageDraw,ImageFilter
N=512; SS=2; n=N*SS
B='#1c4f9e'; BD='#123a7d'; BL='#6f9fd8'; YE='#f2b632'
def sym(draw,rot=4,mir=True):
    """วาดเสี้ยวเดียวแล้วหมุนสี่ด้าน"""
    o=Image.new('RGBA',(n,n),(0,0,0,0))
    for k in range(rot):
        a=Image.new('RGBA',(n,n),(0,0,0,0)); draw(ImageDraw.Draw(a)); 
        if mir: o.alpha_composite(a.transpose(Image.FLIP_LEFT_RIGHT).rotate(90*k)); 
        o.alpha_composite(a.rotate(90*k))
    return o
def leaf(d,x,y,a,L,w,c,vein='#eaf2fb'):
    P=[];Q=[]
    for i in range(25): t=i/24; r=w*math.sin(math.pi*t**.8)**.9; b=a+.35*t; px,py=x+math.cos(b)*L*t,y+math.sin(b)*L*t; P.append((px-math.sin(b)*r,py+math.cos(b)*r)); Q.append((px+math.sin(b)*r,py-math.cos(b)*r))
    d.polygon(P+Q[::-1],fill=c); d.line([((p[0]+q[0])/2,(p[1]+q[1])/2) for p,q in list(zip(P,Q))[2:20]],fill=vein,width=max(2,int(w*.16)))
def curl(d,x,y,a,L,tn,c,w):
    P=[];b=a
    for i in range(70): t=i/69; P.append((x,y)); b+=tn*(.2+2.2*t*t)/70*3; x+=math.cos(b)*L/70*(1.2-.7*t); y+=math.sin(b)*L/70*(1.2-.7*t)
    for i in range(69): d.line(P[i:i+2],fill=c,width=int(w*(1-.55*i/69)))
    d.ellipse([x-w*.8,y-w*.8,x+w*.8,y+w*.8],fill=c)
def glaze(im,seed,base='#fbfaf4',edge=True):
    """พื้นขาวนวล หมึกครามเข้มอ่อนไม่เท่ากันแบบสีน้ำ"""
    a=np.asarray(im.resize((N,N),Image.LANCZOS)).astype('f4')/255; w=noise(N,N,90,seed,5)[...,None]; bg=lin(base)*(1-.05*noise(N,N,120,seed+3,4)[...,None]); al=a[...,3:]*(.70+.42*w).clip(0,1); o=bg*(1-al)+a[...,:3]*(.82+.35*w)*al
    if edge: Y,X=np.mgrid[:N,:N]; e=np.minimum(np.minimum(X,N-1-X),np.minimum(Y,N-1-Y)); k=np.clip(e/5,0,1)[...,None]; o=o*(.72+.28*k)
    return np.clip(o,0,1)
c=n/2
def pA(d): # ดอกไม้กลางแผ่น ใบสี่ทิศ มุมเป็นเสี้ยวดอก
    leaf(d,c,c-n*.10,-math.pi/2-.16,n*.30,n*.060,B); curl(d,c+n*.03,c-n*.14,-.9,n*.34,-1.0,B,n*.018); leaf(d,c+n*.10,c-n*.20,-.75,n*.18,n*.032,BL)
    for k in range(3): r=n*(.16+.035*k); d.arc([n-r,-r,n+r,r],90,180,fill=B if k!=1 else BL,width=int(n*.012))
    leaf(d,n*.985,n*.015,math.pi*.75,n*.20,n*.05,BD); d.ellipse([c-n*.055,c-n*.055,c+n*.055,c+n*.055],fill=YE); 
def pB(d): # ตาหมากรุกลายดาว
    d.polygon([(c,n*.06),(c+n*.12,c-n*.12),(c,c)],fill=B); d.polygon([(n*.94,n*.06),(c+n*.12,c-n*.12),(c+n*.20,n*.20)],fill=BL); curl(d,n*.70,n*.05,1.2,n*.25,1.1,B,n*.014); d.ellipse([n*.90,n*.0,n*1.0,n*.10],fill=YE)
def pC(d): # ขอบใบเลื้อย
    curl(d,0,c,-.55,n*.62,.9,B,n*.022); curl(d,n*.10,c+n*.02,.7,n*.42,-1.0,B,n*.018); leaf(d,n*.30,n*.34,-1.1,n*.20,n*.045,BL); leaf(d,n*.42,n*.62,.8,n*.20,n*.042,B)
fl=lambda im:np.asarray(im)
A=glaze(sym(pA),1); Bt=glaze(sym(pB),2)
wr=lambda f,a:cv2.imwrite('out/b/'+f,(np.clip(a,0,1)[...,::-1]*255).astype('u1'))
def border(seed):
    im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im)
    for q in(.045,.955): d.rectangle([0,n*q-n*.022,n,n*q+n*.022],fill=B)
    for q in(.10,.90): d.rectangle([0,n*q-n*.006,n,n*q+n*.006],fill=BL)
    P=[(n*i/80,c+math.sin(i/80*6.2832)*n*.15) for i in range(81)]
    d.line(P,fill=B,width=int(n*.024),joint='curve')
    for x,y,a,L,w,cc in((.25,.63,-1.4,.24,.055,B),(.25,.66,1.9,.13,.04,BL),(.75,.37,1.75,.24,.055,B),(.75,.34,-1.2,.13,.04,BL),(.04,.45,-.9,.18,.035,BL),(.52,.55,.9,.18,.035,BL)): leaf(d,n*x,n*y,a,n*L,n*w,cc)
    for x,y in((.25,.36),(.75,.64)):
        for k in range(6): a=k/6*6.2832; d.ellipse([n*x+math.cos(a)*n*.05-n*.034,n*y+math.sin(a)*n*.05-n*.034,n*x+math.cos(a)*n*.05+n*.034,n*y+math.sin(a)*n*.05+n*.034],fill=B)
        d.ellipse([n*x-n*.03,n*y-n*.03,n*x+n*.03,n*y+n*.03],fill=YE)
    return glaze(im,seed)
C=border(3); K=glaze(sym(pA),7)
def cornerT():
    im=Image.new('RGBA',(n,n),(0,0,0,0)); d=ImageDraw.Draw(im)
    for q in(.045,.955): d.rectangle([n*q-n*.022,0,n*q+n*.022,n],fill=B); d.rectangle([0,n*q-n*.022,n,n*q+n*.022],fill=B)
    im.alpha_composite(sym(lambda d:(leaf(d,c,c,-math.pi/2-.16,n*.36,n*.07,B),leaf(d,c+n*.05,c-n*.05,-math.pi/4-.16,n*.40,n*.05,BL),d.ellipse([c-n*.07,c-n*.07,c+n*.07,c+n*.07],fill=YE)))); return glaze(im,9)
Q=cornerT(); wr('azA.png',A); wr('azB.png',Bt); wr('azC.png',C); wr('azQ.png',Q)
wr('azfloor.png',np.vstack([np.hstack([A,Bt]),np.hstack([Bt,A])])); wr('azpot.png',np.vstack([np.hstack([A,C]),np.hstack([C[::-1],A])]))
# ผนังซองทั้งแผ่น 6x13: ขอบเลื้อย มุม ดอก กลางขาวเขียนพวงเลมอน
T=256; r=lambda a:cv2.resize(a,(T,T),interpolation=cv2.INTER_AREA); C_,Q_,A_=r(C),r(Q),r(A); wv=[r(glaze(Image.new('RGBA',(n,n),(0,0,0,0)),s)) for s in range(6)]; G=np.zeros((13*T,6*T,3),'f4')
for j in range(13):
    for i in range(6):
        e=(i in(0,5)),(j in(0,12)); t=Q_ if all(e) else np.rot90(C_) if i==0 else np.rot90(C_,3) if i==5 else C_ if j==0 else C_[::-1] if j==12 else wv[(i*5+j*3)%6]; G[j*T:(j+1)*T,i*T:(i+1)*T]=t
wr('azwall0.png',G)
