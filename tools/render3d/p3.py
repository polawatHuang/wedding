"""ชิ้นส่วนของสามธีมกระดาษ: ตราครั่งสีฟ้า (seal) คืนแกตส์บี (gatsby) ไวน์แดงกระดาษฉีก (velvet)
ใช้: p3.py <ชิ้น> [low]  ออกที่ out/f/p3/"""
import sys; ARG=sys.argv[1:]; sys.argv=['x','x']
import glib as GL
from glib import *
from kit7 import flower,ball,nz2
W=ARG[0]; LOW='low' in ARG; q=.4 if LOW else 1.; D='out/f/p3/'; LK='AgX - Medium High Contrast'; rd=random.Random(7)
def top(name,w,h,wid,s=40,ex=.25,cx=0,cy=0,key=(-6,7,12),k=1.,film=True,warm=(1,.95,.88),amb=.6,tilt=0):
    world((.96,.97,1),amb*k); area(key,(cx,cy,0),3,1500*k,warm); area((9,-6,8),(cx,cy,0),6,500*k,(.92,.95,1))
    s_=setup(int(w*q),int(h*q),max(10,int(s*(.4 if LOW else 1))),film=film,exposure=ex,look=LK); s_.render.threads_mode='FIXED'; s_.render.threads=4; cam((cx,cy-tilt,30),(cx,cy,0),ortho=wid if w>=h else wid*h/w); 
    if not film: s_.render.image_settings.color_mode='RGB'
    render(D+name+'.png')
BL=dict(r=(('#22395c','#5b7ca9','#b4c8e2'),('#6f8fb8','#a9c1de','#e9f1fa'),('#cfd2d2','#f7f5ef','#ffffff'),('#16284a','#36557f','#7d9cc4')),l=(('#4c6780','#a7bccd'),('#5e7a86','#b8cacd'),('#7f97ab','#d3dfe8')),b='#4f6f9c')
WN=dict(r=(('#1a0003','#7a0318','#c01230'),('#120002','#4e0210','#8a0a22'),('#d9bd9c','#f8ecd9','#fffaf1'),('#2a0208','#8a0c22','#c8283f')),l=(('#17301c','#4f7446'),('#24452a','#7a9a64'),('#2c3a22','#6b7f4c')),b='#4a0610')
GT=dict(r=(('#d6c7a4','#f7efdc','#ffffff'),('#a77b32','#d9b262','#f8e2a8'),('#e2dccb','#fbf8ef','#ffffff'),('#0c3a2b','#1f6249','#63a586')),l=(('#0f4030','#4d8a6c'),('#8a6a2c','#dcb96c'),('#1b5140','#7fae93')),b='#d8b25e')
# ชุดสีของสามธีมถัดมา: มุก (r) ใบไม้ร่วง (f) สวนซุ้มโค้ง (i)
RS=dict(r=(('#b98078','#e9bdb2','#fbe6de'),('#cfae9f','#f3dccf','#fff3ea'),('#ddd2c4','#f9f2e8','#ffffff'),('#a86d68','#d99f97','#f3cfc6')),l=(('#53664a','#8fa37e'),('#667a5c','#a9b898'),('#7b8468','#b9bfa0')),b='#e6c3b4')
FL=dict(r=(('#a85f3a','#e2a27a','#f8d9bd'),('#5e1f0e','#a54723','#d67c4e'),('#cdb79a','#f2e2ca','#fff7ea'),('#3f150c','#7a2c18','#b2532f')),l=(('#4d4420','#8f8048'),('#5f6b4c','#a3ab86'),('#6e2f12','#bb6530')),b='#8a3416')
IV=dict(r=(('#cfd0c0','#f6f4e8','#ffffff'),('#d8d2bb','#f9f3df','#fffef6'),('#c3c9b6','#eef0e2','#ffffff'),('#d9d4c2','#fbf7ea','#ffffff')),l=(('#0f2a1a','#355c3c'),('#1a3a24','#4a7350'),('#12301f','#3d6446')),b='#dfe6cf')
# ชุดสีของสิบเอ็ดธีม (p9): มรกต (e) ล็อกเก็ตไวน์ (l) มอคค่า (m) กรมท่า (n)
EM=dict(r=(('#cfcdb8','#f7f4e6','#ffffff'),('#02120c','#0a3324','#1f6148'),('#d6d2bd','#faf6e8','#ffffff'),('#03170f','#0f3d2b','#2a7558')),l=(('#04140c','#143a28'),('#0a2016','#24523a'),('#06180f','#1b4530')),b='#d9d2ae')
LK_=dict(r=(('#170005','#6a0a1f','#a81d35'),('#100003','#470714','#7f1226'),('#22020a','#7d1128','#bb2b43'),('#140004','#58091a','#951a2f')),l=(('#1c0a0a','#4a1f1f'),('#23100c','#5a2b22'),('#170707','#3d1818')),b='#e9dccb')
MO=dict(r=(('#7d5c55','#bd9a8f','#ecd8cd'),('#4c3128','#8a6354','#bf9a88'),('#cfc2b2','#f4ebde','#ffffff'),('#6b4a48','#a67f7a','#d8b8b0')),l=(('#4a4334','#8a8068'),('#5c4a36','#a08a6c'),('#6b6250','#a59c84')),b='#c9a24e')
NV=dict(r=(('#050b1c','#152a55','#38558f'),('#d3d3cf','#f8f6ef','#ffffff'),('#cfd2d2','#f7f5ef','#ffffff'),('#04091a','#0f2146','#2b477d')),l=(('#22303a','#5d7480'),('#1a2836','#4a6276'),('#3a4a50','#7f949a')),b='#c9a24e')
def kit(P,n=40):
    R=[bake(rose('r%d'%i,(deep if (P is WN and i!=2) or P is LK_ or (P in(EM,NV) and i in((1,3) if P is EM else (0,3))) else (lambda m:m))(petalmat('m%d'%i,*c)),i+2,openness=[1,.92,1.08,.8][i],n=n if not LOW else 24,nu=13,nv=13)) for i,c in enumerate(P['r'])]
    L=[bake(sprig('s%d'%i,leafmat('l%d'%(i%3),*P['l'][i%3]),i+4,n=8,size=.46)) for i in range(6)]
    return R,L
def deep(m,sat=1.0,val=.34):
    n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; src=p.inputs['Base Color'].links[0].from_socket; h=n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; l.new(src,h.inputs['Color']); l.new(h.outputs[0],p.inputs['Base Color']); p.inputs['Sheen Weight'].default_value=0; p.inputs['Specular IOR Level'].default_value=.25
    for x in n:
        if x.type=='BSDF_TRANSLUCENT': l.new(h.outputs[0],x.inputs[0])
        if x.type=='MIX_SHADER': x.inputs[0].default_value=.12
    return m
def orient(o,v): o.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler(); return o
def anem(P):
    m=petalmat('an','#c9ced6','#f7f6f2','#ffffff'); c=mat('anc',lin('#1a2233'),.6); a=flower(m,8,.62,.30,.30,3); dk=ball(c,.13,.13,.10,12); dot=ball(c,.022,.022,.022,6); return a,dk,dot
def put_anem(A,p,s,f):
    a,dk,dot=A; e=bpy.data.objects.new('a',None); bpy.context.collection.objects.link(e); O=[put(a,(0,0,0),1),put(dk,(0,0,.10),1)]
    for i in range(26): t=i*2.4; r=.17+.07*((i*7)%5)/5; O.append(put(dot,(r*math.cos(t),r*math.sin(t),.13),1))
    for o in O: o.parent=e
    e.location=p; e.scale=(s,)*3; orient(e,f)
def clump(x,y,r,n,lf,R,L,big=None,sc=(.30,.50),dirs=None,an=None,ber=None,wt=None):
    """ช่อพูนบนระนาบ: ใบแผ่ออกก่อน แล้วดอกซ้อน ดอกใหญ่อยู่กลาง"""
    for i in range(lf):
        a=rd.choice(dirs)+rd.uniform(-.45,.45) if dirs else i/lf*6.283+rd.uniform(-.3,.3); v=Vector((math.cos(a),math.sin(a),0)); o=put(rd.choice(L),Vector((x,y,rd.uniform(0,.15)))+v*r*rd.uniform(.25,.6),r*rd.uniform(.46,.72)); o.rotation_euler=(rd.uniform(-.3,.3),-rd.uniform(.05,.3),a)
    if ber:
        for i in range(lf):
            a=(rd.choice(dirs) if dirs else rd.uniform(0,6.28))+rd.uniform(-.5,.5); d=r*rd.uniform(1.0,1.45)
            for k in range(3): put(ber,(x+math.cos(a+k*.13)*(d+k*.09*r),y+math.sin(a+k*.13)*(d-k*.05*r),.22+.05*k),r*rd.uniform(.045,.075))
    for i in range(n):
        t=(i/n)**.55; a=i*2.39996+.6; s=(big or r*.62)*.92 if i==0 else r*rd.uniform(*sc)*(1.15-.4*t); v=Vector((math.cos(a)*t,math.sin(a)*t,0)); p=Vector((x,y,0))+v*r*.86+Vector((0,0,.42*r*(1-t*t)+.12+(.25*r if i==0 else 0))); f=Vector((0,0,1))+v*.7
        if an and i in an[1]: put_anem(an[0],p+Vector((0,0,.12)),s*1.15,f); continue
        o=put(R[(wt or [0,2,1,2,3,0,2,1])[i%8]],p,s); orient(o,f); 
PK=dict(b=BL,w=WN,g=GT,r=RS,f=FL,i=IV,e=EM,l=LK_,m=MO,n=NV); P=lambda: PK[W[0]]
if W[1:]=='_corner':
    clear(); p=P(); R,L=kit(p); A=anem(p) if p in(BL,NV) else None; B=ball(mat('be',lin(p['b']),.25,Coat_Weight=.6)); 
    clump(1.5,1.5,2.0,11,20,R,L,1.45,ber=B,an=(A,(2,)) if A else None,dirs=[2.6,3.3,3.9,4.5,5.2]); clump(3.9,-.9,1.15,6,10,R,L,ber=B,dirs=[3.6,4.3,4.9]); clump(-1.1,4.0,1.15,6,10,R,L,ber=B,dirs=[2.8,3.4,4.0])
    top(W,1000,1000,9.4,cx=.4,cy=.7,ex=.35)
if W[1:]=='_posy':
    clear(); p=P(); R,L=kit(p); A=anem(p) if p in(BL,NV) else None; B=ball(mat('be',lin(p['b']),.25,Coat_Weight=.6)); clump(0,0,2.1,16,26,R,L,1.25,ber=B,an=(A,(2,7)) if A else None); top(W,900,900,8.6,ex=.35)
if W[1:]=='_band':
    clear(); p=P(); R,L=kit(p); B=ball(mat('be',lin(p['b']),.25,Coat_Weight=.6)); A=anem(p) if p in(BL,NV) else None
    for i,x in enumerate((-6.6,-4.5,-2.4,-.2,2.2,4.4,6.6)): r=[1.75,1.25,1.05,1.75,1.1,1.3,1.8][i]; clump(x,[.15,-.25,-.35,.1,-.4,-.2,.2][i],r,[10,6,5,11,5,7,10][i],12,R,L,r*.80,ber=B,dirs=[.4,1.2,1.9,2.7,3.6,5.9],an=(A,(1,)) if A and i%2 else None,wt=[[0,2,1,2,3,0,2,1],[2,0,3,2,1,2,0,2]][i%2])
    top(W,1400,620,14.6,ex=.35,cy=.15)
if W[1:]=='_bouquet':
    clear(); p=P(); R,L=kit(p); B=ball(mat('be',lin(p['b']),.25,Coat_Weight=.6)); A=anem(p) if p in(BL,NV) else None; st=mat('stm',lin('#46603c'),.6); rb=satinm('rb','#f7efe2' if p is WN else '#dfe8f3',.3)
    for i in range(26): a=rd.uniform(-1,1); tube([(a*.9,-.2,-.6),(a*.26,-2.3,-.3),(a*.62,-4.7+rd.uniform(-.3,.3),-.3+rd.uniform(-.3,.3))],[.05,.045,.05],st,7)
    clump(0,.6,2.35,24,30,R,L,1.05,ber=B,an=(A,(3,9)) if A else None,dirs=[.1,.6,1.1,1.57,2.1,2.6,3.05],sc=(.26,.42)); GL.lin=lin
    from sala import turned
    o=turned(0,0,0,[(.44,-.62),(.40,-.3),(.36,0),(.40,.3),(.44,.62)],rb,48); o.rotation_euler=(-math.pi/2,0,0); o.location=(0,-2.35,-.3)
    b=bow(rb,s=.46); b.location=(0,-2.3,.15); top(W,1080,1200,10.6,ex=.35,cy=-.25)
if W=='wax':
    clear(); N=300 if LOW else 760; X,Y=np.meshgrid(np.linspace(-1.35,1.35,N),np.linspace(-1.35,1.35,N)); r=np.hypot(X,Y); a=np.arctan2(Y,X); Re=1.14+.045*np.sin(3*a+1)+.035*np.sin(5*a+.4)+.02*np.sin(9*a+2.1)
    t=np.clip((Re-r)/.30,0,1); Z=.30*np.sqrt(np.clip(1-(1-t)**2,0,1)); sm=lambda x:x*x*(3-2*x); inn=sm(np.clip((.86-r)/.07,0,1)); Z=Z*(1-inn)+inn*.17; Z+=.035*np.exp(-((r-.95)/.05)**2)+.02*nz2(X,Y,.8,3)*(1-inn)
    M=np.zeros((N,N),'f4'); s=N/2.7; c=lambda x,y:(int((x+1.35)*s),int((y+1.35)*s)); cv2.circle(M,c(0,0),int(.755*s),1,max(2,int(.018*s)),cv2.LINE_AA)
    for sg in(-1,1):
        for k in range(9):
            th=-math.pi/2+sg*(.16+k*.135); cx,cy=.55*math.cos(th),.55*math.sin(th)
            for o_ in(-1,1): an=th+sg*math.pi/2-o_*.62; L_=.135-.006*k; ex,ey=cx+L_*.5*math.cos(an),cy+L_*.5*math.sin(an); cv2.ellipse(M,c(ex,ey),(int(L_*.55*s),int(L_*.19*s)),math.degrees(an),0,360,1,-1,cv2.LINE_AA)
        cv2.ellipse(M,c(0,0),(int(.55*s),)*2,0,-90,-90+sg*80,1,max(1,int(.012*s)),cv2.LINE_AA)
    M=cv2.GaussianBlur(M,(0,0),N*.0022); Z+=M*.05; m=mat('wx',lin('#486a92'),.30,sss=.08,Coat_Weight=.35); m.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.18; grid('wx',X,Y,Z,m,keep=r<Re*.999); top('wax',800,800,2.75,ex=.1,key=(-5,6,6),k=.42,amb=.7)
if W=='satin':
    clear(); n=420 if LOW else 900; X,Y=np.meshgrid(np.linspace(-5,5,n),np.linspace(-9,9,int(n*1.8))); w1=1.1*nz2(X,Y,9,2,2); w2=.8*nz2(X,Y,8,9,2)
    u=X*.80+Y*.34+w1+.035*(Y+9)*X*.35; F=lambda p,k:np.abs(np.sin(p))**k
    Z=1.15*F(u*.62+.3,1.7)+.62*F(u*1.13+1.1+w2*.6,1.5)*(.45+.55*np.sin(Y*.22+1)**2)+.26*F(u*2.05+w2*1.5,1.3)*np.clip(.5+.7*np.sin(Y*.35+X*.4),0,1)+.05*np.sin(u*5.2+w2*4)*np.clip(np.sin(Y*.5+u),0,1)
    m=satinm('st','#c9c9c9',.30,.25); grid('st',X,Y,Z,m); top('satin',1000,1800,10,s=32,ex=.0,film=False,key=(-11,5,5),k=.95,amb=.16)
if W=='bow':
    clear(); m=satinm('bt','#d8d8d8',.42,.3); O=[loop(m,-1,1.9,1.75,seed=1,droop=0),loop(m,1,1.9,1.75,seed=2.3,droop=0)]
    n=28; X=np.zeros((n,n));Y=X.copy();Z=X.copy()
    for i in range(n):
        for j in range(n): a=i/(n-1)*math.pi-math.pi/2; v=j/(n-1)*2-1; qq=math.sqrt(max(0,1-abs(v)**3.2)); X[i,j]=.36*math.sin(a)*(.8+.2*abs(v)); Y[i,j]=v*.42; Z[i,j]=.36+.44*math.cos(a)**.6*(.55+.45*qq)+.03*math.cos(v*9+a)
    grid('kn',X,Y,Z,m); top('bow',640,400,5.2,ex=.35,cy=.0,cx=0,k=.8)
if W=='ribbon':
    clear(); m=satinm('bt','#dcdcdc',.34,.3); bow(m,s=1.); top('ribbon',900,900,8.4,ex=.3,cy=-1.0,k=.8)
if W=='pearls':
    clear(); m=mat('pl',lin('#f3ece2'),.16,sss=.25,Coat_Weight=1,sheen=.3); b=ball(m,seg=32)
    def strand(P,r,jit=0):
        P=np.array(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=int(d[-1]/(2*r*1.01))
        for t in np.linspace(0,d[-1],n): put(b,[float(np.interp(t,d,P[:,k])) for k in range(3)],r)
    x=np.linspace(-7.6,7.6,200); g=np.exp(-((x-1.4)/1.3)**2); strand(np.c_[x,1.55-.9*np.sin((x+7.6)/15.2*math.pi)+.1*np.sin(x),0*x+.3],.255); strand(np.c_[x,1.0-1.6*np.sin((x+7.6)/15.2*math.pi)**1.3+.55*g,0*x+.1],.165)
    t=np.linspace(.9,2*math.pi+.6,120); strand(np.c_[1.4+1.02*np.cos(t+1.4),-1.15+1.05*np.sin(t+1.4),.3+.12*np.sin(2*t)],.255); t=np.linspace(0,2*math.pi,100); strand(np.c_[1.0+.62*np.cos(t),-.95+.95*np.sin(t),.1*np.cos(t)+.2],.165)
    top('pearls',1400,480,14.4,ex=-.1,cy=-.15,k=.8,key=(-6,9,6),amb=.3)
if W=='doors':
    clear(); H=19.5; m=mat('lac',lin('#0b3d2d'),.22,Coat_Weight=.8); g=mat('gd',lin('#d9ab56'),.24,Metallic=1); dk=mat('dk',lin('#062a1e'),.35,Coat_Weight=.4)
    def pl(Pt,z,mm,th=.09):
        Pt=list(Pt); ar=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(Pt,Pt[1:]+Pt[:1])); Pt=Pt if ar>0 else Pt[::-1]
        o=mesh('p',np.array([(x,y,z) for x,y in Pt]),np.arange(len(Pt)),np.array([len(Pt)]),smooth=False); o.data.materials.append(mm); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=1; b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=2; return o
    def line(Pt,w,z=.05,mm=None):
        for (x0,y0),(x1,y1) in zip(Pt,Pt[1:]):
            d=np.array([x1-x0,y1-y0]); L=np.linalg.norm(d); d/=L; n_=np.array([-d[1],d[0]])*w/2; e=d*w*.45; a=np.array([x0,y0])-e; b=np.array([x1,y1])+e; pl([tuple(a-n_),tuple(b-n_),tuple(b+n_),tuple(a+n_)],z,mm or g)
    pl([(-5,-10),(5,-10),(5,10),(-5,10)],-.1,m,.12); cy=.68
    for sg in(-1,1):
        f=lambda P_:[(sg*x,y) for x,y in P_][::sg]
        for dx,w in((.12,.05),(.28,.10)): line(f([(4.42-dx*1.6,-9.2+dx*1.6),(4.42-dx*1.6,9.2-dx*1.6),(.10+dx*.7,9.2-dx*1.6),(.10+dx*.7,-9.2+dx*1.6),(4.42-dx*1.6,-9.2+dx*1.6)]),w)
        # พัดรัศมีจากกลางประตู
        for k in range(15):
            a=math.pi/2-(k+.5)/15*math.pi; r1=[3.6,3.05][k%2]*(1 if abs(a)<1.2 else 1); x0,y0=1.62*math.cos(a),1.62*math.sin(a); x1,y1=r1*math.cos(a),r1*math.sin(a); wd=.10; n_=(-math.sin(a),math.cos(a)); pl(f([(max(.2,x0)-n_[0]*wd*.35,cy+y0-n_[1]*wd*.35),(max(.2,x1)-n_[0]*wd*1.7,cy+y1-n_[1]*wd*1.7),(max(.2,x1)+n_[0]*wd*1.7,cy+y1+n_[1]*wd*1.7),(max(.2,x0)+n_[0]*wd*.35,cy+y0+n_[1]*wd*.35)]),.02,g if k%2==0 else dk,.07)
        for R_,w in((1.55,.12),(1.30,.05)): line(f([(max(.06,R_*math.cos(a)),cy+R_*math.sin(a)) for a in np.linspace(-math.pi/2+.03,math.pi/2-.03,40)]),w,.06)
        # ขั้นบันไดบนล่าง
        for s2 in(-1,1):
            for k in range(6): h=3.1-.42*k; x=.62+k*.60; pl(f([(x-.17,s2*8.55),(x+.17,s2*8.55),(x+.17,s2*(8.55-h)),(x,s2*(8.55-h-.28)),(x-.17,s2*(8.55-h))][::s2]),.02,g if k%2==0 else dk,.08)
            for k in range(3): line(f([(.5,s2*(4.95-k*.22)),(1.6+k*.1,s2*(4.95-k*.22)),(3.75,s2*(6.35-k*.22))]),.05)
        line(f([(.055,-9.9),(.055,9.9)]),.05,.03)
    top('doors',1080,2340,9,ex=.2,film=False,key=(-7,9,9),k=.9,amb=.5,s=48)
if W[1:] in('_gb','_gf'):
    clear(); c,li,ac={'b':('#7d9bbf','#f3efe6','#4d739f'),'w':('#5c1020','#efe0cb','#e7d3b8'),'g':('#0d4433','#d9ab56','#d9ab56'),'r':('#efe2d6','#f8efe6','#d9b09f'),'f':('#a5512e','#f3e4cf','#d9b06a'),'i':('#1c4633','#f7f3e4','#dfe6cf'),'p':('#cfcfcf','#efefef','#dcdcdc')}[W[0]]; pm=paper('pp',c,.7,.45,30,.12); lm=goldm('gl',li,.3) if W[0]=='g' else satinm('ll',li,.4); 
    def pl(Pt,z,mm,th=.05): o=mesh('p',np.array([(x,y,z) for x,y in Pt]),np.arange(len(Pt)),np.array([len(Pt)]),smooth=False); o.data.materials.append(mm); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=3; return o
    HW=4.58
    if W[2:]=='gb':
        T=1.35
        pl([(-HW,-5.7),(HW,-5.7),(HW,.7),(-HW,.7)],0,pm); 
        ap=[(-HW,.7),(HW,.7),(.45,5.55),(0,5.75),(-.45,5.55)] if W[0]!='g' else [(-HW,.7),(HW,.7),(HW,1.9),(HW-1.1,1.9),(HW-1.1,3.1),(HW-2.2,3.1),(HW-2.2,4.3),(1.2,4.3),(1.2,5.5),(-1.2,5.5),(-1.2,4.3),(-HW+2.2,4.3),(-HW+2.2,3.1),(-HW+1.1,3.1),(-HW+1.1,1.9),(-HW,1.9)]
        pl(ap,0,pm); k=.93; pl([(x*k,(y-.7)*k+.78) for x,y in ap],.06,lm); pl([(-HW*k,-5.45),(HW*k,-5.45),(HW*k,.62),(-HW*k,.62)],.06,lm); 
        if W[0]=='b':
            R,L=kit(BL); 
            for sg in(-1,1): clump(sg*1.6,1.75,.8,4,7,R,L)
            clump(0,2.2,1.05,6,9,R,L)
        top(W,900,1071,10,ex=.25,cy=0)
    else:
        n=60; xs=np.linspace(-HW,HW,n); yt=(2.7-2.9*(1-np.abs(xs)/HW)) if W[0]!='g' else 2.7-2.6*(1-(np.abs(xs)/HW)**2.2); pl([(-HW,-3.3),(HW,-3.3)]+[(float(x),float(y)) for x,y in zip(xs[::-1],yt[::-1])],0,pm,.08)
        if W[0]=='g':
            b=ball(mat('pl',lin('#f3ece2'),.16,sss=.25,Coat_Weight=1),seg=24)
            for i in range(52): t=-1+2*i/51; put(b,(t*HW,2.7-2.6*(1-abs(t)**2.2),.12),.105)
            g=goldm('gd','#d9ab56',.24)
            for i in range(11): a=math.pi*(.5+(i-5)*.095); pl([(0.08*math.cos(a),-1.5+.08*math.sin(a)),(1.5*math.cos(a-.05),-1.5+1.5*math.sin(a-.05)),(1.62*math.cos(a),-1.5+1.62*math.sin(a)),(1.5*math.cos(a+.05),-1.5+1.5*math.sin(a+.05))],.08,g)
            put(b,(0,-1.5,.15),.26)
        else:
            tube([(float(x),float(y)-.10,.07) for x,y in zip(xs,yt)],[.022]*n,goldm('gd','#d9b06a' if W[0]=='w' else '#dfe6ee',.25),6); R,L=kit(P()) if W[0]!='p' else (0,0)  # p = ซองเปล่าสีกลาง เอาไปย้อมสีกับแปะดอกไม้ใน p9pack.py
            for sg in(-1,1) if W[0]!='p' else (): clump(sg*4.0,-2.6,1.15,8,12,R,L,1.0,dirs=[1.57-sg*1.1,1.57,1.57+sg*.9]); clump(sg*2.7,-3.05,.7,4,6,R,L)
        top(W,1040,750,10.4,ex=.25,cy=-.25)
if W[1:]=='_pet':
    clear(); C=P()
    for i in range(6):
        c=C['r'][[0,2,1,2,3,1][i] if W[0]=='b' else [0,2,3,0,1,3][i]]; V,Cc,sh=__import__('kit7').leafgrid(1.0,.42+.05*(i%2),1.25,.62,.22,.18,nv=15,nu=11,wav=.01,ph=i); S=__import__('kit7').Soup(); S.add(V,__import__('kit7').gridfaces(*sh),.25+.7*V[:,0]); o=S.done((deep if C is WN and i!=1 else (lambda m:m))(petalmat('p%d'%i,*c))); o.location=(-6+i*2.4-.2,-.05,0); o.scale=(1.75,1.75,1.75); o.rotation_euler=(.2,.1,.4+i*.9); 
        P0=np.array([v.co for v in o.data.vertices]).mean(0)*1.75; r=Matrix.Rotation(.4+i*.9,3,'Z')@Vector(P0); o.location=(-6+i*2.4-r.x,-r.y,0)
    top(W,480,80,14.4,ex=.35)

if W=='ball':
    clear(); m=mat('pl',lin('#ecc9b8'),.17,sss=.3,Coat_Weight=1,sheen=.3); put(ball(m,seg=64),(0,0,0),1); top('ball',240,240,2.06,ex=-.05,k=.8,key=(-6,9,6),amb=.45)
if W in('drape','rope'):
    clear(); b=ball(mat('pl',lin('#e9c2b0'),.17,sss=.3,Coat_Weight=1,sheen=.3),seg=32)
    def strand(P,r):
        P=np.array(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
        for t in np.linspace(0,d[-1],int(d[-1]/(2*r*1.01))): put(b,[float(np.interp(t,d,P[:,k])) for k in range(3)],r)
    if W=='drape':
        x=np.linspace(-5,5.4,200); u=(x+5)/10.4; strand(np.c_[x,4.9-7.2*u-1.7*np.sin(u*math.pi),.1+0*x],.27); strand(np.c_[x,5.1-5.6*u-.9*np.sin(u*math.pi),.3+0*x],.18); top(W,900,900,10,ex=-.05,k=.8,key=(-6,9,6),amb=.45)
    else:
        y=np.linspace(-10.2,10.2,400); strand(np.c_[-.2+1.15*np.sin(y*.62+.6)+.35*np.sin(y*1.3),y,.2+0*y],.27); top(W,420,2000,4.2,ex=-.05,k=.8,key=(-6,9,6),amb=.45)
if W in('shell_in','shell_out'):
    # หอยเชลล์: ร่องแผ่จากขั้วล่าง ขอบหยักตามร่อง
    clear(); n=260 if LOW else 700; A,T=np.meshgrid(np.linspace(-1.12,1.12,n),np.linspace(0,1,n)); rib=np.cos(A/1.12*math.pi*8.5)*.5+.5; R_=(4.2*(1-.13*np.abs(A/1.12)**2.4)+.16*rib)*T**.92; X=R_*np.sin(A); Y=R_*np.cos(A)-2.1
    dome=1.25*np.sin(np.clip(T,0,1)**.8*math.pi*.93)**.8*np.cos(A*.98)**.5; g=.17*T**.8*(rib-.5)+.03*np.sin(T*46+rib)*T
    inn=W=='shell_in'; Z=(-dome*.8+g*.8) if inn else dome+g
    m=mat('sh',lin('#f1d3c6' if inn else '#e6b9a8'),.22 if inn else .42,sss=.25,Coat_Weight=.8 if inn else .3,sheen=.3); grid('sh',X,Y,Z,m)
    for sg in(-1,1): o=put(ball(m,.62,.34,.18,24),(0,0,0),1); o.location=(sg*.52,-2.02,.05); o.rotation_euler=(0,0,sg*.35)
    top(W,900,800,9.2,ex=.05,k=.8,key=(-6,8,7),amb=.45)
