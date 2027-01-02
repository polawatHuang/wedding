"""ผ้า โบว์ เทียน โคมระย้า นาฬิกาทราย ของธีมชุดที่ห้า เรนเดอร์สีกลางครั้งเดียว แล้วย้อมเป็นสีของแต่ละธีมใน p16mat.py
รัน: python p15cloth.py <โฟลเดอร์ปลายทาง> <ชิ้น> [low]"""
import bpy,sys,math,random
from math import sin,cos,pi
from mathutils import Vector,noise
OUT,WHAT=sys.argv[1].rstrip('/')+'/',sys.argv[2]; LOW='low' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; C=S.cycles; C.samples=24 if LOW else 44; C.use_denoising=True; C.max_bounces=8; C.transparent_max_bounces=24
S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.8,.84,.9,1); W.node_tree.nodes['Background'].inputs[1].default_value=.32
n3=lambda x,y,z=0.:noise.noise(Vector((x,y,z)))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def mat(name,col=(.55,.55,.55),rough=.3,metal=0,sheen=0,spec=.5,aniso=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Specular IOR Level'].default_value=spec; I['Sheen Weight'].default_value=sheen; I['Sheen Roughness'].default_value=.35; I['Anisotropic'].default_value=aniso
    for a,v in k.items(): I[a.replace('_',' ')].default_value=v
    return m
def satin(): return mat('satin',(.40,.40,.40),.34,0,.25,.9,.5)
def velvet(): return mat('velvet',(.16,.16,.16),.8,0,1.,.15)
def weave(m,s,k):
    """ลายเส้นใยละเอียด กันผ้าเรียบเหมือนพลาสติก"""
    t=m.node_tree; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=3; b=t.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=k; b.inputs['Distance'].default_value=.004; u=t.nodes.new('ShaderNodeTexCoord'); t.links.new(u.outputs['Object'],n.inputs[0]); t.links.new(n.outputs[0],b.inputs['Height']); t.links.new(b.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']); return m
def tulle(a0=.16,a1=.92,p=2.2):
    C.transparent_max_bounces=10; C.max_bounces=3; C.samples=24 if LOW else 32; S.render.resolution_percentage=70  # ผ้าโปร่งซ้อนหลายชั้นช้ามาก แสงสะท้อนไม่กี่ครั้งก็พอ
    # ผ้าโปร่ง ทึบขึ้นตรงที่ผ้าหันข้างและซ้อนกัน
    m=bpy.data.materials.new('tulle'); m.use_nodes=True; t=m.node_tree; N=t.nodes; N.clear(); o=N.new('ShaderNodeOutputMaterial'); mx=N.new('ShaderNodeMixShader'); tr=N.new('ShaderNodeBsdfTransparent'); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.9,.9,.9,1); tl=N.new('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value=(.9,.9,.9,1); q=N.new('ShaderNodeMixShader'); q.inputs[0].default_value=.45; lw=N.new('ShaderNodeLayerWeight'); pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=p; mr=N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=a0; mr.inputs['To Max'].default_value=a1
    L=t.links.new; L(lw.outputs['Facing'],pw.inputs[0]); L(pw.outputs[0],mr.inputs[0]); L(mr.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(d.outputs[0],q.inputs[1]); L(tl.outputs[0],q.inputs[2]); L(q.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
def grid(name,f,nu,nv,m,thick=0,sub=1):
    V=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]; F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); [setattr(p,'use_smooth',True) for p in me.polygons]; o=bpy.data.objects.new(name,me); S.collection.objects.link(o); o.data.materials.append(m)
    if thick: a=o.modifiers.new('t','SOLIDIFY'); a.thickness=thick; a.offset=0
    if sub: a=o.modifiers.new('s','SUBSURF'); a.levels=a.render_levels=sub
    return o
def lathe(P,m,n=64,at=(0,0,0),sub=1,name='l'): # P=[(r,z)]
    f=lambda u,v:(at[0]+P[round(v*(len(P)-1))][0]*cos(u*2*pi),at[1]+P[round(v*(len(P)-1))][0]*sin(u*2*pi),at[2]+P[round(v*(len(P)-1))][1]); return grid(name,f,n,len(P)-1,m,0,sub)
def tube(P,r,m,cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=5; s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=cyc
    for i,p in enumerate(P): s.points[i].co=(*p,1); s.points[i].radius=r(i/(len(P)-1)) if callable(r) else r
    s.use_smooth=True; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.data.materials.append(m); return o
def area(loc,to,size,e,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); return o
def cam(w,h,sx,at=(0,0,0),pitch=0,persp=0):
    """มองตามแกน -Y ความกว้างภาพเท่ากับ sx"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); S.collection.objects.link(o); S.camera=o; d=12.; o.location=(at[0],at[1]-d*cos(pitch),at[2]+d*sin(pitch)); o.rotation_euler=(pi/2-pitch,0,0)
    if persp: c.lens=36*d/max(sx,sx*h/w)
    else: c.type='ORTHO'; c.ortho_scale=max(sx,sx*h/w)
    k=.4 if LOW else 1; S.render.resolution_x=int(w*k); S.render.resolution_y=int(h*k)
def go(n): S.render.filepath=OUT+n+'.png'; bpy.ops.render.render(write_still=True)
def soft(k=1.): area((-3,-5,4),(0,0,0),3,260*k); area((4,-4,1),(0,0,0),1.2,110*k,(1,.97,.93),4); area((0,1.5,5),(0,0,0),3,120*k)

def bow(m,seed=1,loop=1.,tail=1.,wide=1.,name='bow',hang=False):
    R=random.Random(seed)
    def lobe(sg,ph):
        L,H=1.55*loop,.74*wide
        def f(u,v):
            s=u; a=s*2*pi; t=(1-cos(a))/2   # ออกไปด้านหน้าแล้วอ้อมกลับด้านหลัง
            fr=1 if s<.5 else -1; q=(v-.5)*2; x=L*(t**.80)*(1-.20*abs(q)**2.4*sm(.3,1,t)+.05*sin(q*4.5+ph)*sm(.5,1,t)); w=(.12+.88*sm(0,.80,t)*(1-.16*sm(.8,1,t)))*H*(1 if fr>0 else .93)
            z=q*w*(1-.12*t*q)+(.02 if fr>0 else .30)*t*t+.10*n3(t*2+ph,q*1.5,fr)*t
            d=.52*sin(a)*(1-.20*q*q)*(.35+.65*t)
            k=(1-t)**1.25; fo=(.125*cos(q*7.2+ph+t*1.6*fr)+.06*cos(q*13+ph*2.1+t))*(k*.9+.20)*sm(0,.10,t)
            d+=fo+.16*n3(t*2.2+ph,q*1.9,fr*2)*t+.10*sin(t*5+q*3.4+ph)*t*(1-t)*2
            dr=-.16*sg*0-.30*t*t; an=.10+.05*ph; X,Z=x+.07,z+dr+x*an; return (sg*X,-d-.06,Z)
        return grid('lobe',f,90,46,m,.012)
    def tl(sg,ph,ln,sp):
        def f(u,v):
            q=(u-.5)*2; w=(.12+.33*sm(0,.55,v))*wide; x=sg*(sp*v**.85+.10*sin(v*4.2+ph)*v); z=-v*ln; cut=.20*(1-abs(q))*sm(.86,1,v)
            d=.22*sin(v*6.5+ph)*v+(.09*cos(q*6+ph)+.045*cos(q*12+ph))*(1-v*.75)+.15*sin(q*2.3+v*6+ph)*v*.8; x+=.07*sin(v*8+ph*2)*v
            return (x+q*w*(1-.25*abs(sin(v*3.2+ph))*v),.06-d,z+cut+.12*sg*q*v)
        return grid('tail',f,30,90,m,.012)
    tl(-1,.4,2.5*tail,.78); tl(1,2.1,2.25*tail,.95); lobe(-1,.3); lobe(1,1.7)
    def kn(u,v):
        a=u*2*pi; q=(v-.5)*2; r=1+.10*cos(q*7+1)+.05*cos(q*15); return (q*.19*(1+.10*abs(sin(a))),-.16-.20*cos(a)*r*(1-.18*q*q),.235*sin(a)*(1-.10*q*q)*(1+.04*n3(q*3,a)))
    grid('knot',kn,48,24,m,.01)
def curtain(m,w0=2.,h=4.6,tie=.60,side=-1,folds=9,pinch=.30,name='curtain',tb=None,seed=0.):
    """ม่านครึ่งบาน รวบไว้ที่ขอบนอก (side=-1 ซ้าย)"""
    def f(u,v):
        k=math.exp(-((v-tie)/.10)**2) if v<tie else math.exp(-((v-tie)/.16)**2); g=sm(0,tie,v) if v<tie else 1
        full=w0*(1-.10*v); wn=w0*pinch; e=(1-sm(.02,tie,v)**1.35) if v<tie else 0
        w=wn+(full-wn)*e if v<tie else wn+(w0*.60-wn)*sm(tie,1.05,v)**.8
        sag=.34*sin(min(1,v/tie)*pi)**1.2*u*u if v<tie else 0
        U=u+.035*n3(u*4,v*3+seed)+.02*sin(v*5+u*7); x=w*u; a=folds*2*pi*U+.9*sin(v*2.3+seed); am=.11*(w/w0)**.25*(.75+.5*n3(u*3+seed,1.3))
        y=-am*(sin(a)+.28*sin(2*a+.8)+.22*sin(.5*a+2))-.16*k*sin(u*pi)+.05*n3(u*9,v*5,seed)
        return (side*(w0/2-x)*1. ,y,h/2-v*h-sag*.55)
    grid(name,f,folds*26,110,m,.014)
    if tb:
        x0=side*(w0/2); w=w0*pinch; tube([(x0-side*(t/20*w*1.05)+side*.04,-.30*sin(t/20*pi)-.10,h/2-tie*h+.10-.16*sin(t/20*pi*.5)) for t in range(21)],lambda t:.055,tb)
def swag(m,seed=0.,th=.95,n=6,amp=1.):
    """แถบผ้าพลิ้วพาดขวาง รอยพับไหลตามยาว"""
    def f(u,v):
        x=(u-.5)*7.4; c=.34*amp*sin(x*.95+seed)+.14*amp*sin(x*1.9+seed*2); w=th*(.80+.20*sin(x*.8+seed*1.7+1)); q=(v-.5)*2; tw=.55*sin(x*.62+seed)
        z=c+q*w*.62+.05*n3(x*1.1,q*1.4,seed); a=q*n*.95+x*.85+seed+1.1*n3(x*.45,q*.9,seed+4)
        y=-.20*(abs(sin(a*.5))**.7*2-1)-.085*sin(2.1*a+x*.5)-.20*tw*q-.05*n3(x*1.6,q*3,seed+2); z+=.05*sin(a*.5+x)
        return (x,y,z)
    return grid('swag',f,240,70,m,.012)
def glass(rough=.02,a=.10,p=2.,tint=(1,1,1)):
    """แก้วใสแบบเบา เห็นขอบและเงาสะท้อน พื้นหลังยังโปร่งใส"""
    m=bpy.data.materials.new('g'); m.use_nodes=True; t=m.node_tree; N=t.nodes; N.clear(); o=N.new('ShaderNodeOutputMaterial'); mx=N.new('ShaderNodeMixShader'); tr=N.new('ShaderNodeBsdfTransparent'); gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; gl.inputs[0].default_value=(*tint,1); lw=N.new('ShaderNodeLayerWeight'); pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=p; mr=N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=a; mr.inputs['To Max'].default_value=.85
    L=t.links.new; L(lw.outputs['Facing'],pw.inputs[0]); L(pw.outputs[0],mr.inputs[0]); L(mr.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(gl.outputs[0],mx.inputs[2]); L(mx.outputs[0],o.inputs[0]); return m
def FL(x,y,z):
    m=emit((1,.5,.12),1.15); t=m.node_tree; n=t.nodes['Emission']; u=t.nodes.new('ShaderNodeTexCoord'); se=t.nodes.new('ShaderNodeSeparateXYZ'); lw=t.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; rp=t.nodes.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].color=(1,.93,.62,1); e[0].position=.25; e[1].color=(1,.46,.07,1); e[1].position=.95; t.links.new(lw.outputs['Facing'],rp.inputs[0]); t.links.new(rp.outputs[0],n.inputs[0]); return m
def emit(col,e): m=bpy.data.materials.new('e'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); n=t.nodes.new('ShaderNodeEmission'); n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=e; t.links.new(n.outputs[0],o.inputs[0]); return m
GOLD=lambda r=.22:mat('gold',(.86,.60,.27),r,1)
def candle(x,y,z,r,h,wax,fl=True):
    P=[(0,0),(r,0),(r,h*.5),(r,h-.02),(r*.94,h),(r*.72,h-.015),(r*.5,h-.035),(0,h-.04)]; lathe(P,wax,48,(x,y,z)); tube([(x,y,z+h-.04),(x+.01,y,z+h+.07)],.008,mat('wick',(.02,.02,.02),.9))
    if fl:
        k=.9+r*1.0; lathe([(0,0),(.022*k,.02*k),(.036*k,.06*k),(.032*k,.11*k),(.016*k,.18*k),(0,.25*k)],FL(x,y,z+h),24,(x,y,z+h+.03)); l=bpy.data.lights.new('p','POINT'); l.energy=5; l.color=(1,.62,.28); l.shadow_soft_size=.06; o=bpy.data.objects.new('p',l); o.location=(x,y-.02,z+h+.17); S.collection.objects.link(o)
WAXM=lambda:mat('wax',(.93,.89,.82),.5,0,0,.4,0,Subsurface_Weight=.35,Subsurface_Scale=.08)

if WHAT=='bow': bow(weave(satin(),160,.10)); soft(); cam(1100,1150,3.9,(0,0,-.72)); go('bow')
if WHAT=='bowlong': bow(weave(satin(),160,.10),3,.92,2.0,.9); soft(); cam(900,1500,3.6,(0,0,-1.95)); go('bowlong')
if WHAT=='bowthin': bow(weave(satin(),160,.08),5,.95,1.35,.34); soft(); cam(1100,1250,4.6,(0,0,-1.25)); go('bowthin')
if WHAT=='velcurt': curtain(weave(velvet(),220,.25),2.,4.6,tb=GOLD(.3)); area((3,-5,3),(-.3,0,0),1.6,420); area((-4,-3,0),(0,0,0),2,90); area((0,1.5,4),(0,0,1),2,120); cam(900,1980,2.1,(0,0,0)); go('velcurt')
if WHAT=='satcurt': curtain(weave(satin(),160,.10),2.,4.6,.56,-1,8,.24,seed=2.); soft(1.); cam(900,1980,2.1,(0,0,0)); go('satcurt')
if WHAT=='tulcurt': curtain(tulle(.10,.95,1.7),2.,4.6,.58,-1,11,.26,seed=5.); curtain(tulle(.08,.8,2.),2.,4.6,.55,-1,7,.30,seed=9.,name='b'); soft(.9); cam(900,1980,2.1,(0,0,0)); go('tulcurt')
if WHAT=='swag': swag(weave(satin(),160,.10),.6,1.75,9,.8); soft(); cam(1500,640,6.6); go('swag')
if WHAT=='swag2': swag(weave(satin(),160,.10),3.4,1.05,7,1.2); soft(); cam(1500,560,6.6); go('swag2')
if WHAT=='tulswag': swag(tulle(.16,.97,1.1),.6,1.7,10,.8); o=swag(tulle(.12,.9,1.4),2.2,1.4,8,1.1); o.location.y=.5; soft(.9); cam(1500,700,6.6); go('tulswag')
if WHAT=='tulle': # ผ้าโปร่งพาดมุม
    def f(u,v,k=0.): r=.12+4.9*v; q=u*26+2.6*n3(u*2.6+k,v*1.1)+.7*sin(v*2.+k); a=-.06-1.46*u+(.030+.012*v)*sin(q*2+1)+.05*sin(v*3+u*4+k); return (r*cos(a),-(.05+.34*v)*(abs(sin(q*.5))**.6*2-1)-.06*sin(q*2.3+v*3)*v,r*sin(a)+.12*sin(u*9+v*2)*v*v)
    grid('t',f,420,70,tulle(.13,.97,1.05)); g=grid('t2',lambda u,v:(lambda p:(p[0]*1.02-.1,p[1]+.9,p[2]*.94+.05))(f(u*.96+.02,v,3.)),360,60,tulle(.10,.8,1.3)); soft(.9); cam(1100,1100,3.9,(1.95,0,-1.95)); go('tulle')
if WHAT in('candles','candlesoff'): # เทียนในแก้วสามเล่ม ทั้งแบบติดไฟและยังไม่ติด
    w=WAXM(); g=glass(.02,.05,2.2); R=random.Random(2)
    for x,y,h,r,gh in((-.62,.25,.95,.17,1.55),(.10,.55,1.25,.17,1.95),(.66,-.05,.52,.16,1.02)):
        candle(x,y,.05,r,h,w,WHAT=='candles'); rr=r*1.75; lathe([(0,0),(rr*.9,0),(rr,.03),(rr,gh*.5),(rr,gh),(rr*.97,gh),(rr*.97,gh*.5),(rr*.95,.06),(0,.05)],g,72,(x,y,0))
    area((-3,-4,3),(0,0,1),2,110,(1,.95,.9)); area((3,-2,3),(0,0,1),1,60); cam(1000,1100,2.5,(0,0,1.2),.06,1); go(WHAT)
if WHAT=='stands': # เชิงเทียนทองเหลืองสองเล่มกับถ้วยแก้ว
    G=GOLD(.26); w=mat('ivory',(.90,.80,.66),.5,0,0,.4,0,Subsurface_Weight=.3,Subsurface_Scale=.06)
    def st(x,y,k,h): P=[(0,0),(.30,0),(.31,.03),(.27,.06),(.12,.09),(.06,.14),(.045,.2),(.09,.26),(.045,.32),(.04,.5),(.045,.62),(.10,.68),(.05,.74),(.05,.80),(.16,.86),(.17,.89),(.10,.89),(.095,.97),(.07,.97),(0,.9)]; lathe([(r*.9,z*k) for r,z in P],G,56,(x,y,0),2); candle(x,y,.93*k,.062,h,w)
    st(-.42,.2,1.55,1.05); st(.12,.0,1.05,.95); candle(.62,-.25,.05,.15,.22,w); lathe([(0,0),(.16,0),(.21,.08),(.22,.3),(.20,.42),(.19,.42),(.21,.3),(.2,.08),(.15,.02),(0,.02)],glass(.02,.07,2.,(1,.9,.75)),64,(.62,-.25,0))
    area((-3,-4,3),(0,0,1),2,120,(1,.93,.85)); area((3,-3,2),(0,0,1),1,60); cam(950,1400,1.95,(.08,0,1.42),.05,1); go('stands')
if WHAT in('lustre','lustreg'): # โคมระย้า
    ice=WHAT=='lustre'; G=mat('m',(.52,.55,.62),.24,1) if ice else GOLD(.25); X=glass(.04,.34,1.0,(.86,.91,1) if ice else (1,.93,.8)); w=mat('iv',(.95,.93,.88),.5); R=random.Random(4)
    dm=bpy.data.meshes.new('drop'); n=8; V=[(0,0,.15)]+[(.050*cos(i/n*2*pi),.050*sin(i/n*2*pi),.0) for i in range(n)]+[(0,0,-.085)]; dm.from_pydata(V,[],[(0,i+1,(i+1)%n+1) for i in range(n)]+[(n+1,(i+1)%n+1,i+1) for i in range(n)]); dm.materials.append(X)
    bm=bpy.data.meshes.new('bead'); 
    import bmesh; b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=2,radius=.033); b.to_mesh(bm); b.free(); bm.materials.append(X)
    def at(me,x,y,z,s=1): o=bpy.data.objects.new('d',me); o.location=(x,y,z); o.scale=(s,s,s); o.rotation_euler=(0,0,R.random()*3); S.collection.objects.link(o)
    lathe([(0,-.62),(.05,-.60),(.10,-.52),(.05,-.45),(.16,-.36),(.22,-.26),(.12,-.16),(.05,-.05),(.06,.1),(.13,.2),(.06,.3),(.045,.6),(.10,.72),(.05,.82),(.03,1.1),(.03,1.5)],G,56); tube([(0,0,1.5),(0,0,2.9)],.016,G)
    def strand(a,b,sag,k=15,s=1.): [at(bm,*(a[i]+(b[i]-a[i])*t-(sag*4*t*(1-t) if i==2 else 0) for i in range(3)),s) for t in [j/k for j in range(k+1)]]
    def ring(N,Ra,z0,up,off=0.):
        T=[]
        for i in range(N):
            a=(i+off)/N*2*pi; P=[(lambda t:(cos(a)*(.10+(Ra-.10)*t),sin(a)*(.10+(Ra-.10)*t),z0-.34*sin(t*pi*.95)*(1-.25*t)+up*t**2.5))(j/24) for j in range(25)]; tube(P,lambda t:.022-.008*t,G); e=P[-1]; T.append(e)
            lathe([(0,-.02),(.10,.0),(.13,.04),(.11,.03),(.04,.03),(.035,.06),(0,.06)],G if not ice else X,32,e); lathe([(0,.05),(.030,.05),(.030,.30),(0,.31)],w,20,e); lathe([(0,0),(.022,.03),(.026,.06),(.012,.12),(0,.17)],FL(0,0,0),16,(e[0],e[1],e[2]+.33))
            for j in range(7): q=j/7*2*pi; at(dm,e[0]+.115*cos(q),e[1]+.115*sin(q),e[2]-.10,.8)
            l=bpy.data.lights.new('p','POINT'); l.energy=2.2; l.color=(1,.84,.62); l.shadow_soft_size=.05; o=bpy.data.objects.new('p',l); o.location=(e[0],e[1],e[2]+.45); S.collection.objects.link(o)
        for i in range(N): a,b=T[i],T[(i+1)%N]; strand(a,b,.20); [at(dm,*((a[k]+b[k])/2-(.30 if k==2 else 0) for k in range(3)),1.25)]; strand((0,0,.95),a,.34,20,.85)
        return T
    ring(10,1.45,-.05,.42); ring(6,.82,.36,.36,.5)
    for k,(rr,zz) in enumerate(((.42,-.42),(.30,-.60),(.16,-.76))): [at(dm,rr*cos(j/(18-k*5)*2*pi),rr*sin(j/(18-k*5)*2*pi),zz,1.3) for j in range(18-k*5)]; tube([(rr*cos(j/40*2*pi),rr*sin(j/40*2*pi),zz+.14) for j in range(40)],.012,G,True)
    at(dm,0,0,-.80,2.6); area((-3,-4,3),(0,0,.3),2,150); area((3,-3,0),(0,0,.3),1.5,90,(.9,.95,1)); area((0,2,3),(0,0,0),2,90); cam(1200,1500,3.5,(0,0,.85),-.10,1); C.samples=20 if LOW else 44; go(WHAT)
if WHAT=='hourglass': # ตัวเรือนทองกับแก้ว ทรายวาดสดบนผ้าใบ
    G=GOLD(.24); g=glass(.015,.06,2.)
    for s in(-1,1): lathe([(0,s*1.12),(.66,s*1.12),(.70,s*1.16),(.66,s*1.21),(.58,s*1.24),(.56,s*1.30),(.60,s*1.34),(.50,s*1.38),(0,s*1.40)],G,80,sub=2)
    P=[]
    for i in range(61): z=-1.1+i/60*2.2; k=abs(z)/1.1; P.append((.045+.44*sin(min(1,k/.62)*pi/2)**1.5*(1 if k<.62 else cos((k-.62)/.38*.75)),z))
    lathe(P,g,80)
    for i in range(3): a=i/3*2*pi+.52+pi/2; x,y=.60*cos(a),.60*sin(a); lathe([(.03,-1.12),(.05,-1.0),(.03,-.9),(.035,-.5),(.07,-.1),(.085,0),(.07,.1),(.035,.5),(.03,.9),(.05,1.0),(.03,1.12)],G,32,(x,y,0),2)
    soft(.8); cam(900,1500,1.75,(0,0,0),.05,1); go('hourglass')
