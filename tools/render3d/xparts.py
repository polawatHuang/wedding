"""ชิ้นส่วนของธีม sky villa palace: xparts.py <ธีม> <top|bot|swag|gback|gfront|spray|petals|barn|…> [low]"""
import sys; TH,W=sys.argv[1:3]; LOW='low' in sys.argv; sys.argv=['x','x']
from glib import *
import villat as V_; sys.argv=['x','x']
import palt as A_
from nlib import cloud,cloudmat
OUT=f'out/f/{TH}/p/'; os.makedirs(OUT,exist_ok=True); q=.4 if LOW else 1; sm=lambda n:max(8,int(n*(.3 if LOW else 1)))
clear(); rd=random.Random(11); H=21.64
EXP=dict(sky=.75,villa=.15,palace=.05)[TH]; LK='AgX - Medium High Contrast'
def lights(cz=0,flat=True,k=1):
    w,c1,c2=dict(sky=((.88,.93,1),(1,.95,.86),(.80,.88,1)),villa=((1,.93,.91),(1,.95,.88),(.95,.86,1)),palace=((1,.82,.68),(1,.86,.68),(1,.70,.46)))[TH]; world(w,.55)
    if flat: area((-9,12,14),(0,0,0),4,2500*k,c1); area((11,-9,8),(0,0,0),7,700*k,c2)
    else: area((-6,-9,9 if W!='swan' else 14),(0,0,cz),4 if W!='swan' else 2,1100*k*(1 if W!='swan' else 2.4),c1); area((6,5,6),(0,0,cz),4,900*k,c2); area((7,-7,-2),(0,0,cz),5,160*k,c2)
def top(name,w,h,c0,wid,s=36,ex=None): lights(); setup(int(w*q),int(h*q),sm(s),exposure=EXP if ex is None else ex,look=LK); c=cam((*c0,40),(*c0,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(OUT+name+'.png')
def front(name,w,h,cz,wid,s=40,ex=None,ht=0,k=1,x=0): lights(cz,False,k); setup(int(w*q),int(h*q),sm(s),exposure=EXP if ex is None else ex,look=LK); cam((x,-30,cz+ht),(x,0,cz),ortho=wid*max(1,h/w)); render(OUT+name+'.png')
XY=lambda x,y,r:((5-x if r else x-5),H/2-y*H)
def poly(P,z,m,th=.05): o=mesh('pl',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
def orient(o,v): o.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler(); return o
# ---- วัสดุประจำธีม
if TH=='sky':
    WT=paper('wt','#ffffff',.6,.1); ST=satinm('rb','#e9f0fb',.26); SC=satinm('rc','#fff1dc',.26); CM=[cloudmat('#fff8ee','#ffdfc4',.10),cloudmat('#ffe9d6','#ffc9a0',.10),cloudmat('#e8f1ff','#b9d2f5',.10)]; CL=lambda n,**k:[cloud(CM[i%3],i,**k) for i in range(n)]
    DM=mat('dv',lin('#ffffff'),.7,sheen=.4,sss=.15); DB=mat('db',lin('#e0a184'),.5); PR=A_.sph(mat('pr',lin('#ffffff'),.15,Coat_Weight=1))
    def dv(x,y,z,s,flap,rz=0,flip=False,tilt=0,up=False):
        o=dove(DM,DB,flap,s); o.scale=(-s if flip else s,s,s); o.location=(x,y,z); o.rotation_euler=(-1.15+tilt,0,rz) if up else (tilt,0,rz); return o
    FL=[bake(rose('r',petalmat('w%d'%i,*c),i+2,openness=1,n=26,nu=11,nv=9)) for i,c in enumerate((('#cfd9ee','#f3f6ff','#ffffff'),('#a9bfe6','#d4e1f8','#f6faff'),('#ecc9ae','#fbe6d4','#fffaf2')))]; LF=[bake(sprig('s',leafmat('l%d'%i,*c),i,n=7,size=.5)) for i,c in enumerate((('#7f93a6','#c6d3dd'),('#93a89a','#d5e0d4'),('#8b9db8','#d2dcea')))]
elif TH=='villa':
    M=V_.mats(); V_.extra(M); K=V_.kit(); FL=K['r']; LF=K['l']; CV=satinm('cv','#fbe8d8',.5,.35); LN=V_.linen()
else:
    M=A_.mk(); K=A_.kit(M); FL=K['r']; LF=K['l']; LAN=A_.lantern(M)
def cluster(x,y,z,r,n=16,lf=16,sc=(.34,.62),spread=1,face=(0,0,1),fl=None):
    """ช่อดอกไม้พูนรอบจุด หันหาผู้ชม"""
    f=Vector(face)
    for i in range(lf): a=rd.uniform(0,6.28); v=Vector((math.cos(a),math.sin(a),0)) if face[2] else Vector((math.cos(a),0,math.sin(a))); o=put(rd.choice(LF),Vector((x,y,z))+v*r*.45,r*rd.uniform(.40,.62)); o.rotation_euler=(v+f*.25).to_track_quat('X','Z').to_euler()
    for i in range(n): k=(i/n)**.55; a=i*2.39996; s=r*rd.uniform(*sc)*(1.2-.45*k); v=Vector((math.cos(a)*k,math.sin(a)*k,0)) if face[2] else Vector((math.cos(a)*k,0,math.sin(a)*k)); orient(put(rd.choice(fl or FL),Vector((x,y,z))+v*r*.8+f*(.35*r*(1-k*k)+.1),s),f+v*.75)
def ribbon(P,w,m,tw=.5,z=0):
    """ริบบิ้นตามเส้น พลิกตัวเบา ๆ"""
    P=np.array(P,float); n=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); X=np.zeros((n,9));Y=X.copy();Z=X.copy()
    for i in range(n):
        a=tw*math.sin(i/n*9.4); N=np.array([-T[i,1],T[i,0],0]); 
        for j in range(9): v=(j/8*2-1)*w/2; p=P[i]+N*v*math.cos(a)+np.array([0,0,1])*(v*math.sin(a)+.03*math.cos(v/w*8)); X[i,j],Y[i,j],Z[i,j]=p
    o=grid('rb',X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.015; return o
if W in('top','bot'):
    if TH=='sky':
        C=CL(6)
        for r in(False,True):
            sg=1 if r else -1
            if W=='top':
                o=relief('corner.png',2.7,5.6,WT,.16,2,flip=r,thr=.06); o.scale=(1,-1,1); o.location=((5-2.7+.75) if r else -5.75,H/2-.05,.1)
                # ริบบิ้นไหลลงข้างจอ มีนกพิราบคาบ
                P=[(sg*(4.35+.32*math.sin(t*7+r)),H/2-5.3-5.2*t,.5+.2*math.sin(t*9)) for t in np.linspace(0,1,90)]; ribbon(P,.34,ST,.9)
                for x,y,s in((.55,.255,.40),(.95,.275,.26),(.3,.29,.30)): X,Y=XY(x,y,r); orient(put(FL[rd.randint(0,2)],(X,Y,.7),s),(rd.uniform(-.3,.3),rd.uniform(-.3,.3),1)); put(rd.choice(LF),(X,Y,.6),.36,(0,-.2,rd.uniform(0,6.28)))
                X,Y=XY(.80,.46 if r else .40,r); dv(X,Y,1.2,.40,.62 if r else .30,rz=.5*sg,flip=r,up=True)
            else:
                for i in range(34):
                    y=1.0-abs(rd.gauss(0,.13)); mx=1.5 if y>.955 else .15+.9*max(0,(y-.70))/.30; x=rd.uniform(-.4,mx*.75); s=rd.uniform(.42,.74)*(.65+.5*(y-.6)/.4); X,Y=XY(x,y,r)
                    if 5-abs(X)+s*1.35>1.72: X=sg*(5-1.72+s*1.35)
                    put(rd.choice(C),(X,Y,rd.uniform(0,.6)),s,(-1.0+rd.uniform(-.2,.2),0,rd.uniform(-.35,.35)))
                for x,y,s in((.45,.90,.42),(.95,.925,.34),(.25,.945,.36),(.7,.955,.44),(1.2,.965,.28),(.35,.86,.26)): X,Y=XY(x,y,r); orient(put(FL[rd.randint(0,2)],(X,Y,1.6),s),(rd.uniform(-.3,.3),rd.uniform(-.2,.4),1)); put(rd.choice(LF),(X,Y,1.45),.42,(0,-.25,rd.uniform(0,6.28)))
                X,Y=XY(.72,.80 if r else .76,r); dv(X,Y,1.9,.42,.95 if r else .15,rz=-.25*sg,flip=r,up=True)
    elif TH=='villa':
        for r in(False,True):
            sg=1 if r else -1
            if W=='top':
                for i in range(30): x=abs(rd.gauss(0,.75)); X,Y=XY(min(1.35,x),abs(rd.gauss(0,.02)),r); put(rd.choice(LF),(X,Y,.3),rd.uniform(.42,.66),(0,-.3,rd.uniform(3.4,6.0)))
                for i in range(46):
                    x=rd.random()**1.5*1.45; L=(1.5*(1-x/1.8)**1.2+.45)*rd.uniform(.75,1.15); X,Y=XY(x,-.005+.012*rd.random(),r); put(rd.choice(K['w']),(X,Y,.4+rd.uniform(0,.5)),L*1.25,(0,0,rd.uniform(-.07,.07)))
                for y,x,s in((.21,.15,.8),(.27,.40,.6),(.33,.1,.72),(.40,.28,.5)): # ช่อที่เลื้อยลงขอบ
                    X,Y=XY(x,y,r); 
                    for j in range(5): put(rd.choice(LF),(X+rd.uniform(-.2,.2),Y+.1,.35),.42,(0,-.3,rd.uniform(0,6.28)))
                    for j in range(3): put(rd.choice(K['w']),(X+rd.uniform(-.22,.22),Y,.45+.1*j),s*1.5*rd.uniform(.8,1.1),(0,0,rd.uniform(-.1,.1)))
                tube([(sg*(4.86-.10*math.sin(t*14)),H/2-t*9.6,.25) for t in np.linspace(0,1,60)],[.05*(1-.6*t) for t in np.linspace(0,1,60)],paper('br','#8a735e',.8,.5),7)
            else:
                for i in range(70):
                    y=1.0-abs(rd.gauss(0,.12)); mx=1.55 if y>.95 else .2+1.0*max(0,(y-.70))/.30; X,Y=XY(rd.uniform(-.1,mx),y,r); put(rd.choice(LF),(X,Y,rd.uniform(0,.2)),rd.uniform(.40,.62),(0,-.3,rd.uniform(.3,2.8)))
                Q=[]
                for i in range(900):
                    y=1.0-abs(rd.gauss(0,.13)); y=max(y,.68+.1*rd.random()); mx=1.5 if y>.955 else .15+.95*max(0,(y-.66))/.34; x=rd.uniform(-.1,mx); s=rd.uniform(.30,.86)*(.45+.6*(y-.5)/.5); X,Y=XY(x,y,r)
                    if x+s*.95>1.72 or any(math.hypot(X-a,Y-b)<(s+c)*.62 for a,b,c in Q): continue
                    Q.append((X,Y,s)); orient(put(rd.choice(FL),(X,Y,.5+.2*s),s),(rd.uniform(-.35,.35)-sg*.15,rd.uniform(-.2,.5),1))
    else:
        for r in(False,True):
            sg=1 if r else -1
            if W=='top':
                w=1.0; o=relief('corner.png',3.0,5.0,M['gold'],.16,2,flip=r,thr=.07); o.scale=(1,-1,1); o.location=(5-3.0+.95 if r else -5.95,H/2-.4,.0)
                cluster(sg*4.55,H/2-.25,.9,1.05,16,14); cluster(sg*3.7,H/2+.05,.8,.7,9,9)
                for i in range(9):
                    x=.12+i*.165; L=(3.6*(1-i/11)**1.4+.5)*rd.uniform(.7,1.1); n=int(L/.13)
                    for k in range(n): put(rd.choice(K['small']),(sg*(5-x)+rd.uniform(-.04,.04),H/2-.5-L*k/n,.6+rd.uniform(-.1,.1)),.135*(1-.4*k/n)*rd.uniform(.85,1.15),(rd.uniform(-1,1),rd.uniform(-1,1),k))
                for x,y,s in((.72,.345,1.0),(1.15,.265,.62),(.36,.46,.78)): X,Y=XY(x,y,r); o=put(LAN,(X,Y,1.3),s,(-math.pi/2,0,0)); tube([(X,Y+.6*s,1.3),(X,H/2+1,1.3)],.014,M['gold'],5); L_=bpy.data.lights.new('n','POINT'); L_.energy=60*s; L_.color=(1,.60,.26); e=bpy.data.objects.new('n',L_); bpy.context.collection.objects.link(e); e.location=(X,Y,2.4)
            else:
                cluster(sg*4.5,-H/2+.55,.7,1.45,26,24); cluster(sg*3.95,-H/2+.05,.9,.85,12,12); cluster(sg*4.95,-H/2+2.5,.5,.95,14,14); cluster(sg*5.0,-H/2+4.3,.4,.62,8,10)
                X=sg*4.35; o=put(LAN,(X,-H/2+3.55,1.5),1.15,(-math.pi/2,0,0)); L_=bpy.data.lights.new('n','POINT'); L_.energy=90; L_.color=(1,.60,.26); e=bpy.data.objects.new('n',L_); bpy.context.collection.objects.link(e); e.location=(X,-H/2+3.4,2.7)
                for x,y,h in((.35,1.55,1.5),(.72,1.35,1.0),(1.05,1.2,1.25)): # เทียนตั้งในพุ่มดอกไม้
                    X=sg*(5-x); g=bpy.data.objects.new('cd',None); bpy.context.collection.objects.link(g); a=turned(0,0,0,[(.10,0),(.10,h),(.08,h+.02),(0,h)],M['wax'],16); b=put(M['bulb'],(0,0,h+.12),.05); b.scale=(.045,.045,.11); a.parent=b.parent=g; g.rotation_euler=(-math.pi/2,0,0); g.location=(X,-H/2+y,2.0)
                cluster(sg*4.4,-H/2+1.0,1.7,.75,9,6)
    top('frame-'+W,1000,1200,(0,H/2-6 if W=='top' else -H/2+6),10)
if W=='swag':
    if TH=='sky':
        C=CL(4); e=bow(SC,s=.62); e.rotation_euler=(math.pi/2,0,0); e.location=(0,-.6,.72)
        for sg in(-1,1):
            for j,(dz,w_) in enumerate(((0,.46),(-.34,.36))): 
                x=np.linspace(.2,5.5,110); v=np.linspace(-1,1,13); XX,VV=np.meshgrid(x,v); sag=(.75+.35*j)*np.sin((XX-.2)/2.45*math.pi)**2; o=grid('sg',sg*XX,-.25-.1*j+.10*np.cos(VV*7+XX*1.2),.85+dz*.3-sag+VV*w_*.5*(1-.4*np.abs(np.cos((XX-.2)/2.45*math.pi))),SC if j else ST); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.02
            for x in(2.65,5.1): cluster(sg*x,-.7,.80,.50,8,10,face=(0,-1,0))
            put(C[1],(sg*4.7,0,-.35),.62); put(C[2],(sg*5.2,-.2,-.75),.5); o=dv(sg*3.75,-1.1,-.30,.42,.55,0,flip=sg>0); o.rotation_euler=(.35,0,0)
        front('swag',1300,728,-.35,10.4,44)
    elif TH=='villa':
        for i in range(120): x=rd.uniform(-5.3,5.3); z=1.15-.02*x*x+rd.uniform(-.18,.22); o=put(rd.choice(LF),(x,rd.uniform(-.5,.2),z),rd.uniform(.28,.46)); o.rotation_euler=Vector((rd.uniform(-1,1),-.4,rd.uniform(-.8,.5))).to_track_quat('X','Z').to_euler()
        for i in range(74): x=rd.uniform(-5.2,5.2); e=abs(x)/5.2; L=(.42+1.25*e**1.5)*rd.uniform(.75,1.15); o=put(rd.choice(K['w']),(x,rd.uniform(-.6,.1),1.05-.02*x*x),L*1.15,(math.pi/2,0,0)); o.rotation_euler.y=rd.uniform(-.08,.08)
        for sg in(-1,1): cluster(sg*4.7,-.8,.95,.62,9,8,face=(0,-1,0)); cluster(sg*2.4,-.8,1.05,.36,5,6,face=(0,-1,0))
        cluster(0,-.8,1.05,.50,7,8,face=(0,-1,0)); front('swag',1300,728,-.35,10.4,44)
    else:
        CH=A_.chandelier(M); put(CH,(0,-.5,-.02),.66)
        for sg in(-1,1):
            for x0,x1,d in((.0,2.6,.75),(2.6,5.4,.95)):
                for i in range(26): t=i/25; x=sg*(x0+(x1-x0)*t); z=1.12-d*4*t*(1-t)*.62; orient(put(rd.choice(FL+K['small']),(x,-.3+rd.uniform(-.06,.06),z),.17*rd.uniform(.8,1.25)),(rd.uniform(-.5,.5),-1,rd.uniform(-.3,.5))); put(rd.choice(LF),(x,-.2,z),.20,(0,rd.uniform(0,6),0)) if i%2 else 0
            cluster(sg*2.6,-.7,1.05,.42,7,8,face=(0,-1,0)); cluster(sg*4.95,-.7,.95,.72,12,10,face=(0,-1,0))
            for x in(4.35,4.6,4.9,5.12): A_.strand(K,M,sg*x,-.6,.6,1.1+.9*rd.random(),rd)
            for x,z,s in((1.75,.02,.42),(3.55,-.10,.55)): put(LAN,(sg*x,-.5,z),s); tube([(sg*x,-.5,z+.3),(sg*x,-.5,1.3)],.008,M['gold'],5)
        front('swag',1300,728,-.35,10.4,44)
if W=='spray':
    if TH=='sky':
        C=CL(3)
        for x,y,s in((-1.6,-1.9,1.0),(-.3,-1.7,.75),(-2.1,-.8,.7)): put(rd.choice(C),(x,y,0),s,(-1.0,0,rd.uniform(-.3,.3)))
        cluster(-1.3,-1.0,.9,1.15,16,18); dv(.75,.55,2.2,.72,.5,rz=.5,up=True)
        for i,(x,y,a) in enumerate(((1.4,-1.2,.3),(-2.2,1.2,1.9))): X,Y,Z=feather(1.1,.17,DM); o=grid('f',X,Y,Z,DM,False); o.location=(x,y,1); o.rotation_euler=(0,0,a)
    elif TH=='villa':
        for i in range(5): put(rd.choice(K['w']),(-1.9+.55*i,-.9-.1*i,.5),1.15,(0,0,rd.uniform(-.15,.35)))
        cluster(-1.1,-.6,.8,1.55,18,24)
    else:
        cluster(-1.0,-.7,.8,1.6,20,22)
        for i in range(7): put(bake(sprig('g',M['gold'],i,n=7,size=.5)),(-1.0,-.7,.5),1.25,(0,-.25,.1+i*.9))
    top('spray',560,560,(0,0),6.2)
if W=='petals':
    for i in range(6):
        x=-5+2*i
        if TH=='sky': X,Y,Z=feather(1.6,.25+.03*i,DM,.05); Y=Y+.10*np.sin(X*2+i); o=grid('f',X-.8,Y,Z,DM,False); o.location=(x,0,.3); o.rotation_euler=(rd.uniform(-.4,.4),0,.6+rd.random()*1.2); tube([(-.95,0,0),(.6,.05*math.sin(i),0)],.012,DB,5).parent=o
        else:
            u=np.linspace(-1,1,21); v=np.linspace(0,1,21); U,Vv=np.meshgrid(u,v); w_=np.sin(np.pi*np.clip(Vv*.80+.17,0,1))**.55; c=(('#d98a86','#f5c3b8'),('#9c7dd0','#dccbf6'),('#eeb9b0','#fff0e6')) if TH=='villa' else (('#b5605a','#eab09c'),('#d8a45a','#f7dca0'),('#e2b094','#fff0e0')); o=grid('p',U*.62*w_,(Vv-.5)*1.4-.10*np.abs(U)**2*(Vv>.8),.30*U*U*w_+.25*(Vv-.5)**2*(1+i%2),mat('p%d'%i,lin(c[i%3][i%2]),.45 if not(TH=='palace' and i%3==1) else .25,sss=.2,Metallic=.85 if TH=='palace' and i%3==1 else 0)); o.location=(x,0,.3); o.rotation_euler=(rd.uniform(-.5,.5),rd.uniform(-.4,.4),rd.uniform(0,6.28))
    top('petals',720,120,(0,0),12)
if W in('gback','gfront'):
    EW,EH=4.4,5.7; half=lambda k,h,n=60:[(EW*k*math.cos(math.pi*i/n),EH+h*math.sin(math.pi*i/n)) for i in range(n+1)]
    pt=lambda k,h:[(-EW*k,EH),(EW*k,EH),(EW*k*.52,EH+h*.62),(EW*k*.14,EH+h*.97),(0,EH+h),(-EW*k*.14,EH+h*.97),(-EW*k*.52,EH+h*.62)]
    if TH=='sky': A1=paper('e1','#fbfaf6'); LI=imgmat(B+'fresco2.png',.12); ED=WT
    elif TH=='villa': A1=LN; LI=paper('li','#f6d9d3',.8,.2); ED=M['pearl']
    else: A1=paper('e1','#ecd3bd',.7,.4,14); LI=goldm('fo','#ecc98f',.55); ED=M['gold']
    if W=='gback':
        T=pt if TH!='villa' else half; poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,A1); poly(T(1,4.2),.03,A1)
        def lined(P,z,m): o=poly(P,z,m,.01); uv=o.data.uv_layers.new(name='UVMap'); [setattr(uv.data[l.index],'uv',((o.data.vertices[l.vertex_index].co.x+5)/10,(o.data.vertices[l.vertex_index].co.y)/11)) for l in o.data.loops]; return o
        I=T(.93,3.85); lined(I,.09,LI); lined([(-EW+.14,.1),(EW-.14,.1),(EW-.14,EH),(-EW+.14,EH)],.075,LI)
        if TH=='villa':
            for x,y in I[::2]: put(ED,(x,y,.12),.055)
            for i in range(9): put(rd.choice(K['w']),(-2.4+.6*i,EH+3.3-abs(i-4)*.42,.14),.9-.08*abs(i-4))
        else: tube([(x,y,.12) for x,y in I+[I[0]]],.04,ED,8)
        BOX=(-5,5,-.9,11)
    else:
        P=[(-EW,0),(EW,0),(EW,EH)]+([(EW*.52,EH-1.5),(EW*.12,EH-2.75),(0,EH-2.9),(-EW*.12,EH-2.75),(-EW*.52,EH-1.5)] if TH!='villa' else [(EW*math.cos(math.pi*i/40),EH-2.7*math.sin(math.pi*i/40)) for i in range(1,40)])+[(-EW,EH)]; poly(P,.32,A1); E=[(x,y-.13) for x,y in P[2:]]; E[0]=(EW-.05,EH-.1); E[-1]=(-EW+.05,EH-.1)
        if TH=='villa':
            for a,b in zip(E,E[1:]):
                for k in range(2): t=k/2; put(ED,(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.42),.06)
        else: tube([(x,y,.42) for x,y in E],.045,ED,8)
        if TH=='sky':
            for sg in(-1,1): o=relief('corner.png',2.7,3.6,WT,.10,2,flip=sg>0,thr=.06); o.location=(-EW+.08 if sg<0 else EW-2.78,.08,.38)
            C=CL(4)
            for x,y,s in((-4.3,.0,.9),(-3.2,-.35,.7),(4.3,.0,.9),(3.2,-.35,.7)): put(rd.choice(C),(x,y,.7),s,(-1.0,0,0))
            cluster(-3.9,.6,1.3,.85,11,12); cluster(3.9,.6,1.3,.85,11,12); e=bow(SC,s=.70); e.location=(0,EH-2.75,.35)
        elif TH=='villa':
            cluster(-3.5,.55,.8,1.35,18,20); cluster(-4.3,2.2,.7,.75,8,12); cluster(3.5,.55,.8,1.35,18,20); cluster(4.3,2.2,.7,.75,8,12); cluster(-1.7,.05,.8,.6,8,8); cluster(1.7,.05,.8,.6,8,8)
            V_.label(M,0,EH-2.95,.42,.78)
        else:
            cluster(-3.6,.6,.8,1.35,18,20); cluster(3.6,.6,.8,1.35,18,20); cluster(-4.4,2.4,.7,.8,9,12); cluster(4.4,2.4,.7,.8,9,12); cluster(-1.8,.05,.8,.62,8,8); cluster(1.8,.05,.8,.62,8,8)
            wx=mat('sl',lin('#b5814a'),.30,Coat_Weight=.6,Metallic=.55); n=90; R_=[.80*(1+.05*math.sin(5*a)+.035*math.sin(9*a+1)) for a in np.linspace(0,6.2832,n,endpoint=False)]; pr=((1,.0),(1.0,.12),(.93,.19),(.80,.18),(.74,.11),(.70,.10),(0,.10)); Vv=[(math.cos(a)*r*f,EH-2.9+math.sin(a)*r*f,.42+h) for f,h in pr for a,r in zip(np.linspace(0,6.2832,n,endpoint=False),R_)]; o=mesh('wx',np.array(Vv),np.array([(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(6) for i in range(n)]),np.full(6*n,4)); o.data.materials.append(wx); put(V_.clayrose(wx,4,.95),(0,EH-2.9,.52),.44)
        BOX=(-5.2,5.2,-.9,6.6)
    x0,x1,y0,y1=BOX; top(W,(x1-x0)*100,(y1-y0)*100,((x0+x1)/2,(y0+y1)/2),x1-x0,40)
if W=='barn':
    if TH=='sky': # วิหารโดมขาวลอยบนเมฆ
        DOM=mat('do',lin('#a9c4ea'),.3,Coat_Weight=.5); G=goldm('g','#efc98a',.25); C=CL(7,W=1.7,H=.8)
        for r,z in((2.75,0),(2.55,.16),(2.35,.32)): turned(0,0,z,[(0,0),(r,0),(r,.14),(r-.03,.16),(0,.16)],WT,96)
        for i in range(10):
            a=(i+.5)/10*6.2832; x,y=2.0*math.cos(a),2.0*math.sin(a); turned(x,y,.48,[(.20,0),(.20,.08),(.15,.14),(.17,.20),(.135,.26),(.125,1.4),(.115,2.25),(.15,2.30),(.14,2.36),(.21,2.50),(.21,2.58)],WT,28)
            for k in range(10): b=k/10*6.2832; tube([(x+.137*math.cos(b),y+.137*math.sin(b),.78),(x+.120*math.cos(b),y+.120*math.sin(b),2.70)],.014,WT,5)
        turned(0,0,3.06,[(1.6,0),(2.28,0),(2.30,.10),(2.24,.12),(2.24,.38),(2.42,.46),(2.46,.54),(2.2,.56),(1.6,.56)],WT,96)
        for i in range(48): a=i/48*6.2832; put(PR,(2.27*math.cos(a),2.27*math.sin(a),3.30),.05)
        turned(0,0,3.60,[(2.05,0),(2.05,.14),(1.98,.18)]+[(1.95*math.cos(t),.18+1.55*math.sin(t)) for t in np.linspace(.05,1.5,16)]+[(0,1.74)],DOM,96)
        for i in range(16): a=i/16*6.2832; tube([(1.97*math.cos(t)*math.cos(a),1.97*math.cos(t)*math.sin(a),3.78+1.57*math.sin(t)) for t in np.linspace(.03,1.5,16)],.026,WT,6)
        turned(0,0,5.30,[(.26,0),(.26,.10),(.18,.14),(.18,.40),(.26,.46),(.20,.58),(.05,.74),(.03,1.0),(0,1.05)],G,32)
        for sg in(-1,1): # ผ้าม่านขาวรวบสองข้าง และพวงดอกไม้
            for k,(a0) in enumerate((-.95,)): x0=sg*.62; XX,Tt=np.meshgrid(np.linspace(0,1,40),np.linspace(0,1,60)); pin=.30+.70*np.abs((Tt-.55)/.55)**1.2; o=grid('cu',sg*(1.22-.62*XX*pin*(Tt<.55)-.5*XX*pin*(Tt>=.55)),-1.75+.05*np.sin(XX*26),3.05-2.5*Tt,ST)
            cluster(sg*1.0,-1.9,3.10,.42,8,8,face=(0,-1,0)); cluster(sg*1.45,-2.55,.55,.55,12,12,face=(0,-1,.0))
        cluster(0,-2.1,3.2,.38,7,8,face=(0,-1,0))
        for i in range(9): x=-.9+1.8*i/8; cluster(x,-2.0,3.12-.22*(1-(x/.9)**2)*-1*-1,.15,3,2,face=(0,-1,0))
        for i in range(24):
            a=i/24*6.2832; r=rd.uniform(2.9,4.0); x,y=r*math.cos(a)*1.1,r*math.sin(a)*.8; put(rd.choice(C),(x,y,-.85-(.25 if y<0 else 0)),rd.uniform(.8,1.15),(0,0,rd.uniform(-.4,.4)))
        for x,y,s in((-1.9,-3.4,.85),(0,-3.5,1.0),(1.9,-3.4,.85),(-3.6,-2,.9),(3.6,-2,.9)): put(rd.choice(C),(x,y,-1.25),s)
        for x,z,s,f,fl in((-3.1,3.6,.40,.6,False),(3.3,2.6,.36,.2,True),(2.8,4.7,.30,.9,True)): o=dv(x,-2,z,s,f,0,fl); o.rotation_euler=(.3,0,0)
        world((.80,.89,1),.62); area((-8,-9,11),(0,0,2),3,1900,(1,.93,.82)); area((8,4,5),(0,0,3),3,900,(1,.80,.66)); setup(int(1000*q),int(980*q),sm(48),exposure=.05,look=LK); cam((0,-26,5.2),(0,0,2.0),lens=94); render(OUT+'barn.png')
    elif TH=='villa':
        V_.villa(M,K,1.25,0,1.6); V_.fountain(M,0,-.35,.92); bpy.ops.mesh.primitive_uv_sphere_add
        for sg in(-1,1):
            cluster(sg*4.3,.15,1.6,.95,15,14); cluster(sg*3.0,-.5,1.7,.85,13,12); cluster(sg*1.75,-1.0,1.8,.55,8,8); V_.cypress(M['dgreen'],sg*5.2,.2,4.2,.5)
        ell=[(5.6*math.cos(a),.35+1.75*math.sin(a)) for a in np.linspace(0,6.2832,80,endpoint=False)]; poly(ell,-.1,paper('gr','#e6d8c4',.9,.6,20),.1)
        world((1,.95,.93),.5); area((-9,16,12),(0,3,0),2.6,2300,(1,.94,.86)); area((9,3,9),(0,3,0),5,500,(.95,.88,1)); setup(int(1000*q),int(980*q),sm(44),exposure=-.35,look=LK); c=cam((0,3.55,40),(0,3.55,0),ortho=12.0); c.rotation_euler=(0,0,0); render(OUT+'barn.png')
    else: # วังทองริมน้ำ
        S_=M['stone']; G=M['gold']; ro=paper('ro','#c98a72',.5,.2)
        def dome(x,y,z,r,m=G): A_.dome(m,x,y,z,r,None); [tube([(x+r*k*1.01*math.cos(a),y+r*k*1.01*math.sin(a),z+h*r) for k,h in((.92,.12),(1.0,.35),(.98,.62),(.80,.95),(.45,1.22),(.14,1.42))],r*.018,M['stone'],5) for a in np.linspace(0,6.2832,14,endpoint=False)]
        def ar(x,y,w,z0,h,s=1,lit=True):
            def f():
                A=A_.foil(w,z0,h,7,.42,6); P=[(-w,0)]+A+[(w,0)]; plt=A_.plate([(-w-.22,-.02),(-w-.22,z0+h+.42),(w+.22,z0+h+.42),(w+.22,-.02)],[P[::-1]],S_,.16,.012); tube([(a,b,.10) for a,b in P],.022,G,6); tube([(-w-.2,z0+h+.40,.10),(w+.2,z0+h+.40,.10)],.025,G,6); b=A_.plate(P,[],M['warm'],.01,0); b.location.z=-.22
            A_.stand(y,f,x)
        ar(0,-1.9,.78,1.35,1.0); 
        for sg in(-1,1): ar(sg*1.75,-1.7,.46,1.05,.65); ar(sg*2.95,-1.55,.40,.95,.55)
        bx(-3.6,3.6,-1.45,1,-.02,1.95,S_,.02); bx(-1.25,1.25,-1.7,1,-.02,2.8,S_,.02); bx(-3.7,3.7,-1.62,1,1.95,2.08,G,.02); bx(-1.35,1.35,-1.95,1,2.78,2.92,G,.02)
        for i in range(31): x=-3.6+7.2*i/30; (abs(x)>1.4) and bx(x-.05,x+.05,-1.6,-1.5,2.08,2.24,S_,.015)
        turned(0,-.3,2.92,[(1.02,0),(1.02,.42),(1.10,.46),(1.10,.56),(.98,.58)],S_,48); dome(0,-.3,3.45,1.02)
        for sg in(-1,1):
            turned(sg*2.35,-.6,2.08,[(.50,0),(.50,.30),(.56,.33),(.56,.40),(.48,.42)],S_,36); dome(sg*2.35,-.6,2.46,.50)
            turned(sg*4.0,-1.2,-.02,[(.42,0),(.42,.2),(.34,.26),(.32,2.6),(.42,2.7),(.42,2.86),(.30,2.88),(.30,3.35),(.40,3.42),(.40,3.5)],S_,36); dome(sg*4.0,-1.2,3.5,.38); 
            for z in(.9,1.8): tube([(sg*4.0+.345*math.cos(a),-1.2+.345*math.sin(a),z) for a in np.linspace(0,6.2832,40)],.022,G,6)
            turned(sg*1.3,-1.5,2.92,[(.17,0),(.17,.5),(.22,.54),(.22,.6)],S_,24); dome(sg*1.3,-1.5,3.5,.20)
            sil=mat('pm%d'%sg,lin('#7b6a45'),.7); A_.palm(sil,sg*4.95,.6,-.05,2.9,3+sg); A_.palm(sil,sg*5.5,1.2,-.05,3.7,8+sg)
            cluster(sg*1.35,-2.75,.12,.42,9,8,face=(0,-1,0)); cluster(sg*3.3,-2.7,.10,.45,9,8,face=(0,-1,0)); cluster(sg*4.4,-2.6,.12,.5,9,9,face=(0,-1,0))
            for x in(.62,2.1,2.7): put(LAN,(sg*x,-2.75,.24),.34)
        for y,z,w_ in((-2.6,-.12,5.3),(-2.95,-.26,1.4),(-3.2,-.40,1.6)): bx(-w_,w_,y,1.2,z-.14,z,S_,.02)
        for x,y in((0,-2.0),(0,-2.6),(-1.75,-2.4),(1.75,-2.4),(-2.95,-2.3),(2.95,-2.3)): L=bpy.data.lights.new('p','POINT'); L.energy=22; L.color=(1,.60,.26); o=bpy.data.objects.new('p',L); bpy.context.collection.objects.link(o); o.location=(x,y,1.0)
        # เงาสะท้อนในน้ำ เป็นวงรีจางลงตอนรวมภาพ
        world((1,.80,.68),.45); area((-8,-10,9),(0,0,2),3,1300,(1,.84,.62)); area((8,3,5),(0,0,3),3,1100,(1,.62,.40)); setup(int(1000*q),int(980*q),sm(48),exposure=-.15,look=LK); cam((0,-26,3.4),(0,0,2.55),lens=76); render(OUT+'barn.png')
if W=='dove': # นกบิน 8 จังหวะ
    e=None
    for f in range(8):
        clear(); DM=mat('dv',lin('#ffffff'),.7,sheen=.4,sss=.15); DB=mat('db',lin('#e0a184'),.5); a=f/8*6.2832; o=dove(DM,DB,.18+.72*math.cos(a),1); o.location=(0,0,-.10*math.cos(a)); o.rotation_euler=(.30,-.10,-.35)
        lights(0,False,.8); setup(int(320*q),int(320*q),sm(26),exposure=.15,look=LK); cam((0,-30,3),(0,0,.12),ortho=4.6); render(OUT+f'dove{f}.png')
if W=='clouds':
    for i in range(4): clear(); m=cloudmat('#ffffff','#e6eefc',.16); put(cloud(m,i+3,n=120),(0,0,-.35),1); world((.86,.92,1),.75); area((-5,-7,7),(0,0,0),3,620,(1,.95,.88)); area((5,3,4),(0,0,0),3,300,(1,.84,.72)); setup(int(420*q),int(280*q),sm(26),exposure=.35,look=LK); cam((0,-30,2),(0,0,0),ortho=4.5); render(OUT+f'cloud{i}.png')
if W=='swan':
    m=mat('sw',lin('#ffffff'),.65,sheen=.4,sss=.2); mb=mat('bk',lin('#e58a4a'),.4); bl=mat('bl',lin('#2a2326'),.3)
    P=[(-1.75,.62,.06,.05),(-1.45,.50,.24,.16),(-.9,.30,.50,.42),(-.2,.20,.62,.55),(.45,.24,.55,.52),(.90,.42,.40,.42),(1.12,.52,.20,.22),(1.18,.55,.03,.03)]; n=28; V=[(x,ry*math.cos(a),z+rz*math.sin(a)) for x,z,ry,rz in P for a in np.linspace(0,6.2832,n,endpoint=False)]; o=mesh('b',np.array(V),np.array([(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(7) for j in range(n)]),np.full(7*n,4)); o.data.materials.append(m); s=o.modifiers.new('s','SUBSURF'); s.render_levels=2
    # คอครึ่งหัวใจ: สองตัวหันหน้าชนกันได้รูปหัวใจพอดี
    C=[(.40,.30),(.88,.62),(1.10,1.14),(.94,1.54),(.76,1.90),(.80,2.28),(1.06,2.52),(1.38,2.50),(1.60,2.30)]; Q=[]
    for i in range(len(C)-1):
        a,b,c,d=[np.array(C[max(0,min(len(C)-1,i+k))]) for k in(-1,0,1,2)]
        for t in np.linspace(0,1,10,endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    r=np.interp(np.linspace(0,1,len(Q)),[0,.12,.35,.72,.86,.93,1],[.40,.34,.19,.125,.15,.19,.14]); tube([(x,0,z) for x,z in Q],list(r),m,20)
    x,z=Q[-1]; bv=[(x-.02,.085,z+.10),(x-.02,-.085,z+.10),(x-.05,-.075,z-.10),(x-.05,.075,z-.10),(x+.42,.035,z-.27),(x+.42,-.035,z-.27)]; o=mesh('bk',np.array(bv),np.array([0,1,5,4,3,4,5,2,0,4,3,1,2,5]),np.array([4,4,3,3])); o.data.materials.append(mb); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03; put(A_.sph(bl),(x-.03,-.10,z+.07),.06); put(A_.sph(bl),(x-.12,-.145,z+.05),.03)
    for row,(N,L0,L1,z0,y0) in enumerate(((13,1.0,1.55,.42,.50),(11,.75,1.1,.60,.46),(9,.5,.75,.76,.40))): # ปีกพับซ้อนชั้น
        for sg in(-1,1):
            for i in range(N): t=i/(N-1); X,Y,Z=feather(L0+(L1-L0)*t,.17,m,.0); a=math.pi-.10-.62*t; p=np.stack([X*math.cos(a)-Y*math.sin(a),Z*0,X*math.sin(a)+Y*math.cos(a)],-1); xx,zz=.62-.30*t,z0+.10*t-.12; yy=-sg*(y0-.22*np.clip((-p[...,0]-.2)/1.4,0,1)**2+.022*(i%2)+.012*i-.06*row+.10*(Z/.17)); grid('f',p[...,0]+xx,yy,p[...,2]+zz,m,False)
    for i in range(7): X,Y,Z=feather(.75,.13,m,-.1); o=grid('t',-X-1.25,Y+(i-3)*.09,Z+.52+.32*X-.02*abs(i-3),m,False)
    lights(1,False,.55); setup(int(560*q),int(460*q),sm(40),exposure=.42,look=LK); cam((-.12,-30,3.2),(-.12,0,1.14),ortho=4.35); render(OUT+'swan.png')
if W=='floret': # ดอกวิสทีเรียเดี่ยว ๆ 6 แบบ ใช้ต่อเป็นช่อในหน้าเว็บ
    for i in range(6):
        x=-5+2*i; c=(('#6a4aa4','#a98be0','#ece0ff'),('#5a3f92','#9576cf','#d8c6f7'),('#8566bd','#bda5ea','#f6efff'))[i%3]; pm=petalmat('f%d'%i,*c)
        for a,L,w_,z in((1.57,.78,.62,0),(1.15,.62,.40,.10),(2.0,.62,.40,.10),(-1.9,.60,.30,.2),(-1.25,.60,.30,.2)):
            u,v=np.meshgrid(np.linspace(-1,1,13),np.linspace(0,1,13)); w0=np.sin(np.pi*np.clip(v*.8+.15,0,1))**.6*w_; X=u*w0; Y=v*L; d=a-1.57+rd.uniform(-.15,.15); Z=z+.25*u*u*w0+.12*v; o=grid('p',X*math.cos(d)-Y*math.sin(d)+x,X*math.sin(d)+Y*math.cos(d),Z,pm)
        put(A_.sph(mat('ye',lin('#fff2b8'),.5)),(x,.12,.35),.10)
    top('floret',720,120,(0,0),12,ex=-.1)
if W=='chan': # โคมระย้าดับและติด พร้อมตำแหน่งเปลวเทียน
    from bpy_extras.object_utils import world_to_camera_view as w2c; import json
    P=[(R*math.cos(i/n*6.2832),R*math.sin(i/n*6.2832),z+.37) for R,z,n in((1.12,-.15,14),(.74,.42,10),(.40,.92,7)) for i in range(n)]
    for lit in(0,1):
        clear(); M=A_.mk(); 
        if not lit: M['bulb']=A_.sph(mat('wk',lin('#5a4030'),.8),.35)
        put(A_.chandelier(M),(0,0,0),1); world((1,.84,.70),.42 if not lit else .5); area((-4,-6,5),(0,0,.5),2.5,190 if not lit else 260,(1,.90,.78)); area((4,4,4),(0,0,.5),2.5,190,(1,.72,.5))
        if lit:
            for x,y,z in P[::2]: L=bpy.data.lights.new('c','POINT'); L.energy=5; L.color=(1,.62,.28); L.shadow_soft_size=.06; o=bpy.data.objects.new('c',L); bpy.context.collection.objects.link(o); o.location=(x,y,z+.05)
        setup(int(800*q),int(860*q),sm(48),exposure=-.35 if not lit else -.05,look=LK); c=cam((0,-14,.1),(0,0,.42),lens=50); c.data.lens=36*14/3.05; render(OUT+f'chan{lit}.png')
    bpy.context.view_layer.update(); json.dump([[round(v.x,4),round(1-v.y,4)] for v in(w2c(bpy.context.scene,bpy.context.scene.camera,Vector(p)) for p in P)],open(OUT+'chan.json','w'))
if W=='lantern': put(LAN,(0,0,0),1); lights(0,False,.12); setup(int(360*q),int(560*q),sm(36),exposure=-.1,look=LK); cam((0,-20,1.2),(0,0,.04),ortho=1.36); render(OUT+'lantern.png')
