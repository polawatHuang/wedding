"""ธีมสวนในม่านหมอก: forestt.py hero [low]"""
import sys; ARG=sys.argv[1:]
from kit7 import *
from vinet import comp
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/forest/'; FOG='#d3e2cf'; N_,F_=9,58
def fogp(n,c,k=1.):
    m=petalmat(n,*c); o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,N_,F_,lin(FOG),k); return m
def mats():
    M=dict(moss=fmat('ms','#3c5a26',N_,F_,FOG,1,'#86a24a',sc=1.6,bump=.12),rock=fmat('rk','#4e5548',N_,F_,FOG,1,'#8f9a80',sc=1.3,bump=.2),bark=fmat('bk','#4a3b2c',N_,F_,FOG,1,'#7f7a55',sc=2.2,bump=.25),leaf=fogp('lf',('#1f3d22','#4d7a36','#a6c266')),leaf2=fogp('lf2',('#2a4d33','#6b9a58','#c3d79a')),fern=fogp('fn',('#234a24','#5f9440','#bcd77c')),vine=fogp('vn',('#2b4a28','#6a8f45','#b6cb7c')))
    M['orc']=[petalmat('o%d'%i,*c) for i,c in enumerate((('#7a1f4d','#c65a8e','#f7c5dc'),('#a63a6d','#efa3c4','#fff0f5'),('#e8dcc2','#fffaf0','#ffffff')))]; M['core']=mat('oc',lin('#f0b93a'),.4); M['stem']=mat('st',lin('#5d7a3c'),.6); return M
def fern(m,seed,n=9,L=1.):
    """กอเฟิร์น ก้านโค้งแผ่รอบ"""
    S=Soup(); r=random.Random(seed); g=[leafgrid(1,.20,.75,.8,.25,b,nv=7,nu=3) for b in(.1,.3)]
    for k in range(n):
        a=k/n*6.2832+r.uniform(-.25,.25); up=r.uniform(.75,1.25); l=L*r.uniform(.75,1.1); P=np.array([(math.cos(a)*l*t*1.0,math.sin(a)*l*t*1.0,l*(up*t-1.05*t*t)) for t in np.linspace(0,1,24)]); S.tube(P,np.linspace(.014,.004,24)*L,.4,5); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); side=np.array([-math.sin(a),math.cos(a),0])
        for i in range(2,24):
            t=i/23; s=l*.30*math.sin(math.pi*min(1,t*.86+.16))**.8
            for sg in(-1,1): S.leaf(P[i],side*sg+T[i]*.45,np.cross(T[i],side)*-1+np.array([0,0,.4]),r.choice(g),s,r.uniform(-.08,.15))
    return bake(S.done(m))
def orchid(M,k):
    """ดอกกล้วยไม้ กลีบห้าและปากดอก"""
    O=[]; S=Soup(); 
    for a,L,W_ in((1.57,.55,.16),(-2.55,.52,.15),(-.60,.52,.15),(.25,.56,.30),(2.89,.56,.30)):
        V,C,sh=leafgrid(L,W_,.8,.6,.05,.12,nv=11,nu=7); c,s=math.cos(a),math.sin(a); v=V[:,0]/L; V=V.copy(); V[:,2]+=.02*(W_>.2); S.add(V@np.array([[c,s,0],[-s,c,0],[0,0,1]]),gridfaces(*sh),.30+.7*v)
    O.append(S.done(M['orc'][k])); S=Soup(); V,C,sh=leafgrid(.30,.14,.9,.6,-.3,.6,nv=9,nu=7); S.add(V@np.array([[0,-1,0],[1,0,0],[0,0,1]])+np.array([0,0,.06]),gridfaces(*sh),.05+.2*V[:,0]); O.append(S.done(M['orc'][0])); b=A_.sph(M['core'],1,10); q=put(b,(0,0,.08),.05); O.append(q); return A_.join(O)
def spray_(M,OR,rd,n=9,L=1.5):
    """ช่อกล้วยไม้ก้านโค้ง"""
    e=bpy.data.objects.new('sp',None); bpy.context.collection.objects.link(e); P=[(L*t,0,L*(.75*t-.95*t*t)) for t in np.linspace(0,1,20)]; q=[tube(P,.014,M['stem'],6)]
    for i in range(n): t=.30+.68*i/n; x,y,z=L*t,0,L*(.75*t-.95*t*t); o=put(rd.choice(OR),(x+.04*rd.uniform(-1,1),-.06,z+.07*(-1)**i),.30*(1.1-.45*t)); o.rotation_euler=Vector((rd.uniform(-.3,.5),-1,rd.uniform(-.1,.5))).to_track_quat('Z','Y').to_euler(); q.append(o)
    for o in q: o.parent=e
    return e
def trunk(m,x,y,z,h,r,rd,lean=0):
    """ลำต้นใหญ่ โคนแผ่เป็นพูพอน"""
    n,k=60,44; X=np.zeros((n,k));Y=X.copy();Z=X.copy(); ph=rd.uniform(0,6); 
    a=np.linspace(0,6.2832,k)
    for i in range(n):
        t=i/(n-1); fl=1+1.5*math.exp(-t*13); R=r*fl*(1-.35*t)*(1+.16*np.sin(a*5+ph+t*3)*math.exp(-t*5)+.06*np.sin(a*9+ph+t*9)); X[i]=x+lean*t*h+.25*math.sin(t*4+ph)*r*2+R*np.cos(a); Y[i]=y+R*np.sin(a); Z[i]=z+t*h
    return grid('tr',X,Y,Z,m)
def ground(x,y):
    s=np.abs(x-stream(y)); return .55*np.clip((s-1.0)/3.2,0,1)**1.3*(1+.02*y)+.16*nz2(x*1.,y*1.,2.2,4)-.42*np.exp(-(s/.95)**4)+np.clip((np.abs(x)-6)/14,0,1)**1.5*7
def stream(y): return .55*np.sin(np.asarray(y)*.16)*np.clip((np.asarray(y)-7)/12,0,1)
def build(front=True):
    clear(); rd=random.Random(8); M=mats()
    ys=np.r_[np.linspace(2.5,26,190),np.linspace(26.5,60,70)]; us=np.linspace(-1,1,210); U,Yy=np.meshgrid(us,ys); Xx=U*(4+Yy*.42); grid('gd',Xx,Yy,ground(Xx,Yy),M['moss'])
    water(80,'#4d7a6c',.05,2.2,(N_,F_,lin(FOG),.9),rough=.08)
    for o in bpy.data.objects:
        if o.name.startswith('water'): o.location=(0,83,-.10)
    # ผาน้ำตกท้ายป่า
    u,v=np.meshgrid(np.linspace(-1,1,150),np.linspace(0,1,130)); X=u*16; Zc=v*17-.5; Yc=44-5.5*np.abs(u)**1.6*1.5+1.8*nz2(X*1.0,Zc*2.2,3.,5)+.8*np.clip((np.abs(X-1.2)-1.1),0,1)*-1; grid('cl',X,Yc,Zc*(1+.12*nz2(X,X*0,2.,7)),M['rock'])
    wf=mat('wf',(1,1,1),.5); n=wf.node_tree.nodes;l=wf.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,1,.22); l.new(tc.outputs['Object'],mp.inputs[0]); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2; z.inputs['Detail'].default_value=6; l.new(mp.outputs[0],z.inputs[0]); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.38; e[1].position=.62; l.new(z.outputs[0],r.inputs[0]); mx=n.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.55; mx.inputs[2].default_value=.42; l.new(r.outputs[0],mx.inputs[0]); l.new(mx.outputs[0],p.inputs['Alpha']); p.inputs['Emission Color'].default_value=(1,1,.97,1); p.inputs['Emission Strength'].default_value=.55
    for x,w,yy,z0,z1 in((1.2,1.25,42.4,5.6,16.6),(1.0,1.9,40.6,-.3,5.8),(-1.3,.5,42.2,5.5,13.5)):
        uu,vv=np.meshgrid(np.linspace(-1,1,30),np.linspace(0,1,50)); grid('wf',x+uu*w*(1-.22*vv)+.06*np.sin(vv*12),yy-.5*(1-vv)**2+.10*np.cos(uu*7),z0+(z1-z0)*vv,wf)
    bl=[blob(M['leaf'],i,150,(.12,.20)) for i in range(3)]+[blob(M['leaf2'],i+5,150,(.12,.20)) for i in range(2)]; fe=[fern(M['fern'],i) for i in range(4)]
    for i in range(520): # พุ่มไม้สองฝั่งไล่เข้าหมอก
        y=rd.uniform(11,46); x=rd.choice((-1,1))*(1.7+.02*y+rd.random()**1.4*(3+y*.34))+float(stream(y)); s=rd.uniform(.35,1.0)*(1+.012*y); put(rd.choice(bl),(x,y,float(ground(np.array(x),np.array(y)))+.2*s),s,(0,0,rd.uniform(0,6)))
    for i in range(170): y=rd.uniform(6.5,24); x=rd.choice((-1,1))*(1.25+rd.random()**1.3*(1.6+y*.22))+float(stream(y)); put(rd.choice(fe),(x,y,float(ground(np.array(x),np.array(y)))-.03),rd.uniform(.40,.85),(0,0,rd.uniform(0,6)))
    rs=[]; # หินมีมอสริมธาร
    for s in range(4): b=A_.sph(M['rock'] if s%2 else M['moss'],1,20); V=np.array([v.co for v in b.vertices]); V*=(1+.30*nz2(V[:,0]*2+s*9,V[:,1]*2+V[:,2]*1.7,1.2,s))[:,None]; [setattr(v,'co',V[i]) for i,v in enumerate(b.vertices)]; rs.append(b)
    for i in range(90): y=rd.uniform(6,34); x=float(stream(y))+rd.choice((-1,1))*rd.uniform(.85,1.5); o=put(rd.choice(rs),(x,y,rd.uniform(-.12,.06)),rd.uniform(.10,.36),(rd.uniform(-.3,.3),rd.uniform(-.3,.3),rd.uniform(0,6))); o.scale.z*=.6
    for i,y in enumerate((8.2,9.3,10.5,11.8,13.2,14.8,16.6)): o=put(rs[1],(float(stream(y))+.26*(-1)**i,y,-.05),.46,(0,0,i)); o.scale.z*=.36; o.scale.x*=1.25 # หินก้าวข้ามธาร
    for x,y,h,r,le in((-3.5,12.5,13,.42,.02),(3.7,13.5,13,.46,-.02),(-5.0,17,15,.5,.01),(4.6,19,15,.5,.0),(-3.9,23,17,.45,.0),(5.6,26,18,.6,-.01),(-6.3,29,19,.6,.01),(-8,35,21,.7,0),(8.3,34,21,.6,0),(3.9,31,18,.4,0),(-5.2,38,20,.45,0)): trunk(M['bark'],x,y,float(ground(np.array(x),np.array(y)))-.3,h,r,rd,le)
    for i in range(150): y=rd.uniform(13,38); x=rd.choice((-1,1))*rd.uniform(2.6,3.5+y*.24); zt=2.4+.53*1.1*y; put(rd.choice(bl),(x*1.05,y,zt*rd.uniform(.60,1.05)),rd.uniform(.9,1.7)*(1+.012*y),(rd.uniform(0,6),0,rd.uniform(0,6))) # เรือนยอด
    # เถาวัลย์และมอสห้อยจากขอบบน ใกล้กล้อง
    vn=[]
    for s in range(4):
        S=Soup(); r=random.Random(s); P=np.array([(.10*math.sin(t*5+s)*t,.05*math.sin(t*4),-t) for t in np.linspace(0,1,40)]); S.tube(P,.006,.3,5); g=[leafgrid(1,.36,.7,.8,.2,b,nv=7,nu=5) for b in(.1,.3)]
        for i in range(1,40): a=i*2.4+r.random(); S.leaf(P[i],np.array([math.cos(a),math.sin(a)*.6-.3,-.55]),np.array([math.cos(a)*.3,-1,.5]),r.choice(g),.105*(1.2-.6*i/40)*r.uniform(.7,1.2),r.uniform(-.1,.2))
        vn.append(bake(S.done(M['vine'])))
    OR=[orchid(M,k) for k in range(3)]
    if front:
        for sg in(-1,1):
            for i in range(26): t=rd.random()**1.5; x=sg*(1.30-1.02*t if 0 else rd.uniform(.35,1.35)); e=(abs(x)/1.3); L=(.35+1.75*e**2.2)*rd.uniform(.7,1.1); put(vn[i%4],(x,4.7+rd.uniform(-.2,.5),5.12),L,(0,0,rd.uniform(0,6)))
            for i in range(34): x=sg*rd.uniform(.25,1.4); z=5.12-.55*rd.random()*abs(x)**1.5; o=put(rd.choice(bl[3:]),(x,4.9+rd.uniform(-.2,.4),z),rd.uniform(.14,.26),(rd.uniform(0,6),0,rd.uniform(0,6)))
            for i,(x,z,s) in enumerate(((1.18,4.72,.46),(.92,4.93,.38),(1.25,4.25,.40),(.62,5.02,.30))): e=spray_(M,OR,rd,8,1.3); e.location=(sg*x,4.5,z); e.scale=(s,)*3; e.rotation_euler=(0,0,math.pi if sg>0 else 0) if i%2 else (0,.5*1,math.pi if sg>0 else 0)
            # มุมล่าง: เฟิร์น กล้วยไม้ ใบกว้าง
            for i in range(17): x=sg*rd.uniform(1.0,1.75); y=rd.uniform(5.0,6.6); put(rd.choice(fe),(x,y,-.12),rd.uniform(.42,.72),(rd.uniform(-.2,.2),0,rd.uniform(0,6)))
            for i in range(12): x=sg*rd.uniform(1.05,1.6); y=rd.uniform(4.8,6.0); e=spray_(M,OR,rd,9,1.2); e.location=(x,y,-.05+.12*rd.random()); e.scale=(rd.uniform(.42,.66),)*3; e.rotation_euler=(0,-.55+rd.uniform(-.2,.2),(math.pi if sg>0 else 0)+rd.uniform(-.7,.7))
            for i in range(26): x=sg*rd.uniform(.95,1.6); o=put(rd.choice(OR),(x,rd.uniform(4.9,6.2),.12+rd.uniform(0,.32)),rd.uniform(.12,.21)); o.rotation_euler=Vector((-sg*rd.uniform(0,.6),-1,rd.uniform(.2,.9))).to_track_quat('Z','Y').to_euler()
    # ชานไม้ริมธาร ให้บ่าวสาวยืน
    if front:
        WD=[fmat('wd%d'%i,a_,900,999,FOG,1,b_,sc=6,bump=.03) for i,(a_,b_) in enumerate((('#7d654a','#b1977a'),('#6d573f','#a08667'),('#8a7156','#c0a88a')))]
        for j in range(13): y=4.1+j*.25; w=1.34+rd.uniform(-.05,.07); bx(-w,w,y+.008,y+.242,-.02,.05+rd.uniform(-.006,.006),rd.choice(WD),.012)
        for sg in(-1,1): bx(sg*1.1-.06,sg*1.1+.06,4,7.4,-.3,-.03,WD[1],.02)
        for i in range(40): x=rd.choice((-1,1))*rd.uniform(.5,1.3); o=put(OR[rd.randrange(3)],(x,rd.uniform(4.7,7.2),.09),rd.uniform(.05,.08),(rd.uniform(-.3,.3),rd.uniform(-.3,.3),i))
    sky('#a9c4b4','#d8e6d2','#f3f1dc',None,power=1.0); sunlight((.42,.50,-.75),3.2,(1,.95,.74),.06); area((-3,-1.5,6),(0,7,1),4,170,(.95,1,.88)); area((0,40,16),(0,20,0),8,2600,(1,.98,.84)); return M
def rays(f,o):
    """หมอกโคนน้ำตกและลำแสงลอดเรือนยอด"""
    a=cv2.imread(f).astype('f4')/255; h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('f4'); X/=w; Y/=h; m=lambda cx,cy,sx,sy:np.exp(-((X-cx)/sx)**2-((Y-cy)/sy)**2); C=np.array([.80,.92,.90],'f4'); fo=.62*m(.55,.50,.42,.060)+.42*m(.52,.33,.33,.16)+.25*m(.5,.56,.6,.03); a=a*(1-fo[...,None])+C*fo[...,None]
    t=np.arctan2(X-.80,Y+.22); g=np.zeros_like(X)
    for c,s,k in((-.62,.035,.8),(-.50,.022,1.),(-.40,.045,.75),(-.27,.018,.8),(-.17,.04,.6)): g+=k*np.exp(-((t-c)/s)**2)
    g*=np.clip(1.15-Y*1.35,0,1)*np.clip(Y*5,0,1)*.30; a=1-(1-a)*(1-g[...,None]*np.array([.70,.93,1.],'f4')); cv2.imwrite(o,np.clip(a*255,0,255).astype('u1'))
if W=='hero': build(); pcam(0,2.4,1.10,.47); out(D+'hero_t.png',*((450,975,14) if LOW else (900,1950,64)),film=True,ex=.35); comp(D+'hero_t.png','out/b/sky_forest.png',.47,D+'hero0.png'); rays(D+'hero0.png',D+'hero.png')
