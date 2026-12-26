"""ของใช้ร่วมกันของธีมคืนดาว: เมฆ ดาวทอง พระจันทร์เสี้ยว"""
from sala import *
from mathutils import kdtree
NAVY='#0c1536'
def starpts(r,k=.44,n=5,rot=math.pi/2): return [((r if i%2==0 else r*k)*math.cos(rot+i*math.pi/n),(r if i%2==0 else r*k)*math.sin(rot+i*math.pi/n)) for i in range(2*n)]
def star(m,r=1,th=.32,n=5,k=.46):
    """ดาวหน้าเจียระไน ห้าแฉก หนาตรงกลาง"""
    P=starpts(r,k,n); V=[(x,y,0) for x,y in P]+[(0,0,th),(0,0,-th)]; N=len(P); F=[(i,(i+1)%N,N) for i in range(N)]+[((i+1)%N,i,N+1) for i in range(N)]
    o=mesh('star',np.array(V),np.array(F),np.full(len(F),3),smooth=False); o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=.03*r; b.segments=2; return bake(o)
def crescent(m,R=1,off=.42,r2=.86,depth=.30,n=140,k=28,disp=0):
    """เสี้ยวจันทร์อ้วนกลม: หน้าตัดรีที่บางลงเข้าหาปลายสองข้าง"""
    # จุดตัดของวงนอกกับวงใน
    ca=(R*R+off*off-r2*r2)/(2*R*off); a0=math.acos(max(-1,min(1,ca))); V=[]
    for i in range(n+1):
        a=a0+(6.2832-2*a0)*i/n; o=np.array([math.cos(a),math.sin(a)])*R; d=o-np.array([off,0]); 
        # ขอบในตามแนวรัศมีจากศูนย์กลางวงนอก
        u=np.array([math.cos(a),math.sin(a)]); b=-2*off*u[0]; c=off*off-r2*r2; D=b*b-4*c; t=(-b+math.sqrt(max(0,D)))/2; inn=u*min(R,max(0,t)); mid=(o+inn)/2; w=np.linalg.norm(o-inn)/2; dp=depth*(w/((R-(r2-off))/2))**.8
        for j in range(k):
            q=j/k*6.2832; p=mid+u*w*math.cos(q)*abs(math.cos(q))**-.12; V.append((p[0],dp*math.sin(q),p[1]))
    F=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)]; V=np.array(V)
    if disp:
        rd=random.Random(3); C=[(np.array([rd.uniform(-R,R),-depth*rd.uniform(.2,1),rd.uniform(-R,R)]),rd.uniform(.03,.13)*R) for _ in range(150)]; N=np.zeros_like(V); 
        for c,r in C:
            d=np.linalg.norm(V-c,axis=1)/r; h=np.where(d<1,-(1-d**2)*.9,np.where(d<1.35,(1.35-d)*.7,0))*r*disp; V[:,1]-=h*np.sign(V[:,1]-0)*-1*(-1)
    o=mesh('cres',V,np.array(F),np.full(len(F),4)); o.data.materials.append(m); s=o.modifiers.new('s','SUBSURF'); s.levels=0; s.render_levels=1; return o
def moonmat(em=.55,c='#ffe9bd'):
    m=mat('mn',lin(c),.75,sss=.2); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=5.5; l.new(tc.outputs['Object'],v.inputs[0]); r=n.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs[1].default_value=.12; r.inputs[2].default_value=.42; l.new(v.outputs['Distance'],r.inputs[0]); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3; nz.inputs['Detail'].default_value=8; l.new(tc.outputs['Object'],nz.inputs['Vector']); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=.6; l.new(r.outputs[0],mu.inputs[0]); l.new(nz.outputs[0],mu.inputs[2]); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.05; b.inputs['Strength'].default_value=.8; l.new(mu.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(*lin('#c98f45'),1); cr.color_ramp.elements[0].position=.35; cr.color_ramp.elements[1].color=(*lin('#ffe3a6'),1); cr.color_ramp.elements[1].position=.95; l.new(mu.outputs[0],cr.inputs[0]); l.new(cr.outputs[0],p.inputs['Base Color']); l.new(cr.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=em; return m
def cloudmat(c='#dfe4ff',em='#2a3570',e=.10):
    m=mat('cl',lin(c),.95,sss=.5,sheen=.3); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Subsurface Radius'].default_value=(.5,.5,.6); p.inputs['Emission Color'].default_value=(*lin(em),1); p.inputs['Emission Strength'].default_value=e; return m
def cloud(m,seed,n=90,W=1.7,H=.85,vox=.042):
    """ก้อนเมฆปุย: รวมทรงกลมเป็นผิวเดียวแล้วเติมปุยเล็ก"""
    rd=random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); b=bpy.context.object; bv=np.array([v.co for v in b.data.vertices]); bf=np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b); V=[];F=[]
    for i in range(n):
        x=rd.gauss(0,.45)*W; x=max(-W,min(W,x)); top=H*(1-(x/W)**2)**.5 if abs(x)<W else .1; r=rd.uniform(.13,.34)*(1.1-.55*abs(x)/W); c=np.array([x,rd.uniform(-.35,.35)*W*.5,rd.uniform(0,max(.05,top-r*.3))]); F+=[tuple(f+len(V)) for f in bf]; V+=list(bv*r+c)
    o=mesh('cl',np.array(V),np.array(F),np.full(len(F),3)); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    for sz,st,md in((.30,.13,2),(.10,.06,3)): t=bpy.data.textures.new('t','CLOUDS'); t.noise_scale=sz; t.noise_depth=md; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=st; d.mid_level=.45
    s=o.modifiers.new('sm','SMOOTH'); s.iterations=2; o.data.materials.append(m); me=bake(o); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); return me
def nsky(stars=True,glow=None,st=1.0,zen='#060a20',mid='#141d4d',hor='#3a3a86'):
    """ฟ้าค่ำไล่สี ทางช้างเผือก และดาวละเอียด"""
    w=sky(zen,mid,hor,None,power=1); n=w.node_tree.nodes;l=w.node_tree.links; bg=n['Background']; col=bg.inputs[0].links[0].from_socket; tc=[x for x in n if x.type=='TEX_COORD'][0]
    def mth(op,a,b=None):
        q=n.new('ShaderNodeMath'); q.operation=op; q.use_clamp=op=='SUBTRACT'
        for i,x in enumerate((a,b)):
            if x is None: continue
            if isinstance(x,(int,float)): q.inputs[i].default_value=x
            else: l.new(x,q.inputs[i])
        return q.outputs[0]
    def add(c0,fac,c):
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='ADD'; l.new(fac,x.inputs[0]); l.new(c0,x.inputs[6]); x.inputs[7].default_value=(*c,1); return x.outputs[2]
    d=n.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; l.new(tc.outputs['Generated'],d.inputs[0]); d.inputs[1].default_value=Vector((.80,-.10,.60)).normalized(); e=mth('POWER',mth('SUBTRACT',1,mth('ABSOLUTE',mth('ADD',d.outputs['Value'],-.22))),16); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=7; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.62; l.new(tc.outputs['Generated'],nz.inputs['Vector']); f=mth('MULTIPLY',e,mth('MULTIPLY',mth('SUBTRACT',nz.outputs[0],.36),3.2)); col=add(col,f,(.13,.11,.30)); col=add(col,mth('MULTIPLY',f,mth('SUBTRACT',nz.outputs[0],.5)),(1.3,.6,.7))
    if stars:
        for sc,th,p in((170,.10,1.6),(70,.050,3.0),(330,.14,.8)):
            v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sc; l.new(tc.outputs['Generated'],v.inputs[0]); sp=n.new('ShaderNodeSeparateColor'); l.new(v.outputs['Color'],sp.inputs[0]); a=mth('MULTIPLY',mth('POWER',mth('SUBTRACT',1,mth('DIVIDE',v.outputs['Distance'],th)),2.),mth('POWER',sp.outputs[0],5)); col=add(col,mth('MULTIPLY',a,1.0),(p*st,p*.95*st,p*.82*st))
    if glow:
        g,c,wd,k=glow; q=n.new('ShaderNodeVectorMath'); q.operation='DOT_PRODUCT'; l.new(tc.outputs['Generated'],q.inputs[0]); q.inputs[1].default_value=Vector(g).normalized()
        for ww,kk,c in((wd,k,c),(wd*4,k*.5,c),(wd*22,k*.8,'#5a4fc0')): mr=n.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs[1].default_value=1-ww; mr.inputs[2].default_value=1; mr.inputs[4].default_value=kk; l.new(q.outputs['Value'],mr.inputs[0]); col=add(col,mr.outputs[0],lin(c))
    l.new(col,bg.inputs[0]); return w
