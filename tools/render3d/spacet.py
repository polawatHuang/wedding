"""ธีมทะยานสู่ดวงจันทร์: spacet.py <hero|pad|rocket|moon|earth|ชิ้นส่วน> [low]
ชิ้นส่วน: top bot swag spray petals gback gfront dome sat"""
import sys; ARG=sys.argv[1:]
from kit7 import *
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/space/'; q=.4 if LOW else 1.; sm=lambda n:max(8,int(n*(.35 if LOW else 1))); LK='AgX - Medium High Contrast'
CORAL,GOLD,NAVY,PERI,LILA,IVORY='#ff6f4e','#eab55c','#262c63','#8794e6','#c6b4ee','#f6f3ee'
def em(name,c,e): m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; x=n.new('ShaderNodeEmission'); x.inputs[0].default_value=(*lin(c),1); x.inputs[1].default_value=e; l.new(x.outputs[0],n['Material Output'].inputs[0]); return m
def rock(name,c1,c2,sc=2.2,bump=.05):
    m=paper(name,c1,.95,.8,sc*6); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=sc; z.inputs['Detail'].default_value=7; l.new(tc.outputs['Object'],z.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.35; e[0].color=(*lin(c1),1); e[1].position=.68; e[1].color=(*lin(c2),1); l.new(z.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); return m
def mats():
    return dict(w=mat('rw',lin(IVORY),.28,Coat_Weight=.6),c=mat('rc',lin(CORAL),.28,Coat_Weight=.6),n=mat('rn',lin(NAVY),.3,Coat_Weight=.5),g=goldm('rg',GOLD,.24),s=mat('rs',lin('#aeb6cc'),.30,Metallic=.9),k=mat('rk',lin('#39405e'),.45,Metallic=.7),p=mat('rp',lin(PERI),.3,Coat_Weight=.5),l=mat('rl',lin(LILA),.32,Coat_Weight=.5),moon=rock('mn','#b9b7c8','#dedbe6'),moond=rock('md','#8d8ba4','#b8b5c8'),lit=em('lit','#ffc468',2.6),win=em('win','#ffc979',2.4))
def fls():
    return [V_.clayrose(petalmat('q%d'%i,*c),i+2,o) for i,(c,o) in enumerate(((('#e6d5cc','#fbf3ec','#ffffff'),1),(('#e2664a','#ff9d80','#ffe0d2'),.95),(('#a99be0','#d3c8f6','#f5f0ff'),1),(('#f0b9a2','#ffdccb','#fff4ec'),1.05)))],[bake(sprig('s',leafmat('lf%d'%i,*c),i,n=7,size=.5)) for i,c in enumerate((('#5d6f8a','#aebfd2'),('#7685a8','#c5cfe6')))]
def cluster(FL,LF,c,r,rd,n=14,lf=8,up=(0,0,1),sc=(.34,.58)):
    Z=Vector(up).normalized(); Qm=Z.to_track_quat('Z','Y'); c=Vector(c)
    for i in range(lf): a=i/lf*6.283+rd.uniform(-.2,.2); o=put(rd.choice(LF),c+Qm@Vector((math.cos(a)*r*.5,math.sin(a)*r*.5,0)),r*rd.uniform(.42,.62)); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Qm@Matrix.Rotation(a,3,'Z').to_quaternion()@Matrix.Rotation(-.15,3,'Y').to_quaternion()
    for i in range(n): k=(i/n)**.55; a=i*2.39996; s=r*rd.uniform(*sc)*(1.2-.45*k); v=Vector((math.cos(a)*k,math.sin(a)*k,0)); o=put(rd.choice(FL),c+Qm@(v*r*.8+Vector((0,0,.35*r*(1-k*k)+.1*r))),s); o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Qm@(Vector((0,0,1))+v*.75)).to_track_quat('Z','Y')
RP=[(0,5.62),(.03,5.60),(.10,5.42),(.24,5.08),(.40,4.66),(.55,4.18),(.67,3.62),(.735,3.0),(.75,2.4),(.71,1.75),(.60,1.12),(.46,.72)]
def rr(z): zs=[p[1] for p in RP][::-1]; return float(np.interp(z,zs,[p[0] for p in RP][::-1]))
def rocket(M,FL,LF,x=0,y=0,z=0,s=1.,bowon=True):
    """จรวดทรงย้อนยุคสูง 5.62 หน่วย คาดพวงกุหลาบ"""
    O0=set(bpy.context.scene.objects); rd=random.Random(5); fine=np.interp(np.linspace(0,1,60),np.linspace(0,1,len(RP)),[p[0] for p in RP]),np.interp(np.linspace(0,1,60),np.linspace(0,1,len(RP)),[p[1] for p in RP])
    P=[(rr(zz),zz) for zz in np.linspace(.72,5.62,120)]; low=[p for p in P if p[1]<=4.22]; hi=[p for p in P if p[1]>=4.20]; turned(0,0,0,low,M['w'],96); turned(0,0,0,[(max(a,0),b) for a,b in hi],M['c'],96)
    for zz,h,m in((4.18,.09,'g'),(1.30,.30,'c'),(1.26,.045,'g'),(1.62,.045,'g'),(.72,.07,'g')): turned(0,0,0,[(rr(zz+h*t)+.018,zz+h*t) for t in np.linspace(0,1,8)],M[m],96)
    turned(0,0,0,[(.40,.74),(.34,.56),(.42,.36),(.50,.16),(.46,.16),(.38,.36),(.0,.60)],M['k'],64); turned(0,0,5.6,[(0,.42),(.012,.40),(.012,.0),(.05,-.02)],M['g'],16); put(A_.sph(M['g'],1,16),(0,0,6.02),.045)
    # หน้าต่างกลมสองบาน บนใหญ่มีหัวใจ
    for zz,r_ in((3.30,.30),(2.42,.19)):
        yy=-rr(zz); bpy.ops.mesh.primitive_torus_add(major_radius=r_,minor_radius=.052,major_segments=64,minor_segments=16,location=(0,yy-.005,zz),rotation=(math.pi/2-.06,0,0)); o=bpy.context.object; o.data.materials.append(M['g']); bpy.ops.object.shade_smooth(); bpy.ops.mesh.primitive_cylinder_add(radius=r_,depth=.05,location=(0,yy+.02,zz),rotation=(math.pi/2-.06,0,0)); bpy.context.object.data.materials.append(M['win'])
        if r_>.2:
            for k in range(12): a=k/12*6.283; put(A_.sph(M['s'],1,8),(math.cos(a)*(r_+.10),yy+.03+.02*abs(math.cos(a)),zz+math.sin(a)*(r_+.10)),.018)
    hv=[(.15*math.sin(a)**3,-rr(3.3)-.045,3.31+.15*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16) for a in np.linspace(0,6.2832,48,endpoint=False)]; o=mesh('hh',np.array(hv),np.arange(48),np.array([48]),smooth=False); o.data.materials.append(M['c']); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03
    # ครีบสามใบ
    for a in(-math.pi/2+math.pi,-math.pi/2-1.15,-math.pi/2+1.15):
        pr=[(.60,1.95),(.86,1.72),(1.12,1.28),(1.30,.72),(1.36,.0),(1.24,.0),(1.08,.34),(.82,.62),(.44,.80)]; V=np.array([(r_*math.cos(a),r_*math.sin(a),zz) for r_,zz in pr]); o=mesh('fin',V,np.arange(len(pr)),np.array([len(pr)]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.10; so.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.045; b.segments=4; o.data.materials.append(M['c']); put(A_.sph(M['g'],1,14),(1.30*math.cos(a),1.30*math.sin(a),.05),.09)
    # พวงกุหลาบรอบลำตัว
    for k in range(34): a=k/34*6.283; zz=1.98+.10*math.sin(a*4); r_=rr(zz)+.03; d=Vector((math.cos(a),math.sin(a),.12)); o=put(FL[(k*7)%4],(r_*math.cos(a),r_*math.sin(a),zz),.155*rd.uniform(.85,1.15)); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); 
    for k in range(26): a=k/26*6.283; zz=1.98+.10*math.sin(a*4)+rd.choice((-.10,.10)); o=put(rd.choice(LF),((rr(zz)+.01)*math.cos(a),(rr(zz)+.01)*math.sin(a),zz),.17); o.rotation_euler=Vector((-math.sin(a)*rd.choice((-1,1)),math.cos(a),.4)).to_track_quat('X','Z').to_euler()
    if bowon: b=bow(satinm('rb','#fff3e6',.28),s=.155); b.rotation_euler=(math.pi/2,0,0); b.location=(0,-rr(1.98)-.10,1.93)
    e=bpy.data.objects.new('rk',None); bpy.context.collection.objects.link(e)
    for o in bpy.context.scene.objects:
        if o not in O0 and o is not e and not o.parent: o.parent=e
    e.location=(x,y,z); e.scale=(s,)*3; return e
def crater(X,Y,cx,cy,r,d): t=np.hypot(X-cx,Y-cy)/r; return -d*np.clip(1-t*t,0,1)**1.1+d*.42*np.exp(-((t-1.06)/.17)**2)
def heartc(X,Y,cx,cy,s,d): u=(X-cx)/s; v=(Y-cy)/s; f=(u*u+v*v-1)**3-u*u*v**3; t=np.clip(-np.sign(f)*np.abs(f)**(1/3)*1.5,-1,1); return -d*np.clip(t,0,1)**.6+d*.55*np.exp(-((t+.12)/.20)**2)
def ground(M,y0,y1,xw,seed=3,flat=None,n=900,cr=60):
    yy=y0+(y1-y0)*np.linspace(0,1,n)**2.0; xx=np.linspace(-1,1,520); X=xx[None]*(xw*(yy[:,None]/y1*.9+.1)); Y=yy[:,None]*np.ones_like(X); Z=.55*nz2(X,Y,9,seed)*np.clip((Y-8)/16,0,1)+.07*nz2(X,Y,1.3,seed+1); rd=random.Random(seed)
    for i in range(cr): cy=y0+(y1-y0)*rd.random()**1.9; cx=rd.uniform(-1,1)*xw*(cy/y1*.9+.1); r=rd.uniform(.15,.75)*(.5+cy/22); Z+=crater(X,Y,cx,cy,r,r*.20)*(1 if flat is None else np.clip(np.hypot(cx-flat[0],cy-flat[1])/flat[2]-1,0,1))
    Z+=3.2*np.clip((Y-34)/30,0,1)**1.2*(.35+.9*np.abs(nz2(X,Y,17,seed+9)))*np.clip(np.abs(X+2)/16,.10,1); return X,Y,Z
def footprint(X,Y,Z,cx,cy,a,s=.16):
    c,s_=math.cos(a),math.sin(a); u=((X-cx)*c+(Y-cy)*s_)/s; v=(-(X-cx)*s_+(Y-cy)*c)/(s*1.0); t=np.hypot(u/(.42+.08*np.sign(v)),v/1.1); Z-=.028*np.clip(1.4-t*1.4,0,1)**.5*(1+.3*np.sin(v*17)); return Z
def sky(name,w,h,seed,cols,neb=1.,stars=2600):
    """ฟ้าอวกาศ: ไล่สี เนบิวลา ดาวเล็กใหญ่"""
    Y,X=np.mgrid[0:h,0:w].astype('f4'); v=Y/h; C=np.array([[int(c[i:i+2],16)/255 for i in(5,3,1)] for _,c in cols]); P=[p for p,_ in cols]; a=np.stack([np.interp(v,P,C[:,k]) for k in range(3)],-1); f=nz2(X,Y,w*.55,seed,6,.55); g=nz2(X+99,Y,w*.35,seed+5,6,.55); m=np.exp(-((X/w-.5+(.55-v)*.9+f*.35)/.24)**2)
    a+=neb*(m*(.55+.45*g))[...,None].clip(0)*np.array([.60,.24,.40])*.55+neb*(np.exp(-((X/w-.62+(.5-v)*.9+g*.35)/.10)**2)*(.5+.5*f))[...,None].clip(0)*np.array([.52,.45,.85])*.30; rg=np.random.default_rng(seed); S=np.zeros((h,w,3),'f4'); 
    for i in range(stars): x,y=rg.random()*w,rg.random()*h; k=rg.random()**7; r=.55+2.0*k; c=[(1,1,1),(1,.92,.80),(.80,.88,1)][rg.integers(3)][::-1]; cv2.circle(S,(int(x*8),int(y*8)),int(r*8*w/900),[float(q_*(.25+.75*k**.5)) for q_ in c],-1,cv2.LINE_AA,3)
    a=a+S+cv2.GaussianBlur(S,(0,0),4*w/900)*1.5; cv2.imwrite(name,(np.clip(a,0,1)*255).astype('u1'))
def earth(x,y,z,R,rot=(0.35,0,-1.35),em_=.16):
    m=mat('ea',(1,1,1),.55); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath('tex/earth.jpg')); l.new(tc.outputs['UV'],t.inputs[0]); hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.35; hs.inputs['Value'].default_value=1.5; l.new(t.outputs[0],hs.inputs['Color']); c=n.new('ShaderNodeTexImage'); c.image=bpy.data.images.load(os.path.abspath('tex/clouds.png')); l.new(tc.outputs['UV'],c.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(c.outputs['Alpha'],mx.inputs[0]); l.new(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(1,1,1,1); l.new(mx.outputs[2],p.inputs['Base Color']); l.new(mx.outputs[2],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=em_
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=80,radius=R,location=(x,y,z),rotation=rot); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.visible_diffuse=False
    a=bpy.data.materials.new('at'); a.use_nodes=True; n=a.node_tree.nodes;l=a.node_tree.links; lw=n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(0,0,0,1); e[1].position=1; e[1].color=(0,0,0,1); k=e.new(.80); k.color=(.60,)*3+(1,); k=e.new(.55); k.color=(.06,)*3+(1,); l.new(lw.outputs['Facing'],r.inputs[0]); x_=n.new('ShaderNodeEmission'); x_.inputs[0].default_value=(.30,.60,1,1); x_.inputs[1].default_value=1.7; tr=n.new('ShaderNodeBsdfTransparent'); ms=n.new('ShaderNodeMixShader'); l.new(r.outputs[0],ms.inputs[0]); l.new(tr.outputs[0],ms.inputs[1]); l.new(x_.outputs[0],ms.inputs[2]); l.new(ms.outputs[0],n['Material Output'].inputs[0]); bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=80,radius=R*1.045,location=(x,y,z)); g=bpy.context.object; g.data.materials.append(a); bpy.ops.object.shade_smooth(); g.visible_shadow=False; g.visible_diffuse=False; return o
def dome(M,FL,LF,x,y,z,s,seed=1):
    """ครอบแก้วใส่กุหลาบ ตั้งบนฐานทอง"""
    rd=random.Random(seed); gm=bpy.data.materials.new('dg'); gm.use_nodes=True; n=gm.node_tree.nodes;l=gm.node_tree.links; tp=n.new('ShaderNodeBsdfTransparent'); gs=n.new('ShaderNodeBsdfGlossy'); gs.inputs['Roughness'].default_value=.05; lw=n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.25; mr=n.new('ShaderNodeMath'); mr.operation='MULTIPLY_ADD'; mr.inputs[1].default_value=.55; mr.inputs[2].default_value=.05; l.new(lw.outputs['Facing'],mr.inputs[0]); mx=n.new('ShaderNodeMixShader'); l.new(mr.outputs[0],mx.inputs[0]); l.new(tp.outputs[0],mx.inputs[1]); l.new(gs.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0])
    o=turned(x,y,z+.12*s,[(.62*s,0),(.62*s,.55*s)]+[(.62*s*math.cos(a),.55*s+.62*s*math.sin(a)) for a in np.linspace(0,1.5708,16)],gm,64); o.visible_shadow=False; turned(x,y,z,[(0,0),(.74*s,0),(.76*s,.03*s),(.72*s,.10*s),(.66*s,.12*s),(0,.12*s)],M['g'],64); put(A_.sph(M['g'],1,16),(x,y,z+1.32*s),.05*s)
    for k in range(9): a=k*2.4; r=.13*s*math.sqrt(k); h=(.62-.05*k)*s; px,py=x+r*math.cos(a),y+r*math.sin(a); tube([(x+(px-x)*.3,y+(py-y)*.3,z+.12*s),(px,py,z+.12*s+h)],.012*s,mat('st',lin('#7685a8'),.6),6); o=put(FL[k%4],(px,py,z+.12*s+h),.17*s); o.rotation_euler=Vector((px-x,py-y,.35*s)).to_track_quat('Z','Y').to_euler(); o=put(rd.choice(LF),(px,py,z+.12*s+h*.55),.22*s); o.rotation_euler=(0,-.5,a)
def lamp(M,x,y,z,s):
    """โคมดาวบนเสาทอง"""
    tube([(x,y,z-.1),(x,y,z+.95*s)],.022*s,M['g'],8); P=[(math.cos(a)*r,math.sin(a)*r) for k in range(10) for a,r in((1.5708+k*.62832,.20*s if k%2==0 else .092*s),)]; o=mesh('sl',np.array([(x+a,y,z+1.10*s+b) for a,b in P]),np.arange(10),np.array([10]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.09*s; so.offset=0; bv=o.modifiers.new('b','BEVEL'); bv.width=.02*s; bv.segments=3; o.data.materials.append(M['lit']); L=bpy.data.lights.new('l','POINT'); L.energy=26*s*s; L.color=(1,.70,.38); L.shadow_soft_size=.15; lo=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(lo); lo.location=(x,y-.15,z+1.05*s)
def rocks(m,P,rd):
    for x,y,z,s in P:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(x,y,z)); o=bpy.context.object; sd=rd.random()*50
        for v in o.data.vertices: c=v.co; k=1+.34*noise.noise(c*1.1+Vector((sd,0,0)))+.12*noise.noise(c*3+Vector((0,sd,0))); v.co=c*k
        o.scale=(s*rd.uniform(.9,1.3),s*rd.uniform(.8,1.1),s*rd.uniform(.6,.85)); o.rotation_euler=(0,0,rd.uniform(0,6)); o.data.materials.append(m); bpy.ops.object.shade_smooth()
from mathutils import noise
def bloom(src,dst,th=.80,k=.55,sig=(6,22,60)):
    a=cv2.imread(src,-1).astype('f4')/255; c=a[...,:3]; b=np.clip(c-th,0,1)/(1-th)*c; w=a.shape[1]/900; g=sum(cv2.GaussianBlur(b,(0,0),s*w) for s in sig)/len(sig); a[...,:3]=1-(1-c)*(1-np.clip(g*k*2,0,1)); cv2.imwrite(dst,(np.clip(a,0,1)*255).astype('u1'))
if W=='hero':
    clear(); M=mats(); FL,LF=fls(); rd=random.Random(4); sky('tex/sky.png',1350,1950,7,((0,'#0d1038'),(.28,'#1c1b58'),(.50,'#46337f'),(.62,'#8a5a9c'),(.70,'#d98a8c'),(1,'#e8a48f')))
    X,Y,Z=ground(M,4.2,90,60,3,(0,8,4.0)); Z+=heartc(X,Y/2.1,-1.0,5.6,1.15,.26)
    for k in range(13): t=k/12; cx=.55+2.1*t**1.3; cy=8.6+6.0*t; footprint(X,Y,Z,cx+(.13 if k%2 else -.13),cy,-.32,.17)
    grid('gd',X,Y,Z,M['moon'],False); gz=lambda x,y:float(Z[np.unravel_index(np.argmin((X-x)**2+(Y-y)**2),X.shape)])
    'norocket' in ARG or rocket(M,FL,LF,1.86,15.6,gz(1.86,15.6)-.06,.98); earth(-14,300,30,39)
    dome(M,FL,LF,-1.36,8.2,gz(-1.36,8.2)-.03,.60,2)
    for x,y,s in((1.62,7.0,.8),(-2.05,10.2,.95),(1.95,11.0,.95),(-1.75,14.5,1.05),(-3.1,16.8,1.1)): lamp(M,x,y,gz(x,y),s)
    rocks(M['moond'],[(x,y,gz(x,y)+.02,s) for x,y,s in((-1.55,6.35,.24),(-1.15,6.15,.13),(1.55,6.3,.27),(1.12,6.1,.14),(1.9,7.9,.22),(-2.3,8.8,.30),(3.6,13,.4),(-3.6,13,.5),(-4.4,20,.9),(5.2,21,.8))],rd)
    for x,y,r,n_ in((-1.62,6.55,.36,13),(1.66,6.45,.38,14),(1.36,6.12,.20,7),(-1.30,6.05,.20,7)): cluster(FL,LF,(x,y-.05,gz(x,y)+.20),r,rd,n_,7,(0,-.7,.8))
    s=pcam(0,1.9,.9,.38); card('tex/sky.png',-187,187,-150,391,410,1.0); world((.42,.36,.70),.55); sunlight((.55,.42,-.42),3.6,(1,.90,.80),.02); area((-7,3,8),(0,12,0),6,900,(.62,.58,1)); area((2.6,8,4),(1.8,15.6,3),2.5,420,(1,.66,.56))
    setup(int(900*q),int(1950*q),sm(110),film=False,exposure=.12,look=LK); bpy.context.scene.render.image_settings.color_mode='RGB'; nm='heron' if 'norocket' in ARG else 'hero'; render(D+nm+'_raw.png'); bloom(D+nm+'_raw.png',D+nm+'.png',.82,.5)

# ---------- ลานปล่อยจรวดยามเย็น (หน้าซอง) ----------
if W in('pad','padrk'):
    clear(); M=mats(); FL,LF=fls(); rd=random.Random(8); sky('tex/dusk.png',1350,2340,21,((0,'#0b0d33'),(.30,'#1d1c5a'),(.46,'#4b3580'),(.57,'#a0608f'),(.64,'#ee9a7c'),(1,'#f2b48c')),.5,1500)
    if W=='padrk': rocket(M,FL,LF,0,13.4,.60,.76)
    else:
        conc=paper('cc','#6d6a8c',.8,.4,3); yy,xx=np.mgrid[2:60:80j,-40:40:80j]; grid('fl',xx,yy,xx*0-.02,mat('fl',lin('#3a3a66'),.55),False)
        turned(0,13.4,0,[(0,.30),(2.5,.30),(2.6,.24),(2.75,.0)],conc,96); turned(0,13.4,.29,[(2.32,0),(2.32,.05),(2.44,.05),(2.44,0)],M['g'],96); turned(0,13.4,.30,[(.50,0),(.50,.32),(.66,.32),(.80,0)],M['s'],64); [put(A_.sph(M['lit'],1,10),(2.6*math.cos(a),13.4+2.6*math.sin(a),.30),.055) for a in np.linspace(0,6.2832,40,endpoint=False)]
        # หอส่งจรวดซ้ายขวา
        for sg,H_ in((-1,5.3),(1,3.5)):
            X0=sg*1.95; Y0=14.3; hw=.30
            for a in(-hw,hw):
                for b in(-hw,hw): tube([(X0+a,Y0+b,0),(X0+a,Y0+b,H_)],.045,M['c'],8)
            n=int(H_/.6)
            for k in range(n):
                z0,z1=k*H_/n,(k+1)*H_/n; f=1 if k%2 else -1; tube([(X0-hw*f,Y0-hw,z0),(X0+hw*f,Y0-hw,z1)],.022,M['w'],6); tube([(X0-hw,Y0-hw,z1),(X0+hw,Y0-hw,z1),(X0+hw,Y0+hw,z1),(X0-hw,Y0+hw,z1)],.022,M['w'],6)
                put(A_.sph(M['lit'],1,10),(X0-sg*hw,Y0-hw-.05,z1),.05)
            zz=H_-1.2; tube([(X0-sg*hw,Y0-hw,zz),(sg*.80,13.6,zz)],.05,M['g'],8); tube([(X0-sg*hw,Y0-hw,zz+.32),(sg*.80,13.6,zz)],.03,M['g'],6); tube([(X0,Y0,H_),(X0,Y0,H_+.7)],.02,M['g'],6); put(A_.sph(M['lit'],1,12),(X0,Y0,H_+.72),.07)
        # สายไฟดาวพาดเข้าหากัน และทางเดินโคมดาวกับกุหลาบ
        for sg in(-1,1):
            P=[(sg*(1.95+3.6*t),14.3-6*t,4.6-1.9*t-1.3*t*(1-t)) for t in np.linspace(0,1,26)]; tube(P,.012,M['n'],5); [put(A_.sph(M['lit'],1,8),(p[0],p[1],p[2]-.06),.042) for p in P[1::2]]
            for k,(x,y) in enumerate(((1.05,6.3),(1.42,8.4),(1.8,10.8))): lamp(M,sg*x,y,0,.85); cluster(FL,LF,(sg*(x+.10),y-.12,.14),.30-.03*k,rd,11,7,(0,-.6,.8))
            cluster(FL,LF,(sg*1.18,5.35,.12),.32,rd,13,8,(0,-.6,.8))
        for i in range(60): x=rd.uniform(-24,24); y=rd.uniform(34,50); s_=rd.uniform(.8,2.4); put(A_.sph(mat('tr%d'%(i%3),lin(('#3b3468','#4b3b74','#5b4680')[i%3]),.9),1,12),(x,y,s_*.4),s_)
    pcam(0,1.5,.9,.40); 
    if W=='pad': card('tex/dusk.png',-187,187,-150,498,410,.92)
    world((.42,.34,.62),.42 if W=='pad' else .5); area((-6,2,7),(0,13,2),4,1150,(1,.74,.62)); area((6,5,5),(0,13,3),4,700,(.60,.62,1)); area((0,9,.6),(0,13.4,2),2.5,160,(1,.68,.40))
    setup(int(1080*q),int(2340*q),sm(90),film=W=='padrk',exposure=.05,look=LK); render(D+'p/'+W+'_raw.png')
    if W=='pad': bloom(D+'p/pad_raw.png',D+'p/pad.png',.78,.6)
    else: os.replace(D+'p/padrk_raw.png',D+'p/padrk.png')
# ---------- ชิ้นตกแต่ง มองจากด้านบน ----------
SKYP=('#8794e6','#c6b4ee','#ff8f72','#eab55c')
def top(name,w,h,c0,wid,s=26,ex=.55,k=1.): world((1,.95,.94),.62*k); area((-9,12,14),(0,0,0),4,2500*k,(1,.93,.86)); area((11,-9,8),(0,0,0),7,900*k,(1,.88,.84)); setup(int(w*q),int(h*q),sm(s),exposure=ex,look=LK); c=cam((*c0,20),(*c0,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(D+'p/'+name+'.png')
def planet(M,x,y,z,s,k=0,ring=True,tilt=.5):
    """ดาวเคราะห์ลายแถบ มีวงแหวนทอง"""
    c=(('#8794e6','#a9b4f2','#6f7cd6'),('#ff8f72','#ffb79c','#f0775c'),('#c6b4ee','#ddd0f8','#a994dd'),('#f3d9a4','#fbeccb','#e2b96e'))[k]; m=mat('pl%d'%k,lin(c[0]),.42,Coat_Weight=.35); n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); w_=n.new('ShaderNodeTexWave'); w_.bands_direction='Z'; w_.inputs['Scale'].default_value=.95; w_.inputs['Distortion'].default_value=2.2; w_.inputs['Detail'].default_value=2; l.new(tc.outputs['Object'],w_.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(*lin(c[2]),1); e[1].color=(*lin(c[1]),1); q_=e.new(.5); q_.color=(*lin(c[0]),1); l.new(w_.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    o=put(A_.sph(m,1,48),(x,y,z),s); o.rotation_euler=(-1.1,tilt,0)
    if ring:
        for R_,t in((1.55,.05),(1.75,.025)): bpy.ops.mesh.primitive_torus_add(major_radius=R_*s,minor_radius=t*s,major_segments=96,minor_segments=10,location=(x,y,z),rotation=(-1.18,tilt*.8,0)); b=bpy.context.object; b.scale=(1,1,.6); b.data.materials.append(M['g']); bpy.ops.object.shade_smooth()
def star(M,x,y,z,s,m='g',rz=0.): P=[(math.cos(a)*r,math.sin(a)*r) for k in range(10) for a,r in((1.5708+k*.62832,1 if k%2==0 else .47),)]; o=mesh('st',np.array([(a,b,0) for a,b in P]),np.arange(10),np.array([10]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.28; b=o.modifiers.new('b','BEVEL'); b.width=.08; b.segments=4; o.data.materials.append(M[m]); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(0,0,rz); return o
def moonb(M,x,y,z,s,sd=1):
    """ดวงจันทร์ลูกเล็กมีหลุมจริง"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1,location=(x,y,z)); o=bpy.context.object; V=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',V); V=V.reshape(-1,3); rg=np.random.default_rng(sd); d=np.zeros(len(V))
    for i in range(70): c=rg.normal(size=3); c/=np.linalg.norm(c); r=.06+.30*rg.random()**3.2; t=np.arccos(np.clip(V@c,-1,1))/r; d+=-r*.16*np.clip(1-t*t,0,1)**.7+r*.07*np.exp(-((t-1.06)/.16)**2)
    V*=(1+d)[:,None]; o.data.vertices.foreach_set('co',V.ravel()); o.data.materials.append(M['moon']); bpy.ops.object.shade_smooth(); o.scale=(s,)*3; return o
def hang(M,x,y0,y1,s,m='g',z=.6): tube([(x,y0,z),(x,y1,z)],.014,M['g'],5); star(M,x,y1-s*.9,z,s,m)
def minirocket(M,FL,LF,x,y,z,s,rz): e=rocket(M,FL,LF,0,0,0,s); e.rotation_euler=(-math.pi/2,0,rz); e.location=(x,y,z); return e
TOPS=('bloom','top','bot','swag','spray','petals','gback','gfront','rocket','moon','flag')
if W in TOPS+('dome','earth','puff','seal'): clear(); M=mats(); FL,LF=fls(); rd=random.Random(11); H=12.
if W=='top': # กลางโล่งให้ตัวหนังสือ ของอยู่มุมกับริมขอบ
    cluster(FL,LF,(-4.35,5.2,1.),1.45,rd,20,10); cluster(FL,LF,(-2.5,5.75,1.),.70,rd,9,6); cluster(FL,LF,(4.5,5.4,1.),1.25,rd,18,9); cluster(FL,LF,(2.9,5.85,1.),.62,rd,8,6); planet(M,-4.5,3.15,1.6,.62,0); moonb(M,4.55,3.55,1.4,.70,3)
    for x,y1,s,m in((-3.55,3.0,.20,'g'),(-4.85,.9,.20,'g'),(-4.4,-.3,.15,'c'),(-4.8,-1.6,.13,'g'),(3.6,3.9,.19,'g'),(4.82,1.5,.20,'c'),(4.4,.35,.15,'g'),(4.8,-1.2,.13,'g'),(-1.6,4.75,.14,'g'),(1.9,4.9,.14,'c')): hang(M,x,6.3,y1,s,m,.3)
    top('frame-top',1000,1200,(0,0),10)
if W=='bot':
    for x,y,r_ in((-4.3,-5.2,1.35),(-2.7,-5.75,.72),(4.4,-5.25,1.25),(2.95,-5.8,.66)): cluster(FL,LF,(x,y,1.),r_,rd,18 if r_>1 else 9,9)
    minirocket(M,FL,LF,4.30,-3.95,1.0,.42,-.10); planet(M,-4.45,-3.05,1.2,.52,1); moonb(M,-4.75,-1.75,.8,.26,5)
    for x,y,s,m in((-4.2,-.8,.13,'g'),(-4.8,.3,.11,'c'),(4.1,-.9,.13,'c'),(4.75,-.1,.14,'g'),(4.6,.9,.09,'g'),(-3.6,-3.9,.12,'g'),(3.4,-4.6,.12,'g'),(-4.6,1.2,.08,'g')): star(M,x,y,.6,s,m,rd.random())
    top('frame-bot',1000,1200,(0,0),10)
if W=='swag': # ราวดวงจันทร์ข้างขึ้นข้างแรม
    f=lambda x:1.35-.95*(1-(x/5.4)**2); tube([(x,f(x)+.35,.5) for x in np.linspace(-5.5,5.5,60)],.030,M['g'],8); 
    for i,x in enumerate(np.linspace(-3.3,3.3,7)):
        k=3-abs(i-3); r_=(.24,.29,.35,.46)[k]; y=f(x)-.30-r_; tube([(x,f(x)+.35,.5),(x,y+r_,.5)],.014,M['g'],5); 
        if k==3: moonb(M,x,y,.8,r_,2)
        else: # เสี้ยวทอง หนาขึ้นเรื่อย ๆ
            sg=1 if x<0 else -1; a=np.linspace(-1.5708,1.5708,24); w_=(.55,.10,-.45)[k]; P=[(sg*-r_*math.cos(t),r_*math.sin(t)) for t in a]+[(sg*-r_*w_*math.cos(t),r_*math.sin(t)) for t in a[::-1][1:-1]]; o=mesh('cr',np.array([(x+p,y+q_,.6) for p,q_ in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.10; b=o.modifiers.new('b','BEVEL'); b.width=.025; b.segments=3; o.data.materials.append(M['g'])
    for sg in(-1,1): cluster(FL,LF,(sg*4.65,1.25,1.),1.15,rd,18,9); cluster(FL,LF,(sg*3.0,1.35,1.),.62,rd,9,6); planet(M,sg*4.6,-.35,1.3,.40,0 if sg<0 else 1); hang(M,sg*3.95,.9,-.6,.16,'c'); hang(M,sg*5.0,.5,-1.5,.14,'g')
    cluster(FL,LF,(0,.98,1.),.52,rd,10,8); [star(M,x,f(x)+.42,.65,.12,'c' if i%2 else 'g',.2*i) for i,x in enumerate((-2.2,-1.1,1.1,2.2))]
    top('swag',1300,728,(0,-.35),10.4,40)
if W=='bloom': cluster(FL,LF,(0,0,0),1.2,rd,13,9); top('bloom',300,300,(0,0),3.0)
if W=='spray':
    cluster(FL,LF,(-.4,-.6,.8),1.55,rd,20,10); planet(M,.95,1.05,2.0,.72,0); moonb(M,-1.55,1.05,1.6,.42,4); minirocket(M,FL,LF,1.15,-1.55,2.0,.36,-.7)
    for x,y,s,m in((-.35,1.7,.18,'g'),(-2.2,.1,.15,'c'),(2.0,-.1,.17,'g'),(-1.9,-1.8,.13,'g')): star(M,x,y,1.8,s,m,rd.random())
    top('spray',560,560,(0,0),6.2)
if W=='petals':
    for i in range(6):
        x=-5+2*i
        if i in(1,4): o=star(M,x,0,0,.60,'g' if i==1 else 'c',.3*i); o.rotation_euler=(.25,.3,.3*i); continue
        if i==3: moonb(M,x,0,0,.52,6); continue
        u,v=np.meshgrid(np.linspace(-1,1,21),np.linspace(0,1,21)); w_=np.sin(np.pi*np.clip(v*.80+.17,0,1))**.55; o=grid('p',u*.62*w_,(v-.5)*1.4-.10*np.abs(u)**2*(v>.8),.30*u*u*w_+.25*(v-.5)**2*(1+i%2),mat('p%d'%i,lin(('#fbf3ec','','#ffb79c','','','#d3c8f6')[i]),.5,sss=.2)); o.location=(x,0,.2); o.rotation_euler=(.2,-.2,rd.uniform(0,3))
    top('petals',720,120,(0,0),12)
if W in('gback','gfront'):
    EW,EH=4.5,5.8; A1=paper('a1','#f4efe8',.7,.3,14); NV=paper('nv','#262c63',.62,.3,14); ED=M['g']
    def poly(P,z,m,th=.05): o=mesh('pl',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
    rn=lambda k,h:[(EW*k*math.cos(a),EH+h*math.sin(a)) for a in np.linspace(0,math.pi,50)]
    if W=='gback':
        poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,A1); poly(rn(1,4.2),.03,A1); I=rn(.93,3.85); poly(I,.09,NV,.01); poly([(-EW+.14,.1),(EW-.14,.1),(EW-.14,EH),(-EW+.14,EH)],.075,NV,.01); tube([(x,y,.12) for x,y in I+[I[0]]],.04,ED,8)
        # วงโคจรทองกับดวงจันทร์บนซับใน
        for a_,b_ in((1.3,.9),(2.2,1.6),(3.1,2.35)): tube([(a_*math.cos(t),EH+.75+b_*math.sin(t),.12) for t in np.linspace(0,6.2832,80) if EH+.75+b_*math.sin(t)>EH-.4],.018,ED,5)
        moonb(M,0,EH+.95,.25,.62,2); planet(M,-2.05,EH+1.55,.3,.26,1); planet(M,2.3,EH+2.05,.3,.22,0,False)
        for i in range(26): x=rd.uniform(-3.5,3.5); y=rd.uniform(.3,3.0); (x/4)**2+(y/3.6)**2<.85 and star(M,x,EH+y,.13,rd.uniform(.05,.13),'g',rd.random())
        BOX=(-5,5,-.9,11)
    else:
        dp=[(EW*math.cos(math.pi*i/40),EH-2.7*math.sin(math.pi*i/40)) for i in range(1,40)]; P=[(-EW,0),(EW,0),(EW,EH)]+dp+[(-EW,EH)]; poly(P,.32,A1); E=[(x,y-.13) for x,y in P[2:]]; E[0]=(EW-.05,EH-.1); E[-1]=(-EW+.05,EH-.1); tube([(x,y,.42) for x,y in E],.045,ED,8)
        for k,m in((.62,'c'),(.86,'n')): tube([(x,y-k,.36) for x,y in E if y-k>.05],.055,M[m],8)
        for sg in(-1,1): cluster(FL,LF,(sg*3.6,.45,1.),1.15,rd,17,9); cluster(FL,LF,(sg*4.35,1.95,.9),.58,rd,8,6); cluster(FL,LF,(sg*2.0,.05,1.),.52,rd,8,6); star(M,sg*2.55,1.55,.8,.19,'g',.2*sg); star(M,sg*3.5,2.45,.8,.14,'c',-.2)
        planet(M,-2.75,1.2,1.7,.36,0); moonb(M,2.85,1.05,1.7,.34,3)
        # ตราภารกิจแทนครั่ง
        turned(0,0,.40,[(0,.10),(.86,.10),(.92,.14),(1.0,.14),(1.04,.08),(1.04,0)],M['g'],96).location=(0,EH-2.85,0); turned(0,0,.50,[(0,.03),(.85,.03),(.85,0)],M['n'],96).location=(0,EH-2.85,0); minirocket(M,FL,LF,-.36,EH-3.30,.75,.165,-.75); [star(M,x,EH-2.85+y,.62,s,'g',.3) for x,y,s in((.45,-.35,.10),(-.45,.35,.09),(.1,-.6,.06),(-.55,-.1,.05))]
        BOX=(-5.2,5.2,-.9,6.6)
    x0,x1,y0,y1=BOX; top(W,(x1-x0)*100,(y1-y0)*100,((x0+x1)/2,(y0+y1)/2),x1-x0,40)
if W=='flag': # ธงหัวใจเล็ก ใช้ปักในหน้าเว็บ
    tube([(0,-1.6,0),(0,1.5,0)],.05,M['g'],10); put(A_.sph(M['g'],1,16),(0,1.55,0),.10); u,v=np.meshgrid(np.linspace(0,1,120),np.linspace(0,1,80)); g_=lambda n_,m_,f_: None; o=grid('f',u*1.5,1.40-(1-v)*.95+.06*np.sin(u*5),.16*np.sin(u*6.5),M['c'],False); o.modifiers.new('s','SOLIDIFY').thickness=.02
    P=[(.78+.27*math.sin(a)**3,.95+.27*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16) for a in np.linspace(0,6.2832,48,endpoint=False)]; o=mesh('h',np.array([(x,y+.02,.24) for x,y in P]),np.arange(48),np.array([48]),smooth=False); o.modifiers.new('s','SOLIDIFY').thickness=.03; o.data.materials.append(M['w']); top('flag',240,420,(.62,-.02),1.95,30)
# ---------- ภาพที่มองจากด้านหน้า ----------
def front(name,w,h,wid,cz,s=48,ex=.12,tilt=1.6): world((.80,.80,1),.55); area((-5,-7,cz+5),(0,0,cz),3,760,(1,.93,.86)); area((5,3,cz+3),(0,0,cz),3,420,(.66,.70,1)); area((5,-6,cz-1),(0,0,cz),4,110,(1,.80,.72)); setup(int(w*q),int(h*q),sm(s),exposure=ex,look=LK); cam((0,-30,cz+tilt),(0,0,cz),ortho=wid*max(1,h/w)); render(D+'p/'+name+'.png')
if W=='rocket': rocket(M,FL,LF); front('rocket',420,860,3.05,3.02)
if W=='moon': moonb(M,0,0,0,1,2).data.materials[0]=rock('mm','#c9c5d4','#ece8f0',1.5); world((.5,.5,.8),.35); area((-6,-7,5),(0,0,0),1.2,900,(1,.94,.86)); area((6,2,-2),(0,0,0),3,200,(.55,.55,1)); setup(int(1000*q),int(1000*q),sm(60),exposure=.05,look=LK); cam((0,-20,0),(0,0,0),ortho=2.12); render(D+'p/moon.png')
if W=='earth': earth(0,0,0,1,em_=.22); world((.4,.45,.8),.3); area((-6,-8,5),(0,0,0),1.2,1000,(1,.95,.88)); setup(int(900*q),int(900*q),sm(60),exposure=.05,look=LK); cam((0,-20,0),(0,0,0),ortho=2.2); render(D+'p/earth.png')
if W=='puff': # ก้อนควันปั้น สามแบบ
    m=mat('pf',(.95,.93,.95),.95,sss=.25)
    for k in range(3):
        clear(); m=mat('pf',(.95,.93,.95),.95,sss=.25); r_=random.Random(k)
        for i in range(16):
            a=r_.uniform(0,6.28); d=r_.uniform(0,1)**.6; s_=(.62-.30*d)*r_.uniform(.85,1.15); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=s_,location=(d*1.05*math.cos(a),r_.uniform(-.25,.25),d*.62*math.sin(a))); o=bpy.context.object
            for v in o.data.vertices: c=v.co+o.location; v.co*=1+.20*noise.noise(c*2.2)+.09*noise.noise(c*5)
            o.data.materials.append(m); bpy.ops.object.shade_smooth()
        front('puff%d'%k,620,440,3.6,0,30,.2)
if W=='dome': # สถานที่จัดงาน: โถงกระจกบนดวงจันทร์
    x_,y_=np.meshgrid(np.linspace(-6,6,400),np.linspace(-4,4,260)); Rr=np.hypot(x_/5.0,y_/3.4); Z=.10*nz2(x_,y_,1.3,4)-1.6*np.clip(Rr-.80,0,1)**1.2; rg=random.Random(2)
    for i in range(26): cx,cy,r_=rg.uniform(-5,5),rg.uniform(-3.4,-1.2),rg.uniform(.12,.42); Z+=crater(x_,y_,cx,cy,r_,r_*.2)
    o=grid('g',x_,y_,Z,M['moon'],False); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if math.hypot(v.co.x/5.0,v.co.y/3.4)>1],context='VERTS'); bm.to_mesh(o.data); bm.free()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1); o=bpy.context.object # เกาะหินลอยด้านล่าง
    for v in o.data.vertices: c=v.co.copy(); k=1+(.16*noise.noise(c*2.3)+.08*noise.noise(c*6))*min(1,max(0,-c.z*3)); h=max(0,-c.z); v.co=Vector((c.x*4.97*k*(1-.25*h*h),c.y*3.38*k,(-.10-2.4*h*k*(1-.35*abs(c.x))) if c.z<0 else -.12))
    o.data.materials.append(M['moond']); bpy.ops.object.shade_smooth()
    Rd=3.0; gm=mat('gl',(.80,.86,1),.05,Alpha=.13,Coat_Weight=1); o=turned(0,.4,.42,[(Rd*math.cos(a),Rd*math.sin(a)) for a in np.linspace(0,1.5708,24)],gm,96); o.visible_shadow=False
    turned(0,.4,0,[(0,.42),(3.25,.42),(3.35,.34),(3.35,.05),(3.5,0)],M['w'],96); turned(0,.4,.40,[(Rd-.05,0),(Rd-.05,.10),(Rd+.10,.10),(Rd+.10,0)],M['g'],96)
    for k in range(12): a0=k/12*6.2832; tube([(Rd*math.cos(b)*math.cos(a0),.4+Rd*math.cos(b)*math.sin(a0),.45+Rd*math.sin(b)) for b in np.linspace(0,1.5708,30)],.032,M['g'],8)
    for b in(.42,.84,1.2): tube([(Rd*math.cos(b)*math.cos(a),.4+Rd*math.cos(b)*math.sin(a),.45+Rd*math.sin(b)) for a in np.linspace(0,6.2832,90)],.024,M['g'],8)
    star(M,0,0,0,.30,'g').rotation_euler=(1.5708,0,0); bpy.context.collection.objects[-1].location=(0,.4,3.45+.32)
    # ซุ้มดอกไม้กับเก้าอี้ข้างใน
    for k in range(17): a=math.pi*k/16; cluster(FL,LF,(1.05*math.cos(a),1.0,.95+1.15*math.sin(a)*1.05),.27,rd,8,5,(math.cos(a)*.3,-1,.2))
    for sg in(-1,1):
        tube([(sg*1.05,1.0,.42),(sg*1.05,1.0,1.0)],.05,M['w'],10); cluster(FL,LF,(sg*1.05,.75,.62),.34,rd,10,6,(0,-1,.4))
        for r_ in range(3):
            for c in range(2): x0=sg*(.85+.55*c); y0=.0-.55*r_; bx(x0-.17,x0+.17,y0-.15,y0+.15,.70,.76,M['w'],.02); bx(x0-.17,x0+.17,y0-.17,y0-.13,.76,1.18,M['w'],.02); [tube([(x0+a,y0+b,.42),(x0+a,y0+b,.72)],.018,M['g'],6) for a in(-.14,.14) for b in(-.12,.12)]
        lamp(M,sg*1.0,-3.0,.10,.75); lamp(M,sg*.86,-2.45,.2,.6); cluster(FL,LF,(sg*3.35,-1.3,.35),.55,rd,14,8,(0,-.8,.6)); cluster(FL,LF,(sg*2.3,-2.4,.22),.42,rd,11,7,(0,-.8,.6)); cluster(FL,LF,(sg*1.35,-2.75,.18),.26,rd,8,5,(0,-.8,.6))
    bx(-.36,.36,-3.05,.6,.42,.45,M['c'],.01); bx(-.55,.55,-3.05,-2.6,.05,.25,M['w'],.03); rocket(M,FL,LF,3.95,1.6,0,.72); planet(M,-4.3,1.4,4.1,.0001,0,False); rocks(M['moond'],[(-4.2,-.9,.05,.38),(-3.9,-1.6,.0,.22),(4.3,-1.0,.05,.32)],rd)
    for p,e_ in(((0,-.4,2.6),110),((0,-2.2,1.2),20)): L=bpy.data.lights.new('l','POINT'); L.energy=e_; L.color=(1,.78,.55); L.shadow_soft_size=.4; lo=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(lo); lo.location=p
    world((.70,.70,1),.5); area((-7,-9,9),(0,0,1.5),3,1300,(1,.92,.86)); area((7,3,6),(0,0,1.5),3,700,(.62,.66,1)); setup(int(1000*q),int(980*q),sm(60),exposure=.05,look=LK); cam((0,-30,9.0),(0,0,1.75),ortho=10.6); render(D+'p/barn.png')
