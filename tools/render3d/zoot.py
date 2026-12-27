"""ธีมสวนสัตว์ในฝัน: zoot.py hero | env | film a-b [step] | <ชิ้นส่วน> [low]
ฉากเดียวใช้ทั้งหน้าซอง หนังเปิดการ์ด และภาพจบ กล้องจึงเดินต่อเนื่องไม่มีรอยต่อ"""
import sys,time; ARGV_=sys.argv[1:]; sys.argv=["x","x"]
from zooa import *
import spacet as SC, glib as GL
from spacet import cluster,rocks
ARG=ARGV_
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/zoo/'; q=.45 if LOW else 1.; sm=lambda n:max(8,int(n*(.35 if LOW else 1))); LK='AgX - Medium High Contrast'; RES=.02 if LOW else .013
CREAM,LEAF,TANG,GOLD,SKYB='#fff4dc','#5f8f4a','#ef8a4a','#e9b558','#8fc7e8'
def mats():
    M=dict(g=goldm('zg',GOLD,.26),w=mat('zwh',lin(CREAM),.45,Coat_Weight=.3),t=mat('ztg',lin(TANG),.42,Coat_Weight=.3),gr=mat('zgr',lin('#4f8a52'),.45,Coat_Weight=.35),sk=mat('zsk2',lin(SKYB),.45,Coat_Weight=.3),pk=mat('zpk',lin('#f3a79c'),.45,Coat_Weight=.3),dk=mat('zdk',lin('#5a3a28'),.6),rope=paper('rp','#cfa878',.9,.6,60),path=fmat('pth','#f0dcb4',8,70,'#dcecf0',.5,'#e2c594',sc=2.2,bump=.05),grass=fmat('grs','#7fae4c',8,75,'#d6ebee',.75,'#a9cc62',sc=.8,bump=.05))
    M['wood']=[fmat('wo%d'%i,a,900,999,'#ffffff',1,b,sc=5,bump=.02) for i,(a,b) in enumerate((('#b98252','#d9a872'),('#a8733f','#cc9860'),('#c48f5e','#e2b684')))]
    M['leaf']=[petalmat('zl%d'%i,*c) for i,c in enumerate((('#2f6a33','#62a047','#b4d86a'),('#3f7f3a','#86b94e','#d3e88a'),('#2a5f46','#4f9a68','#a3d3a0')))]
    M['far']=[]; 
    for i,c in enumerate((('#3f7a48','#74ab66','#b9d99a'),('#4d8a50','#8fbf6c','#d2e6a4'))): m=petalmat('zf%d'%i,*c); o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,10,95,lin('#cfe6f0'),.85); M['far'].append(m)
    M['bark']=fmat('zbk','#7a5a3e',10,90,'#cfe6f0',.8,'#a58660',sc=3,bump=.1); return M
def fls():
    return [V_.clayrose(petalmat('zq%d'%i,*c),i+2,o) for i,(c,o) in enumerate(((('#e2cfa8','#fff6e0','#ffffff'),1),(('#d9632e','#f79a5a','#ffdcb0'),.95),(('#e0787a','#f8b0a6','#ffe6dc'),1),(('#e0a52c','#ffd564','#fff3c0'),1.05)))],[bake(sprig('s',leafmat('zlf%d'%i,*c),i,n=7,size=.5)) for i,c in enumerate((('#3f6e36','#8fbc5e'),('#5b8a4a','#b5d582')))]
def daisy(m,c): return flower(m,9,.5,.13,.12,3,.0,c)
def paw(M,x,y,z,s,rx=math.pi/2,pad='w',disc='g'):
    """ตราอุ้งเท้าทอง"""
    e=bpy.data.objects.new('pw',None); bpy.context.collection.objects.link(e); O=[turned(0,0,0,[(0,.10),(.86,.10),(.92,.15),(1.0,.15),(1.05,.09),(1.05,0),(0,0)],M[disc],72),turned(0,0,.10,[(0,.03),(.84,.03),(.84,0)],M['t'],72)]
    b=ball(M[pad],1,1,1,24)
    for px,py,sx,sy in((0,-.20,.36,.29),(-.42,.12,.135,.175),(-.16,.38,.145,.19),(.16,.38,.145,.19),(.42,.12,.135,.175)): o=put(b,(px,py,.13),1); o.scale=(sx,sy,.085); O.append(o)
    for o in O: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(rx,0,0); e.scale=(s,)*3; return e
def bunting(M,a,b,sag,n,s=.17,ph=0.,th=.008):
    a,b=A3(*a),A3(*b); P=[a+(b-a)*t+A3(0,0,-sag*4*t*(1-t)) for t in np.linspace(0,1,n+1)]; tube([tuple(p) for p in P],th,M['w'],5)
    for i in range(n):
        p,r=P[i],P[i+1]; c=(p+r)/2; u=(r-p)*.40; h=s*1.25; tw=.10*math.sin(i*1.9+ph); V=np.array([c-u,c+u,c+A3(0,tw*s*2,-h)]); o=mesh('bt',V,np.arange(3),np.array([3]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012; o.data.materials.append(M[('t','w','gr','pk','sk')[i%5]])
def tree(M,FB,x,y,z,s,rd,kind=0):
    """ต้นไม้ทรงร่ม (0) หรือทรงกลม (1)"""
    h=(3.4 if kind==0 else 2.2)*s; tube([(x,y,z-.2),(x+.12*s,y,z+h*.5),(x-.05*s,y,z+h)],[.17*s,.12*s,.10*s],M['bark'],10)
    if kind==0:
        for k in range(5): a=k/5*6.283+rd.random(); tube([(x+.06*s,y,z+h*.62),(x+.9*s*math.cos(a),y+.9*s*math.sin(a),z+h*1.0)],[.08*s,.04*s],M['bark'],7)
        for k in range(26): a=rd.uniform(0,6.283); r=math.sqrt(rd.random())*1.75*s; o=put(rd.choice(FB),(x+r*math.cos(a),y+r*math.sin(a),z+h*1.02+.22*s*rd.random()-.10*r),rd.uniform(.55,.8)*s,(0,0,a)); o.scale.z*=.62
    else:
        for k in range(16): v=Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1))).normalized()*.62*s; put(rd.choice(FB),(x+v.x,y+v.y,z+h+.5*s+v.z*1.05),rd.uniform(.62,.85)*s,(0,0,k))
hz=lambda x,y:.10*nz2(x,y,3.2,5)*np.clip((np.abs(x)-.6)/1.5,0,1)+np.clip((np.asarray(y)-15)/26,0,1)**1.4*4.6+.9*nz2(x,y,13,8)*np.clip((np.asarray(y)-11)/14,0,1)+np.clip((np.abs(x)-3.2)/10,0,1)**1.3*1.6+1.35*np.exp(-(((np.abs(x)-3.2)/1.9)**2+((np.asarray(y)-17.2)/2.6)**2))
g1=lambda x,y:float(hz(np.array([[float(x)]]),np.array([[float(y)]]))[0,0])
pathx=lambda y:1.1*np.sin((np.asarray(y)-7)*.21)*np.clip((np.asarray(y)-8)/9,0,1)
def walk(ph,a=22,sp='h'):
    """ก้าวเดินสี่ขา ph เป็นรอบ"""
    P={}
    for n,o in(('fL',0),('hR',.08),('fR',.5),('hL',.58)): t=(ph+o)*6.2832; P[n+'0']=[(Ya,-a*math.sin(t))]; P[n+'1']=[(Ya,a*.9*max(0,math.cos(t))*(1 if n[0]=='h' else 1))]
    return P
HEART=[-30,-20,-6,16,30,34,32,24]
def giraffe_pose(k,sw=0.):
    """k=0 คอตั้งตรง k=1 โค้งเป็นครึ่งหัวใจ"""
    P={f'nk{i}':[(Ya,HEART[i]*k+(1-k)*(-2+sw*.6))] for i in range(8)}; P['head']=[(Ya,14*k-4*(1-k))]; P['eL']=[(Xa,-10*sw)]; P['eR']=[(Xa,10*sw)]; P['tl0']=[(Xa,18*sw)]; return P
def trunk_pose(k,sw=0.):
    """k=0 ห้อย k=1 ชูขึ้นพ่นกลีบดอก"""
    T=[-30,-34,-34,-30,-24,-16,-10]; P={f'tk{i}':[(Ya,T[i]*k+(1-k)*(3*sw*(i>1)))] for i in range(7)}; P['head']=[(Ya,-12*k)]; f=16*math.sin(sw*3)*(.4+.6*k); P['eL']=[(Za,-f-14*k)]; P['eR']=[(Za,f+14*k)]; P['tl0']=[(Xa,16*sw)]; return P
def crown(FL,LF,b,c,r,n,s,tilt=0,seed=1):
    """มงกุฎดอกไม้บนหัวสัตว์"""
    def f(on,S):
        def g():
            rd=random.Random(seed)
            for k in range(n): a=k/n*6.2832; d=Vector((math.cos(a),math.sin(a),.5)); p=(c[0]+r*math.cos(a),c[1]+r*math.sin(a),c[2]+tilt*math.cos(a)); o=put(FL[(k*3)%4],p,s*rd.uniform(.85,1.2)); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o=put(LF[k%2],p,s*1.0); o.rotation_euler=Vector((-math.sin(a),math.cos(a),.35)).to_track_quat('X','Z').to_euler()
        on(b,g)
    return f
def world_static(M,FL,LF):
    rd=random.Random(7); yy=np.r_[np.linspace(-9,16,260),np.linspace(16.3,75,110)]; U=np.linspace(-1,1,260); X=U[None]**3*(6+np.clip(yy,0,99)[:,None]*.75)*.6+U[None]*(6+np.clip(yy,0,99)[:,None]*.75)*.4; Y=yy[:,None]*np.ones_like(X); grid('gd',X,Y,hz(X,Y),M['grass'])
    yy=np.linspace(-9,40,300); u=np.linspace(-1,1,24); w=.62+.12*nz2(yy,yy*0,1.3,3)+.05*np.clip(yy-8,0,30)*.1; X=pathx(yy)[:,None]+u[None]*w[:,None]; Y=yy[:,None]*np.ones_like(X); Z=np.stack([hz(X,Y)],0)[0]+.022-.03*np.abs(u[None])**6; grid('pt',X,Y,Z,M['path'])
    bl=[blob(M['leaf'][i%3],i,150,(.12,.20)) for i in range(4)]; fb=[blob(M['far'][i%2],i+9,130,(.13,.22)) for i in range(4)]
    # หญ้าเป็นกอ
    GS=[]
    for s in range(4):
        S=Soup(); r=random.Random(s); g=[leafgrid(1,.055,.7,.7,.1,b,nv=6,nu=3) for b in(.15,.35)]
        for i in range(26): a=r.uniform(0,6.283); d=np.array([math.cos(a)*r.uniform(.15,.6),math.sin(a)*r.uniform(.15,.6),1]); S.leaf(np.array([r.gauss(0,.10),r.gauss(0,.10),-.02]),d,np.array([math.cos(a),math.sin(a),.2]),r.choice(g),r.uniform(.10,.20),r.uniform(-.1,.2))
        GS.append(bake(S.done(M['leaf'][1])))
    dz=[daisy(petalmat('dz%d'%i,*c),mat('dc',lin('#f2b02e'),.5)) for i,c in enumerate((('#f3e6cf','#fffaf0','#ffffff'),('#f08a5a','#ffb488','#ffe0c4'),('#ec8f94','#fbbdb8','#ffe8e2')))]
    for i in range(1500 if not LOW else 700):
        y=-3+30*rd.random()**1.5; x=rd.uniform(-1,1)*(1.4+max(y,0)*.42+.6); 
        if abs(x-float(pathx(y)))<.66: continue
        put(rd.choice(GS),(x,y,g1(x,y)),rd.uniform(.7,1.25),(0,0,rd.uniform(0,6)))
    for i in range(420):
        y=2.5+22*rd.random()**1.4; x=rd.uniform(-1,1)*(1.2+y*.40); 
        if abs(x-float(pathx(y)))<.70: continue
        o=put(rd.choice(dz),(x,y,g1(x,y)+rd.uniform(.08,.17)),rd.uniform(.07,.12)); o.rotation_euler=(rd.uniform(.5,1.2),0,rd.uniform(-.6,.6))
    for x,y,s,k in((-6.4,23,1.15,0),(6.6,25,1.2,0),(-3.4,33,1.15,0),(4.4,37,1.2,1),(-10,30,1.4,1),(11,33,1.5,1),(9.4,20,1.2,1),(-9.6,19,1.2,1),(1.2,43,1.3,0),(-7,45,1.5,1),(8,47,1.5,1),(-2,50,1.4,1),(3.3,52,1.4,1)): tree(M,fb,x,y,g1(x,y),s,rd,k)
    for i in range(130): y=rd.uniform(15,52); x=rd.choice((-1,1))*rd.uniform(1.6,3+y*.34); put(rd.choice(fb),(x,y,g1(x,y)+.12),rd.uniform(.4,1.0)*(1+y*.012),(0,0,rd.uniform(0,6)))
    # พุ่มไม้กับดอกไม้ริมทาง
    for sg in(-1,1):
        for x,y,r in((1.10,4.62,.24),(1.50,5.7,.34),(1.62,7.0,.32),(2.25,8.6,.42)): cluster(FL,LF,(sg*x,y,g1(sg*x,y)+.14),r,rd,14,9,(0,-.6,.8))
        for i in range(9): y=rd.uniform(5.6,9.5); x=sg*(1.35+rd.random()*.8+(y-5.6)*.20); put(rd.choice(bl),(x,y,g1(x,y)+.05),rd.uniform(.18,.34),(0,0,rd.uniform(0,6)))
    # เรือนนกโดมแก้วโครงขาว ไกล ๆ ปลายทาง
    dx,dy=.35,30.; dz_=g1(dx,dy); m=mat('avi',lin('#ffffff'),.4)
    for k in range(14): a=k/14*6.2832; tube([(dx+2.6*math.cos(a),dy+2.6*math.sin(a),dz_-.5)]+[(dx+2.6*math.cos(b)*math.cos(a),dy+2.6*math.cos(b)*math.sin(a),dz_+1.5+2.6*math.sin(b)) for b in np.linspace(0,1.5708,14)],.05,m,6)
    for b in(0,.5,1.0): tube([(dx+2.6*math.cos(b)*math.cos(a),dy+2.6*math.cos(b)*math.sin(a),dz_+1.5+2.6*math.sin(b)) for a in np.linspace(0,6.2832,60)],.045,m,6)
    put(A_.sph(M['g'],1,16),(dx,dy,dz_+4.3),.22); return bl
def gate(M,FL,LF,bl,op=0.,turn=0.):
    """ประตูไม้โค้งสองบาน ป้ายไม้ด้านบน ตราอุ้งเท้ากลางประตู op=องศาที่เปิด"""
    rd=random.Random(3); GY=-2.4; HW=.86
    for sg in(-1,1): # เสาหินกับพุ่มดอกไม้
        for k in range(12): z0=k*.245; bx(sg*1.09-.22,sg*1.09+.22,GY-.20,GY+.22,z0+.006,z0+.239,M['wood'][0] if 0 else paperm(k),.035)
        bx(sg*1.09-.27,sg*1.09+.27,GY-.25,GY+.27,2.94,3.06,M['w'],.03); put(A_.sph(M['g'],1,28),(sg*1.09,GY,3.20),.15)
        cluster(FL,LF,(sg*1.0,GY-.36,.16),.33,rd,18,10,(0,-.7,.7)); cluster(FL,LF,(sg*.70,GY-.42,.06),.20,rd,9,7,(0,-.7,.7)); cluster(FL,LF,(sg*.98,GY-.28,2.62),.27,rd,15,10,(-sg*.3,-1,.2)); cluster(FL,LF,(sg*.86,GY-.26,2.30),.15,rd,8,6,(-sg*.3,-1,-.1))
        for k in range(12): t=k/12; put(rd.choice(LF),(sg*(.93+.05*math.sin(t*9)),GY-.26,2.3-t*1.0),.13,(1.3,0,rd.uniform(0,6)))
        e=bpy.data.objects.new('dr',None); bpy.context.collection.objects.link(e); O0=set(bpy.data.objects); n=5; w=HW/n
        top=lambda x:1.90+.36*(1-x/HW)**1.5 # ขอบบนเว้าลงตรงกลาง สัตว์โผล่หน้าได้
        for k in range(n):
            x0,x1=k*w,(k+1)*w; xm=(x0+x1)/2; h=top(xm); o=bx(-w/2+.006,w/2-.006,-.035,.035,.06,h,M['wood'][(k+(sg>0))%3],.016); o.location=(xm,0,0); o=put(ball(M['wood'][(k+(sg>0))%3],1,1,1,14),(xm,0,h),1); o.scale=(w*.47,.036,.07)
        for z,m in((.34,'gr'),(1.62,'gr')): bx(.02,HW-.01,-.062,-.034,z-.055,z+.055,M[m],.012); [put(A_.sph(M['g'],1,10),(x,-.066,z),.018) for x in np.linspace(.08,HW-.07,5)]
        tube([(.06,-.05,.40),(HW-.07,-.05,1.55)],.034,M['gr'],8)
        for o in bpy.data.objects:
            if o not in O0 and not o.parent: o.parent=e
        e.location=(sg*HW,GY,0); e.scale=(-sg,1,1); e.rotation_euler=(0,0,-sg*math.radians(op)*-1)
    # ซุ้มโค้งด้านบนกับป้ายชื่อแขวนเชือก
    A=np.linspace(0,math.pi,40); P=[(1.06*math.cos(a),GY,3.05+.62*math.sin(a)) for a in A]; tube(P,.055,M['w'],12); tube([(1.20*math.cos(a),GY+.02,3.05+.76*math.sin(a)) for a in A],.035,M['g'],10)
    for sg in(-1,1): tube([(sg*.52,GY-.08,3.56),(sg*.52,GY-.10,3.36)],.012,M['rope'],6)
    def plate(hw,z0,z1,y,th,m,b=.05): o=bx(-hw,hw,y-th,y+th,z0,z1,m,b); return o
    plate(.775,2.48,3.38,GY-.12,.035,M['g'],.10); plate(.745,2.51,3.35,GY-.145,.035,M['w'],.09)
    for sg in(-1,1): cluster(FL,LF,(sg*.70,GY-.22,3.32),.17,rd,12,8,(sg*.2,-1,.4)); cluster(FL,LF,(sg*.71,GY-.22,2.53),.11,rd,7,6,(sg*.2,-1,-.2))
    if op<100 and turn<2: p=paw(M,0,GY-.10-.9*max(0,turn-1),1.17-1.6*max(0,turn-1)**2,.225*(1+.05*math.sin(min(turn,1)*math.pi)*-1)); p.rotation_euler=(math.pi/2,-min(turn,1)*math.pi*.5,0)
_pm={}
def paperm(k): c=('#efe0c2','#e6d3b0','#f4e8d0')[k%3]; return bpy.data.materials.get('st'+c) or paper('st'+c,c,.8,.6,12)
E_=lambda x:(lambda t:t*t*(3-2*t))(min(1.,max(0.,x))); EO=lambda x:1-(1-min(1.,max(0.,x)))**3
def petals_air(M,t,T0,T1,src,seed=5,n=70):
    """กลีบดอกที่ช้างพ่น ขึ้นแล้วลอยลง"""
    ms=[bpy.data.materials.get('pa%d'%i) or mat('pa%d'%i,lin(c),.5,sss=.2) for i,c in enumerate(('#ffb08a','#ffd76a','#f8a5a0','#fff4e0'))]; rd=random.Random(seed); u,v=np.meshgrid(np.linspace(-1,1,5),np.linspace(0,1,6)); w=np.sin(np.pi*np.clip(v*.8+.16,0,1))**.6; bs=[]
    for m in ms: o=grid('p',u*.5*w,v-.5,.22*u*u*w+.25*(v-.5)**2,m); bs.append(bake(o))
    for i in range(n):
        b=T0+(T1-T0)*rd.random(); a=(t-b)*4.3; an=rd.uniform(-.6,1.0); sp=rd.uniform(2.6,4.4); sw=rd.uniform(0,6); d=rd.uniform(-1.2,.3); s=rd.uniform(.045,.08); r=(rd.uniform(0,6),rd.uniform(0,6),rd.uniform(0,6))
        if a<=0: continue
        x=src[0]+math.sin(an)*sp*(1-math.exp(-a*1.7))/1.7+.12*math.sin(a*3+sw); y=src[1]+d*min(a,1.5); z=src[2]+math.cos(an)*sp*(1-math.exp(-a*1.7))/1.7-.42*a*a*.55
        if z<.05: continue
        put(bs[i%4],(x,y,z),s,(r[0]+a*2.2,r[1]+a*1.7,r[2]))
def cast(M,FL,LF,t):
    """สัตว์ทั้งหมดที่เวลา t (0..1) t=1 คือภาพจบ"""
    k=E_((t-.56)/.36); sw=math.sin(t*21)*(1-E_((t-.85)/.15)); an=lambda n,x,y,rz,s,p,**kw:animal(n,(x,y,g1(x,y)+kw.pop('dz',0)),rz,s,p,RES,**kw)
    z=dict(deco=crown(FL,LF,'head',(1.545+0,0,3.0),0,0,0))
    for sg in(-1,1): S=1.0; e=GEOE(); an('giraffe',sg*1.10,9.2,0 if sg<0 else 180,S,giraffe_pose(k,sw*sg),deco=crown(FL,LF,'nk0',(.47,0,1.93),.235,13,.085,-.10,2+sg))
    tk=E_((t-.42)/.16); EL,EM=an('elephant',-3.02,16.6,-56,1.25,trunk_pose(tk,sw),deco=crown(FL,LF,'head',(.80,0,1.76),.25,13,.105,-.06,3))
    a=E_((t-.30)/.42); zx=-4.6+7.10*a; P=walk(t*7,24) if 0<a<1 else {}; an('zebra',zx,17.0,-8-46*E_((a-.8)/.2),1.12,P|{'nk0':[(Ya,5*sw)],'tl0':[(Xa,20*sw)]},dz=.05*abs(math.sin(t*44))*(0<a<1))
    an('lion',1.28,7.05,-122,.72,{'head':[(Za,10*sw-6)],'tl0':[(Xa,24*sw)],'tl1':[(Xa,18*sw)]},deco=None)
    an('hippo',.90,5.05,-112+6*sw,.56,{'head':[(Ya,-9+5*sw)],'eL':[(Xa,18*sw)],'eR':[(Xa,-18*sw)]},deco=crown(FL,LF,'head',(.46,0,.925),.10,8,.062,0,6))
    for i,(x,y,rz,s,d) in enumerate(((-.90,5.0,-74,.52,0),(-1.16,5.42,-60,.46,.3),(-.68,5.62,-84,.40,.55))):
        b=E_((t-.34-d*.12)/.34); w=(1-b)*(t>.2); ph=math.sin(t*60+i*2)*w; an('penguin',x+(1-b)*(.75+.2*i),y+(1-b)*1.9,rz-20*(1-b),s,{'root':[(Xa,12*ph)],'wL':[(Xa,(38+22*math.sin(t*34+i))*(1-E_((t-.9)/.1))*w+20*(i==1))],'wR':[(Xa,-(38+22*math.sin(t*34+i))*w-55*(i==0)*b)]})
    for x,y,rz,s in((1.62,19.6,200,1.25),(.95,20.4,150,1.15),(1.30,21.0,20,1.1)): an('flamingo',x,y,rz,s,{'nk0':[(Ya,6*sw)],'nk3':[(Ya,-8*sw)]})
    an('panda',-1.30,7.4,-62,.74,{'head':[(Xa,7*sw)],'aL':[(Ya,-50-20*sw)]})
    bpy.context.view_layer.update(); tip=EL.matrix_world@Vector((EM['tk6']@np.array([1.60,0,.19,1]))[:3]); petals_air(M,t,.50,.80,tuple(tip)); return M
GEOE=lambda:None
def lights():
    world((.62,.80,1),.62); sunlight((.46,.62,-.70),4.0,(1,.90,.72),.05); area((-3,-1,6),(0,8,1),4,260,(1,.95,.86)); area((0,-9,3.2),(0,-2.4,1.6),3,60,(1,.93,.84))
EXP,LOOK=.12,'AgX - High Contrast'
CAM=(1.72,.90,.42)
KEEP=None
def scene(t):
    global KEEP
    if KEEP is None: clear(); M=mats(); F=fls(); bl=world_static(M,*F); lights(); bunting(M,(-2.6,6.8,5.30),(2.6,6.8,5.30),.30,15,.20,0); card('tex/zoosky.png',-95,95,-46,180,150,1.7); bpy.context.scene.collection.objects; KEEP=(M,F,bl,{o.name for o in bpy.data.objects})
    M,(FL,LF),bl,ob=KEEP
    for o in [o for o in bpy.data.objects if o.name not in ob]: bpy.data.objects.remove(o)
    for m in [m for m in bpy.data.meshes if m.users==0 and m.name.startswith(('an','pl','tb','bx','p.'))]: bpy.data.meshes.remove(m)
    cy=-7.0+7.0*E_((t-.16)/.62); M=cast(M,FL,LF,t)
    if cy<-1.6: # ช่วงหน้าประตู มียีราฟกับช้างชะเง้อมองข้ามบานประตู
        op=104*E_((t-.12)/.26); gate(M,FL,LF,bl,op,2*E_(t/.10)); w=E_((t-.10)/.25); sn=math.sin(t*26)
        animal('giraffe',(-1.12-.40*w-1.5*E_((t-.36)/.14),-1.0,-1.12-.5*E_((t-.36)/.14)),0,1.0,{f'nk{i}':[(Ya,-1.2)] for i in range(8)}|{'head':[(Ya,10+4*sn),(Za,-62)]},RES); animal('lion',(1.05+.5*w,-1.35,1.07),-128,.92,{'head':[(Za,6*sn)]},RES)
    c=pcam(cy,CAM[0]+.05*math.sin(t*16)*(1-E_((t-.6)/.2)),CAM[1],CAM[2]); return M
def skyimg():
    """ฟ้ากลางวันกับเมฆปุย"""
    w,h=1500,1900; Y,X=np.mgrid[0:h,0:w].astype('f4'); v=Y/h; C=lambda s:np.array([int(s[i:i+2],16)/255 for i in(5,3,1)]); a=np.stack([np.interp(v,(0,.45,.8,1),[C(c)[k] for c in('#3f9fe0','#86c9f0','#d6eef4','#fdf0d2')]) for k in range(3)],-1); d=nz2(X,Y*1.9,520,4,7,.55); m=np.clip((d-.02-.18*np.abs(v-.45))/.34,0,1); m=m*m*(3-2*m); d2=nz2(X+26,Y*1.9+46,520,4,7,.55); sh=np.clip(.5+(d-d2)*2.6,0,1); cl=C('#d8e4f2')*(1-sh[...,None])+C('#fffaf0')*sh[...,None]; a=a*(1-m[...,None]*.92)+cl*m[...,None]*.92; cv2.imwrite('tex/zoosky.png',np.clip(a*255,0,255).astype('u1'))
def shoot(path,w,h,s,t):
    t0=time.time(); scene(t); t1=time.time(); S=setup(w,h,s,film=False,exposure=EXP,look=LOOK); S.render.image_settings.color_mode='RGB'; S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=2; S.cycles.transparent_max_bounces=6; S.cycles.adaptive_threshold=.04 if s>40 else .10; S.render.use_persistent_data=True; render(path); print('T',path,round(t1-t0,1),round(time.time()-t1,1),flush=True)
# ---------- ชิ้นตกแต่ง มองจากด้านบน ----------
def top(name,w,h,c0,wid,s=26,ex=.42,k=1.): world((1,.98,.92),.62*k); area((-9,12,14),(0,0,0),4,2500*k,(1,.94,.84)); area((11,-9,8),(0,0,0),7,900*k,(.90,.96,1)); setup(int(w*q),int(h*q),sm(s),exposure=ex,look=LK); c=cam((*c0,20),(*c0,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(D+'p/'+name+'.png')
def flat(n,x,y,z,s,rz=-60,pose={},roll=0,**kw):
    """สัตว์ในภาพมองจากบน: หัวชี้ขึ้นขอบบนภาพ หน้าหันเข้ากล้อง"""
    e,_=animal(n,(0,0,0),0,1,pose,RES,**kw); e.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(roll),4,'Z')@Matrix.Rotation(-math.pi/2,4,'X')@Matrix.Rotation(math.radians(rz),4,'Z')@Matrix.Scale(s,4); return e
def pawf(M,x,y,z,s,**k): p=paw(M,x,y,z,s,0,**k); return p
def leaves(M,x,y,r,rd,n=9,up=0.,a0=0,a1=6.2832):
    """ใบกว้างเขตร้อน แผ่จากหลังช่อดอก"""
    for i in range(n):
        a=a0+(a1-a0)*(i+.5)/n+rd.uniform(-.15,.15); S=Soup(); L=r*rd.uniform(.8,1.15); V,C,sh=leafgrid(L,L*.23,.75,.75,.16,.18,nv=19,nu=9,wav=.016,ph=i); C=np.clip(C+.10*np.sin(V[:,0]/L*46-np.abs(V[:,1])/L*60),0,1); S.add(V,gridfaces(*sh),C); S.tube(np.c_[np.linspace(0,L*.95,12),np.zeros(12),-.18*L*np.linspace(0,.95,12)**2+.012],np.linspace(.022,.004,12)*r,.9,5); o=S.done(M['leaf'][i%3]); o.location=(x,y,.2+.02*i); o.rotation_euler=(rd.uniform(-.2,.2),0,a)
def buntf(M,a,b,sag,n,s,z=.5): 
    P=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t)) for t in np.linspace(0,1,n+1)]; tube([(x,y,z) for x,y in P],.022,M['w'],6)
    for i in range(n): p,r_=np.array(P[i]),np.array(P[i+1]); c=(p+r_)/2; u=(r_-p)*.42; v=np.array([u[1],-u[0]])/np.linalg.norm(u); v=v if v[1]<0 else -v; o=mesh('bt',np.array([(*(c-u),z),(*(c+u),z),(*(c+v*s),z+.10)]),np.arange(3),np.array([3]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.04; o.data.materials.append(M[('t','w','gr','pk','sk')[i%5]])
def hang(M,x,y0,y1,s,k=0,z=.6): tube([(x,y0,z),(x,y1,z)],.013,M['g'],5); pawf(M,x,y1-s,z,s) if k==0 else SC.star(M,x,y1-s*.9,z,s,'g') if k==1 else put(ball(M['t'],1,1,1,20),(x,y1-s,z),s)
def main():
    clear(); M=mats(); FL,LF=fls(); rd=random.Random(11)
    if W=='top':
        for sg in(-1,1): leaves(M,sg*4.5,5.4,2.3,rd,10,0,math.pi*(.95 if sg<0 else .55),math.pi*(2.45 if sg<0 else 2.05))
        buntf(M,(-5.2,5.9),(5.2,5.9),.42,14,.62,.4); flat('panda',-4.0,2.35,.9,2.0,-66,{'aL':[(Ya,-30)]}); flat('lion',4.28,1.55,.9,2.05,-112)
        cluster(FL,LF,(-4.55,2.55,2.1),1.05,rd,18,9); cluster(FL,LF,(-3.2,2.55,2.),.55,rd,8,6); cluster(FL,LF,(4.55,2.5,2.6),1.10,rd,18,9); cluster(FL,LF,(3.35,2.45,2.4),.52,rd,8,6); cluster(FL,LF,(-4.7,5.3,1.),.95,rd,14,8); cluster(FL,LF,(4.75,5.4,1.),.85,rd,14,8)
        for x,y1,s,k in((-4.85,.7,.20,0),(-4.25,.1,.13,1),(-4.7,-1.0,.13,1),(4.85,.55,.17,1),(4.3,.0,.20,0),(4.75,-1.0,.12,1)): hang(M,x,1.6,y1,s,k,1.2)
        top('frame-top',1000,1200,(0,0),10)
    if W=='bot':
        for sg in(-1,1): leaves(M,sg*4.75,-5.5,1.75,rd,9,0,0 if sg<0 else math.pi*.45,math.pi*.6 if sg<0 else math.pi*1.05)
        flat('elephant',-4.42,-5.05,.8,1.30,-62,trunk_pose(.9),deco=crown(FL,LF,'head',(.80,0,1.76),.25,13,.105,-.06,3)); flat('penguin',3.98,-5.2,1.2,1.5,-104,{'wR':[(Xa,-60)],'wL':[(Xa,16)]}); flat('penguin',4.72,-4.95,.8,1.8,-112,{'wL':[(Xa,24)]})
        for x,y,r_ in((-4.5,-5.5,1.05),(-3.3,-5.78,.55),(4.55,-5.55,.98),(3.35,-5.8,.52)): cluster(FL,LF,(x,y,2.9),r_,rd,17 if r_>.9 else 9,9)
        for x,y,s in((-4.75,-.9,.11),(4.7,-1.1,.11),(-4.6,.4,.08),(4.6,.2,.08)): SC.star(M,x,y,.6,s,'g',rd.random())
        top('frame-bot',1000,1200,(0,0),10)
    if W=='swag':
        f=lambda x:1.35-.80*(1-(x/5.4)**2)
        for i in range(74): x=-5.4+10.8*i/73; a=rd.uniform(-.8,.8)+(0 if rd.random()<.5 else math.pi); o=put(rd.choice(LF),(x,f(x)+.30,.4+rd.uniform(0,.2)),rd.uniform(.30,.44)); o.rotation_euler=(0,-.2,a)
        for i,x in enumerate(np.linspace(-3.6,3.6,13)): put(FL[i%4],(x,f(x)+.30,.75),.22+.05*(i%2))
        buntf(M,(-3.9,.95),(3.9,.95),.52,13,.62,.5); pawf(M,0,-.62,.7,.40); tube([(0,.4,.6),(0,-.2,.6)],.014,M['g'],5)
        for sg in(-1,1): leaves(M,sg*4.7,1.4,1.7,rd,8,0,0,6.28); cluster(FL,LF,(sg*4.6,1.15,1.6),1.0,rd,18,9); cluster(FL,LF,(sg*3.25,1.2,1.4),.55,rd,9,6)
        flat('flamingo',-4.35,-2.55,1.0,1.55,-15,{'nk0':[(Ya,4)]}); flat('flamingo',4.35,-2.55,1.0,1.55,195,{'nk0':[(Ya,4)]}); top('swag',1300,728,(0,-.35),10.4,40)
    if W=='spray':
        leaves(M,-.3,-.5,2.7,rd,11); flat('hippo',.95,-1.35,1.2,1.95,-62,{'head':[(Ya,-10)]},deco=crown(FL,LF,'head',(.46,0,.925),.10,8,.062,0,6)); cluster(FL,LF,(-1.05,-.95,2.),1.25,rd,19,9); cluster(FL,LF,(.75,-1.75,2.6),.80,rd,12,8); cluster(FL,LF,(-.55,.85,1.),.75,rd,11,7); pawf(M,-1.75,1.35,1.3,.40); SC.star(M,.55,1.75,1.2,.20,'g',.3); SC.star(M,2.3,.9,1.2,.15,'g',.6); top('spray',560,560,(0,0),6.2)
    if W=='petals':
        for i in range(6):
            x=-5+2*i
            if i==3: pawf(M,x,0,0,.62).rotation_euler=(.2,.3,.3); continue
            if i==1: o=put(daisy(petalmat('dz','#f3e6cf','#fffaf0','#ffffff'),mat('dc',lin('#f2b02e'),.5)),(x,0,0),1.25); o.rotation_euler=(.3,.2,0); continue
            if i==4: S=Soup(); V,C,sh=leafgrid(1.5,.40,.75,.75,.16,.2,nv=17,nu=9); S.add(V-np.array([.75,0,0]),gridfaces(*sh),C); o=S.done(M['leaf'][1]); o.location=(x,0,.2); o.rotation_euler=(.2,0,.9); continue
            u,v=np.meshgrid(np.linspace(-1,1,21),np.linspace(0,1,21)); w_=np.sin(np.pi*np.clip(v*.80+.17,0,1))**.55; o=grid('p',u*.62*w_,(v-.5)*1.4-.10*np.abs(u)**2*(v>.8),.30*u*u*w_+.25*(v-.5)**2*(1+i%2),mat('p%d'%i,lin(('#ffb08a','','#ffd76a','','','#f8a5a0')[i]),.5,sss=.2)); o.location=(x,0,.2); o.rotation_euler=(.2,-.2,rd.uniform(0,3))
        top('petals',720,120,(0,0),12)
    if W in('gback','gfront'):
        EW,EH=4.5,5.8; A1=paper('a1','#fff3dc',.7,.3,14); NV=paper('nv','#5f9a5c',.62,.3,14); ED=M['g']
        def poly(P,z,m,th=.05): o=mesh('pl_',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
        rn=lambda k,h:[(EW*k*math.cos(a),EH+h*math.sin(a)) for a in np.linspace(0,math.pi,50)]
        if W=='gback':
            poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,A1); poly(rn(1,4.2),.03,A1); I=rn(.93,3.85); poly(I,.09,NV,.01); poly([(-EW+.14,.1),(EW-.14,.1),(EW-.14,EH),(-EW+.14,EH)],.075,NV,.01); tube([(x,y,.12) for x,y in I+[I[0]]],.04,ED,8)
            for i in range(120): # ลายใบไม้บนซับใน
                x=rd.uniform(-4,4); y=rd.uniform(-.2,3.7); 
                if (x/4.05)**2+(y/3.7)**2>.90: continue
                S=Soup(); V,C,sh=leafgrid(.62,.13,.75,.75,.02,0,nv=9,nu=5); S.add(V,gridfaces(*sh),C*.6); o=S.done(M['leaf'][i%3]); o.location=(x,EH+y,.115); o.rotation_euler=(0,0,rd.uniform(0,6.28))
            for sg in(-1,1): flat('giraffe',sg*1.38,EH-2.30,.75,1.25,0 if sg<0 else 180,giraffe_pose(1),deco=crown(FL,LF,'nk0',(.47,0,1.93),.235,13,.085,-.10,2+sg))
            BOX=(-5,5,-.9,11)
        else:
            dp=[(EW*math.cos(math.pi*i/40),EH-2.7*math.sin(math.pi*i/40)) for i in range(1,40)]; P=[(-EW,0),(EW,0),(EW,EH)]+dp+[(-EW,EH)]; poly(P,.32,A1); E=[(x,y-.13) for x,y in P[2:]]; E[0]=(EW-.05,EH-.1); E[-1]=(-EW+.05,EH-.1); tube([(x,y,.42) for x,y in E],.045,ED,8)
            for k,m in((.62,'t'),(.86,'gr')): tube([(x,y-k,.36) for x,y in E if y-k>.05],.055,M[m],8)
            for sg in(-1,1): leaves(M,sg*3.6,.4,1.7,rd,8,0,0 if sg<0 else math.pi*.25,math.pi*.75 if sg<0 else math.pi)
            flat('lion',-3.35,.35,1.1,1.45,-66); flat('penguin',2.75,.5,1.3,1.35,-96,{'wR':[(Xa,-60)]}); flat('penguin',3.75,.45,1.1,1.75,-112)
            for sg in(-1,1): cluster(FL,LF,(sg*3.75,.35,2.6),1.0,rd,17,9); cluster(FL,LF,(sg*2.35,.1,2.4),.55,rd,8,6)
            pawf(M,0,EH-2.85,.45,1.02); BOX=(-5.2,5.2,-.9,6.6)
        x0,x1,y0,y1=BOX; top(W,(x1-x0)*100,(y1-y0)*100,((x0+x1)/2,(y0+y1)/2),x1-x0,40)
    if W=='barn': venue(M,FL,LF,rd)
    if W=='walk': # ท่าเดินด้านข้าง แถวละตัว แปดจังหวะ
        k=int(ARG[1]); n=('elephant','giraffe','zebra','lion','penguin')[k]; S,cx,cz=((3.15,.42,1.22),(4.2,.36,1.92),(2.6,.24,1.10),(2.1,.05,.92),(1.36,0,.60))[k]
        for i in range(8):
            clear(); M=mats(); F=fls(); ph=i/8; a=math.sin(ph*6.2832); b=math.cos(ph*6.2832)
            if n=='penguin': P={'root':[(Xa,9*a),('t',0,0,.03*abs(b))],'wR':[(Xa,-38-16*a)],'wL':[(Xa,38-16*a)],'tR':[('t',.05*a,0,.05*max(0,a))],'tL':[('t',-.05*a,0,.05*max(0,-a))]}; dc=crown(*F,'head',(0,0,1.07),.12,9,.06,0,4)
            else:
                P=walk(ph,20 if n!='giraffe' else 15); P['tl0']=[(Xa,18*a)]; P['root']=[('t',0,0,.025*abs(b))]; dc={'elephant':crown(*F,'head',(.80,0,1.76),.25,13,.105,-.06,3),'giraffe':crown(*F,'nk0',(.47,0,1.93),.235,13,.085,-.10,2),'zebra':crown(*F,'nk0',(.52,0,1.30),.20,12,.075,-.08,5),'lion':None}[n]
                if n=='elephant': P|={k_:v for k_,v in trunk_pose(.55+.12*a,.0).items() if k_[:2]=='tk'}; P['eL']=[(Za,-10-9*b)]; P['eR']=[(Za,10+9*b)]
                if n=='giraffe': P|={f'nk{j}':[(Ya,1.2*a)] for j in range(8)}
                if n in('zebra','lion'): P['head']=[(Ya,4*b)]
            animal(n,(0,0,0),-14,1,P,RES,deco=dc); world((.86,.93,1),.72); area((-4,-7,S+3),(0,0,S*.5),2.4,360*S,(1,.93,.80)); area((5,-3,S),(0,0,S*.5),3,90*S,(.75,.88,1)); area((3,6,S+2),(0,0,S*.6),2,180*S,(1,.88,.66)); setup(int(300*q),int(300*q),sm(26),exposure=.16,look=LK); cam((cx,-20,cz+1.2),(cx,0,cz),ortho=S); render(D+f'p/walk{k}_{i}.png')
    if W=='feed': # ช้างหน้าตรงเฉียง งวงยื่นรับ → ม้วนเข้าปาก → ชูดีใจ
        rest=[3,3,2,0,-4,-10,-16]; reach=[-22,-20,-12,-4,6,14,18]; mouth=[-6,14,34,46,44,36,28]; joy=[-30,-34,-34,-30,-24,-16,-10]; K=[(0,rest),(3,reach),(4,reach),(8,mouth),(9,mouth),(11,joy)]; tips=[]
        for i in (range(12) if not LOW else (0,3,6,8,11)):
            clear(); M=mats(); F=fls(); j=max(k_ for k_ in range(len(K)-1) if K[k_][0]<=i); (a,A),(b,B)=K[j],K[j+1]; u=E_((i-a)/(b-a)); P={f'tk{n}':[(Ya,A[n]*(1-u)+B[n]*u)] for n in range(7)}; hp=1 if i>=9 else 0; e_=12*math.sin(i*1.7)*(1.6 if hp else .7); P['eL']=[(Za,-e_-8)]; P['eR']=[(Za,e_+8)]; P['head']=[(Ya,-7*E_((i-2)/2)*(1-E_((i-5)/2))-10*E_((i-8)/3))]
            e,B_=animal('elephant',(0,0,0),-50,1,P,RES,deco=crown(*F,'head',(.80,0,1.76),.25,13,.105,-.06,3)); world((.86,.93,1),.72); area((-4,-7,6),(0,0,1),2.4,1000,(1,.93,.80)); area((5,-3,2),(0,0,1),3,260,(.75,.88,1)); area((3,6,4),(0,0,1.2),2,480,(1,.88,.66)); S=setup(int(440*q),int(440*q),sm(30),exposure=.16,look=LK); c=cam((.22,-20,2.6),(.22,0,1.27),ortho=2.95); bpy.context.view_layer.update()
            from bpy_extras.object_utils import world_to_camera_view as w2c
            v=w2c(S,c,e.matrix_world@Vector((B_['tk6']@np.array([1.60,0,.17,1]))[:3])); tips.append((i,round(v.x,3),round(1-v.y,3))); render(D+f'p/feed{i:02d}.png')
        print('TIPS',tips)
    if W=='nod': # ยีราฟก้มคาบป้าย สำหรับฉากขอบคุณ
        P={f'nk{i}':[(Ya,a)] for i,a in enumerate((-6,-2,8,18,26,30,30,24))}; P['head']=[(Ya,-4)]; e,B_=animal('giraffe',(0,0,0),-6,1,P,RES,deco=crown(FL,LF,'nk1',(.55,0,2.10),.215,14,.085,-.10,3)); world((.86,.93,1),.72); area((-4,-7,6),(0,0,2.6),2.4,1100,(1,.93,.80)); area((5,-3,3),(0,0,2.6),3,260,(.75,.88,1)); area((3,6,5),(0,0,2.8),2,480,(1,.88,.66)); S=setup(int(520*q),int(620*q),sm(48),exposure=.16,look=LK); c=cam((.74,-20,3.1),(.74,0,2.32),ortho=2.6*620/620); bpy.context.view_layer.update()
        from bpy_extras.object_utils import world_to_camera_view as w2c
        v=w2c(S,c,e.matrix_world@Vector((B_['head']@np.array([.92+.45,0,3.40-.11,1]))[:3])); print('MOUTH',round(v.x,3),round(1-v.y,3)); render(D+'p/nod.png')
    if W=='fruit':
        def slice_(x): # แตงโม
            a=np.linspace(math.pi,2*math.pi,40); 
            for r,m,z in((1.0,mat('wg',lin('#3f8a45'),.4,Coat_Weight=.5),0),(.90,mat('ww',lin('#f4f8d8'),.5),.03),(.83,mat('wr',lin('#f2564f'),.45,Coat_Weight=.3),.06)): P=np.array([(x+r*math.cos(t),.35+r*math.sin(t),z) for t in a]); o=mesh('ws',P,np.arange(len(P)),np.array([len(P)]),smooth=False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.42-z; so.offset=-1; b=o.modifiers.new('b','BEVEL'); b.width=.03; b.segments=3; o.data.materials.append(m)
            for r,t in((.6,3.6),(.6,4.2),(.62,4.75),(.6,5.3),(.6,5.85),(.3,4.1),(.3,5.2)): o=put(ball(mat('wsd',lin('#2a1c1a'),.3),.6,1,.4,10),(x+r*math.cos(t),.35+r*math.sin(t),.08),.055); o.rotation_euler=(0,0,t+1.57)
        def banana(x):
            for k in range(3): c0=x-.1+.0*k; R_=.95; A_n=np.linspace(-2.45+.16*k,-.75+.10*k,30); tube([(c0+R_*math.cos(t)*(.86-.02*k),.55+R_*math.sin(t)-.02*k,.1+.18*k) for t in A_n],[.05]+list(.21*np.sin(np.linspace(.42,2.75,28))**.55)+[.05],mat('bn',lin('#ffd13f'),.42,Coat_Weight=.3),16)
            put(ball(mat('bnt',lin('#8a6a2a'),.6),1,1,1,12),(x-.80,.02,.25),.11)
        def apple(x):
            o=turned(0,0,0,[(0,-.62),(.22,-.70),(.48,-.62),(.72,-.28),(.80,.10),(.72,.44),(.46,.62),(.20,.58),(0,.46)],mat('ap',lin('#e5433f'),.22,Coat_Weight=.8),48); o.rotation_euler=(-math.pi/2,0,0); o.location=(x,-.05,0); o.modifiers.new('s','SUBSURF').render_levels=1; tube([(x,.40,.0),(x+.03,.62,.05),(x+.10,.82,.05)],[.035,.03,.045],mat('stm',lin('#6a4526'),.7),8); S=Soup(); V,C,sh=leafgrid(.62,.17,.75,.75,.16,.2,nv=13,nu=7); S.add(V,gridfaces(*sh),C); o=S.done(M['leaf'][1]); o.location=(x+.04,.62,.12); o.rotation_euler=(0,0,.35)
        def cane(x):
            for k in range(3):
                a=1.05+.16*(k-1); d=Vector((math.cos(a),math.sin(a),0)); n=Vector((-d.y,d.x,0))
                for j in range(4): p=Vector((x,-.05,.1*k))+n*(k-1)*.24+d*(-.78+.42*j); tube([tuple(p),tuple(p+d*.02),tuple(p+d*.39),tuple(p+d*.41)],[.115,.10,.10,.115],mat('cn%d'%(j%2),lin(('#b9c95a','#a3bb4c')[j%2]),.4,Coat_Weight=.3),14)
            tube([tuple(Vector((x,-.05,.32))+Vector((-math.sin(1.05),math.cos(1.05),0))*t) for t in np.linspace(-.42,.42,5)],.05,M['t'],8)
        slice_(-3.3); banana(-1.1); apple(1.1); cane(3.3); top('fruit',800,200,(0,0),8.8,40)
    if W=='park': # ฉากหลังขบวนพาเหรด
        yy,xx=np.mgrid[0:70:240j,-1:1:240j]; X=xx*(8+yy*.9); hp=lambda x,y:.9*np.clip((y-8.6)/6,0,1)**1.2+.6*nz2(x,y,8,3)*np.clip((y-9.5)/5,0,1)+3.6*np.clip((y-16)/26,0,1)**1.3; grid('gd',X,yy,hp(X,yy),M['grass']); u,v=np.meshgrid(np.linspace(-9,9,200),np.linspace(-1,1,16)); grid('pt',u,6.6+v*(.86+.10*nz2(u,v*0,1.4,2)),.02-.03*np.abs(v)**6,M['path']); H_=lambda x,y:float(hp(np.array([[x]]),np.array([[y]]))[0,0]); bl=[blob(M['leaf'][i%3],i,150,(.12,.20)) for i in range(4)]; fb=[blob(M['far'][i%2],i+9,130,(.13,.22)) for i in range(4)]
        for x,y,s,k in((-4.6,18,1.,0),(4.9,19,1.05,0),(-1.6,24,1.05,0),(2.2,29,1.1,1),(-6.8,26,1.2,1),(7.4,27,1.2,1),(-3.2,34,1.2,1),(5,38,1.3,0)): tree(M,fb,x,y,H_(x,y),s,rd,k)
        for i in range(70): y=rd.uniform(9.4,34); x=rd.uniform(-1,1)*(2.4+y*.32); put(rd.choice(fb if y>14 else bl),(x,y,H_(x,y)+.08),rd.uniform(.3,.7)*(1+y*.012),(0,0,rd.uniform(0,6)))
        for i in range(46): y=rd.uniform(4.0,5.3); x=rd.uniform(-1.6,1.6); put(rd.choice(FL),(x,y,.10),rd.uniform(.07,.13),(rd.uniform(.4,1.1),rd.uniform(-.4,.4),0)); put(rd.choice(LF),(x,y,.05),.16,(1.2,0,rd.uniform(0,6)))
        ax,ay=1.42,7.9 # ซุ้มดอกไม้ปลายทาง
        for k in range(26): a=math.pi*k/25; cluster(FL,LF,(ax+.72*math.cos(a),ay,.95+(.95*math.sin(a) if 0 else 1.05*math.sin(a))),.20,rd,7,5,(math.cos(a)*.3,-1,.2))
        for sg in(-1,1): [cluster(FL,LF,(ax+sg*.72,ay,.12+.2*j),.19,rd,7,5,(sg*.3,-1,.2)) for j in range(5)]
        bunting(M,(-4,9.2,4.3),(4,9.2,4.3),.5,18,.24); lights(); world((.62,.80,1),.62); card('tex/zoosky.png',-60,60,-26,100,95,1.7); pcam(0,1.55,.62,.50); S=setup(int(900*q),int(920*q),sm(70),film=False,exposure=EXP,look=LOOK); S.render.image_settings.color_mode='RGB'; render(D+'p/park.png')
def venue(M,FL,LF,rd):
    """สถานที่จัดงาน: ลานหญ้ากลางสวนสัตว์ มีเรือนนกโดมขาวเป็นที่ทำพิธี"""
    x_,y_=np.meshgrid(np.linspace(-6,6,400),np.linspace(-4,4,260)); Z=.07*nz2(x_,y_,1.6,4)-1.6*np.clip(np.hypot(x_/5.0,y_/3.4)-.80,0,1)**1.2; o=grid('g',x_,y_,Z,mat('vg',lin('#7fb04e'),.9,sheen=.4),False); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if math.hypot(v.co.x/5.0,v.co.y/3.4)>1],context='VERTS'); bm.to_mesh(o.data); bm.free()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=1); o=bpy.context.object; nn=SC.noise.noise
    for v in o.data.vertices: c=v.co.copy(); k=1+(.16*nn(c*2.3)+.08*nn(c*6))*min(1,max(0,-c.z*3)); h=max(0,-c.z); v.co=Vector((c.x*4.97*k*(1-.25*h*h),c.y*3.38*k,(-.10-1.7*h*k*(1-.35*abs(c.x))) if c.z<0 else -.12))
    o.data.materials.append(SC.rock('vr','#a07a52','#d2ac7c',2.)); bpy.ops.object.shade_smooth(); S=[]
    for s in range(3):
        G=Soup(); r=random.Random(s); g=[leafgrid(1,.055,.7,.7,.1,b,nv=6,nu=3) for b in(.15,.35)]
        for i in range(22): a=r.uniform(0,6.283); G.leaf(np.array([r.gauss(0,.10),r.gauss(0,.10),-.02]),np.array([math.cos(a)*.4,math.sin(a)*.4,1]),np.array([math.cos(a),math.sin(a),.2]),r.choice(g),r.uniform(.10,.20),r.uniform(-.1,.2))
        S.append(bake(G.done(M['leaf'][1])))
    for i in range(420): a=rd.uniform(0,6.283); r_=math.sqrt(rd.random())*.93; x,y=5*r_*math.cos(a),3.4*r_*math.sin(a); (abs(x)>.5 or y>-1) and math.hypot(x,(y-.6))>2.5 and put(rd.choice(S),(x,y,0),rd.uniform(.7,1.1),(0,0,a*7))
    R=2.35; w=mat('avi',lin('#ffffff'),.35,Coat_Weight=.4); cy=.6; turned(0,cy,0,[(0,.16),(R+.12,.16),(R+.2,.10),(R+.3,0)],M['w'],96)
    for k in range(16):
        a=k/16*6.2832
        if abs(math.cos(a))<.40 and math.sin(a)<0: P0=1.55
        else: P0=.15
        tube([(R*math.cos(a),cy+R*math.sin(a),P0),(R*math.cos(a),cy+R*math.sin(a),1.6)]+[(R*math.cos(b)*math.cos(a),cy+R*math.cos(b)*math.sin(a),1.6+1.75*math.sin(b)) for b in np.linspace(0,1.5708,18)],.035,w,8)
    for r_,z in((R,1.6),(R*math.cos(.55),1.6+1.75*math.sin(.55)),(R*math.cos(1.05),1.6+1.75*math.sin(1.05))): tube([(r_*math.cos(a),cy+r_*math.sin(a),z) for a in np.linspace(0,6.2832,80)],.032,M['g'],8)
    put(A_.sph(M['g'],1,20),(0,cy,3.42),.13)
    for k in range(15): a=math.pi*k/14; cluster(FL,LF,(.92*math.cos(a),cy-R*.93,.95+1.0*math.sin(a)),.23,rd,8,5,(math.cos(a)*.3,-1,.2))
    for sg in(-1,1):
        [cluster(FL,LF,(sg*.92,cy-R*.93,.25+.22*j),.21,rd,7,5,(sg*.3,-1,.2)) for j in range(4)]
        for r_ in range(2):
            for c in range(2): x0=sg*(.95+.55*c); y0=-2.15-.42*r_+.12*c; bx(x0-.16,x0+.16,y0-.14,y0+.14,.34,.40,M['w'],.02); bx(x0-.16,x0+.16,y0-.16,y0-.12,.40,.80,M['w'],.02); [tube([(x0+a,y0+b,0),(x0+a,y0+b,.35)],.018,M['g'],6) for a in(-.13,.13) for b in(-.11,.11)]
        cluster(FL,LF,(sg*2.55,-1.0,.25),.42,rd,13,8,(0,-.8,.6)); cluster(FL,LF,(sg*.66,-3.02,.16),.26,rd,9,6,(0,-.8,.6))
    bx(-.36,.36,-3.2,cy-1.9,.0,.06,M['t'],.01)
    animal('giraffe',(-3.55,.9,0),-22,.92,{f'nk{i}':[(Ya,1.5)] for i in range(8)},RES,deco=crown(FL,LF,'nk0',(.47,0,1.93),.235,13,.085,-.10,2)); animal('elephant',(3.3,.35,0),-140,.86,trunk_pose(.9),RES,deco=crown(FL,LF,'head',(.80,0,1.76),.25,13,.105,-.06,3)); animal('lion',(-3.05,-1.75,0),-58,.72,{},RES); animal('panda',(2.95,-1.85,0),-116,.72,{'aR':[(Ya,-40)]},RES); animal('penguin',(3.75,-1.45,0),-108,.62,{},RES); animal('flamingo',(-4.2,-.5,0),-40,.62,{},RES)
    world((.80,.90,1),.62); area((-7,-9,9),(0,0,1.5),3,1500,(1,.93,.82)); area((7,3,6),(0,0,1.5),3,600,(.75,.88,1)); setup(int(1000*q),int(980*q),sm(60),exposure=.05,look=LK); cam((0,-30,9.0),(0,0,1.45),ortho=10.4); render(D+'p/barn.png')
if __name__=='__main__':
    if not os.path.exists('tex/zoosky.png') or W=='sky': skyimg()
    if W=='hero': shoot(D+'hero.png',int(900*q),int(1950*q),sm(48),1.)
    if W=='env': shoot(D+'p/env.png',int(1080*q),int(2340*q),sm(80),0.)
    if W=='film':
        a,b=map(int,ARG[1].split('-')); st_=int(ARG[2]) if len(ARG)>2 and ARG[2].isdigit() else 1
        for i in range(a,b,st_):
            if LOW: shoot(D+f'low_{i:03d}.png',240,520,8,i/63)
            else: os.path.exists(D+f'{i:03d}.png') or shoot(D+f'{i:03d}.png',*((640,1387,12) if i in(0,63) else (540,1170,8)),i/63)
    if W not in('hero','env','film','sky'): main()
