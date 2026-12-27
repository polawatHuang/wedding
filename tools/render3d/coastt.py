"""ธีมชายฝั่งสีคราม: coastt.py hero [low]"""
import sys; ARG=sys.argv[1:]
from kit7 import *
from vinet import comp
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/coast/'; FOG='#b9d6ea'
def tilemat(f,name='tm',rough=.12):
    """กระเบื้องเคลือบเขียนคราม"""
    m=imgmat(f,0,rough,name); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Strength'].default_value=0; p.inputs['Coat Weight'].default_value=.8; n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; l.new(tc.outputs['Object'],z.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.03; b.inputs['Strength'].default_value=.35; l.new(z.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); return m
def mats():
    M={}; f=lambda n,a,b,**k: fmat(n,a,22,130,FOG,.95,b,**k)
    M['rock']=f('rk','#8d7f6c','#d2c1a2',sc=.8,bump=.25); M['green']=fogm('gn',('#2c4a2a','#55793c','#a3b765')); M['cyp']=fogm('cy',('#16301f','#2d5234','#648050')); M['h']=[f('h%d'%i,a,b,sc=1.5) for i,(a,b) in enumerate((('#fff3df','#fffaf0'),('#f6c9a0','#fbdcbc'),('#f3b2a0','#f8cbbb'),('#fbe3a6','#fdf0c8'),('#ffffff','#f6f1ea'),('#e79d7c','#f0b799')))]; M['roof']=f('rf','#c06a42','#e39a6d',sc=2.5); M['dk']=f('dk','#3d5a7c','#54759a'); M['wh']=paper('wh','#fffdf8',.5,.12,16); M['gold']=goldm('gd','#e8c37a',.25)
    M['lf']=leafmat('lf','#24451f','#86a84a'); M['lf2']=leafmat('lf2','#3b5a26','#a9c065'); M['lemon']=peel('lm','#f7c51e','#ffe04a'); M['pet']=petalmat('pt','#f3e6d8','#fffaf4','#ffffff'); M['core']=mat('co',lin('#f3bf45'),.5); M['bark']=paper('bk','#7a634a',.9,1.2,14); return M
def fogm(n,c):
    m=petalmat(n,*c); o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,22,130,lin(FOG),.95); return m
def lemonkit(M):
    LB=[]; 
    for s in range(4): rd=random.Random(s); S=Soup(); N=[]; twig(S,np.zeros(3),1.9,9,(1,0,.05),rd,LEMON,.52,.030,.45,1,True,.85,.12,(0,0,1),N); LB.append((bake(S.done(M['lf'] if s%2 else M['lf2'])),N))
    return dict(L=LB,lem=lemon(M['lemon']),fl=[flower(M['pet'],5,.5,.20,.30,i,.35,M['core']) for i in range(3)])
def lemonbranch(K,rd,k,fruit=3,bloom=6,ls=.30):
    """กิ่งเลมอนครบลูกกับดอก คืน empty ให้วางต่อ แกนกิ่งไปทาง +x ระนาบ XY"""
    e=bpy.data.objects.new('lb',None); bpy.context.collection.objects.link(e); me,N=K['L'][k%4]; q=[put(me,(0,0,0),1)]; P=[n for n in N if n[2]>.3]
    for i in range(fruit): p,d,t,_=P[rd.randrange(len(P))]; o=put(K['lem'],p+np.array([rd.uniform(-.1,.1),-.30-.05*i,.10+.05*i]),ls*rd.uniform(.72,.9),(rd.uniform(-.5,.5)+1.57*0,0,rd.uniform(-.5,.5))); o.rotation_euler=Vector((rd.uniform(-.35,.35),-1,rd.uniform(-.1,.4))).to_track_quat('Z','Y').to_euler(); q.append(o)
    for i in range(bloom): p,d,t,_=N[rd.randrange(len(N))]; o=put(rd.choice(K['fl']),p+np.array([rd.uniform(-.15,.15),rd.uniform(-.15,.15),.14]),rd.uniform(.26,.38)); o.rotation_euler=Vector((rd.uniform(-.6,.6),rd.uniform(-.7,.3),1)).to_track_quat('Z','Y').to_euler(); q.append(o)
    for o in q: o.parent=e
    return e
def town(M,rd):
    """หน้าผาริมทะเล บ้านสีพาสเทลเรียงขั้นบันได"""
    # หน้าผาสองฝั่ง: ซ้ายสูงใหญ่ ขวาไกลเตี้ย
    def cliff(cx,cy,wx,wy,h,seed,res=(150,110)):
        u,v=np.meshgrid(np.linspace(-1,1,res[0]),np.linspace(-1,1,res[1])); r=np.sqrt(u*u+v*v)*(1+.22*nz2(u*3,v*3,1,seed)); z=h*np.clip(1-r**2.6,-.4,1)**.75 if 0 else h*(1-np.clip(r,0,1.3)**3.2); z=z*(1+.30*nz2(u*5,v*5,1,seed+1,6)); z=np.round(z/h*9)/9*h*.45+z*.55; X=cx+u*wx; Y=cy+v*wy; grid('cl',X,Y,z-3.2,M['rock']); return lambda x,y:float(z[int(np.clip((y-cy)/wy*.5+.5,0,1)*(res[1]-1)),int(np.clip((x-cx)/wx*.5+.5,0,1)*(res[0]-1))])-3.2
    gb=[blob(M['green'],i,110,(.14,.22)) for i in range(3)]; cy=[cypress3(M['cyp'],i) for i in range(2)]
    def house(x,y,z,w,d,h,m,rf):
        bx(x-w/2,x+w/2,y-d/2,y+d/2,z-2.2,z+h,m,.03); 
        if rf==0: bx(x-w/2-.08,x+w/2+.08,y-d/2-.08,y+d/2+.08,z+h,z+h+.10,M['h'][4],.02)
        elif rf==1:
            c=y; e=.12; V=[(x-w/2-e,y-d/2-e,z+h-.03),(x+w/2+e,y-d/2-e,z+h-.03),(x+w/2+e,c,z+h+.42*d/1.6),(x-w/2-e,c,z+h+.42*d/1.6),(x+w/2+e,y+d/2+e,z+h-.03),(x-w/2-e,y+d/2+e,z+h-.03)]; o=mesh('rf',np.array(V),np.array([0,1,2,3,3,2,4,5]),np.array([4,4]),smooth=False); o.data.materials.append(M['roof']); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.09
        nf=max(1,int(h/.75)); nw=max(1,int(w/.62))
        for i in range(nf):
            for j in range(nw): xx=x-w/2+w*(j+.5)/nw; zz=z+.22+i*.75; bx(xx-.11,xx+.11,y-d/2-.02,y-d/2+.05,zz,zz+.36,M['dk'],.004); bx(xx-.15,xx+.15,y-d/2-.05,y-d/2+.02,zz-.05,zz,M['h'][4],.003)
    f=cliff(-14.5,42,12.5,15,12.5,5)
    n=0; P=[]
    for i in range(3000):
        x=rd.uniform(-24,-3.4); y=rd.uniform(26.5,43); z=f(x,y)
        if z<-1.6 or z>9.6 or n>58: continue
        if any(abs(x-a)<(w+1.15)*.62 and abs(z-c)<1.15 for a,b,c,w in P): continue
        w=rd.uniform(1.1,1.9); P.append((x,y,z,w)); house(x,y,z,w,rd.uniform(1.2,1.8),rd.uniform(1.0,2.2),rd.choice(M['h']),rd.choice((0,1,1))); n+=1
    # หอระฆังโดมกระเบื้อง เป็นจุดเด่นของเมือง
    x,y=-5.6,29.5; z=max(f(x,y),.4); bx(x-.55,x+.55,y-.55,y+.55,z-2,z+3.6,M['h'][0],.03); bx(x-.68,x+.68,y-.68,y+.68,z+3.6,z+3.75,M['h'][4],.02); bx(x-.42,x+.42,y-.42,y+.42,z+3.75,z+4.7,M['h'][0],.03); bx(x-.18,x+.18,y-.45,y-.3,z+3.95,z+4.5,M['dk'],.01); dm=f_dome(M); turned(x,y,z+4.7,[(.50,0),(.52,.1),(.50,.35),(.40,.62),(.22,.82),(.05,.92),(.04,1.1),(0,1.25)],dm,28); bx(x-2.3,x-.5,y-.4,y+1.2,z-2,z+1.9,M['h'][3],.03); turned(x-1.5,y+.4,z+1.9,[(.75,0),(.75,.25),(.78,.3),(.72,.6),(.5,.92),(.2,1.1),(.05,1.15),(0,1.4)],dm,32)
    for i in range(330):
        x=rd.uniform(-24,-2); y=rd.uniform(26,46); z=f(x,y)
        if z<-1.9 or any(abs(x-a)<w*.5 and abs(y-b)<.8 for a,b,c,w in P): continue
        if rd.random()<.13: put(rd.choice(cy),(x,y,z-.2),rd.uniform(1.8,3.2),(0,0,i))
        else: put(rd.choice(gb),(x,y,z+.05),rd.uniform(.35,.85),(0,0,i))
    cliff(26,96,22,22,17,9); cliff(-34,120,40,24,25,12); cliff(52,130,34,22,14,15)
    for i in range(60): x=rd.uniform(10,40); y=rd.uniform(80,96)
def f_dome(M): return tilem('#d8a72f','#3f7fb0') if 0 else fmat('dm','#2f6fae',22,130,FOG,.95,'#5a9fd0',sc=4,rough=.25)
def boat(M,x,y,z,s,rz=0,sail='#ffffff',stripe='#2b63b0'):
    """เรือใบไม้ลำเล็ก"""
    old=set(bpy.data.objects); n,k=22,11; X=np.zeros((n,k));Y=X.copy();Z=X.copy()
    for i in range(n):
        t=i/(n-1); w=.42*math.sin(math.pi*min(1,t*.80+.20))**.7*(1 if t<.98 else .2); 
        for j in range(k): a=(j/(k-1)*2-1)*math.pi/2; X[i,j]=(t-.45)*2.6+.12*(1-abs(math.sin(a)))*-t*0; Y[i,j]=w*math.sin(a); Z[i,j]=.42+.30*(t-.35)**2-.44*math.cos(a)**.8*(1-.5*t**4)
    h=mat('hl',lin(stripe),.3,Coat_Weight=.5); o=grid('hl',X,Y,Z,h,False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.045; o.modifiers.new('b','SUBSURF').render_levels=1
    wd=paper('wd','#c98f58',.5,.4,20); wt=mat('wr',lin('#fffaf0'),.4)
    for j in(0,k-1): tube([(X[i,j],Y[i,j]*1.03,Z[i,j]+.02) for i in range(n)],.032,wt,8)
    V=[(X[i,j],Y[i,j]*.96,Z[i,0]-.10) for i in range(n) for j in(0,k-1)]; o=mesh('dk',np.array(V),np.array([(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)]),np.full(n-1,4)); o.data.materials.append(wd)
    tube([(.05,0,.2),(.05,0,3.35)],[.045,.022],wd,10); tube([(.05,0,.72),(-1.18,0.05,.78)],.026,wd,8)
    sm=mat('sl',lin(sail),.85,sheen=.3); n_=sm.node_tree
    def tri(a,b,c,bulge,N=22):
        P=np.array([a,b,c],float); X=np.zeros((N,N));Y=X.copy();Z=X.copy()
        for i in range(N):
            for j in range(N): u=i/(N-1); v=j/(N-1); p=P[0]*(1-u)+(P[1]*(1-v)+P[2]*v)*u; q=bulge*math.sin(math.pi*v)*u*(1.25-u); X[i,j],Y[i,j],Z[i,j]=p+np.array([0,q,0])
        o=grid('sl',X,Y,Z,sm); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; return o
    tri((.02,0,3.2),(.02,0,.80),(-1.12,.05,.86),-.62); tri((.10,0,2.95),(.14,0,.72),(1.32,0,.74),-.50)
    fl=mat('fg',lin('#f2b632'),.6); o=mesh('fg',np.array([(.05,0,3.52),(.05,0,3.34),(-.36,-.06,3.42)]),np.array([(0,1,2)]),np.array([3])); o.data.materials.append(fl); tube([(.05,0,3.3),(.05,0,3.56)],.014,wd,6)
    e=bpy.data.objects.new('bt',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,z); e.scale=(s,)*3; e.rotation_euler=(0,0,rz); return e
def build():
    clear(); rd=random.Random(5); M=mats(); K=lemonkit(M); SEA=-3.0
    water(400,'#0e4f94',.10,.55,(60,330,lin('#a8cfe8'),.95),rough=.12); 
    for o in bpy.data.objects:
        if o.name.startswith('water'): o.location.z=SEA; o.location.y=409; sm=o.data.materials[0]; p=sm.node_tree.nodes['Principled BSDF']; r_=sm.node_tree
    town(M,rd)
    for x,y,s,r in((3.4,27,.95,.5),(7.6,40,1.1,.3),(1.0,52,1.1,.7),(11.5,62,1.3,.2),(4.6,82,1.4,.5)): boat(M,x,y,SEA-.05,s,r)
    # ระเบียงกระเบื้อง ราวขาว
    tl=tilemat('out/b/azfloor.png'); x=np.array([[-4,4],[-4,4]],float); y=np.array([[1.6,1.6],[9,9]]); o=grid('fl',x,y,x*0,tl); uv=o.data.uv_layers[0]
    for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; uv.data[l.index].uv=(v.x/1.5+.5,v.y/1.5)
    w=M['wh']; bx(-4.5,4.5,8.35,8.75,-.2,.14,w,.03); bx(-4.5,4.5,8.33,8.77,.86,.98,w,.03)
    for i in range(-15,16):
        x=i*.27
        if abs(abs(x)-1.75)<.2: continue
        turned(x,8.55,.14,[(.085,0),(.085,.05),(.05,.09),(.10,.26),(.095,.34),(.045,.52),(.05,.60),(.085,.66),(.085,.72)],w,16)
    for sg in(-1,1): bx(sg*1.75-.19,sg*1.75+.19,8.33,8.77,0,1.08,w,.03); bx(sg*1.75-.25,sg*1.75+.25,8.27,8.83,1.08,1.17,w,.03); turned(sg*1.75,8.55,1.17,[(.0,0),(.12,0),(.10,.06),(.16,.14),(.21,.26),(.20,.36),(.23,.40),(.21,.42)],tilep(M),32)
    # กระถางครามต้นเลมอน
    for sg in(-1,1):
        tp=tilep(M); turned(sg*1.62,6.7,0,[(0,0),(.27,0),(.29,.05),(.25,.10),(.36,.32),(.42,.56),(.40,.70),(.45,.75),(.45,.81),(.38,.82)],tp,48); tube([(sg*1.62,6.7,.7),(sg*1.60,6.7,1.1),(sg*1.63,6.7,1.45)],[.055,.045,.035],M['bark'],10)
        for i in range(17):
            a=i*2.4; r=.10+.18*rd.random(); z=1.32+.30*rd.random(); e=lemonbranch(K,rd,i,1 if i%2 else 0,2,.30); d=Vector((math.cos(a),math.sin(a)*.9-.1,rd.uniform(-.1,1.1))).normalized(); e.location=(sg*1.62,6.7,z); e.scale=(rd.uniform(.34,.44),)*3; e.rotation_euler=d.to_track_quat('X','Z').to_euler()
        for i in range(11): # ลูกเลมอนห้อยรอบพุ่ม
            a=rd.uniform(3.3,6.1); r=.44*rd.uniform(.8,1.1); o=put(K['lem'],(sg*1.62+r*math.cos(a),6.7+r*math.sin(a),1.62+rd.uniform(-.28,.42)),.092,(rd.uniform(-.3,.3),rd.uniform(-.3,.3)+math.pi,0))
        for i in range(26): d=Vector((rd.gauss(0,1),-abs(rd.gauss(0,1)),rd.gauss(.3,.7))).normalized(); o=put(rd.choice(K['fl']),Vector((sg*1.62,6.7,1.66))+d*rd.uniform(.44,.56),.13); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        for i in range(24): x=sg*rd.uniform(1.25,2.2); d=Vector((rd.gauss(0,.6),-.6,1)); o=put(rd.choice(K['fl']),(x,8.55-.25+rd.uniform(-.1,.1),1.0+rd.uniform(-.10,.12)+.02),.14); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
        for i in range(9): e=lemonbranch(K,rd,i,0,2,.3); e.location=(sg*(1.3+.12*i),8.32,1.02); e.scale=(.24,)*3; e.rotation_euler=Vector((rd.uniform(-1,1),-.4,rd.uniform(-.8,.6))).to_track_quat('X','Z').to_euler()
    # กิ่งเลมอนห้อยมุมบน
    for sg in(-1,1):
        for i,(x,z,a,s,f) in enumerate(((1.42,5.04,-2.6,.60,2),(1.44,4.76,-2.2,.58,3),(1.46,4.42,-1.95,.48,2),(1.0,5.08,-2.35,.50,2),(1.50,4.05,-1.75,.40,2),(1.3,4.95,-1.9,.48,1))):
            e=lemonbranch(K,rd,i+(sg>0),f,5,.27); e.location=(sg*x,4.6+.10*i,z); e.scale=(s,)*3; e.rotation_euler=(Matrix.Rotation(a if sg>0 else math.pi-a,3,'Y').inverted()@Matrix.Rotation(math.pi/2,3,'X')).to_euler()
    # กลีบขาวบนพื้น
    for i in range(46): x=rd.choice((-1,1))*rd.uniform(.55,1.7); put(K['fl'][0],(x,rd.uniform(4.6,8),.02),rd.uniform(.05,.09),(rd.uniform(-.2,.2),0,i))
    sky('#4f93d6','#a8d0ee','#e8f3f8',None,power=.8); sunlight((.62,.55,-.52),4.6,(1,.95,.84),.02); area((-3.5,-1.5,6),(0,7,1),4,170,(1,.96,.9)); return M
_T=[]
def tilep(M):
    if _T and _T[0][0] is M: return _T[0][1]
    m=mat('tp',(1,1,1),.12,Coat_Weight=.9); n=m.node_tree.nodes;l=m.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath('out/b/azpot.png')); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,1.6); l.new(tc.outputs['Object'],mp.inputs[0]); t.projection='BOX'; t.projection_blend=.35; l.new(mp.outputs[0],t.inputs[0]); l.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color']); _T.clear(); _T.append((M,m)); return m
if W=='hero': build(); pcam(0,2.4,1.10,.47); out(D+'hero_t.png',*((450,975,14) if LOW else (900,1950,64)),film=True,ex=.15); comp(D+'hero_t.png','out/b/sky_coast.png',.47,D+'hero.png')
