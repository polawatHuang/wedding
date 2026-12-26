"""ชิ้นส่วนธีมบัวหลวง: lparts.py <ชิ้น> [low]"""
import sys; W=sys.argv[1]; LOW='low' in sys.argv; AR=[a for a in sys.argv[2:] if a!='low']; sys.argv=['x']
from sala import *
OUT=S+'f/lo/'; clear(); rd=random.Random(9); LK='AgX - High Contrast'; q=.4 if LOW else 1; sm=lambda n:max(8,int(n*(.3 if LOW else 1)))
K=lmats(); LM=lotusmat(); LW=lotusmat('ltw','#fffdf4','#fdeee6','#f3b9c6'); PM=[padmat('p1'),padmat('p2','#2d5a3a','#83a765'),padmat('p3','#3a5c34','#9aa75c')]; st=mat('stk',lin('#5b7a3f'),.5); G=goldm()
def FL(o,s,m=LM,stm=None): return [bake(x) for x in lotus('L',m,o,s,(o>.3) if stm is None else stm,1,K)]
def pl(f,loc,s,rot=(0,0,0)):
    R=(Matrix.Rotation(rot[0],3,'X')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[2],3,'Z')).to_euler()
    for me in f: put(me,loc,s,R)
def bud(m,L=.34,r=.075,n=10):
    P=[(0,0),(.35*r,.02),(.42*r,L*.35),(.9*r,L*.52),(r,L*.68),(.72*r,L*.86),(0,L)]; V=[(a*math.cos(i/n*6.2832),a*math.sin(i/n*6.2832),z) for a,z in P for i in range(n)]; F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(P)-1) for i in range(n)]; o=mesh('bud',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); b=o.modifiers.new('s','SUBSURF'); b.render_levels=1; b.levels=0; d=bake(o); return d
JM=mat('jas',lin('#fffcf0'),.5,sss=.25); JG=mat('jg',lin('#a9c088'),.6); CR=mat('cr',lin('#d8b4e8'),.5,sss=.2); RD=mat('rdg',lin('#d2325c'),.5,sheen=.4)
def garseg(r=.17,L=.42,m=JM,n=46):
    """ท่อนพวงมาลัย: ดอกมะลิเรียงแน่นรอบแกน"""
    b=bud(m,.20,.058); V=[];F=[]; cv=np.array([v.co for v in b.vertices]); cf=[tuple(p.vertices) for p in b.polygons]
    for k in range(n):
        a=k*2.39996; z=-L*(k+.5)/n; R=np.array(Matrix.Rotation(a,3,'Z')@Matrix.Rotation(1.95+rd.uniform(-.12,.12),3,'Y')); q0=len(V); V+=[tuple(R@c+np.array([math.cos(a)*r*.12,math.sin(a)*r*.12,z])) for c in cv]; F+=[tuple(i+q0 for i in f) for f in cf]
    o=mesh('gs',np.array(V),np.array([f for f in F if len(f)==4]),np.full(sum(len(f)==4 for f in F),4)); o.data.materials.append(m); d=o.data; bpy.data.objects.remove(o); return d
SG_=[garseg() for _ in range(3)]; SR=garseg(.17,.2,RD,24); SC=garseg(.2,.24,CR,26)
RS=[bake(rose('r%d'%i,petalmat('r%d'%i,*p),i+2,n=30,nu=10,nv=10)) for i,p in enumerate((('#b03a5a','#ee86a0','#ffd3da'),('#c98a86','#f6cfc6','#fff1ea')))]
def garland(P,tail=True,s=1,flat=(0,-1,0)):
    """ร้อยตามเส้น P (Vector) ปิดปลายด้วยกุหลาบ ดอกรัก และพู่ทอง"""
    P=[Vector(p) for p in P]; seg=[(P[i+1]-P[i]).length for i in range(len(P)-1)]; T=sum(seg); d=0; step=.40*s; k=0
    def at(d):
        for i,l in enumerate(seg):
            if d<=l or i==len(seg)-1: return P[i].lerp(P[i+1],min(1,d/l)),(P[i+1]-P[i]).normalized()
            d-=l
    while d<T:
        p,t=at(d); o=put(SR if k%6==5 else rd.choice(SG_),p,s); o.rotation_euler=(-t).to_track_quat('Z','Y').to_euler(); d+=(.2*s if k%6==5 else step); k+=1
    if tail:
        p,t=at(T); o=put(SC,p,s*1.05); p=p+Vector((0,0,-.36*s)); 
        for a in range(3): o=put(RS[0],p+Vector((math.cos(a*2.1)*.09,math.sin(a*2.1)*.09,0))*s,.22*s); o.rotation_euler=(1.4,0,a*2.1+1.57)
        for i in range(9): a=i*.7; x=.09*s*math.cos(a); y=.09*s*math.sin(a); tube([p+Vector((x*.4,y*.4,-.05)),p+Vector((x,y,-.34*s)),p+Vector((x*1.5,y*1.5,-.62*s))],.016*s,G,6)
        for i in range(5): a=i*1.2566; o=put(BUD,p+Vector((.11*math.cos(a),.11*math.sin(a),-.60))*s,1.0*s); o.rotation_euler=(math.pi,0,a)
BUD=bud(JM,.34,.085)
def shot(name,w,h,ctr,wid,samples=40,ex=.35,look=LK,cat=True,warm=1):
    if cat: catcher(60)
    world((1,.91,.86),.62); area((-9,12,16),(0,0,0),5,3300*warm,(1,.94,.86)); area((12,-8,10),(0,0,0),8,700*warm,(1,.78,.76))
    setup(int(w*q),int(h*q),sm(samples),exposure=ex,look=look); c=cam((*ctr,40),(*ctr,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(OUT+name+('_low' if LOW else '')+'.png')
def front(name,w,h,ctr,wid,samples=40,ex=.35,side=0,ht=0,catch=None):
    if catch is not None: catcher(60,catch)
    world((1,.90,.85),.62); area((-6,-9,8),(0,0,ctr),4,1500,(1,.94,.88)); area((6,6,6),(0,0,ctr),4,1500,(1,.78,.58)); area((7,-7,3),(0,0,ctr),5,350,(1,.80,.82))
    setup(int(w*q),int(h*q),sm(samples),exposure=ex,look=LK); cam((side,-30,ctr+ht),(0,0,ctr),ortho=wid*max(1,h/w)); render(OUT+name+('_low' if LOW else '')+'.png')
if W in('top','bot'):
    H=21.64; XY=lambda x,y,r:((5-x if r else x-5),H/2-y*H)
    def lie(p): return Vector((p[0],p[1],.3)) # วางราบ: แกนร้อยอยู่บนระนาบกระดาษ
    for right in(False,True):
        sg=1 if right else -1; R=random.Random(3+right)
        for x,L,s in(((.18,.50,.95),(.62,.36,.85),(1.02,.22,.8),(1.36,.11,.7)) if right else ((.22,.40,.95),(.66,.49,.85),(1.06,.17,.8),(1.38,.27,.7))):
            X,_=XY(x,0,right); n=14; P=[(X+.05*math.sin(i*.6+x*9),H/2+.6-(L*H+.6)*i/n,.35+x*.2) for i in range(n+1)]
            garland([(a,0,b) for a,b,_ in P],True,s)
        # จับพวงดิ่งในแนว xz ด้านบน แล้วจับหงายลงกระดาษ
    for o in list(bpy.data.objects):
        if o.type=='MESH' and not o.parent: m=Matrix.Rotation(-math.pi/2,4,'X'); o.matrix_world=Matrix.Translation((0,0,.45))@m@o.matrix_basis
    bpy.context.view_layer.update()
    F5=[FL(o,s) for o,s in((1,3),(.8,4),(.55,5),(.3,6),(.02,7))]; FW=[FL(o,s,LW) for o,s in((1,2),(.6,8))]; PD=[bake(pad('p',PM[i%3],1,i,.10,[.12,.35][i%2])) for i in range(6)]
    for right in(False,True):
        R=random.Random(21+right); sg=1 if right else -1
        for i in range(15): # ใบบัวซ้อนด้านล่าง
            y=1.0-abs(R.gauss(0,.16)); x=R.uniform(-.3,.75) if y<.93 else R.uniform(-.2,1.6); X,Y=XY(x,y,right); s=R.uniform(.55,.95)*(.8 if y<.8 else 1); 
            if abs(X)-s<5-LIM_ if (LIM_:=1.75) else 0: X=(5-LIM_+s)*(1 if right else -1)
            put(PD[R.randint(0,5)],(X,Y,R.uniform(.05,.5)),s,(R.uniform(-.35,.35),R.uniform(-.35,.35),R.uniform(0,6.28))); 
        L=((.55,.995,.62,0),(1.05,.955,.40,3),(.28,.915,.56,1),(.95,.885,.34,4),(.50,.845,.50,0),(.98,.80,.28,4),(.24,.775,.42,2),(.72,.73,.36,3),(.30,.69,.34,1),(.86,.655,.24,4),(.38,.615,.30,2),(.62,.57,.22,4),(1.5,.985,.30,2)) if right else ((.62,.985,.66,1),(1.15,.945,.36,4),(.25,.93,.5,0),(.62,.885,.46,2),(1.02,.86,.30,4),(.24,.835,.48,0),(.70,.79,.40,3),(.32,.745,.40,1),(.98,.745,.24,4),(.55,.695,.34,2),(.26,.65,.30,0),(.72,.62,.24,4),(1.55,.99,.28,3))
        for k,(x,y,s,f) in enumerate(L):
            X,Y=XY(x,y,right); lean=(-.25 if right else .25)*R.uniform(.2,1); tl=1.05 if f>1 else .5; pl((FW[k%2] if k%5==2 else F5[f]),(X,Y-s*.7*(f>1),.7+.6*R.random()),s,(-tl,lean,R.uniform(0,6.28))); 
            b=stalk((0,0,0),(0,0,1),st,.05,0); b.location=(X,Y-s*.7,.55); d=Vector((((5-.4)*sg-X)*.6,-3.6,-.25)); b.scale=(1,1,min(3.2,d.length)); b.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        for i in range(7): x=R.uniform(.1,1.1); y=R.uniform(.60,.84); X,Y=XY(x,y,right); put(PD[1+2*(i%3)],(X,Y,.25),R.uniform(.34,.5),(R.uniform(-.9,-.3),R.uniform(-.4,.4),R.uniform(0,6.28)))
    for o in bpy.data.objects:
        if o.type=='MESH' and ((W=='top' and o.location.y<-3.4) or (W=='bot' and o.location.y>4)): o.hide_render=True
    h=21.64; shot('frame-'+W,1000,1200,(0,h/2-6 if W=='top' else -h/2+6),10,36)
if W=='swag': # ซุ้มพวงมาลัยเหนือคู่เต้นรำ
    FA=[FL(1,3),FL(.7,5),FL(.03,7),FL(1,8,LW)]
    def sw(x0,x1,z0,z1,d,s,y=0): garland([(x0+(x1-x0)*t,y,z0+(z1-z0)*t-d*4*t*(1-t)) for t in [i/16 for i in range(17)]],False,s)
    sw(-5.8,-2.6,.35,.55,.75,.7); sw(-2.6,2.6,.55,.55,.62,.8); sw(2.6,5.8,.55,.35,.75,.7); sw(-5.8,0,.7,.62,.95,.5,.3); sw(0,5.8,.62,.7,.95,.5,.3)
    for x,L,s in((-5.0,2.3,.75),(-4.5,1.5,.62),(-4.05,.95,.55),(-2.6,1.0,.6),(2.6,1.0,.6),(4.05,1.1,.55),(4.5,1.7,.62),(5.0,2.1,.75),(-1.3,.35,.42),(1.3,.35,.42),(0,.18,.42)): garland([(x,-.15,.3 if abs(x)>1.5 else -.05),(x+.03,-.15,.3-L)],True,s)
    LF=[bake(sprig('s',leafmat('q%d'%i,'#3c5a28','#a3b765'),i,n=8)) for i in range(4)]
    for i in range(150): x=rd.uniform(-5.6,5.6); put(rd.choice(LF),(x,rd.uniform(-.2,.4),.62+rd.uniform(-.2,.15)),rd.uniform(.2,.36),(math.pi/2+rd.uniform(-.5,.5),-rd.uniform(-.7,.9),0 if rd.random()<.5 else math.pi))
    for x,f,s in((-2.6,0,.46),(2.6,0,.46),(0,3,.50),(-.75,1,.34),(.75,1,.34),(-3.3,1,.32),(3.3,1,.32),(-1.9,2,.30),(1.9,2,.30),(-4.8,0,.42),(4.8,3,.42),(-5.4,2,.3),(5.4,2,.3)): pl(FA[f],(x,-.55,.55+rd.uniform(-.05,.05)),s,(1.15,rd.uniform(-.25,.25),rd.uniform(0,6)))
    front('swag',1300,728,-1.31,10.4,44)
if W=='spray':
    F=[FL(1,3),FL(.62,5),FL(.03,7),FL(1,8,LW)]; PD=[bake(pad('p',PM[i%3],1,i,.10,[.12,.35][i%2])) for i in range(4)]
    for x,y,s,k in((-1.9,-2.2,.95,0),(-.6,-.9,.9,1),(1.0,.6,.8,2),(2.0,1.9,.6,3)): put(PD[k],(x,y,.2),s,(.2,-.2,k))
    for x,y,s,k,t in((-1.6,-1.9,.75,0,-.5),(-.4,-.75,.62,3,-.6),(.55,.35,.52,1,-1),(1.4,1.15,.42,1,-1),(2.1,1.95,.36,2,-1),(-2.5,-2.9,.34,2,-1),(.1,-1.6,.34,2,-1.1),(-1.5,-.4,.34,2,-1)): pl(F[k],(x,y,1),s,(t,-.35,k+x))
    shot('spray',560,560,(0,0),7.2,40,cat=False)
if W=='flower':
    a,b=map(int,AR[0].split('-'))
    ss=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
    PD=pad('p',PM[1],1.72,3,.07,.12); PD.location=(-.12,.22,-.36); PD.scale=(1,.9,1); o=pad('p',PM[0],.98,6,.05,.05); o.location=(1.38,-.38,-.64); o=pad('p',PM[2],.84,8,.05,.05); o.location=(-1.52,-.62,-.66)
    water_=None; world((1,.90,.86),.6); area((-4,-3,7),(0,0,.5),2.6,420,(1,.94,.88)); area((3,5,5),(0,0,.6),2.4,520,(1,.78,.55)); catcher(60,-.74); s=setup(int(640*q),int(560*q),sm(20),exposure=.35,look=LK); c=cam((0,-11,8.2),(0,-.05,.42),lens=94)
    for i in range(a,b):
        t=i/23; P=lotus('L',LM,lambda k:.02+.98*ss((t-.10*k)/.6),3,True,1,K); e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.rotation_euler=(0,0,.5*t)
        for o in P: o.parent=e
        render(OUT+('low' if LOW else '')+f'fl{i:02d}.png')
        for o in P: bpy.data.objects.remove(o)
if W=='sala':
    group(sala,(0,0,.55)); F=[FL(o,s) for o,s in((1,3),(.7,4),(.4,5),(.02,6))]+[FL(1,8,LW)]; PD=[bake(pad('p',PM[i%3],1,i,.10,[.12,.35][i%2])) for i in range(6)]
    bx(-2.5,2.5,-1.6,5,.30,.55,mat('dk',lin('#c99a80'),.6)); 
    for x in(-2.3,-.9,.9,2.3): bx(x-.07,x+.07,-1.5,-1.36,-.3,.3,M_:=mat('iv2',lin('#fff3e2'),.5))
    for i in range(70): x=rd.uniform(-4.3,4.3); y=rd.uniform(-4.2,-1.7) if abs(x)<2.7 else rd.uniform(-4,2); put(rd.choice(PD),(x,y,.03+rd.uniform(0,.05)),rd.uniform(.35,.65),(rd.uniform(-.08,.08),rd.uniform(-.08,.08),rd.uniform(0,6)))
    for i in range(34):
        x=rd.choice([-1,1])*rd.uniform(1.25,4.2); y=rd.uniform(-3.6,-1.7) if abs(x)<2.8 else rd.uniform(-3.4,1); h=rd.uniform(.25,1.05); pl(F[i%5],(x,y,h),rd.uniform(.24,.42),(.2,rd.uniform(-.2,.2),rd.uniform(0,6))); stalk((x,y,-.2),(x,y,h),st,.025,.05,i)
    catcher(60,0); world((1,.90,.86),.7); area((-6,-9,8),(0,0,2),4,1500,(1,.94,.88)); area((7,4,8),(0,0,3),4,1100,(1,.78,.58)); setup(int(1000*q),int(980*q),sm(48),exposure=.45,look=LK); cam((0,-26,3.6),(0,0,2.95),lens=99); render(OUT+'barn'+('_low' if LOW else '')+'.png')
if W=='petals':
    for k in range(6):
        V,F,UV=petal(1.25,.42,0,[1,.7,.4,.85,.55,1][k],[0,1,2,1,3,2][k],k+5); V=np.array(V); V-=V.mean(0); o=mesh('p',V,np.array(F),np.full(len(F),4),np.array(UV),np.array(F).ravel()); o.data.materials.append(LM); s=o.modifiers.new('s','SUBSURF'); s.render_levels=2; o.location=(k*2-5,0,0); o.scale=(1.35,)*3; o.rotation_euler=(rd.uniform(-.7,.7),rd.uniform(-.7,.7)-.6,rd.uniform(0,6))
    setup(720,120,48,exposure=.4,look=LK); world((1,.93,.9),.7); area((-3,4,6),(0,0,0),4,500); c=cam((0,0,20),(0,0,0),ortho=12); c.rotation_euler=(0,0,0); render(OUT+'petals.png')
if W=='conch':
    # หอยสังข์: กรวยเกลียวขยายตัว ปากเปิดด้านข้าง หุ้มปลายทอง
    V=[];F=[];UV=[]; nt,nk=300,48; T0=-6.2*6.2832; 
    for i in range(nt+1):
        t=T0*(1-i/nt); g=math.exp(.128*t); C=2.05*g; A=1.22*g
        for k in range(nk):
            a=k/nk*6.2832; fl=1+(.35*math.exp(-((a-5.6)/.6)**2))*(1 if i>nt-46 else 0)*((i-(nt-46))/46 if i>nt-46 else 0); r=C*.33+A*.62*math.cos(a)*fl; z=-3.2*g+A*(1.15 if a>math.pi else .80)*math.sin(a)*(1+1.5*(a>math.pi)*max(0,math.sin(a-math.pi))**3); kn=.10*g*max(0,math.cos(t*7))**3*math.exp(-((a-1.2)/.5)**2)
            V.append(((r+kn)*math.cos(t),(r+kn)*math.sin(t),z+kn)); UV.append((k/nk,i/nt))
    F=[(i*nk+k,i*nk+(k+1)%nk,(i+1)*nk+(k+1)%nk,(i+1)*nk+k) for i in range(nt) for k in range(nk)]; m=mat('sh',lin('#fff4ea'),.22,sss=.15,Coat_Weight=.7); n=m.node_tree.nodes;l=m.node_tree.links; nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3; r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*lin('#f6c9b8'),1); r.color_ramp.elements[1].color=(*lin('#fffaf2'),1); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.62; l.new(nz.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    o=mesh('conch',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05; e=o; e.rotation_mode='XYZ'; e.matrix_world=Matrix.Rotation(math.radians(-62),4,'Y')@Matrix.Rotation(math.radians(float(AR[0]) if AR and AR[0].lstrip('-').isdigit() else 0),4,'Z')@Matrix.Translation((0,0,2.7))
    world((1,.92,.88),.7); area((-5,-7,6),(0,0,0),3,700,(1,.95,.9)); area((5,4,5),(0,0,0),3,600,(1,.8,.6)); setup(int(800*q),int(800*q),sm(48),exposure=.2,look=LK); cam((0,-20,0),(0,0,0),ortho=8.5); render(OUT+'conch'+('_low'+AR[0] if LOW else '')+'.png')
if W in('bowlb','bowlf'):
    # ขันทองบนพาน ลายกลีบบัว แยกหลัง-หน้าให้น้ำไหลลงระหว่างกลาง
    def rib(prf,N,d,m,na=240):
        V=[];nj=len(prf)
        for r,z,k in prf:
            for i in range(na): a=i/na*6.2832; w=abs(math.cos(a*N/2))**.6; V.append((r*(1+d*k*(w-.5))*math.cos(a),r*(1+d*k*(w-.5))*math.sin(a),z+.05*k*w))
        F=[(j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i) for j in range(nj-1) for i in range(na)]; o=mesh('rb',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); s=o.modifiers.new('s','SUBSURF'); s.render_levels=1; return o
    g2=goldm('g2','#f0b84f',.2); rib([(0,-1.9,0),(1.35,-1.9,0),(1.42,-1.82,.3),(1.25,-1.7,.3),(.62,-1.45,.6),(.38,-1.15,.4),(.44,-.95,.3),(.80,-.78,1),(1.55,-.62,1.2),(2.05,-.42,1.5),(2.08,-.38,1.5),(1.5,-.5,.6),(0,-.55,0)],20,.10,g2)
    rib([(0,-.42,0),(.72,-.42,.2),(.80,-.36,.3),(1.15,-.15,1),(1.52,.25,1.2),(1.70,.70,.7),(1.74,1.0,.2),(1.80,1.06,0),(1.76,1.10,0),(1.66,1.02,0),(1.55,.4,0),(1.0,-.1,0),(0,-.25,0)],16,.09,g2)
    o=mesh('w',np.array([(1.6*math.cos(i/64*6.2832),1.6*math.sin(i/64*6.2832),.72) for i in range(64)]),np.arange(64),np.array([64]),smooth=False); o.data.materials.append(mat('wa',lin('#f6d9cc'),.03,Metallic=.0,Coat_Weight=1))
    for i in range(18): a=i*2.4; r=1.25*math.sqrt(rd.random()); o=put(BUD if i%3 else RS[0],(r*math.cos(a),r*math.sin(a),.76),1.1 if i%3 else .22,(1.57 if i%3 else 0,0,a))
    world((1,.90,.84),.75); area((-6,-8,7),(0,0,0),3.5,1000,(1,.95,.88)); area((6,4,6),(0,0,0),3,900,(1,.78,.55)); catcher(40,-1.9); setup(int(760*q),int(700*q),sm(48),exposure=.15,look=LK); cam((0,-20,7.2),(0,0,-.3),ortho=5.0); render(OUT+'bowl'+('_low' if LOW else '')+'.png')
if W=='krathong': # ดอกบัวลอยน้ำมีเทียน ใช้พาคำอวยพรลอยไป
    fl=FL(1,3,LM,False); pl(fl,(0,0,0),1); o=turned(0,0,.1,[(.13,0),(.13,.62),(.10,.66),(0,.66)],mat('wx',lin('#fff0d2'),.4,sss=.5)); em=mat('em',(1,.6,.2),.5); p=em.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(1,.62,.22,1); p.inputs['Emission Strength'].default_value=26; turned(0,0,.80,[(0,0),(.06,.06),(.075,.15),(.04,.30),(0,.44)],em); L=bpy.data.lights.new('l','POINT'); L.energy=55; L.color=(1,.62,.25); L.shadow_soft_size=.1; o=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(o); o.location=(0,0,1.35); PD=pad('p',PM[0],1.25,2,.06,.05); PD.location=(0,0,-.10)
    world((.75,.62,.85),.35); area((-4,-4,5),(0,0,0),3,130,(1,.85,.85)); setup(int(520*q),int(420*q),sm(48),exposure=.4,look=LK); cam((0,-14,6),(0,0,.42),ortho=4.0); render(OUT+'krathong'+('_low' if LOW else '')+'.png')
if W in('gfront','gback'):
    # ซองผ้าไหมไทยสีชมพูกลีบบัว ปิดด้วยดอกบัว ขนาดเท่าซองของธีมแรก การ์ด QR จึงเลื่อนได้พอดี
    EW,EH,VY=4.4,5.7,2.75; sk=mat('sk',lin('#f6b3bf'),.42,sheen=.5); n=sk.node_tree.nodes;l=sk.node_tree.links; tc=n.new('ShaderNodeTexCoord'); w=n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=34; w.inputs['Distortion'].default_value=1.5; l.new(tc.outputs['Object'],w.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.02; b.inputs['Strength'].default_value=.25; l.new(w.outputs[1],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal'])
    def poly(P,z,m,th=.05): o=mesh('pl',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
    def arch(k,y0,H,n=40): return [(EW*k*math.cos(math.pi*i/n),y0+H*math.sin(math.pi*i/n)**.62*(1+.10*math.exp(-((i/n-.5)/.07)**2))) for i in range(n+1)]
    if W=='gback':
        poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,sk); poly(arch(1,EH-.02,3.7),.03,sk); f=goldm('fo','#eab458',.3); poly(arch(.94,EH-.02,3.42),.09,f,.01); poly([(-EW+.12,.1),(EW-.12,.1),(EW-.12,EH),(-EW+.12,EH)],.075,f,.01); catcher(30,0); BOX=(-5,5,-.9,11)
    else:
        P=[(-EW,0),(EW,0),(EW,EH)]+[(EW*(1-i/30*2),EH-2.35*math.sin(math.pi*i/30)**.8) for i in range(1,30)]+[(-EW,EH)]; poly(P,.32,sk)
        tube([(EW*(1-i/60*2)*.985,EH-.14-2.35*math.sin(math.pi*i/60)**.8,.40) for i in range(61)],.045,G,8)
        for i in range(-13,14): x=i*.315; tube([(x,.20,.38),(x+.11,.42,.38),(x,.72,.38),(x-.11,.42,.38),(x,.20,.38)],.018,G,6)
        tube([(-EW+.1,.12,.39),(EW-.1,.12,.39)],.03,G,6); tube([(-EW+.1,.82,.39),(EW-.1,.82,.39)],.03,G,6)
        F=[FL(1,3),FL(.62,5),FL(.03,7),FL(1,8,LW)]; PD=[bake(pad('p',PM[i%3],1,i,.10,.2)) for i in range(3)]
        for x,y,s,k in((-3.9,.9,.95,0),(-2.9,.35,.75,1),(4.0,.9,.95,2),(3.0,.3,.7,0),(-.7,2.9,.5,1),(.7,2.9,.5,2),(-4.3,2.2,.6,2),(4.35,2.3,.6,1)): put(PD[k],(x,y,.55),s,(.1,.1,k+x))
        for x,y,s,k,t in((-3.6,1.15,.82,0,-.35),(-2.45,.60,.5,3,-.5),(-4.15,2.35,.42,1,-1),(-3.2,2.3,.34,2,-1),(-1.75,.5,.3,2,-1.2),(3.7,1.1,.82,3,-.35),(2.6,.55,.5,0,-.5),(4.2,2.4,.42,1,-1),(3.25,2.3,.34,2,-1),(1.85,.5,.3,2,-1.2),(0,3.05,.62,0,-.15)): pl(F[k],(x,y,1.0),s,(t,(.25 if x<0 else -.25)*(abs(x)>1),k+x))
        garland([(0,0,0),(0,0,-1.1)],True,.5)
        for o in list(bpy.data.objects)[-40:]: pass
        catcher(30,0); BOX=(-5.2,5.2,-.9,6.6)
    x0,x1,y0,y1=BOX; world((1,.92,.88),.75); area((-7,12,9),(0,4,0),4,1500,(1,.95,.88)); area((8,5,9),(0,4,0),3,600,(1,.84,.76)); setup(int((x1-x0)*100*q),int((y1-y0)*100*q),sm(40),exposure=.3,look=LK); c=cam(((x0+x1)/2,(y0+y1)/2,40),((x0+x1)/2,(y0+y1)/2,0),ortho=max(x1-x0,y1-y0)); c.rotation_euler=(0,0,0); render(OUT+W+('_low' if LOW else '')+'.png')
