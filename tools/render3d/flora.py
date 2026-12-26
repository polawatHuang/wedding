import sys;sys.path.insert(0,'.')
import bpy,math,random,numpy as np
from mathutils import Vector,Matrix,noise
from human import mesh,mat,setup,cam,area,world,render,clear
def lin(h): c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def petalmat(name,deep,mid,lite):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; o=n['Material Output']
    a=n.new('ShaderNodeVertexColor'); a.layer_name='g'; sp=n.new('ShaderNodeSeparateColor'); l.new(a.outputs[0],sp.inputs[0])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(*lin(deep),1); e[0].position=.05; e[1].color=(*lin(lite),1); e[1].position=1; x=e.new(.55); x.color=(*lin(mid),1); l.new(sp.outputs[0],r.inputs[0])
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.35; l.new(r.outputs[0],mx.inputs[6]); l.new(nz.outputs[0],mx.inputs[7]); 
    gm=n.new('ShaderNodeBrightContrast'); gm.inputs[1].default_value=.12; l.new(mx.outputs[2],gm.inputs[0]); col=gm.outputs[0]
    l.new(col,p.inputs['Base Color']); p.inputs['Roughness'].default_value=.55; p.inputs['Sheen Weight'].default_value=.04; p.inputs['Sheen Roughness'].default_value=.4
    # เส้นกลีบ
    w=n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=14; w.inputs['Distortion'].default_value=1.5; uv=n.new('ShaderNodeUVMap'); l.new(uv.outputs[0],w.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.035; b.inputs['Distance'].default_value=.02; l.new(w.outputs[1],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    t=n.new('ShaderNodeBsdfTranslucent'); l.new(col,t.inputs[0]); s=n.new('ShaderNodeMixShader'); s.inputs[0].default_value=.28; l.new(p.outputs[0],s.inputs[1]); l.new(t.outputs[0],s.inputs[2]); l.new(s.outputs[0],o.inputs[0]); return m
def rose(name,m,seed,openness=1,n=46,nu=17,nv=17):
    """กลีบเรียงตามมุมทอง กลีบในม้วนแน่น กลีบนอกบานและปลายม้วนออก"""
    rd=random.Random(seed); V=[];F=[];C=[];UV=[]
    for k in range(n):
        t=(k/(n-1)); a0=k*2.39996+rd.uniform(-.25,.25)
        R=.05+.50*t**.95; H=.50+.10*math.sin(t*2.6)-.30*t**2.2*openness; wid=(1.75-1.05*t)+rd.uniform(-.08,.08) # ครึ่งมุมที่กลีบโอบ
        lean=(-.10+1.18*t**1.25*openness); curl=.06+.62*t**1.3*rd.uniform(.75,1.25); ph=rd.uniform(0,9); base=len(V); asym=rd.uniform(-.12,.12)
        for j in range(nv):
            v=j/(nv-1)
            for i in range(nu):
                u=i/(nu-1)*2-1
                prof=(math.sin(min(1,v*1.25+.12)*math.pi/2))**.7; edge=1-.16*abs(u)**2.6*v-.05*math.exp(-(u*9)**2)*v**6*(1 if t>.35 else 0)
                w=wid*prof*u; vv=v*edge
                L=vv*(.62+.32*t); ang=lean*(vv**1.1)*(.55+.45*vv)
                cup=.10*t*math.sin(vv*math.pi)
                rr=R*(.35+.65*min(1,vv*2.2))*(1-.10*(1-t)*vv)+math.sin(ang)*L*.8+cup
                zz=math.cos(ang)*L*(H/.5)*.95
                cr=max(0,vv-.70)/.30; cr=cr*cr*(.35+.65*abs(math.cos(u*1.2+ph*.3))); rr+=cr*curl*.24; zz-=cr*curl*.17
                wr=noise.noise(Vector((u*1.7+ph,vv*2.2,k*3.1)))*.055*(.25+t)*vv; rr+=wr; zz+=.6*wr*math.cos(ph)
                a=a0+w/(1+.25*t)+asym*vv
                V.append((math.cos(a)*rr,math.sin(a)*rr,zz-.12*t)); C.append(min(1,max(0,.10+.62*vv**1.4+.22*t+.35*cr))); UV.append(((u+1)/2,v))
        for j in range(nv-1):
            for i in range(nu-1): q=base+j*nu+i; F.append((q,q+1,q+nu+1,q+nu))
    o=mesh(name,np.array(V),np.array(F),np.full(len(F),4),np.array(UV),np.array(F).ravel()); at=o.data.color_attributes.new('g','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.array([(c,c,c,1) for c in C],'f4').ravel())
    so=o.modifiers.new('so','SOLIDIFY'); so.thickness=.007; sb=o.modifiers.new('s','SUBSURF'); sb.levels=0; sb.render_levels=1; o.data.materials.append(m); return o
def leafmat(name,a,b):
    m=petalmat(name,a,a,b); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55; m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.05; return m
def sprig(name,m,seed,L=2.2,size=.42,n=9,stem=None):
    rd=random.Random(seed); V=[];F=[];C=[]; p=Vector((0,0,0)); d=Vector((1,0,.15)); bend=rd.uniform(-.09,.09); pts=[p.copy()]
    def leaf(p,ang,s,tilt):
        b=len(V); nu,nv=7,11; ax=Vector((math.cos(ang),math.sin(ang),tilt)).normalized(); sd=Vector((-ax.y,ax.x,rd.uniform(-.4,.4))).normalized(); up=ax.cross(sd)
        for j in range(nv):
            v=j/(nv-1); wd=.36*math.sin(math.pi*v**.8)**.85*(1-.25*v)
            for i in range(nu):
                u=i/(nu-1)*2-1; q=p+ax*(v*s)+sd*(u*wd*s)+up*(s*(.16*abs(u)**1.5*wd*2.2-.20*v*v+.02*math.sin(v*17+u*3))); V.append(q); C.append(.25+.6*(1-abs(u))*(.4+.6*v)+rd.uniform(-.05,.05))
        for j in range(nv-1):
            for i in range(nu-1): q=b+j*nu+i; F.append((q,q+1,q+nu+1,q+nu))
    for k in range(n):
        an=math.atan2(d.y,d.x)+bend; d=Vector((math.cos(an),math.sin(an),d.z*.9)); p=p+d*(L/n); pts.append(p.copy()); s=size*(1.12-.62*k/n)*rd.uniform(.88,1.12)
        for sg in(-1,1): leaf(p,an+sg*rd.uniform(.65,1.0),s,rd.uniform(-.1,.45))
    leaf(p,math.atan2(d.y,d.x),size*.55,.1)
    b=len(V) # ก้าน
    for k,q in enumerate(pts):
        r=.018*(1.4-k/len(pts))
        for i in range(6): a=i/6*6.283; V.append(q+Vector((0,math.cos(a)*r,math.sin(a)*r))); C.append(.05)
    for k in range(len(pts)-1):
        for i in range(6): F.append((b+k*6+i,b+k*6+(i+1)%6,b+(k+1)*6+(i+1)%6,b+(k+1)*6+i))
    o=mesh(name,np.array([tuple(v) for v in V]),np.array(F),np.full(len(F),4)); at=o.data.color_attributes.new('g','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.array([(c,c,c,1) for c in C],'f4').ravel()); o.data.materials.append(m); return o
PAL=dict(wine=('#120105','#4a0411','#8a0f22'),plum=('#0d0104','#2b030b','#560a18'),peach=('#b8501c','#ee9552','#ffcf9c'),clay=('#8a240c','#cc5a30','#ee9468'),blush=('#c06a55','#eeb3a0','#ffe6d8'))
def bake(o):
    # รวม modifier ลงเมช เพื่อให้สำเนาใช้ข้อมูลร่วมกัน เรนเดอร์เร็วขึ้นมาก
    d=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(d)); m=list(o.data.materials); bpy.data.objects.remove(o); me.name='b'; return me
def put(me,loc,s=1,rot=(0,0,0)):
    o=bpy.data.objects.new('i',me); bpy.context.collection.objects.link(o); o.location=loc; o.scale=(s,)*3; o.rotation_euler=rot; return o
def catcher(size=60,z=0):
    o=mesh('sc',np.array([(-size,-size,z),(size,-size,z),(size,size,z),(-size,size,z)]),np.array([0,1,2,3]),np.array([4])); o.is_shadow_catcher=True; return o
if __name__=='__main__':
    clear(); 
    for i,(k,p) in enumerate(PAL.items()):
        o=rose(k,petalmat(k,*p),i+3,openness=[1,.9,1.05,.85,1.1][i]); o.location=(i*1.75,0,0); o.rotation_euler=(.35,.1,i)
    lm=leafmat('lf','#3a2414','#a07a4c'); lg=leafmat('lg','#2f3a1c','#8b9560')
    for i in range(4): s=sprig('s',[lm,lg][i%2],i,); s.location=(i*2.1-.6,-1.9,0); s.rotation_euler=(.2,0,.15)
    setup(1300,640,48,exposure=.5,look='AgX - Medium High Contrast'); world((1,.93,.88),.45); area((-2,3,7),(3.5,0,0),3,900,(1,.93,.85)); area((9,-3,4),(3.5,0,0),4,260,(1,.8,.75)); cam((3.5,-.6,14),(3.5,-.6,0),ortho=9.2); render('./out/f/rose.png')
