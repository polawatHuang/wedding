"""ธีมคืนงานวัด: fairt.py hero [low] แยกแสงเป็นกลุ่มแล้วรวมทีหลัง ไฟจึงติดทีละส่วนได้ในหนังเปิดการ์ด"""
import sys,os; os.environ["OPENCV_IO_ENABLE_OPENEXR"]="1"; ARG=sys.argv[1:]
from kit7 import *
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/fair/'
GR=('amb','str','stall','car','wheel')
def em(n,c,e):
    m=bpy.data.materials.new('E_'+n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*lin(c),1); p.inputs['Emission Color'].default_value=(*lin(c),1); p.inputs['Emission Strength'].default_value=e; p.inputs['Roughness'].default_value=.3; m['e']=e; return m
def lamp(g,x,y,z,e,c=(1,.68,.36),r=.12):
    L=bpy.data.lights.new('l','POINT'); L.energy=e; L.color=c; L.shadow_soft_size=r; o=bpy.data.objects.new('L_'+g,L); bpy.context.collection.objects.link(o); o.visible_glossy=False; o.location=(x,y,z); return o
COL=dict(red='#d8473f',cream='#fff0d8',gold='#f2ab35',teal='#2f9a97',pink='#f08a86',navy='#2b2768')
def mats():
    M={k:mat(k,lin(c),.38,Coat_Weight=.35) for k,c in COL.items()}; M['g']=goldm('gg','#f0b44c',.25); M['wh']=mat('wh',lin('#fff6e8'),.4,Coat_Weight=.3); M['dk']=mat('dk',lin('#1b1838'),.6)
    M['bal']=[mat('b%d'%i,lin(c),.12,sss=.25,Coat_Weight=1) for i,c in enumerate(('#e0463f','#fff1dc','#f4ad33','#2fa39c','#f28f8a'))]; M['hr']=mat('hr',lin('#fffaf2'),.35,Coat_Weight=.6); return M
def bulbs(P,g,r,E,every=1):
    """หลอดไฟกลมเรียงตามจุด รวมเป็นเมชเดียว"""
    b=A_.sph(E,1,10); V=np.array([v.co for v in b.vertices]); F=[list(p.vertices) for p in b.polygons]; VV=[];FF=[];n=0
    for p in P: VV.append(V*r+np.asarray(p,float)); FF+= [[i+n for i in f] for f in F]; n+=len(V)
    o=mesh('bb',np.concatenate(VV),np.concatenate([np.array(f) for f in FF]),np.array([len(f) for f in FF])); o.data.materials.append(E); return o
def ball_(M,i,x,y,z,s,rot=(0,0,0),string=None):
    """ลูกโป่งหนึ่งลูก"""
    pr=[(0,-1.12),(.09,-1.10),(.05,-1.02),(.16,-.95),(.45,-.72),(.74,-.36),(.88,.05),(.86,.42),(.68,.76),(.38,.97),(0,1.04)]; o=turned(0,0,0,pr,M['bal'][i%5],28); o.modifiers.new('s','SUBSURF').render_levels=1; o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=rot
    if string: tube([(x,y,z-1.1*s),((x+string[0])/2+.05,y,(z+string[2])/2),string],.006,M['wh'],4)
    return o
def horse(M,i,x,y,z,s,flip=1,rz=0):
    old=set(bpy.data.objects); h=M['hr']; sd=[M['red'],M['teal'],M['gold'],M['pink']][i%4]
    b=put(A_.sph(h,1,24),(0,0,0),1); b.scale=(.62,.27,.31); q=put(A_.sph(h,1,20),(-.42,0,.05),1); q.scale=(.30,.27,.30); q=put(A_.sph(h,1,20),(.40,0,.06),1); q.scale=(.27,.24,.32)
    tube([(.42,0,.12),(.62,0,.42),(.74,0,.70),(.80,0,.86)],[.24,.17,.13,.12],h,14); tube([(.74,0,.90),(.92,0,.80),(1.10,0,.66),(1.17,0,.60)],[.13,.115,.085,.06],h,12)
    for sg in(-1,1): tube([(.76,sg*.06,.98),(.75,sg*.08,1.12)],[.04,.008],h,6)
    for a,b_,c in(((.44,.12,-.1),(.72,.13,-.30),(.60,.13,-.62)),((.40,-.12,-.1),(.78,-.13,-.16),(.86,-.13,-.48)),((-.50,.12,-.05),(-.62,.13,-.42),(-.86,.13,-.68)),((-.46,-.12,-.05),(-.48,-.13,-.46),(-.70,-.13,-.76))): tube([a,b_,c],[.12,.07,.045],h,8); tube([c,(c[0]+.05,c[1],c[2]-.08)],[.055,.06],M['g'],8)
    for k in range(9): t=k/8; tube([(.40+.36*t-.05,0,.32+.66*t),(.28+.36*t,.03*math.sin(k*2),.22+.62*t),(.22+.34*t,.05*math.sin(k*3),.08+.60*t)],[.055,.05,.012],M['g'],6)
    for k in range(5): tube([(-.68,.02*(k-2),.12),(-.92,.04*(k-2),.10),(-1.05,.05*(k-2),-.25-.05*k)],[.05,.06,.01],M['g'],6)
    q=put(A_.sph(sd,1,20),(-.02,0,.18),1); q.scale=(.26,.285,.20); q=put(A_.sph(M['g'],1,16),(-.20,0,.34),1); q.scale=(.07,.17,.10); tube([(.60*math.cos(0)-.16+0*a,.0,0) for a in(0,1)],.001,h,3)
    tube([(.47,.24*math.cos(a),.08+.30*math.sin(a)) for a in np.linspace(0,6.2832,24)],.022,sd,6); tube([(1.02,.10*math.cos(a),.73+.10*math.sin(a)) for a in np.linspace(0,6.2832,14)],.016,M['g'],5)
    for sg in(-1,1): put(A_.sph(M['dk'],1,8),(.90,sg*.095,.86),.026)
    tube([(0,0,-1.3),(0,0,1.7)],.035,M['g'],10)
    e=bpy.data.objects.new('hs',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,z); e.scale=(s*flip,s,s); e.rotation_euler=(0,0,rz); return e
def carousel(M,E,x,y,s,g='car',n=9,a0=.2):
    """ม้าหมุนสองชั้นหลังคาผ้าใบริ้ว"""
    old=set(bpy.data.objects); R=3.0
    for r,z,m in((R+.25,0,'red'),(R+.1,.14,'g'),(R,.2,'wh')): turned(0,0,z,[(0,0),(r,0),(r,.13),(r-.04,.16),(0,.16)],M[m],96)
    turned(0,0,.3,[(0,0),(.85,0),(.85,.2),(.72,.3),(.72,2.7),(.9,2.9),(.9,3.1)],M['wh'],36)
    for k in range(12): a=k/12*6.2832; o=bx(-.13,.13,-.02,.02,.8,2.6,[M['red'],M['teal']][k%2],.03); o.location=(.74*math.cos(a),.74*math.sin(a),0); o.rotation_euler=(0,0,a+math.pi/2)
    # หลังคาริ้วและระบายโค้ง
    N=24
    for k in range(N):
        a0_=k/N*6.2832; u,v=np.meshgrid(np.linspace(0,1,9),np.linspace(0,1,14)); a=a0_+u*6.2832/N; r=.12+(R+.2-.12)*v**.9; z=3.35+1.75*(1-v)**1.35; m=M['red'] if k%2 else M['cream']; grid('rf',r*np.cos(a),r*np.sin(a),z,m,False)
        v2=v; dr=np.sin(u*math.pi); r=(R+.22)*np.ones_like(u); z=3.36-v2*(.30+.20*dr); grid('vl',r*np.cos(a),r*np.sin(a),z,M['cream'] if k%2 else M['red'],False).modifiers.new('s','SOLIDIFY').thickness=.02
    tube([((R+.24)*math.cos(a),(R+.24)*math.sin(a),3.38) for a in np.linspace(0,6.2832,97)],.05,M['g'],8)
    bulbs([((R+.31)*math.cos(a),(R+.31)*math.sin(a),3.38) for a in np.linspace(0,6.2832,48,endpoint=False)]+[((R+.31)*math.cos(a),(R+.31)*math.sin(a),.12) for a in np.linspace(0,6.2832,48,endpoint=False)],g,.062,E)
    bulbs([((.3+(R-.15)*t)*math.cos(a),(.3+(R-.15)*t)*math.sin(a),3.42+1.75*(1-(.06+.94*t))**1.35+.04) for a in np.linspace(0,6.2832,12,endpoint=False) for t in np.linspace(.12,.95,9)],g,.045,E)
    turned(0,0,5.0,[(.2,0),(.2,.1),(.1,.16),(.14,.3),(.05,.42),(.02,.75),(0,.78)],M['g'],24)
    for k in range(n): a=a0+k/n*6.2832; horse(M,k,2.05*math.cos(a),2.05*math.sin(a),1.55+.22*math.sin(k*2.1),.74,1,a+math.pi/2); tube([(2.05*math.cos(a),2.05*math.sin(a),.3),(2.05*math.cos(a),2.05*math.sin(a),3.5)],.026,M['g'],8)
    e=bpy.data.objects.new('ca',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,0); e.scale=(s,)*3; return e
def gondola(M,k,g=None):
    """กระเช้าชิงช้าสวรรค์ จุดแขวนอยู่ที่ศูนย์"""
    c=[M['red'],M['gold'],M['teal'],M['pink']][k%4]; tube([(0,0,0),(0,0,-.16)],.03,M['g'],6); turned(0,0,-.52,[(.50,0),(.50,.05),(.34,.20),(.12,.32),(0,.36)],c,24)
    for a in np.linspace(0,6.2832,6,endpoint=False): tube([(.40*math.cos(a),.40*math.sin(a),-.5),(.40*math.cos(a),.40*math.sin(a),-1.0)],.018,M['g'],5)
    turned(0,0,-1.36,[(0,0),(.26,0),(.40,.10),(.45,.26),(.45,.38),(.41,.38)],c,24); tube([(.455*math.cos(a),.455*math.sin(a),-1.0) for a in np.linspace(0,6.2832,30)],.024,M['cream'],6)
def wheel(M,E,x,y,z,R,g='wheel',n=12,spokes=False,a0=0):
    P=lambda r,a,dy=0:(x+r*math.sin(a),y+dy,z+r*math.cos(a)); A=np.linspace(0,6.2832,145)
    for dy in(-.35,.35):
        for r,w in((R,.075),(R*.90,.05)): tube([P(r,a,dy) for a in A],w,M['wh'],8)
        k=n*4
        for i in range(k): a=i/k*6.2832; b=(i+.5)/k*6.2832; tube([P(R,a,dy),P(R*.90,b,dy)],.02,M['wh'],5); tube([P(R*.90,b,dy),P(R,(i+1)/k*6.2832,dy)],.02,M['wh'],5)
        bulbs([P(R+.02,a,dy-.09*np.sign(dy)*-1) for a in np.linspace(0,6.2832,n*8,endpoint=False)],g,.075,E); bulbs([P(R*.90,a,dy) for a in np.linspace(0,6.2832,n*6,endpoint=False)],g,.05,E)
    for i in range(n*2): a=i/(n*2)*6.2832; tube([P(R,a,-.35),P(R,a,.35)],.02,M['wh'],5)
    for i in range(n):
        a=a0+i/n*6.2832; old=set(bpy.data.objects); gondola(M,i); e=bpy.data.objects.new('go',None); bpy.context.collection.objects.link(e)
        for o in bpy.data.objects:
            if o not in old and o is not e and not o.parent: o.parent=e
        e.location=P(R,a); e.scale=(.94*R/4.4,)*3; e.rotation_euler=(0,0,i)
def stall(M,E,x,y,s,rz,c='red',g='stall'):
    """ซุ้มขายของผ้าใบริ้ว"""
    old=set(bpy.data.objects); m=M[c]; W_,Dp=2.2,1.5
    bx(-W_/2,W_/2,-Dp/2,Dp/2,0,.85,M['wh'],.02); bx(-W_/2-.06,W_/2+.06,-Dp/2-.12,Dp/2,.85,.94,M['g'],.02)
    for i in range(9): bx(-W_/2+i*W_/9+.02,-W_/2+(i+1)*W_/9-.02,-Dp/2-.03,-Dp/2,.08,.78,m if i%2==0 else M['cream'],.01)
    for sx in(-1,1):
        for sy in(-1,1): tube([(sx*W_/2*.96,sy*Dp/2*.94,0),(sx*W_/2*.96,sy*Dp/2*.94,2.3)],.04,M['wh'],8)
    bx(-W_/2,W_/2,Dp/2-.05,Dp/2,.9,2.3,M['navy'],.01)
    for i in range(10):
        u,v=np.meshgrid(np.linspace(0,1,7),np.linspace(0,1,12)); xx=-W_/2-.12+(i+u)*(W_+.24)/10; yy=Dp/2-(Dp+.65)*v; zz=2.85-.62*v**1.2; mm=m if i%2==0 else M['cream']; grid('aw',xx,yy,zz,mm,False); grid('av',xx,yy*0+Dp/2-(Dp+.65),2.23-v*(.12+.14*np.sin(u*math.pi)),mm,False)
    bulbs([(-W_/2-.1+(W_+.2)*i/11,-Dp/2-.70,2.27) for i in range(12)],g,.05,E); rd=random.Random(int(x*9)+7)
    for i in range(26): ball_(M,rd.randrange(5),rd.uniform(-.95,.95),Dp/2-.22,rd.uniform(1.15,2.15),.13)
    for i in range(7): put(M['prize'],(-.9+.3*i,-.35,.94+.16),.17,(0,0,i))
    e=bpy.data.objects.new('st',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,0); e.scale=(s,)*3; e.rotation_euler=(0,0,rz); lamp(g,x,y-.2,1.9*s,60*s*s); return e
def festoon(M,E,a,b,sag,n,g='str',r=.045):
    a=np.array(a,float); b=np.array(b,float); P=[a+(b-a)*t-np.array([0,0,4*sag*t*(1-t)]) for t in np.linspace(0,1,n*3+1)]; tube(P,.009,M['dk'],5); bulbs([p-np.array([0,0,r*1.5]) for p in P[1::3]],g,r,E); return P
def bunting(M,a,b,sag,n,s=.2):
    a=np.array(a,float); b=np.array(b,float); f=lambda t:a+(b-a)*t-np.array([0,0,4*sag*t*(1-t)]); tube([f(t) for t in np.linspace(0,1,40)],.008,M['cream'],5)
    for i in range(n):
        t=(i+.5)/n; p,q=f(t-.36/n),f(t+.36/n); c=(p+q)/2+np.array([.02*math.sin(i*2),-.04*math.sin(i*1.7),-s*1.25]); o=mesh('fl',np.array([p,q,c]),np.array([0,1,2]),np.array([3]),smooth=False); o.data.materials.append([M['red'],M['cream'],M['teal'],M['gold']][i%4]); o.modifiers.new('s','SOLIDIFY').thickness=.008
def build():
    clear(); rd=random.Random(4); M=mats(); M['prize']=ball(M['pink'],1,1,1.1); E={g:em(g,'#ffc874' if g!='str' else '#ffd694',(9 if g!='wheel' else 8)) for g in GR[1:]}
    # ลานหินเปียก สะท้อนไฟ
    gd=mat('gd',lin('#3a3352'),.22,Coat_Weight=.5); n=gd.node_tree.nodes;l=gd.node_tree.links; tc=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=2.6; l.new(tc.outputs['Object'],v.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.0; r.color_ramp.elements[1].position=.10; l.new(v.outputs[0],r.inputs[0]); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.03; b.inputs['Strength'].default_value=.6; l.new(r.outputs[0],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.1; l.new(tc.outputs['Object'],z.inputs['Vector']); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.10; mr.inputs[4].default_value=.55; l.new(z.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],n['Principled BSDF'].inputs['Roughness'])
    bx(-40,40,1,70,-.2,0,gd,0)
    wheel(M,E['wheel'],0,21,7.45,4.45); 
    for sg in(-1,1):
        for dy in(-.9,.9): tube([(sg*4.45,21+dy*.5,7.45),(sg*(4.9 if 1 else 0),21+dy,0)],.13,M['wh'],10)
        bx(sg*4.45-.35,sg*4.45+.35,20.4,21.6,6.9,8.0,M['red'],.06); bulbs([(sg*(4.47+.43*(1-k/14)),20.05,7.0*k/14) for k in range(14)],'wheel',.06,E['wheel'])
    for a in np.linspace(0,6.2832,10,endpoint=False): lamp('wheel',4.0*math.sin(a),20.0,7.45+4.0*math.cos(a),60,(1,.70,.38),.3)
    carousel(M,E['car'],3.35,15.2,.66); 
    for a in range(6): lamp('car',3.35+1.3*math.cos(a*1.05),15.2+1.3*math.sin(a*1.05),1.9,26); lamp('car',3.35+1.75*math.cos(a*1.05+.4),15.2-1.9*abs(math.sin(a*1.05+.4)),1.95,16)
    stall(M,E['stall'],-3.0,14.4,.98,.42,'red'); stall(M,E['stall'],-3.7,18.2,1.0,.30,'teal'); stall(M,E['stall'],-2.4,11.6 if 0 else 24,1.0,.2,'gold'); stall(M,E['stall'],2.2,25,1.0,-.2,'red')
    # สายไฟและธงราวจากมุมบน
    for a,b_,s,k in(((-1.75,6.2,5.75),(1.75,6.6,5.55),.62,15),((-2.6,9,6.6),(2.7,9.6,7.1),.55,18),((-3.6,13,7.7),(3.8,13.4,8.1),.75,22)): festoon(M,E['str'],a,b_,s,k,r=.034+.004*(b_[1]-6))
    for sg in(-1,1): bunting(M,(sg*1.75,6.0,4.95),(sg*.30,6.1,5.62),.10,8,.17); bunting(M,(sg*1.75,6.0,4.35),(sg*.95,6.3,5.6),.12,8,.15)
    for x,y,z in((-1.2,6.6,5.0),(1.2,6.6,5.0),(-.9,9,5.6),(.9,9,5.6),(0,6.4,4.7),(0,13,6.6)): lamp('str',x,y,z,24,(1,.74,.44),.3)
    # ลูกโป่งสองมุมล่าง
    for sg in(-1,1):
        Q=[]
        for i in range(400):
            x=sg*rd.uniform(1.02,1.85); y=rd.uniform(6.0,7.3); z=rd.uniform(.25,1.55)*(1-.42*max(0,1.5-abs(x))); s=rd.uniform(.15,.25)
            if len(Q)>15 or any(math.dist((x,y,z),q[:3])<(s+q[3])*.92 for q in Q): continue
            Q.append((x,y,z,s)); ball_(M,len(Q),x,y,z,s,(rd.uniform(-.3,.3),rd.uniform(-.3,.3),0),(sg*1.45,6.6,-.05))
        lamp('str',sg*.75,5.0,1.9,11,(1,.78,.5),.35); lamp('amb',sg*1.6,4.4,2.6,12,(.55,.60,1),.4)
    for i in range(70): x=rd.choice((-1,1))*rd.uniform(.4,2.6); y=rd.uniform(4.8,12); o=bx(-.03,.03,-.018,.018,.004,.008,M[rd.choice(('red','gold','teal','cream'))],0); o.location=(x,y,0); o.rotation_euler=(0,0,i)
    world((.10,.11,.32),.55); area((-5,2,12),(0,14,2),6,420,(.42,.48,1)).name='L_amb'; return M,E
def only(g):
    for m in bpy.data.materials:
        if m.name.startswith('E_'): q=m.name[2:].split('.')[0]; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=m['e'] if q==g else 0
    for o in bpy.data.objects:
        if o.name.startswith('L_'): o.hide_render=o.name[2:].split('.')[0]!=g
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.55 if g=='amb' else 0
def npy(g): # cv2 รุ่นนี้อ่าน EXR ไม่ได้ จึงให้ Blender แปลงเป็นอาร์เรย์ (BGRA บนลงล่าง)
    i=bpy.data.images.load(os.path.abspath(D+'lg/'+g+'.exr'),check_existing=False); i.colorspace_settings.name='Non-Color'; a=np.empty(i.size[0]*i.size[1]*4,'f4'); i.pixels.foreach_get(a); a=a.reshape(i.size[1],i.size[0],4)[::-1][...,[2,1,0,3]]; np.save(D+'lg/'+g+'.npy',a.astype('f2'))
def tone(L):
    """แสงจริงเป็นภาพ: เรืองรอบหลอดไฟ แล้วกดโทนให้หลอดไม่ขาวทั้งดวง"""
    h,w=L.shape[:2]; br=np.clip(L-.9,0,14); g=0
    for s,k in((.006,.30),(.020,.13),(.06,.07)): g=g+k*cv2.GaussianBlur(br,(0,0),w*s)
    L=(L+g)*1.05; x=np.clip(L,0,None); y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return np.clip(y,0,1)**(1/2.2)
def night(h,w):
    Y,X=np.mgrid[0:h,0:w].astype('f4'); Y/=h; X/=w; t=np.clip(Y/.56,0,1)[...,None]; c=lambda s:np.array([int(s[i:i+2],16)/255 for i in(5,3,1)],'f4')**2.2; a=c('#0d0c2e')*(1-t)**1.5+c('#3a2a72')*t*(1-t)*2+c('#8a4a7c')*t**2.2; rg=np.random.default_rng(3)
    st=np.zeros((h,w),'f4')
    for i in range(int(420)): y=int(rg.random()**1.3*h*.5); x=int(rg.random()*w); r=w/900*(.6+rg.random()*1.1); cv2.circle(st,(x,y),max(1,int(r)),float(.25+.9*rg.random()**3),-1,cv2.LINE_AA)
    st=cv2.GaussianBlur(st,(0,0),w/1100); return a*.55+st[...,None]*np.array([1,.94,.9],'f4')*(1-t)
def compose(k,f=D+'lg/'):
    """k = ความสว่างของแต่ละกลุ่ม"""
    a=1; L=0
    for g in GR:
        e=np.load(f+g+'.npy').astype('f4'); L=L+e[...,:3]*k[g]; a=e[...,3:] if g=='amb' else a
    h,w=L.shape[:2]; return tone(L+night(h,w)*(1-np.clip(a,0,1)))
KL=dict(amb=1.,str=1.,stall=.8,car=.9,wheel=.85)
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
if W=='hero':
    build(); os.makedirs(D+'lg',exist_ok=True); s=setup(*((450,975,16) if LOW else (900,1950,36)),film=True); pcam(0,2.4,1.10,.47); s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.cycles.max_bounces=5; s.render.use_persistent_data=True
    for g in GR: only(g); render(D+'lg/'+g+'.exr'); npy(g)
    cv2.imwrite(D+'hero.png',(compose(KL)*255).astype('u1'))
if W=='comp' and 'npy' in ARG: [npy(g) for g in GR]
if W=='comp': cv2.imwrite(D+'hero.png',(compose(KL)*255).astype('u1'))
