"""ดอกบัวหลวงแบบบานได้ + ใบบัว + น้ำ ใช้ร่วมกันทุกภาพของธีมบัวหลวง"""
from flora import *
D2=math.radians
def fogmix(m,shader,near,far,col,strength=1.0):
    """หมอกตามระยะจากกล้อง: ของไกลกลืนกับฟ้า"""
    n=m.node_tree.nodes;l=m.node_tree.links; o=n['Material Output']; cd=n.new('ShaderNodeCameraData'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=near; mr.inputs[2].default_value=far; mr.interpolation_type='SMOOTHSTEP'; l.new(cd.outputs['View Distance'],mr.inputs[0])
    e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=strength; s=n.new('ShaderNodeMixShader'); l.new(mr.outputs[0],s.inputs[0]); l.new(shader,s.inputs[1]); l.new(e.outputs[0],s.inputs[2]); l.new(s.outputs[0],o.inputs[0])
def lotusmat(name='lt',base='#fff6ee',mid='#f7b6c4',tip='#d9537f',tr=.36,glow=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; o=n['Material Output']
    uv=n.new('ShaderNodeUVMap'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0],sp.inputs[0])
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(*lin(base),1); e[0].position=.12; e[1].color=(*lin(tip),1); e[1].position=1; x=e.new(.62); x.color=(*lin(mid),1); l.new(sp.outputs[1],r.inputs[0])
    # เส้นกลีบวิ่งตามยาว รวมกันที่ปลาย
    cb=n.new('ShaderNodeCombineXYZ'); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=26; l.new(sp.outputs[0],mu.inputs[0]); mv=n.new('ShaderNodeMath'); mv.operation='MULTIPLY'; mv.inputs[1].default_value=1.2; l.new(sp.outputs[1],mv.inputs[0]); l.new(mu.outputs[0],cb.inputs[0]); l.new(mv.outputs[0],cb.inputs[1])
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1; nz.inputs['Detail'].default_value=2; l.new(cb.outputs[0],nz.inputs['Vector']); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.38; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=1; mr.inputs[4].default_value=.0; l.new(nz.outputs[0],mr.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[7].default_value=(*lin(tip),1); l.new(r.outputs[0],mx.inputs[6]); iv=n.new('ShaderNodeMath'); iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; l.new(mr.outputs[0],iv.inputs[1]); k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.34; l.new(iv.outputs[0],k.inputs[0]); l.new(k.outputs[0],mx.inputs[0]); col=mx.outputs[2]
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.02; l.new(nz.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    l.new(col,p.inputs['Base Color']); p.inputs['Roughness'].default_value=.48; p.inputs['Sheen Weight'].default_value=.08
    t=n.new('ShaderNodeBsdfTranslucent'); l.new(col,t.inputs[0]); s=n.new('ShaderNodeMixShader'); s.inputs[0].default_value=tr; l.new(p.outputs[0],s.inputs[1]); l.new(t.outputs[0],s.inputs[2]); l.new(s.outputs[0],o.inputs[0]); m['out']=0; return m
LAY=[(5,1.62,.60,1.42),(6,1.74,.60,1.18),(6,1.62,.54,.98),(6,1.36,.45,.78),(5,1.02,.33,.62)] # จำนวน ยาว ครึ่งกว้าง มุมเอนตอนบานสุด (rad)
def petal(L,W,az,o,lay,seed,nu=17,nv=23,idx=0):
    """o=0 ตูม, 1 บานสุด กลีบเป็นช้อนโค้งเข้าหาแกน"""
    rd=random.Random(seed); V=[];UV=[]; L*=1-(.055*lay)*(1-o); nest=1-(.075*lay+.020*idx)*(1-o); r=.10+.018*(4-lay); z=.02*lay; lean=LAY[lay][3]*rd.uniform(.93,1.07)
    a0=1.02-.08*lay; a1=-.98+.10*lay         # ตูม: ป่องออกแล้วหุบเข้าปลาย
    b0=lean+.42; b1=lean-.52                  # บาน: เอนออก ปลายงอนขึ้น
    pr=r;pz=z; ds=L/(nv-1); tw=rd.uniform(-.12,.12)*o; ph=rd.uniform(0,9)
    for j in range(nv):
        v=j/(nv-1); th=(a0+(a1-a0)*v**.8)*(1-o)+(b0+(b1-b0)*v**.9)*o
        if j: pr+=math.sin(th)*ds; pz+=math.cos(th)*ds
        w=W*(math.sin(math.pi*(.06+.94*v)**.78)**.72*(1-.10*v) if v<1 else 0)+.012; w*=1+.10*(1-o)
        R=max(.16,abs(pr)*1.03)*(1-o)+(.62+.35*lean)*o # รัศมีโค้งขวางกลีบ: ตูมโอบแกน บานแบนลง
        for i in range(nu):
            u=i/(nu-1)*2-1; s=u*w; a=s/R; a=max(-1.9,min(1.9,a)); x=math.sin(a)*R; dp=(1-math.cos(a))*R   # dp = เข้าหาแกน
            nr=-math.cos(th); nzv=math.sin(th); dp+=.018*o*math.sin(u*5+ph)*v*v
            q=pr+nr*dp; zz=pz+nzv*dp; x+=tw*v*v*.4
            q*=nest; x*=nest; ca,sa=math.cos(az),math.sin(az); V.append((q*ca-x*sa,q*sa+x*ca,zz)); UV.append((i/(nu-1),v))
    F=[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]; return V,F,UV
def lotus(name,m,o=1,seed=1,stamen=True,sub=1,mats=None):
    """o: เลขเดียว หรือฟังก์ชัน f(ชั้น 0=นอก) -> 0..1"""
    f=o if callable(o) else (lambda k:o); rd=random.Random(seed); V=[];F=[];UV=[]
    for k,(n,L,W,le) in enumerate(LAY):
        for i in range(n):
            az=i/n*6.2832+k*.52+rd.uniform(-.09,.09)+seed; a,b,c=petal(L*rd.uniform(.95,1.05),W*rd.uniform(.94,1.06),az,f(k),k,seed*100+k*10+i,idx=i); q=len(V); V+=a; UV+=c; F+=[tuple(x+q for x in t) for t in b]
    ob=mesh(name,np.array(V),np.array(F),np.full(len(F),4),np.array(UV),np.array(F).ravel()); so=ob.modifiers.new('so','SOLIDIFY'); so.thickness=.010; sb=ob.modifiers.new('s','SUBSURF'); sb.levels=0; sb.render_levels=sub; ob.data.materials.append(m); P=[ob]
    if stamen:
        g=min(1,max(0,f(4)*1.3)); V=[];F=[] # ฝักบัวอ่อน
        for j,(rr,z) in enumerate(((.09,.05),(.13,.18),(.20,.34),(.245,.44),(.235,.475),(.16,.485),(.001,.488))):
            for i in range(32): a=i/32*6.2832; V.append((rr*math.cos(a),rr*math.sin(a),z))
        for j in range(6):
            for i in range(32): F.append((j*32+i,j*32+(i+1)%32,(j+1)*32+(i+1)%32,(j+1)*32+i))
        pod=mesh('pod',np.array(V),np.array(F),np.full(len(F),4)); pod.data.materials.append(mats[0]); P.append(pod)
        V=[];F=[]
        for i in range(15):
            a=i*2.39996; r=.185*math.sqrt((i+.5)/15); q=len(V)
            for j in range(5):
                for k in range(8): t=j/4*1.57; V.append((r*math.cos(a)+.021*math.cos(t)*math.cos(k*.7854),r*math.sin(a)+.021*math.cos(t)*math.sin(k*.7854),.487+.022*math.sin(t)))
            F+=[(q+j*8+k,q+j*8+(k+1)%8,q+(j+1)*8+(k+1)%8,q+(j+1)*8+k) for j in range(4) for k in range(8)]
        sd=mesh('seed',np.array(V),np.array(F),np.full(len(F),4)); sd.data.materials.append(mats[1]); P.append(sd)
        V=[];F=[]; N=150
        for i in range(N):
            a=i*2.39996; le=(.25+.62*g)*rd.uniform(.8,1.2); L=rd.uniform(.40,.52); q=len(V); r=.12; z=.06
            for j in range(7):
                t=j/6; th=le*(1.2-.75*t); r+=math.sin(th)*L/6; z+=math.cos(th)*L/6; wd=.007 if t<.68 else .017
                for k in range(4): b=k*1.5708; V.append((r*math.cos(a)-wd*math.cos(b)*math.sin(a),r*math.sin(a)+wd*math.cos(b)*math.cos(a),z+wd*math.sin(b)))
            F+=[(q+j*4+k,q+j*4+(k+1)%4,q+(j+1)*4+(k+1)%4,q+(j+1)*4+k) for j in range(6) for k in range(4)]
        st=mesh('st',np.array(V),np.array(F),np.full(len(F),4)); st.data.materials.append(mats[2]); P.append(st)
    return P
def lmats(): return [mat('pod',lin('#c9d06a'),.5,sss=.2),mat('seed',lin('#f0e08a'),.4),mat('stm',lin('#ffc93c'),.5,sss=.15)]
def pad(name,m,R=1.6,seed=1,wave=.10,cup=.12,nr=16,na=96):
    """ใบบัว กลมขอบพลิ้ว เส้นใบแผ่จากกลาง"""
    V=[];UV=[]
    for j in range(nr+1):
        t=j/nr
        for i in range(na):
            a=i/na*6.2832; rr=R*t*(1+.035*math.sin(3*a+seed)+.02*math.sin(7*a+2*seed)); z=cup*(t**2)+wave*t**3*(math.sin(5*a+seed)+.6*math.sin(9*a+seed*2.3))-.06*math.exp(-(t*7)**2); V.append((rr*math.cos(a),rr*math.sin(a),z)); UV.append((a/6.2832,t))
    F=[(j*na+i,(j+1)*na+i,(j+1)*na+(i+1)%na,j*na+(i+1)%na) for j in range(nr) for i in range(na)]
    o=mesh(name,np.array(V),np.array(F),np.full(len(F),4),np.array(UV),np.array(F).ravel()); sb=o.modifiers.new('s','SUBSURF'); sb.levels=0; sb.render_levels=1; o.data.materials.append(m); return o
def padmat(name,a='#27502f',b='#6f9a58',rim='#b9a45c'):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; uv=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs['Object'],sp.inputs[0])
    at=n.new('ShaderNodeMath'); at.operation='ARCTAN2'; l.new(sp.outputs[1],at.inputs[0]); l.new(sp.outputs[0],at.inputs[1]); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=10.5; l.new(at.outputs[0],mu.inputs[0]); c=n.new('ShaderNodeMath'); c.operation='COSINE'; l.new(mu.outputs[0],c.inputs[0]); ab=n.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; l.new(c.outputs[0],ab.inputs[0]); pw=n.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=26; l.new(ab.outputs[0],pw.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*lin(a),1); mx.inputs[7].default_value=(*lin(b),1); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; l.new(uv.outputs['Object'],nz.inputs['Vector']); ad=n.new('ShaderNodeMath'); ad.operation='ADD'; ad.use_clamp=True; l.new(nz.outputs[0],ad.inputs[0]); k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.5; l.new(pw.outputs[0],k.inputs[0]); l.new(k.outputs[0],ad.inputs[1]); l.new(ad.outputs[0],mx.inputs[0])
    l.new(mx.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.42; p.inputs['Sheen Weight'].default_value=.15; b2=n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.5; b2.inputs['Distance'].default_value=.03; l.new(pw.outputs[0],b2.inputs['Height']); l.new(b2.outputs[0],p.inputs['Normal']); return m
def stalk(a,b,m,r=.05,bend=.15,seed=1):
    a,b=Vector(a),Vector(b); rd=random.Random(seed); s=Vector((rd.uniform(-1,1),rd.uniform(-1,1),0))*bend; V=[];F=[]; n=14
    for j in range(n+1):
        t=j/n; p=a.lerp(b,t)+s*math.sin(t*math.pi)
        for i in range(10): q=i*.62832; V.append((p.x+r*math.cos(q),p.y+r*math.sin(q),p.z))
    F=[(j*10+i,j*10+(i+1)%10,(j+1)*10+(i+1)%10,(j+1)*10+i) for j in range(n) for i in range(10)]; o=mesh('stk',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); return o
def sky(zen,mid,hor,sun=None,sunpos=(0,1,.12),power=1,size=.05):
    """ฟ้ารุ่งเช้าไล่สี + ดวงอาทิตย์หลังหมอก ใช้เป็นทั้งฉากหลังและแสงสะท้อนในน้ำ"""
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes;l=w.node_tree.links; g=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Generated'],sp.inputs[0]); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(*lin(hor),1); e[0].position=.0; e[1].color=(*lin(zen),1); e[1].position=.62; x=e.new(.2); x.color=(*lin(mid),1); l.new(sp.outputs[2],r.inputs[0]); col=r.outputs[0]
    if sun:
        d=n.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; l.new(g.outputs['Generated'],d.inputs[0]); d.inputs[1].default_value=Vector(sunpos).normalized(); 
        for wd,k in((size,1.0),(size*4,.35),(size*22,.35)):
            mr=n.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs[1].default_value=1-wd; mr.inputs[2].default_value=1; mr.inputs[4].default_value=k; l.new(d.outputs['Value'],mr.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='ADD'; l.new(mr.outputs[0],mx.inputs[0]); l.new(col,mx.inputs[6]); mx.inputs[7].default_value=(*lin(sun),1); col=mx.outputs[2]
    l.new(col,n['Background'].inputs[0]); n['Background'].inputs[1].default_value=power; return w
def water(size,col='#1f4a4a',bump=.05,scale=1.2,fog=None,t=0,rough=.06):
    o=mesh('water',np.array([(-size,-size,0),(size,-size,0),(size,size,0),(-size,size,0)]),np.array([0,1,2,3]),np.array([4])); m=mat('wt',lin(col),rough,**{'Specular_IOR_Level':.9}); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1.8,1); mp.inputs['Location'].default_value=(0,0,t); l.new(tc.outputs['Object'],mp.inputs[0]); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=3; l.new(mp.outputs[0],nz.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=bump; l.new(nz.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    if fog: fogmix(m,p.outputs[0],*fog)
    o.data.materials.append(m); return o
