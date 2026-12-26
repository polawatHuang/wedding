"""ชิ้นส่วนธีมคืนดาว: nparts.py <ชิ้น> [low]"""
import sys; W=sys.argv[1]; LOW='low' in sys.argv; sys.argv=['x']
from nlib import *
OUT=S+'f/ni/'; q=.4 if LOW else 1; sm=lambda n:max(8,int(n*(.3 if LOW else 1))); sf='_low' if LOW else ''; LK='AgX - High Contrast'
if W=='moon': # แผนที่ผิวจันทร์: RG = ความชัน, B = ความสว่างผิว
    N=700; Y,X=np.mgrid[:N,:N]; x=(X+.5)/N*2-1; y=1-(Y+.5)/N*2; r2=x*x+y*y; z=np.sqrt(np.clip(1-r2,0,1)); P=np.stack([x,y,z],-1); rg=np.random.default_rng(7)
    def fbm(P,f,o,s): 
        v=np.zeros(P.shape[:2]); am=1; 
        for k in range(o):
            for _ in range(7): d=rg.normal(size=3); d/=np.linalg.norm(d); v+=am*np.sin(P@d*f+rg.uniform(0,6.28)+1.5*np.sin(P@d[::-1]*f*.7+rg.uniform(0,6.28)))/7
            f*=2; am*=.55
        return v
    mare=np.clip((fbm(P,3.2,4,1)+.05)*2.0+.5,0,1); mare=mare*mare*(3-2*mare); h=fbm(P,9,5,1)*.010; alb=.60+.40*mare+fbm(P,16,4,1)*.05
    for i in range(520):
        c=rg.normal(size=3); c[2]=abs(c[2]); c/=np.linalg.norm(c); R=.012/(rg.random()**.62+.045); R=min(R,.17); d=np.arccos(np.clip(P@c,-1,1))/R; w=d<2.2; k=np.where(d<1,-(1-d**2)*.9+.25,.25*np.exp(-((d-1)/.35)**2)); k=np.where(d<.25,k+.35*(1-(d/.25)**2)*(R>.06),k); h+=np.where(w,k*R*.30,0); alb+=np.where(w,(.10*np.exp(-((d-1)/.3)**2)-.06*(d<.9))*min(1,R*14),0)
        if R>.10 and rg.random()<.5: a=np.arctan2(P[...,1]-c[1],P[...,0]-c[0]); alb+=np.clip(np.sin(a*23+3*np.sin(a*5))-.2,0,1)*np.exp(-d/2.6)*.17*(d>1)
    gy,gx=np.gradient(h,2/N); a=np.stack([np.clip(-gx*.5+.5,0,1),np.clip(gy*.5+.5,0,1),np.clip(alb,0,1)],-1); a[r2>1.02]=[.5,.5,.6]; Image.fromarray((a*255).astype('u1')).save(OUT+'moon.png'); sys.exit()
clear(); rd=random.Random(9); G=goldm('g','#f0c878',.22); ST=star(G); CM=cloudmat('#d5dcff','#4a58b0',.16); 
def sph(m,r=1): bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(m); d=b.data; bpy.data.objects.remove(b); return d
PE=sph(mat('pe',lin('#f4f0ff'),.15,Coat_Weight=1)); TH=mat('th',lin('#e9c98f'),.3,Metallic=1); CR=sph(mat('cr',lin('#cfe0ff'),.05,Coat_Weight=1,Emission_Strength=.0))
def cl(n,**k): return [cloud(CM,i,**k) for i in range(n)]
def lights(cz=0,flat=True,k=1):
    world((.62,.66,1),.55); 
    if flat: area((-9,12,16),(0,0,0),5,2900*k,(.96,.95,1)); area((12,-9,8),(0,0,0),7,900*k,(1,.78,.52))
    else: area((-6,-9,8),(0,0,cz),4,1200*k,(.92,.94,1)); area((6,6,6),(0,0,cz),4,1500*k,(1,.80,.55)); area((7,-7,-2),(0,0,cz),5,220*k,(1,.8,.6))
def top(name,w,h,c0,wid,s=36,ex=.2,cat=False):
    if cat: catcher(60)
    lights(); setup(int(w*q),int(h*q),sm(s),exposure=ex,look=LK); c=cam((*c0,40),(*c0,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(OUT+name+sf+'.png')
def front(name,w,h,cz,wid,s=40,ex=.2,ht=0,k=1):
    lights(cz,False,k); setup(int(w*q),int(h*q),sm(s),exposure=ex,look=LK); cam((0,-30,cz+ht),(0,0,cz),ortho=wid*max(1,h/w)); render(OUT+name+sf+'.png')
def mini(R=1,**k): o=crescent(moonmat(.25),R,.40,.92,.26); return bake(o)
if W in('top','bot'):
    H=21.64; XY=lambda x,y,r:((5-x if r else x-5),H/2-y*H); MI=mini()
    if W=='top': # ม่านดาวห้อยจากขอบบน ยาวสั้นสลับ
        for right in(False,True):
            R=random.Random(4+right)
            for x,L,s,k in(((.20,.46,.30,'s'),(.55,.30,.38,'m'),(.90,.52,.22,'s'),(1.20,.17,.26,'s'),(1.45,.36,.16,'s')) if right else ((.22,.34,.40,'m'),(.58,.53,.26,'s'),(.92,.22,.30,'s'),(1.22,.42,.18,'s'),(1.46,.12,.18,'s'))):
                X,Y=XY(x,L,right); tube([(X,H/2+1,.5),(X,Y,.5)],.012,TH,6); o=put(ST if k=='s' else MI,(X,Y-s*.8,.6),s,(R.uniform(-.3,.3),R.uniform(-.4,.4),R.uniform(-.3,.3)) if k=='s' else (math.pi/2,R.uniform(-.2,.2),0)); 
                if k=='m': o.rotation_euler=(-math.pi/2,0,.5 if right else math.pi-.5)
                y=Y+.35; j=0
                while y<H/2+.3: put(PE if j%4 else CR,(X,y,.5),(.045 if j%4 else .085)*(1.1 if x<1 else .85),(0,0,0)); y+=.30 if j%4 else .42; j+=1
                for j in range(2): 
                    yy_=Y+R.uniform(1.5,(H/2-Y)*.8); put(ST,(X,yy_,.56),s*.42,(R.uniform(-.4,.4),R.uniform(-.4,.4),R.random()))
            for i in range(26): x=abs(R.gauss(0,.8)); y=R.uniform(0,.5); X,Y=XY(min(x,1.5),y,right); put(ST,(X,Y,.1),R.uniform(.035,.08),(R.uniform(-.4,.4),R.uniform(-.4,.4),R.random()*6))
    else:
        C=cl(7,W=1.5,H=.9)
        for right in(False,True):
            R=random.Random(14+right); sg=1 if right else -1
            for i in range(26): # เมฆก่อตัวจากมุมล่างไล่ขึ้นขอบ
                y=1.0-abs(R.gauss(0,.13)); mx=1.5 if y>.955 else .15+.9*max(0,(y-.70))/.30; x=R.uniform(-.4,mx*.75); s=R.uniform(.45,.80)*(.65+.5*(y-.6)/.4); X,Y=XY(x,y,right); 
                if 5-abs(X)+s*1.35>1.72: X=sg*(5-1.72+s*1.35)
                put(R.choice(C),(X,Y,R.uniform(0,.6)),s,(-1.0+R.uniform(-.2,.2),0,R.uniform(-.35,.35)+(math.pi if R.random()<.5 else 0)*0))
            for x,y,s,k in((.55,.70,.34,'m'),(.95,.765,.20,'s'),(.35,.80,.26,'s'),(1.15,.845,.24,'s'),(.62,.88,.42,'m' if right else 's'),(1.30,.915,.18,'s'),(.25,.93,.30,'s'),(.9,.955,.30,'s'),(.25,.63,.16,'s')): X,Y=XY(x,y,right); o=put(ST if k=='s' else MI,(X,Y,1.5),s,(R.uniform(-.3,.3),R.uniform(-.3,.3),R.uniform(-.4,.4)) if k=='s' else (-math.pi/2,0,.5 if right else math.pi-.5))
            for i in range(60): y=1-abs(R.gauss(0,.16)); x=R.uniform(.05,.35+1.2*max(0,(y-.6)/.4)); X,Y=XY(x,y,right); put(PE if i%3 else ST,(X,Y,1.35),R.uniform(.03,.06)*(1 if i%3 else 1.7),(R.random(),R.random(),R.random()*6))
    top('frame-'+W,1000,1200,(0,H/2-6 if W=='top' else -H/2+6),10)
if W=='swag':
    C=cl(6); 
    for sg in(-1,1):
        for x,z,s,y in((5.0,.55,1.0,0),(3.9,.75,.85,.3),(5.3,-.15,.7,-.4),(2.9,.95,.62,.4),(4.4,.15,.55,-.7),(2.0,1.08,.42,.5)): put(rd.choice(C),(sg*x,y,z-.35),s,(0,0,rd.uniform(-.4,.4)+(3.14 if rd.random()<.5 else 0)))
    m=crescent(moonmat(.5),.74,.30,.62,.20,disp=.5); m.rotation_euler=(0,math.radians(-112),0); m.location=(0,-.2,.62)
    P=[(x,0,1.02-.30*math.cos(x*1.9)*(abs(x)<5)-.02*x*x) for x in np.linspace(-5.6,5.6,60)]
    em=mat('em',(1,.7,.35),.4); p=em.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(1,.68,.30,1); p.inputs['Emission Strength'].default_value=6; BL=sph(em)
    tube(P,.012,TH,6)
    for i,(x,y,z) in enumerate(P): put(BL,(x,-.05,z-.05),.045 if i%2 else .03,(0,0,0))
    K=27
    for k in range(K):
        x=-5.05+k*10.1/(K-1)+rd.uniform(-.06,.06); e=abs(x)/5.05
        if abs(x)<.55: continue
        L=(.42+1.9*e**1.7)*rd.uniform(.72,1.15); z0=.95-.02*x*x; tube([(x,-.1,z0),(x,-.1,z0-L)],.008,TH,5); s=rd.uniform(.09,.17); o=put(ST,(x,-.1,z0-L-s),s,(math.pi/2+rd.uniform(-.3,.3),0,rd.uniform(-.6,.6)))
        for j in range(int(L/.17)): put([PE,BL,PE,CR][(j+k)%4],(x,-.1,z0-.1-j*.17),[.026,.022,.026,.045][(j+k)%4],(0,0,0))
    front('swag',1300,728,-.35,10.4,44)
if W=='spray':
    C=cl(4); 
    for x,y,s in((-1.6,-1.8,1.1),(-.2,-1.1,.85),(-1.9,-.6,.75),(.9,-.2,.6),(-2.4,-2.5,.8)): put(rd.choice(C),(x,y,0),s,(-1.0,0,rd.uniform(-.3,.3)))
    MI=mini(); o=put(MI,(-.9,-.6,1.8),1.15,(-math.pi/2,0,2.4))
    for x,y,s in((.7,.6,.46),(1.7,1.5,.32),(.1,-1.5,.34),(2.4,2.3,.22),(-2.2,-1.0,.26),(1.2,-.2,.2),(-1.2,-2.4,.3),(2.0,.8,.14),(-.1,1.1,.18)): put(ST,(x,y,1.7),s,(rd.uniform(-.3,.3),rd.uniform(-.3,.3),rd.random()*6))
    for i in range(30): t=rd.random(); put(PE,(-2.3+4.9*t+rd.gauss(0,.4),-2.3+4.8*t+rd.gauss(0,.4),1.6),rd.uniform(.04,.08),(0,0,0))
    top('spray',560,560,(0,0),7.2)
if W=='barn': # หอดาวโดมแก้วบนก้อนเมฆ
    iv=mat('iv',lin('#e9ecff'),.4,Coat_Weight=.3); gl=mat('gl',lin('#9fb4ff'),.05,Alpha=.26,Coat_Weight=1); dk=mat('dk',lin('#2b3a80'),.4,Coat_Weight=.4); N=10; R=2.05; em=mat('em',(1,.7,.35),.4); p=em.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(1,.66,.28,1); p.inputs['Emission Strength'].default_value=9; BL=sph(em)
    turned(0,0,0,[(0,0),(2.75,0),(2.75,.16),(2.5,.16),(2.5,.32),(2.3,.32),(2.3,.46),(0,.46)],iv,96); turned(0,0,.46,[(2.31,-.03),(2.33,0),(2.31,.03)],G,96)
    for i in range(N):
        a=(i+.5)/N*6.2832-math.pi/2; x,y=R*math.cos(a),R*math.sin(a); turned(x,y,.46,[(.17,0),(.17,.08),(.12,.12),(.105,.3),(.095,1.9),(.11,2.0),(.17,2.08),(.17,2.16)],iv,24); turned(x,y,.46,[(.115,.28),(.125,.31),(.115,.34)],G,24); turned(x,y,.46,[(.105,1.92),(.13,1.96),(.12,2.0)],G,24)
        b=a+math.pi/N; P=[(R*math.cos(a+(b-a)*2*t)*1.0,R*math.sin(a+(b-a)*2*t),2.50-.34*4*t*(1-t)) for t in np.linspace(0,1,15)]
        if abs((a+math.pi/N+math.pi/2)%6.2832)>.2 and abs((a+math.pi/N+math.pi/2)%6.2832-6.2832)>.2:
            tube(P,.01,TH,5)
            for w in P[1:-1]: put(BL,(w[0],w[1],w[2]-.03),.028,(0,0,0))
    turned(0,0,2.62,[(1.85,0),(2.32,0),(2.32,.14),(2.22,.20),(2.22,.30),(2.05,.34),(1.85,.34)],iv,96); turned(0,0,2.62,[(2.33,.05),(2.35,.08),(2.33,.11)],G,96); turned(0,0,2.92,[(2.07,0),(2.10,.04),(2.06,.08)],G,96)
    D=[(2.0*math.cos(t),1.85*math.sin(t)) for t in np.linspace(0,1.5,22)]; o=turned(0,0,2.96,D,gl,96); 
    for i in range(16): a=i/16*6.2832; tube([(r*math.cos(a)*1.005,r*math.sin(a)*1.005,2.96+z) for r,z in D],.024,G,6)
    for k in(6,12,17): r,z=D[k]; tube([(r*1.006*math.cos(a),r*1.006*math.sin(a),2.96+z) for a in np.linspace(0,6.2832,80)],.018,G,6)
    turned(0,0,4.80,[(.20,0),(.16,.08),(.06,.14),(.05,.34),(.09,.38),(.04,.44),(0,.5)],G,24); put(ST,(0,0,5.62),.36,(math.pi/2,0,0))
    for i in range(24): a=rd.uniform(0,6.28); r=1.5*math.sqrt(rd.random()); h=rd.uniform(3.1,3.1+1.6*math.sqrt(1-(r/2)**2)); put(ST,(r*math.cos(a),r*math.sin(a),h),rd.uniform(.06,.12),(math.pi/2+rd.uniform(-.4,.4),0,rd.random()*6)); tube([(r*math.cos(a),r*math.sin(a),h),(r*math.cos(a),r*math.sin(a),2.96+1.85*math.sqrt(max(0,1-(r/2)**2)))],.004,TH,4)
    for i in range(3): bx(-.75-.12*(2-i),.75+.12*(2-i),-2.75-.30*(3-i)+.1,-2.2,0,.15*(i+1),iv)
    m=crescent(moonmat(1.2),.62,.26,.54,.18); m.rotation_euler=(0,math.radians(-110),0); m.location=(0,.3,1.75); tube([(0,.3,2.3),(0,.3,3.4)],.008,TH,5)
    L=bpy.data.lights.new('l','POINT'); L.energy=130; L.color=(1,.66,.34); L.shadow_soft_size=.4; o=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(o); o.location=(0,-.2,1.9); L2=L.copy(); L2.energy=60; o=bpy.data.objects.new('l',L2); bpy.context.collection.objects.link(o); o.location=(0,0,3.5)
    C=cl(7)
    for i in range(60):
        a=rd.uniform(0,6.2832); r=rd.uniform(2.5,4.4); x,y=r*math.cos(a),r*math.sin(a)*.8; s=rd.uniform(.5,1.0); 
        if abs(x)<1.1 and y<0: s*=.55; y-=.9
        put(rd.choice(C),(max(-3.6,min(3.6,x)),y,-.62-.12*(y<-2)),s,(0,0,rd.uniform(0,6.28)))
    lights(2,False,.55); setup(int(1000*q),int(980*q),sm(48),exposure=.35,look=LK); cam((0,-26,4.2),(0,0,2.45),lens=90); render(OUT+'barn'+sf+'.png')
if W=='petals':
    MI=mini(); 
    for k in range(6): put(ST if k!=2 else MI,(k*2-5,0,0),[.72,.5,.6,.62,.34,.55][k],(rd.uniform(-.5,.5),rd.uniform(-.5,.5),rd.random()*6) if k!=2 else (math.pi/2,0,.8))
    lights(); setup(720,120,40,exposure=.4,look=LK); c=cam((0,0,20),(0,0,0),ortho=12); c.rotation_euler=(0,0,0); render(OUT+'petals.png')
if W=='lantern':
    # โคมลอยกระดาษสา สว่างจากเปลวไฟด้านล่าง
    m=mat('pp',lin('#ffd9a0'),.8); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],s.inputs[0]); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-2.2; mr.inputs[2].default_value=2.2; nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.6; nz.inputs['Detail'].default_value=8; l.new(tc.outputs['Object'],nz.inputs['Vector']); l.new(s.outputs[2],mr.inputs[0]); ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.30; l.new(nz.outputs[0],ad.inputs[0]); sb=n.new('ShaderNodeMath'); sb.operation='SUBTRACT'; sb.inputs[1].default_value=.15; l.new(mr.outputs[0],sb.inputs[0]); l.new(sb.outputs[0],ad.inputs[2]); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].color=(1,.50,.10,1); e[0].position=0; e[1].color=(.42,.06,.008,1); e[1].position=1; x=e.new(.42); x.color=(.95,.26,.03,1); l.new(ad.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.62
    V=[];na=160; pr=[(1.18,-2.1),(1.24,-1.9),(1.42,-1.0),(1.60,0),(1.70,.9),(1.62,1.6),(1.30,2.05),(.75,2.28),(0,2.36)]
    F=[]; 
    for rr,z in pr:
        for i in range(na): a=i/na*6.2832; k=1-.045*abs(math.sin(a*4))**.5*(1 if z<2 else .5); V.append((rr*k*math.cos(a),rr*k*math.sin(a),z))
    F=[(j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i) for j in range(len(pr)-1) for i in range(na)]; o=mesh('l',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); s_=o.modifiers.new('s','SUBSURF'); s_.render_levels=2
    for z,rr in((-2.1,1.19),(-1.86,1.27)): tube([(rr*math.cos(a),rr*math.sin(a),z) for a in np.linspace(0,6.2832,90)],.035,G,8)
    for i in range(12): a=i/12*6.2832; tube([(1.19*math.cos(a),1.19*math.sin(a),-2.1),(1.23*math.cos(a+.26),1.23*math.sin(a+.26),-1.86),(1.19*math.cos(a+.52),1.19*math.sin(a+.52),-2.1)],.016,G,6)
    for i in range(16): a=i/16*6.2832; tube([(1.19*math.cos(a),1.19*math.sin(a),-2.1),(1.19*math.cos(a),1.19*math.sin(a),-2.5-.1*(i%2))],.012,G,5); put(ST,(1.19*math.cos(a),1.19*math.sin(a),-2.62-.1*(i%2)),.10,(math.pi/2,0,a+1.57))
    f=mat('f',(1,.7,.3),.5); fp=f.node_tree.nodes['Principled BSDF']; fp.inputs['Emission Color'].default_value=(1,.72,.3,1); fp.inputs['Emission Strength'].default_value=14; turned(0,0,-2.15,[(0,0),(.20,.12),(.24,.3),(.12,.62),(0,.9)],f,24)
    world((.4,.45,.9),.25); area((-5,-7,4),(0,0,0),3,120,(.8,.85,1)); setup(int(480*q),int(640*q),sm(40),exposure=.25,look=LK); cam((0,-20,-1.6),(0,0,-.18),ortho=5.6); render(OUT+'lantern'+sf+'.png')
if W in('gfront','gback'):
    EW,EH=4.4,5.7; nv=mat('nv',lin('#1a2660'),.55,sheen=.4); n=nv.node_tree.nodes;l=nv.node_tree.links; tc=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=2.6; l.new(tc.outputs['Object'],v.inputs[0]); c=n.new('ShaderNodeMath'); c.operation='LESS_THAN'; c.inputs[1].default_value=.075; l.new(v.outputs['Distance'],c.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*lin('#1a2660'),1); mx.inputs[7].default_value=(*lin('#f3cf86'),1); l.new(c.outputs[0],mx.inputs[0]); p=n['Principled BSDF']; l.new(mx.outputs[2],p.inputs['Base Color']); l.new(c.outputs[0],p.inputs['Metallic'])
    def poly(P,z,m,th=.05): o=mesh('pl',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
    half=lambda k,H,n=50:[(EW*k*math.cos(math.pi*i/n),EH+H*math.sin(math.pi*i/n)) for i in range(n+1)]
    if W=='gback':
        poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,nv); poly(half(1,4.2),.03,nv); f=goldm('fo','#e8bd6a',.3); poly(half(.94,3.95),.09,f,.01); poly([(-EW+.12,.1),(EW-.12,.1),(EW-.12,EH),(-EW+.12,EH)],.075,f,.01); BOX=(-5,5,-.9,11)
    else:
        P=[(-EW,0),(EW,0),(EW,EH)]+[(EW*math.cos(math.pi*i/40),EH-2.7*math.sin(math.pi*i/40)) for i in range(1,40)]+[(-EW,EH)]; poly(P,.32,nv); tube([(EW*.985*math.cos(math.pi*i/60),EH-.12-2.7*math.sin(math.pi*i/60),.40) for i in range(61)],.045,G,8)
        C=cl(6); 
        for x,y,s in((-3.7,.5,1.1),(-2.4,.15,.8),(-4.3,1.5,.7),(3.7,.5,1.1),(2.4,.15,.8),(4.3,1.5,.7),(-1.3,-.05,.55),(1.3,-.05,.55),(0,-.1,.5)): put(rd.choice(C),(x,y,.7),s,(-1.0,0,rd.uniform(-.3,.3)))
        MI=mini(); put(MI,(-3.5,2.1,1.6),.95,(-math.pi/2,0,2.5)); put(ST,(3.4,2.1,1.6),.62,(.2,.2,.3)); put(ST,(0,EH-2.95,1.0),.74,(0,0,0))
        for x,y,s in((-2.2,1.2,.26),(-4.3,3.1,.2),(4.3,3.0,.26),(2.4,1.25,.2),(-1.4,.75,.16),(1.5,.8,.24),(3.0,.8,.3),(-3.0,.9,.28),(-4.4,.6,.22),(4.4,.8,.2)): put(ST,(x,y,1.75),s,(rd.uniform(-.3,.3),rd.uniform(-.3,.3),rd.random()*6))
        for i in range(40): x=rd.choice([-1,1])*rd.uniform(1.2,4.6); put(PE,(x,abs(rd.gauss(0,.9)),1.7),rd.uniform(.035,.07),(0,0,0))
        BOX=(-5.2,5.2,-.9,6.6)
    x0,x1,y0,y1=BOX; lights(); setup(int((x1-x0)*100*q),int((y1-y0)*100*q),sm(40),exposure=.35,look=LK); c=cam(((x0+x1)/2,(y0+y1)/2,40),((x0+x1)/2,(y0+y1)/2,0),ortho=max(x1-x0,y1-y0)); c.rotation_euler=(0,0,0); render(OUT+W+sf+'.png')
