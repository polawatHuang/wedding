"""คู่บ่าวสาวในชุดนักบินอวกาศ: ชุดปั้นจากผิวหุ่นเดิมแล้วพองออก จึงขยับตามท่าได้จริง"""
import math,numpy as np
import human as H
from couple import *
import couple as C, ik
nz=ik.nz; BI=ik.BI; armpose=ik.armpose
MOVE=[k for k in BI]
def part(*ks): return ik.w[:, [i for n,i in BI.items() if any(k in n for k in ks)]].sum(1)
ARMW=part('upperarm','lowerarm'); HANDW=part('wrist','finger','meta'); LEGW=part('upperleg','lowerleg'); FOOTW=part('foot','toe'); HEADW=part('head','neck','jaw','eye','oris','orbic','tongue','levator','risorius','temporalis','special')
HR=.192 # รัศมีหมวกแก้ว (เมตร)
def flat(name,c,rough=.6,**k): return mat(name,c,rough,**k)
def lin(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))
def quilt(name,c,sheen=.25,scale=1.):
    """ผ้าชุดอวกาศ: ด้าน มีลายทอเล็ก ๆ กับรอยย่นอ่อน"""
    m=mat(name,lin(c),.72,sheen=sheen); n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=9*scale; z.inputs['Detail'].default_value=4; l.new(tc.outputs['Object'],z.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.02; b.inputs['Strength'].default_value=.38; l.new(z.outputs[0],b.inputs['Height'])
    v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=130; l.new(tc.outputs['Object'],v.inputs['Vector']); b2=n.new('ShaderNodeBump'); b2.inputs['Distance'].default_value=.002; b2.inputs['Strength'].default_value=.16; l.new(v.outputs['Distance'],b2.inputs['Height']); l.new(b.outputs[0],b2.inputs['Normal']); l.new(b2.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
def smooth_verts(P,F,n,mask):
    """เกลี่ยผิวให้กลมมน ลบกล้ามเนื้อกับร่องนิ้วเท้าออก"""
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]); E=np.unique(np.sort(E,1),axis=0); d=np.zeros(len(P)); np.add.at(d,E[:,0],1); np.add.at(d,E[:,1],1); P=P.copy()
    for _ in range(n):
        S=np.zeros_like(P); np.add.at(S,E[:,0],P[E[:,1]]); np.add.at(S,E[:,1],P[E[:,0]]); Q=S/np.maximum(d,1)[:,None]; P=P+(Q-P)*(.6*mask)[:,None]
    return P
def ringat(M,J,bone,t,r,th,m,name,V=None,W_=None):
    """ห่วงโลหะรอบแขนขาที่ตำแหน่ง t ของกระดูก"""
    i=BI[bone]; a=(M[i]@np.r_[J[BM['bones'][i]['head']],1])[:3]; b=(M[i]@np.r_[J[BM['bones'][i]['tail']],1])[:3]; c=tobl((a+(b-a)*t)[None])[0]; d=nz(tobl((b-a)[None])[0]); bw=float(np.linalg.norm(tobl((b-a)[None])[0]))
    r0=r; q=tobl(V); s_=(q-c)@d; near=(W_>.35)&(abs(s_)<.022)&(np.linalg.norm(q-c,axis=1)<r*1.55); q=q[near]-s_[near][:,None]*d
    if len(q)>=6:
        U=nz(np.cross(d,[0,1,.01])); Vv=np.cross(d,U); A=np.c_[(q-c)@U,(q-c)@Vv]; o_=(A.max(0)+A.min(0))/2; c=c+o_[0]*U+o_[1]*Vv; r=float(np.percentile(np.linalg.norm(A-o_,axis=1),70))+th*.35; r=min(r,r0*1.12)
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=th,major_segments=48,minor_segments=12,location=c); o=bpy.context.object; o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); o.name=name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def box(cx,cy,cz,sx,sy,sz,m,name,bev=.02):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(cx,cy,cz)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; bpy.ops.object.shade_smooth(); o.name=name; o.data.materials.append(m); return o
def person(k,p,i=0,n=12):
    man=k=='m'; T=MALE if man else FEM; ps=armpose(p); nm='man' if man else 'fem'
    wear=[('hair','short04' if man else 'rehmanpolanski_hair_bun_brown',dict(tint=(.5,.36,.28) if man else (.62,.42,.34),rough=.45)),('eyebrows','eyebrow001' if man else 'eyebrow004',dict(tint=(.3,.2,.15) if man else (.4,.25,.2)))]+EYE
    g=C.human(nm,T,'young_caucasian_male' if man else 'young_caucasian_female',ps,wear,'spine04____head',(.86,.76,.70) if man else (.93,.84,.79)); O=[o for q,o in g.items() if q not in('P','J')]
    R=shape(T); M,J=pose_mats(R,ps); w=wmat(); F=BA['faceVerts'].reshape(-1,4); F=F[(F<13380).all(1)]; F=np.asarray(F)
    # แขนขาเข้าทรงหลอดพอง ปล้องย่นที่ศอกกับเข่า
    A,HA,L,FT,HD=[np.zeros(len(R)) for _ in range(5)]; A[:13380],HA[:13380],L[:13380],FT[:13380],HD[:13380]=ARMW,HANDW,LEGW,FOOTW,HEADW
    body=np.zeros(len(R)); body[:13380]=1; S=smooth_verts(R,F,14,body*(1-np.clip(HA*1.3,0,1))*(1-np.clip(HD,0,1)*.7)); S=smooth_verts(S,F,2,HA*.5)
    N=np.zeros_like(S); q=S[F]; fn=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1]); [np.add.at(N,F[:,c],fn) for c in range(4)]; N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    tr=np.clip(1-A-HA-L-FT-HD,0,1)*body; off=tr*(.50 if man else .36)+A*(.40 if man else .33)+L*(.46 if man else .38)+FT*.30+HA*.085+HD*.25
    def along(b1,s):
        a=J[f'{b1}.{s}____head'] if f'{b1}.{s}____head' in J else J[BM['bones'][BI[f'{b1}.{s}']]['head']]; return a
    for s in 'LR':
        for joint,lim,wd in(('lowerarm01',A,.75),('lowerleg01',L,.95)):
            c=along(joint,s); par=along('upperarm01' if lim is A else 'upperleg01',s); d=nz(c-par); t=(S-c)@d; near=np.linalg.norm((S-c)-t[:,None]*d,axis=1)<2.2; m=(lim>.4)&near; off[m]+=(.075*np.cos(t[m]/.17)*np.exp(-(t[m]/wd)**2)+.05*np.exp(-(t[m]/wd)**2))
    for s in 'LR':
        for b1,b2,lim in(('upperarm01','wrist',A),('upperleg01','foot',L)):
            p0,p1=along(b1,s),along(b2,s); d=nz(p1-p0); t=(S-p0)@d; near=np.linalg.norm((S-p0)-t[:,None]*d,axis=1)<2.6; m=(lim>.5)&near; off[m]+=.085*np.abs(np.sin(t[m]*math.pi/(.62 if lim is A else .95)))**.6-.05
    m=tr>.5; off[m]+=.05*np.abs(np.sin(S[m,1]*math.pi/1.05))**.5-.03
    B=S+N*off[:,None]; y=S[:,1]; neck=J['neck01____head'][1] if 'neck01____head' in J else J[BM['bones'][BI['neck01']]['head']][1]; ok=y<neck+.12; ok|=(A+HA)>.5; sel=ok[F].all(1); V=skin(B,w,M); used=np.unique(F[sel]); mp=-np.ones(len(R),int); mp[used]=range(len(used))
    cloth=quilt('jk' if man else 'sk','#e4e4e8' if man else '#e8e5e6'); glove=quilt('gl','#d9dce6' if man else '#f3f1f6'); boot=mat('bt',lin('#c9cfdd'),.5); G=mat('gd',lin('#e9b65a'),.24,Metallic=1); D=mat('dk',lin('#232a55'),.5,sheen=.3); W=mat('wh',lin('#f7f7fb'),.42); OR=mat('or',lin('#ff7a4a'),.5)
    ft=(HA[F].mean(1)>.62)&sel; bt=(FT[F].mean(1)>.86)&sel
    for name,fs,mm in(('jk' if man else 'sk',sel&~ft&~bt,cloth),('glove',ft,glove)):
        u=np.unique(F[fs]); mq=-np.ones(len(R),int); mq[u]=range(len(u)); o=mesh(name,tobl(V[u]),mq[F[fs]],np.full(fs.sum(),4)); o.data.materials.append(mm); sb=o.modifiers.new('s','SUBSURF'); sb.render_levels=2; O.append(o)
    import bmesh
    for s_ in(-1,1):
        q=tobl(V[(FT>.35)&(R[:,0]*s_>0)&(body>0)]); q=np.concatenate([q+np.array([dx,dy,0])*.012 for dx,dy in((1,0),(-1,0),(0,1.6),(0,-2.4))]); zb=q[:,2].min(); bm=bmesh.new(); [bm.verts.new(v) for v in q[::2]]; h=bmesh.ops.convex_hull(bm,input=list(bm.verts)); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); me=bpy.data.meshes.new('boot'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('boot',me); bpy.context.collection.objects.link(o); rm_=o.modifiers.new('r','REMESH'); rm_.mode='VOXEL'; rm_.voxel_size=.010; rm_.use_smooth_shade=True; sm_=o.modifiers.new('s','SMOOTH'); sm_.iterations=22; sm_.factor=.6; me.materials.append(boot); O.append(o)
        o=o.copy(); o.data=o.data.copy(); o.name='sole'; o.data.materials.clear(); o.data.materials.append(OR); bpy.context.collection.objects.link(o); b_=o.data; c0=np.mean([v.co[:] for v in b_.vertices],0)
        for v in b_.vertices: v.co=Vector((c0[0]+(v.co.x-c0[0])*1.05,c0[1]+(v.co.y-c0[1])*1.03,zb-.004+min(.034,max(0,v.co.z-zb)*.3)))
        O.append(o)
    # ลำตัวเป็นชิ้นแข็ง: กรอบพิกัดของอก ใช้ติดปก โบว์ กล่องควบคุม เป้หลัง
    ib=BI['spine02'] if 'spine02' in BI else BI['spine01']; TM=M[ib]; Tb=lambda x,yy,z:tobl((TM@np.array([x,yy,z,1]))[None,:3])[0]
    ch=(tr>.6)&(np.arange(len(R))<13380); shy=J[BM['bones'][BI['upperarm01.L']]['head']][1]; from mathutils.bvhtree import BVHTree
    bv=BVHTree.FromPolygons([tuple(v) for v in B[:13380]],[tuple(map(int,f)) for f in F[sel]])
    def onchest(x,yy,lift=.03,back=False): h=bv.ray_cast(Vector((x,yy,-9 if back else 9)),Vector((0,0,1 if back else -1))); z=h[0].z if h[0] else (0 if not back else -1); return Tb(x,yy,z+(-lift if back else lift))
    def patch(name,P,m,th=.012,nu=10,nv=10,lift=.05):
        """แผ่นผ้าสี่มุมแนบไปกับอก"""
        P=np.array(P,float); X=[]; 
        for a in np.linspace(0,1,nv):
            for b in np.linspace(0,1,nu): u=(P[0]*(1-b)+P[1]*b)*(1-a)+(P[3]*(1-b)+P[2]*b)*a; X.append(onchest(u[0],u[1],lift))
        I=np.arange(nu*nv).reshape(nv,nu); f=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); o=mesh(name,np.array(X),f,np.full(len(f),4)); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=0; O.append(o); return o
    top=neck-.18; Q=nz(tobl((TM[:3,:3]@np.array([0,0,1.]))[None])[0]); Up=nz(tobl((TM[:3,:3]@np.array([0,1.,0]))[None])[0]); Rt=np.cross(Up,Q)
    def frame(o,at): o.matrix_world=Matrix.Translation(Vector(at))@Matrix(np.array([Rt*-1,Q*-1,Up]).T.tolist()).to_4x4(); O.append(o); return o
    if man:
        # ปกทักซิโด้สีน้ำเงินเข้ม เสื้อเชิ้ตขาว โบว์ไท
        patch('shirt',[(-.42,top),(.42,top),(.10,top-2.1),(-.10,top-2.1)],W,.006,12,14,.04)
        for sg in(-1,1): patch('lapel',[(sg*.34,top+.06),(sg*.98,top-.35),(sg*.62,top-1.05),(sg*.06,top-2.15)],D,.016,10,16,.09)
        for j in range(3): o=box(0,0,0,.018,.018,.018,G,'stud',.006); frame(o,onchest(0,top-.75-.42*j,.09))
        c=onchest(0,top-.28,.20)
        for sg in(-1,1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=1); o=bpy.context.object
            for v in o.data.vertices: x=v.co.x*.5+.5; v.co=Vector((sg*x*.075,v.co.y*.018*(.6+.6*x),v.co.z*.036*(.30+.85*x)))
            o.data.materials.append(D); bpy.ops.object.shade_smooth(); frame(o,c); o.name='bow'
        o=box(0,0,0,.026,.034,.030,D,'bow',.008); frame(o,c)
        cb=onchest(0,top-3.0,.30)
    else:
        cb=onchest(0,top-2.55,.24)
        # หัวใจทองบนอกเจ้าสาว
        hv=[(.034*.9*math.sin(a)**3*1.0,-.006,.034*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16) for a in np.linspace(0,math.tau,40,endpoint=False)]; o=mesh('ht',np.array(hv),np.arange(40),np.array([40]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; o.data.materials.append(G); frame(o,onchest(-.55,top-.95,.12))
    o=box(0,0,0,.19,.075,.105,W,'panel',.018); frame(o,cb)
    for j,(dx,dz,m) in enumerate(((-.055,.018,OR),(0,.018,G),(.055,.018,D),(-.03,-.022,D),(.03,-.022,G))): o=box(0,0,0,.030,.02,.020,m,'knob',.007); frame(o,cb+Q*.040+Rt*dx+Up*dz)
    b=onchest(0,top-1.5,.75,True); o=box(0,0,0,.40 if man else .35,.17,.56,W,'pack',.05); frame(o,b); o=box(0,0,0,.30,.06,.05,OR,'pack',.02); frame(o,b+Up*.20)
    # สายคาดเอว ห่วงข้อมือ ห่วงคอ แถบสีที่ต้นแขน
    side=lambda s:(R[:,0]>0 if J[BM['bones'][BI['wrist.'+s]]['head']][0]>0 else R[:,0]<0)*(body>0)
    for s in 'LR':
        if not(man and s=='R'): O.append(ringat(M,J,'wrist.'+s,.02,.060 if man else .050,.010,G,'cuff',V,(A+HA)*side(s)))
        O.append(ringat(M,J,'upperarm02.'+s if 'upperarm02.'+s in BI else 'upperarm01.'+s,.10,.104 if man else .084,.010,OR,'band',V,A*side(s)))
        O.append(ringat(M,J,'lowerleg02.'+s if 'lowerleg02.'+s in BI else 'lowerleg01.'+s,.80,.088 if man else .076,.011,G,'cuff',V,(L+FT)*side(s)))
    hb=BI['head']; hj=np.array(g['J']['head']); ht=np.array(g['J']['head>']); hc=tobl((M[hb]@np.r_[J[BM['bones'][hb]['head']]+np.array([0,.62,.22]),1])[None,:3])[0]; nk=np.array(tobl((TM@np.r_[J[BM['bones'][BI['neck01']]['head']]+np.array([0,-.02,.10]),1])[None,:3])[0]); r=HR if man else HR*.97
    bpy.ops.mesh.primitive_torus_add(major_radius=.128 if man else .115,minor_radius=.018,major_segments=64,minor_segments=16,location=nk); o=bpy.context.object; o.rotation_euler=Vector(Up).to_track_quat('Z','Y').to_euler(); o.name='collar'; bpy.ops.object.shade_smooth(); o.data.materials.append(G); O.append(o)
    # หมวกแก้ว: ทรงกลมใส มีแสงสะท้อนที่ขอบ
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r,location=hc); o=bpy.context.object; o.name='helmet'; bpy.ops.object.shade_smooth(); O.append(o)
    gm=bpy.data.materials.new('glass'); gm.use_nodes=True; nn=gm.node_tree.nodes; ll=gm.node_tree.links; tp=nn.new('ShaderNodeBsdfTransparent'); gs=nn.new('ShaderNodeBsdfGlossy'); gs.inputs['Roughness'].default_value=.04; gs.inputs[0].default_value=(.86,.93,1,1); fr=nn.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value=.22; rp=nn.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=.0; e[0].color=(.035,)*3+(1,); e[1].position=.92; e[1].color=(.78,)*3+(1,); ll.new(fr.outputs['Facing'],rp.inputs[0]); mx=nn.new('ShaderNodeMixShader'); ll.new(rp.outputs[0],mx.inputs[0]); ll.new(tp.outputs[0],mx.inputs[1]); ll.new(gs.outputs[0],mx.inputs[2]); ll.new(mx.outputs[0],nn['Material Output'].inputs[0]); o.data.materials.append(gm); o.visible_shadow=False; helm=o
    # ผมต้องอยู่ในหมวกทุกทรง: ส่วนที่ล้นบีบเข้ามา ส่วนที่ต่ำกว่าคอซ่อนในชุด
    import bmesh
    for q_,h in g.items():
        if q_ in('P','J','body') or 'hair' not in q_ and q_ not in('short04','short02','afro01','long01','ponytail01','toigo_curled_under_bob_with_bangs','rehmanpolanski_hair_bun_brown','culturalibre_hair_05'): continue
        bm=bmesh.new(); bm.from_mesh(h.data); rm=[]
        for v in bm.verts:
            d=np.array(v.co)-hc; ln=np.linalg.norm(d); lim=r*.90
            if ln>lim*.80: d2=d/ln*(lim*.80+(lim*.20)*(1-math.exp(-(ln-lim*.80)/(lim*.20)))); v.co=Vector(hc+d2)
            if np.dot(np.array(v.co)-nk,Up)<.004: rm.append(v)
        bmesh.ops.delete(bm,geom=rm,context='VERTS'); bm.to_mesh(h.data); bm.free()
    if not man: O+=skirt(g,M,J,R,B,tr,i,n)+veil(hc,r,g,i,n,p)
    z=tobl(V[used])[:,2].min()-.004; 
    for o in O: o.location.z-=z
    g['z']=z; e=root(O,p['root']); e.location.z=p.get('up',0); g['helm']=helm; return g
def skirt(g,M,J,R,B,tr,i,n):
    """กระโปรงทูลหลายชั้น บานลอยเพราะแรงโน้มถ่วงต่ำ มองทะลุเห็นขาชุดอวกาศ"""
    yh=J['upperleg01.L____head'][1]; yw=yh+1.0; T=M[BI['root']]; b=(tr>.6)&(abs(B[:,1]-yw)<.25); c=B[b].mean(0); rx=(np.ptp(B[b][:,0]))/2+.06; rz=(np.ptp(B[b][:,2]))/2+.06; O=[]; ph=i/n*math.tau
    for L,(H_,fl,al,sd) in enumerate(((5.6,3.9,.34,1),(5.0,3.5,.38,5),(4.2,3.0,.42,9))):
        na,nh=260,50; V=[]
        for j in range(nh+1):
            t=j/nh; 
            for k in range(na):
                a=k/na*math.tau; ca,sa=math.cos(a),math.sin(a); fo=.55*math.sin(15*a+sd+1.2*math.sin(2*a)+.5*math.sin(ph))+.30*math.sin(27*a+sd*2)+.4*noise.noise(Vector((ca*2+sd,sa*2,t))); rr=fl*(1-(1-t)**1.75); q=1+fo*.10*t**.8; lift=.22*t*t*math.sin(ph+a*1.0)
                V.append(((rx+rr)*q*ca+c[0],yw-H_*t**1.12+lift+.10*fo*t*t,c[2]+(rz+rr)*q*sa))
        V=np.array(V); V=(np.c_[V,np.ones(len(V))]@T.T)[:,:3]; o=mesh('skirt',tobl(V),np.array([(j*na+k,(j+1)*na+k,(j+1)*na+(k+1)%na,j*na+(k+1)%na) for j in range(nh) for k in range(na)]),np.full(nh*na,4)); o.data.materials.append(mat('tul',(.93,.92,.94),.55,sheen=.8,Alpha=al)); O.append(o)
    # สายคาดเอวผ้าซาติน
    a=np.linspace(0,math.tau,64); V=[]; 
    for dy in(.20,.07,-.07,-.20): V+=[((rx+.05)*math.cos(x),yw+dy,c[2]+(rz+.05)*math.sin(x)) for x in a[:-1]]
    V=(np.c_[np.array(V),np.ones(252)]@T.T)[:,:3]; o=mesh('sash',tobl(V),np.array([(j*63+k,(j+1)*63+k,(j+1)*63+(k+1)%63,j*63+(k+1)%63) for j in range(3) for k in range(63)]),np.full(189,4)); o.data.materials.append(mat('gs',lin('#e9b65a'),.3,Metallic=.9)); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; O.append(o); return O
def veil(hc,r,g,i,n,p):
    """ผ้าคลุมติดนอกหมวกแก้ว ปลายลอยไปด้านข้าง"""
    n1,n2=60,60; vv=[]; ph=i/n*math.tau
    for j in range(n2+1):
        t=j/n2
        for k in range(n1+1):
            u=k/n1*2-1; wd=.13+.26*t**.8; x=u*wd+.20*t**1.6; z=.150*(1-t*.2)-.92*t**1.05+.16*t*t; y=.155+.02*math.cos(u*2)+.16*t+.05*t*math.sin(u*9+ph+t*4)+.05*t*math.sin(t*6-ph)-.07*u*u*(1-t)
            vv.append((hc[0]+x,hc[1]+y,hc[2]+z+.03*t*math.sin(ph+u*3)))
    o=mesh('veil',np.array(vv),np.array([(j*(n1+1)+k,j*(n1+1)+k+1,(j+1)*(n1+1)+k+1,(j+1)*(n1+1)+k) for j in range(n2) for k in range(n1)]),np.full(n1*n2,4)); o.data.materials.append(mat('tulle',(1,.98,.99),.6,Alpha=.40)); O=[o]
    # ดอกไม้เล็กบนหมวก
    from flora import rose,petalmat,bake,put; import random; rd=random.Random(3); C_=[bake(rose('q',petalmat('vq%d'%c,*cc),c,n=20,nu=7,nv=7)) for c,cc in enumerate((('#e8d9d2','#fbf4ef','#ffffff'),('#e59a86','#ffd2c2','#fff0e8')))]
    for k in range(9): a=-.95+1.9*k/8; d=nz([math.sin(a)*.95,.30,math.cos(a)*.95]); q=put(rd.choice(C_),tuple(hc+d*(r+.012)),rd.uniform(.028,.042)); q.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); q.name='tiara'; O.append(q)
    return O
def pose(i,n=12):
    a=i/n*math.tau; s=math.sin(a); c=math.cos(a); k=.5-.5*c
    m=dict(root=(12,-.37,0),lgL=5,lgR=-4,lzL=5,lzR=9,knL=5,knR=3,dnL=30,dnR=30,swL=10,swR=20,elL=22,elR=30,hd=2+2*s,ht=-5+2*c,nk=-1,side=1.2*s,up=.035*k)
    f=dict(root=(348,.37,0),lgL=3,lgR=-3,lzL=5,lzR=5,knL=4,knR=4,dnL=30,dnR=30,swL=20,swR=10,elL=30,elR=22,hd=-2+2*s,ht=6+2*c,nk=-1,side=1.2*s,up=.035*(.5-.5*math.cos(a-.9)))
    Mb=ik.Body('m',m); Fb=ik.Body('f',f); A=lambda *v:np.array(v,float); z=.99
    ik.solve(Mb,'L',A(-.045,-.17,z),nz([.16,-.30,-1]),nz([1,.1,0]),nz([-.1,1,-.3]),1); ik.solve(Fb,'R',A(.048,-.17,z+.012),nz([-.16,-.30,-1]),nz([-1,.1,0]),nz([.1,1,-.3]),1)
    ik.solve(Mb,'R',A(-.80,-.22,1.23),nz([.05,-.55,.75]),nz([1,-.1,.1]),nz([-.7,.2,-1]),1); w=.30*c; ik.solve(Fb,'L',A(.74+.03*c,-.20,1.42),nz([.18+w,-.05,1]),nz([-.05,-1,0]),nz([.7,.3,-1]),1); return m,f
def flag(i,n=12):
    """ธงหัวใจที่ปักบนดวงจันทร์ มือเจ้าบ่าวจับด้าม"""
    G=mat('gd2',lin('#e9b65a'),.24,Metallic=1); x,y=-.80,-.262; ph=i/n*math.tau
    bpy.ops.mesh.primitive_cylinder_add(radius=.011,depth=2.52,location=(x,y,1.24)); o=bpy.context.object; o.data.materials.append(G); o.name='pole'; bpy.ops.object.shade_smooth(); bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(x,y,2.51)); bpy.context.object.data.materials.append(G); bpy.ops.object.shade_smooth()
    nu,nv=300,200; W,Hh=.50,.31; X,Z=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv)); Y=y+.030*X*np.sin(X*8-ph+Z)+.012*np.sin(Z*9+ph)*X; V=np.stack([x+X*W,Y,2.46-Hh+Z*Hh+.012*X*np.sin(X*5-ph)],-1).reshape(-1,3); I=np.arange(nu*nv).reshape(nv,nu); f=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
    u=(X-.5)*W/.115; v=(Z-.47)*Hh/.115; hh=(u*u+v*v-1)**3-u*u*v**3<0; fc=hh.ravel()[f].mean(1)>.5
    for nm,s_,c in(('flag',~fc,'#f7f5fb'),('flagh',fc,'#ff6a4a')): o=mesh(nm,V,f[s_],np.full(s_.sum(),4)); o.data.materials.append(mat(nm,lin(c),.6,sheen=.4)); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.003
def lights():
    world((.66,.74,1),.38); area((-3.6,-3.6,3.6),(0,0,1.1),1.6,430,(1,.95,.86)); area((3.4,2.2,2.4),(0,0,1.1),1.8,330,(.50,.68,1)); area((-2.6,3.2,2.6),(0,0,1.2),1.6,170,(1,.62,.48)); area((2.6,-4.4,1.4),(0,0,1.0),3,90,(.78,.84,1))
if __name__=='__main__':
    import sys
    clear(); a,b=pose(int(sys.argv[1]) if len(sys.argv)>1 else 0); person('m',a); person('f',b); flag(0); lights(); setup(640,640,14,exposure=-.05,look='AgX - Medium High Contrast'); hh=2.72; cam((0,-12,hh/2+.27),(0,0,hh/2-.10),lens=36*12/hh); render('out/f/astro.png')
