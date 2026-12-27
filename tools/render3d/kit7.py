"""ของใช้ร่วมกันของธีมไร่องุ่นสีทอง (vine) ชายฝั่งสีคราม (coast) และสวนในม่านหมอก (forest)"""
import sys;sys.path.insert(0,'.'); _a=sys.argv; sys.argv=['x','x']
from glib import *
import villat as V_; sys.argv=['x','x']
import palt as A_
sys.argv=_a
from lotus import fogmix
# ---------- ใบไม้และกิ่ง ----------
def leafgrid(L,W,p=.8,q=.85,fold=.18,bend=.25,curl=0,nu=7,nv=11,wav=.0,ph=0):
    v=np.linspace(0,1,nv)[:,None]; u=np.linspace(-1,1,nu)[None]; wd=W*np.sin(np.pi*np.clip(v,0,1)**p).clip(0)**q; X=v*L*np.ones_like(u); Y=u*wd; Z=np.abs(u)**1.4*wd*fold*2-bend*L*v*v+curl*wd*u*u+wav*L*np.sin(v*19+u*3+ph)*np.abs(u); C=.22+.6*(1-np.abs(u))*(.4+.6*v); return np.stack([X,Y*np.ones_like(X),Z],-1).reshape(-1,3),(C*np.ones_like(X)).ravel(),(nv,nu)
def gridfaces(nv,nu): I=np.arange(nv*nu).reshape(nv,nu); return np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
class Soup:
    """รวมหลายชิ้นเป็นเมชเดียว พร้อมค่าสี g ต่อจุด"""
    def __init__(s): s.V=[];s.F=[];s.C=[];s.n=0
    def add(s,V,F,C): s.V.append(V); s.F.append(np.asarray(F)+s.n); s.C.append(np.broadcast_to(C,(len(V),))); s.n+=len(V)
    def leaf(s,p,d,up,g,sc=1.,j=0):
        """วางใบจากแม่แบบ g ที่จุด p ชี้ไป d หลังใบหัน up"""
        V,C,(nv,nu)=g; d=np.asarray(d,float); d/=np.linalg.norm(d); y=np.cross(up,d); y/=max(1e-6,np.linalg.norm(y)); z=np.cross(d,y); s.add((V*sc)@np.stack([d,y,z])+p,gridfaces(nv,nu),np.clip(C+j,0,1))
    def tube(s,P,R,c=.05,k=6):
        P=np.asarray(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; A=np.cross(T,[.3,.9,.2]); A/=np.linalg.norm(A,axis=1,keepdims=True)+1e-9; B=np.cross(T,A); a=np.arange(k)/k*6.2832; R=np.broadcast_to(R,(len(P),)); V=(P[:,None]+R[:,None,None]*(A[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])).reshape(-1,3); F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(P)-1) for j in range(k)]; s.add(V,F,c)
    def done(s,m,name='sp'):
        V=np.concatenate(s.V); F=np.concatenate(s.F); o=mesh(name,V,F,np.full(len(F),4)); at=o.data.color_attributes.new('g','FLOAT_COLOR','POINT'); C=np.concatenate(s.C); at.data.foreach_set('color',np.stack([C,C,C,np.ones_like(C)],-1).astype('f4').ravel()); o.data.materials.append(m); return o
def path(L,n,d0,bend,rd,wig=.12,grav=0):
    P=[np.zeros(3)]; d=np.array(d0,float); d/=np.linalg.norm(d); b=np.array([rd.gauss(0,1) for _ in range(3)])*wig
    for i in range(n): d=d+bend*np.array([-d[1],d[0],0])/n+b/n+np.array([0,-grav/n,0]); b=b*.8+np.array([rd.gauss(0,1) for _ in range(3)])*wig*.6; d/=np.linalg.norm(d); P.append(P[-1]+d*L/n)
    return np.array(P)
def twig(S,P0,L,n,d0,rd,leaf,ls,rad=.02,bend=.4,sub=0,opp=True,spread=.8,grav=.0,up=(0,0,1),nodes=None):
    """กิ่งหนึ่งกิ่งบนระนาบ XY มีใบสองข้าง แตกแขนงย่อย sub ชั้น"""
    P=path(L,n,d0,bend,rd,.18,grav)+P0; S.tube(P,np.linspace(rad,rad*.35,n+1)); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    for i in range(1,n+1):
        t=i/n; t_=T[i]; s=ls*(1.05-.5*t)*rd.uniform(.85,1.15); side=np.cross(up,t_)
        for sg in((-1,1) if opp else ((-1)**i,)):
            a=spread*rd.uniform(.75,1.2); d=t_*math.cos(a)+side*sg*math.sin(a)+np.array(up)*rd.uniform(-.15,.45); S.leaf(P[i],d,np.array(up)+np.array([rd.gauss(0,.35) for _ in range(3)]),rd.choice(leaf),s,rd.uniform(-.12,.12))
        if nodes is not None: nodes.append((P[i],t_,t,sub))
        if sub and i%2==0 and t<.85: sg=rd.choice((-1,1)); a=rd.uniform(.5,.95); d=t_*math.cos(a)+side*sg*math.sin(a); twig(S,P[i],L*(1-t*.6)*rd.uniform(.38,.6),max(4,int(n*.6)),d,rd,leaf,ls*.92,rad*.6,-sg*bend*.6,sub-1,opp,spread,grav,up,nodes)
    S.leaf(P[-1],T[-1],np.array(up),rd.choice(leaf),ls*.6)
OLIVE=[leafgrid(1,.105,.85,.8,.35,b,nv=9,nu=5) for b in(.05,.16,.28)]
LEMON=[leafgrid(1,.24,.80,.75,.22,b,wav=.012,ph=b*30) for b in(.10,.25,.4)]
BROAD=[leafgrid(1,.30,.72,.80,.16,b,wav=.018,ph=b*30,nv=13) for b in(.1,.3,.5)]
LONG=[leafgrid(1,.10,.70,.75,.4,b,nv=15,nu=5) for b in(.2,.45,.7)]
def flower(m,n=5,L=.5,W=.24,cup=.35,seed=0,tip=.0,core=None):
    """ดอกกลีบชั้นเดียว หงายขึ้น +z"""
    S=Soup(); rd=random.Random(seed)
    for i in range(n):
        a=i/n*6.2832+rd.uniform(-.08,.08); V,C,sh=leafgrid(L,W*rd.uniform(.9,1.1),1.15,.6,.10,-cup*.6+tip*0,nv=11,nu=7); V=V.copy(); v=V[:,0]/L; V[:,2]+=-tip*L*np.clip(v-.55,0,1)**2*3+.01*i; C=.35+.65*v; c,s=math.cos(a),math.sin(a); S.add(V@np.array([[c,s,0],[-s,c,0],[0,0,1]]),gridfaces(*sh),C)
    o=S.done(m); 
    if core is None: return bake(o)
    O=[o]
    for i in range(14): a=i*2.4; r=.018*math.sqrt(i)*L*5; h=.16*L*(1.6-.3*rd.random()); O.append(tube([(0,0,0),(math.cos(a)*r*.7,math.sin(a)*r*.7,h*.6),(math.cos(a)*r,math.sin(a)*r,h)],[.008*L*2,.007*L*2,.022*L*2],core,6))
    return A_.join(O)
def ball(m,sx=1,sy=1,sz=1,seg=18):
    d=A_.sph(m,1,seg)
    for v in d.vertices: v.co=(v.co.x*sx,v.co.y*sy,v.co.z*sz)
    return d
def lemon(m):
    pr=[(0,-1.32),(.10,-1.28),(.16,-1.12),(.42,-.92),(.72,-.58),(.86,-.1),(.84,.3),(.66,.72),(.36,.98),(.12,1.10),(.06,1.16),(0,1.17)]; o=turned(0,0,0,pr,m,28); s=o.modifiers.new('s','SUBSURF'); s.render_levels=1; return bake(o)
def peel(name,c1,c2,rough=.38,sc=26):
    m=mat(name,lin(c1),rough,sss=.12,Coat_Weight=.25); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sc; l.new(tc.outputs['Object'],v.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.03; b.inputs['Strength'].default_value=.25; l.new(v.outputs['Distance'],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.6; l.new(tc.outputs['Object'],z.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.35; e[0].color=(*lin(c1),1); e[1].position=.7; e[1].color=(*lin(c2),1); l.new(z.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); return m
# ---------- ภูมิประเทศ ----------
def nz2(X,Y,s,seed,oct=5,r=.5):
    """นอยส์สองมิติเร็ว ๆ จากตารางสุ่ม"""
    rg=np.random.default_rng(seed); G=rg.random((256,256)); o=np.zeros_like(X,float); a=1;t=0
    for k in range(oct):
        x=X/s+k*17.3; y=Y/s+k*9.1; i=np.floor(x).astype(int); j=np.floor(y).astype(int); u=x-i; v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda p,q:G[(j+q)%256,(i+p)%256]; o+=a*((g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v); t+=a; a*=r; s=s/2
    return o/t*2-1
def fmat(name,c,near,far,fog,k=1,c2=None,sc=3,rough=.95,bump=.0,trans=0):
    """สีด้านมีหมอกตามระยะ"""
    m=mat(name,lin(c),rough); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord')
    if c2: z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=sc; z.inputs['Detail'].default_value=5; l.new(tc.outputs['Object'],z.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.35; e[0].color=(*lin(c),1); e[1].position=.68; e[1].color=(*lin(c2),1); l.new(z.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color'])
    if c2 and bump: b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=bump; b.inputs['Strength'].default_value=.7; l.new(z.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    s=p.outputs[0]
    fogmix(m,s,near,far,lin(fog),k); return m
def blob(m,seed,n=130,sz=(.10,.18),flat=1.,core=.8):
    """พุ่มไม้จากใบเล็กจำนวนมาก"""
    S=Soup(); rd=random.Random(seed); g=[leafgrid(1,.34,.8,.8,.2,b,nv=5,nu=3) for b in(.1,.3)]
    for i in range(n):
        d=np.array([rd.gauss(0,1) for _ in range(3)]); d/=np.linalg.norm(d); d[2]=abs(d[2])*1.0-.12; r=rd.uniform(.55,.92); S.leaf(d*r*np.array([1,1,flat]),d+np.array([rd.gauss(0,.6) for _ in range(3)]),d+np.array([rd.gauss(0,.3) for _ in range(3)]),rd.choice(g),rd.uniform(*sz)*1.7,.25*(d[2])+rd.uniform(-.1,.1))
    return bake(S.done(m))
def cypress3(m,seed,n=900):
    """ไซเปรสสูง 1 หน่วย"""
    S=Soup(); rd=random.Random(seed); g=[leafgrid(1,.3,.8,.8,.2,.1,nv=4,nu=3)]
    for i in range(n): t=rd.random()**1.15; r=.115*math.sin(math.pi*min(1,t*.84+.14))**.75*(1-.42*t)*rd.uniform(.72,1.05); a=rd.uniform(0,6.2832); d=np.array([math.cos(a)*.5,math.sin(a)*.5,1.2]); S.leaf(np.array([math.cos(a)*r,math.sin(a)*r,t*.95]),d,np.array([math.cos(a),math.sin(a),.2]),g[0],rd.uniform(.05,.085),rd.uniform(-.15,.2)+.15*t)
    return bake(S.done(m))
def stones(m,x0,x1,z0,z1,y,rd,h=.22,dep=.3,mort=None):
    """กำแพงหินก้อนไม่เท่ากัน"""
    if mort: bx(x0,x1,y+.03,y+dep-.03,z0,z1,mort,.01)
    z=z0; k=0
    while z<z1-.02:
        hh=min(z1-z,h*rd.uniform(.8,1.25)); x=x0-rd.random()*.3
        while x<x1:
            w=h*rd.uniform(1.1,2.4); a=max(x,x0); b=min(x+w,x1)
            if b-a>.05: o=bx(a+.012,b-.012,y+rd.uniform(-.03,.02),y+dep,z+.010,z+hh-.010,m[rd.randrange(len(m))],.035); 
            x+=w
        z+=hh
def sunlight(d,e,c,soft=.03):
    L=bpy.data.lights.new('sun','SUN'); L.energy=e; L.color=c; L.angle=soft; o=bpy.data.objects.new('sun',L); bpy.context.collection.objects.link(o); o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler(); return o
def card(f,x0,x1,z0,z1,y,em=1.):
    """ฉากหลังเป็นภาพ ตั้งไกล ๆ"""
    o=grid('cd',*np.meshgrid(np.linspace(x0,x1,2),[0]),np.zeros((1,2)),imgmat(f,em,name='cd')) if 0 else None
    X=np.array([[x0,x1],[x0,x1]],float); Z=np.array([[z0,z0],[z1,z1]],float); m=bpy.data.materials.new('sk'); m.use_nodes=True; n=m.node_tree.nodes;l=m.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(f)); u=n.new('ShaderNodeUVMap'); l.new(u.outputs[0],t.inputs[0]); e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=em; l.new(t.outputs[0],e.inputs[0]); l.new(e.outputs[0],n['Material Output'].inputs[0]); o=grid('sk',X,X*0+y,Z,m); o.visible_shadow=False; o.visible_diffuse=False; return o
def pcam(y,z,fov_h,hor):
    """กล้องหน้าตรง เส้นขอบฟ้าอยู่ที่สัดส่วน hor จากขอบล่าง (ไม่มีเส้นตั้งล้ม)"""
    c=cam((0,y,z),(0,y+10,z),lens=50); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36/fov_h; c.data.shift_y=.5-hor; return c
