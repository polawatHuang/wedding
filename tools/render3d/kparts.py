"""ชิ้นส่วนของธีม vine coast forest fair: kparts.py <ธีม> <top|bot|swag|spray|petals|gback|gfront|barn|envb|envf|…> [low]"""
import sys,os; TH,W=sys.argv[1:3]; LOW='low' in sys.argv; sys.argv=['x','x']
from kit7 import *
import vinet as N_; import coastt as C_; import forestt as F_; import fairt as R_
F_.N_,F_.F_=900,999 # ภาพชิ้นส่วนไม่มีหมอก
OUT=f'out/f/{TH}/p/'; os.makedirs(OUT,exist_ok=True); q=.4 if LOW else 1; sm=lambda n:max(8,int(n*(.3 if LOW else 1))); clear(); rd=random.Random(11); H=21.64; LK='AgX - Medium High Contrast'
EXP=dict(vine=.55,coast=.6,forest=.65,fair=.45)[TH]; CC=dict(vine=((1,.88,.76),(1,.93,.82),(1,.80,.62)),coast=((.92,.96,1),(1,.97,.9),(.86,.93,1)),forest=((.93,1,.92),(1,.98,.88),(.88,1,.9)),fair=((1,.88,.80),(1,.93,.84),(1,.78,.62)))[TH]
def top(name,w,h,c0,wid,s=26,ex=None,k=1.): world(CC[0],.55*k); area((-9,12,14),(0,0,0),4,2500*k,CC[1]); area((11,-9,8),(0,0,0),7,700*k,CC[2]); setup(int(w*q),int(h*q),sm(s),exposure=EXP if ex is None else ex,look=LK); c=cam((*c0,20),(*c0,0),ortho=wid*max(1,h/w)); c.rotation_euler=(0,0,0); render(OUT+name+'.png')
def orient(o,v): o.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler(); return o
def poly(P,z,m,th=.05): o=mesh('pl',np.array([(x,y,z) for x,y in P]),np.arange(len(P)),np.array([len(P)]),smooth=False); o.data.materials.append(m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=th; so.offset=1; return o
def XY(x,y,r): return ((5-x if r else x-5),H/2-y*H)
def emp(q,loc,s,rot): e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); [setattr(o,'parent',e) for o in q if not o.parent]; e.location=loc; e.scale=(s,)*3; e.rotation_euler=rot; return e
cr=V_.clayrose; mk=lambda c,i,op=1.: cr(petalmat('q%d'%i,*c),i+2,op)
# ---------- ของประจำธีม ----------
if TH=='vine':
    M=N_.mats(); M['oball']=ball(M['fruit'],1,1,1.35); FL=N_.roses()[0]; LF=N_.roses()[1]; OB=[N_.olives(M,i) for i in range(4)]
    gm=[mat('gr%d'%i,lin(c),.22,sss=.3,Coat_Weight=.6) for i,c in enumerate(('#4a2040','#6b2f52','#8a4a5e'))]; gb=[A_.sph(m,1,16) for m in gm]; GL=leafgrid(1,.52,.62,.55,.10,.15,wav=.05,nv=15,nu=9); S=Soup(); S.leaf(np.zeros(3),(1,0,0),(0,0,1),GL,1); GLF=bake(S.done(leafmat('gl','#4a5a24','#a8b25a')))
    def grapes(x,y,z,s,rz=0):
        O=[]; 
        for i in range(46): t=(i/46)**.8; r=.42*(1-t)**.65+.03; a=i*2.4; O.append(put(rd.choice(gb),(r*math.cos(a)*rd.uniform(.7,1),-1.25*t,r*math.sin(a)*.8),.135*rd.uniform(.88,1.1)))
        O.append(tube([(0,.35,0),(0,.05,0)],.03,M['bark'],6)); [O.append(put(GLF,(0,.12,.25),.75,(.2,-.2,a))) for a in(.4,2.4)]; return emp(O,(x,y,z),s,(0,0,rz))
    def twigs(x,y,z,s,a,i=0): return put(OB[i%4],(x,y,z),s,(0,0,a))
    def lav(x,y,z,h,a): 
        N_.lavender(M,0,0,0,h,rd); O=list(bpy.context.collection.objects)[-2:]; return emp(O,(x,y,z),1,(math.pi/2*-1+0,0,0)) if 0 else emp(O,(x,y,z),1,(0,math.pi/2,a))
    LF=LF+[GLF]
elif TH=='coast':
    M=C_.mats(); K=C_.lemonkit(M); hb=petalmat('hy','#4a74b8','#8fb2e2','#dbe9fb'); FL=[mk(('#dfe6f0','#fbfcff','#ffffff'),1),mk(('#4f7cc0','#93b7e8','#e4effc'),2),mk(('#c9d8ee','#eef4ff','#ffffff'),3),K['fl'][0]]; LF=[K['L'][i][0] for i in range(4)]
    def lemonat(x,y,z,s): o=put(K['lem'],(x,y,z),s,(rd.uniform(-.4,.4)+0,rd.uniform(-.4,.4),rd.uniform(0,6.28))); o.rotation_euler=(rd.uniform(-.5,.5),0,rd.uniform(-.8,.8)+math.pi*rd.randint(0,1)); return o
    def twigs(x,y,z,s,a,i=0,f=2,b=5): e=C_.lemonbranch(K,rd,i,f,b,.30); e.location=(x,y,z); e.scale=(s,)*3; e.rotation_euler=(0,0,a); return e
elif TH=='forest':
    M=F_.mats(); 
    M=dict(M); M['orc']=M['orc']; OR=[F_.orchid(M,k) for k in range(3)]; FL=[OR[0],OR[1],OR[2],OR[1],mk(('#d9dcc4','#f6f7ea','#ffffff'),1)]; FE=[]
    for i in range(3):
        S=Soup(); P=np.array([(t,.10*math.sin(t*2+i),.10*math.sin(t*3)) for t in np.linspace(0,1,26)]); S.tube(P,np.linspace(.014,.004,26),.4,5); g=[leafgrid(1,.20,.75,.8,.25,b,nv=7,nu=3) for b in(.1,.3)]
        for k in range(1,26): t=k/25; s=.30*math.sin(math.pi*min(1,t*.86+.14))**.8; [S.leaf(P[k],(.42,sg,0),(0,0,1),rd.choice(g),s,rd.uniform(-.08,.15)) for sg in(-1,1)]
        FE.append(bake(S.done(M['fern'])))
    BT=[]; 
    for i in range(3): S=Soup(); twig(S,np.zeros(3),1.9,8,(1,0,.05),random.Random(i),BROAD,.55,.028,.4,1,True,.85,.05); BT.append(bake(S.done(M['leaf'] if i%2 else M['leaf2'])))
    VN=[]
    for i in range(3):
        S=Soup(); r=random.Random(i); P=np.array([(t,.10*math.sin(t*6+i)*t,0) for t in np.linspace(0,1,34)]); S.tube(P,.007,.3,5)
        for k in range(1,34): S.leaf(P[k],(.5,(-1)**k,.1),(r.uniform(-.3,.3),0,1),BROAD[k%3],.12*(1.2-.6*k/34)*r.uniform(.8,1.2),r.uniform(-.1,.2))
        VN.append(bake(S.done(M['vine'])))
    LF=[FE[0],BT[0],BT[1],FE[1]]
    def twigs(x,y,z,s,a,i=0): return put(BT[i%3],(x,y,z),s,(0,0,a))
    def orc(x,y,z,s,a,n=9): 
        P=[(1.4*t,.5*t*t,.0) for t in np.linspace(0,1,16)]; O=[tube(P,.014,M['stem'],6)]
        for i in range(n): t=.25+.73*i/n; o=put(OR[rd.randrange(3)],(1.4*t,.5*t*t+.10*(-1)**i,.10),.34*(1.1-.45*t)); orient(o,(rd.uniform(-.4,.4),rd.uniform(-.4,.3),1)); O.append(o)
        return emp(O,(x,y,z),s,(0,0,a))
else:
    M=R_.mats(); EB=R_.em('b','#ffd08a',5); FL=[mk(('#8f1f26','#d8473f','#ff9a86'),1),mk(('#e3c49a','#fff0d8','#ffffff'),2),mk(('#b9701a','#f2ab35','#ffe09a'),3),mk(('#a8483f','#f08a86','#ffd6cd'),4)]; LF=[bake(sprig('s',leafmat('l%d'%i,*c),i,n=7,size=.5)) for i,c in enumerate((('#1f5a58','#5fb0a6'),('#38654a','#9cc095')))]
    def star(x,y,z,s,m,rz=0): P=[(math.cos(a)*r,math.sin(a)*r) for k in range(10) for a,r in((1.5708+k*.62832,1 if k%2==0 else .45),)]; o=poly(P,0,m,.16); o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(0,0,rz); o.modifiers.new('b','BEVEL').width=.03; return o
    def bal(x,y,z,s,i=None,rz=0): o=R_.ball_(M,rd.randrange(5) if i is None else i,x,y,z,s); o.rotation_euler=(-math.pi/2,0,rz); return o
    def stringl(a,b,sag,n,r=.10): # สายไฟบนระนาบ XY
        a=np.array(a,float); b=np.array(b,float); P=[a+(b-a)*t-np.array([0,4*sag*t*(1-t),0]) for t in np.linspace(0,1,n*3+1)]; tube(P,.02,M['navy'],6); R_.bulbs([p-np.array([0,r*1.7,0]) for p in P[1::3]],'b',r,EB); [turned(p[0],p[1],p[2],[(0,-.02),(r*.5,-.02),(r*.5,.02)],M['g'],10) for p in P[1::3]]
    def flags(a,b,sag,n,s=.5):
        a=np.array(a,float); b=np.array(b,float); f=lambda t:a+(b-a)*t-np.array([0,4*sag*t*(1-t),0]); tube([f(t) for t in np.linspace(0,1,40)],.022,M['navy'],5)
        for i in range(n): t=(i+.5)/n; p,q_=f(t-.40/n),f(t+.40/n); c=(p+q_)/2+np.array([0,-s*1.3,.05*math.sin(i*2)]); poly([p[:2],c[:2],q_[:2]],p[2],[M['red'],M['cream'],M['teal'],M['gold'],M['pink']][i%5],.03)
def cluster(x,y,z,r,n=14,lf=12,sc=(.34,.60),fl=None,lk=(.40,.62)):
    for i in range(lf): a=i/lf*6.28+rd.uniform(-.2,.2); put(rd.choice(LF),(x+math.cos(a)*r*.45,y+math.sin(a)*r*.45,z),r*rd.uniform(*lk)*(1 if TH!='coast' else .9),(0,-.15,a))
    for i in range(n): k=(i/n)**.55; a=i*2.39996; s=r*rd.uniform(*sc)*(1.2-.45*k); v=Vector((math.cos(a)*k,math.sin(a)*k,0)); orient(put(rd.choice(fl or FL),Vector((x,y,z))+v*r*.8+Vector((0,0,.35*r*(1-k*k)+.1)),s),Vector((0,0,1))+v*.75)
# ---------- กรอบเนื้อหา ----------
if W in('top','bot'):
    for r in(False,True):
        sg=1 if r else -1; inn=math.pi if r else 0 # ทิศชี้เข้าใน
        if W=='top':
            if TH=='vine':
                for i,(x,y,s,a) in enumerate(((-.3,.0,1.05,-.55),(-.3,.05,1.0,-.9),(-.35,.11,.85,-1.15),(.5,-.02,.8,-.95),(-.25,.18,.72,-1.3),(-.2,.26,.60,-1.35),(-.15,.34,.5,-1.4))): X,Y=XY(x,y,r); twigs(X,Y,.5+.05*i,s,a if not r else math.pi-a,i)
                for x,y,s in((.55,.045,.95),(1.35,.018,.72),(.25,.15,.82),(.30,.28,.55)): X,Y=XY(x,y,r); grapes(X,Y,1.0,s,rd.uniform(-.12,.12))
            elif TH=='coast':
                for i,(x,y,s,a) in enumerate(((-.3,-.01,1.15,-.45),(-.3,.05,1.1,-.85),(.4,-.02,.95,-1.0),(-.3,.12,.9,-1.15),(-.25,.20,.72,-1.3),(-.2,.29,.55,-1.4),(1.3,-.02,.7,-.9))): X,Y=XY(x,y,r); twigs(X,Y,.5+.08*i,s,a if not r else math.pi-a,i,3,6)
                for x,y,s in((.55,.05,.42),(1.1,.03,.36),(.35,.12,.40),(.6,.16,.33),(.28,.23,.30),(.2,.33,.24)): X,Y=XY(x,y,r); lemonat(X,Y,1.2,s)
            elif TH=='forest':
                for i in range(15): x=rd.random()**1.4*2.0; L=(4.6*(1-x/2.3)**1.6+.7)*rd.uniform(.7,1.1); X,Y=XY(x,-.01,r); put(VN[i%3],(X,Y,.3+.03*i),L,(0,0,-math.pi/2+rd.uniform(-.06,.06)))
                for i in range(16): x=rd.random()*2.0; X,Y=XY(x-.2,rd.uniform(-.02,.035)*(1-x/3),r); twigs(X,Y,.8,rd.uniform(.5,.8),rd.uniform(-2.6,-.5),i)
                for x,y,s,a in((.1,.03,1.15,-.7),(-.1,.11,1.0,-1.1),(.9,.0,.85,-1.0),(-.1,.20,.8,-1.25)): X,Y=XY(x,y,r); e=orc(X,Y,1.3,s,a if not r else math.pi-a); e.scale.y*=1 if not r else -1; e.scale.y=abs(e.scale.y)
            else:
                stringl((sg*5.3,H/2-1.6,.8),(sg*1.2,H/2+.3,.8),.35,9); flags((sg*5.3,H/2-3.4,.4),(sg*2.4,H/2+.3,.4),.35,6,.55); stringl((sg*5.3,H/2-5.0,.7),(sg*3.3,H/2+.3,.7),.12,9,.08)
                for x,y,s,i in((.5,.055,.72,0),(1.35,.045,.55,2),(.15,.145,.62,1),(.85,.125,.46,3),(.3,.235,.44,4),(.42,.32,.30,0)): X,Y=XY(x,y,r); bal(X,Y,1.3,s,(i+r)%5,rd.uniform(-.15,.15)); tube([(X,Y-1.1*s,1.2),(X+.1,Y-1.1*s-.6,1.0),(sg*5.1,Y-2.6,.9)],.014,M['g'],5)
                for x,y,s in((.7,.40,.15),(.25,.47,.12),(1.0,.21,.14)): X,Y=XY(x,y,r); star(X,Y,.6,s,M['g'],rd.random())
        else:
            if TH=='vine':
                for i,(x,y,s,a) in enumerate(((-.3,.98,1.0,.55),(-.3,.90,.95,1.0),(-.3,.80,.8,1.25),(.5,1.0,.8,1.0),(-.25,.70,.6,1.35))): X,Y=XY(x,y,r); twigs(X,Y,.2,s,a if not r else math.pi-a,i)
                for i in range(9): X,Y=XY(.1+.17*i,.985,r); lav(X,Y,.3,2.6-.14*i,(1.57+rd.uniform(-.25,.25)))
                cluster(sg*4.5,-H/2+.7,.8,1.35,17,12); cluster(sg*4.85,-H/2+2.6,.6,.85,10,8); cluster(sg*3.5,-H/2+.15,.9,.75,8,7); cluster(sg*4.95,-H/2+4.2,.5,.55,6,6); grapes(sg*3.95,-H/2+2.2,1.6,.75); grapes(sg*4.75,-H/2+4.0,1.2,.55)
            elif TH=='coast':
                for i,(x,y,s,a) in enumerate(((-.3,.98,1.0,.55),(-.3,.90,.95,1.0),(-.3,.80,.8,1.25),(-.25,.70,.6,1.35))): X,Y=XY(x,y,r); twigs(X,Y,.2,s,a if not r else math.pi-a,i,1,5)
                cluster(sg*4.5,-H/2+.7,.8,1.35,17,6); cluster(sg*4.9,-H/2+2.7,.6,.85,10,5); cluster(sg*3.5,-H/2+.15,.9,.75,8,4)
                for x,y,s in((1.5,.965,.42),(.35,.915,.40),(.85,.90,.34),(.3,.80,.33),(.55,.845,.28),(1.95,.985,.32),(.22,.72,.25)): X,Y=XY(x,y,r); lemonat(X,Y,1.9,s)
            elif TH=='forest':
                for i in range(26): y=1.0-abs(rd.gauss(0,.10)); X,Y=XY(-.2,y,r); a=rd.uniform(.1,1.35); put(FE[i%3],(X+sg*0,Y,.2+.02*i),rd.uniform(1.3,2.3)*(.5+.5*min(1,(y-.62)/.3)),(0,-.1,a if not r else math.pi-a))
                for x,y,s,a in((.0,.965,1.35,.6),(-.1,.90,1.2,.95),(.8,.99,1.0,.75),(-.1,.82,1.0,1.15),(-.1,.74,.75,1.25)): X,Y=XY(x,y,r); orc(X,Y,1.3,s,a if not r else math.pi-a)
                cluster(sg*4.6,-H/2+.5,1.0,1.1,14,0,(.42,.62),OR); cluster(sg*3.6,-H/2+.1,1.0,.6,6,0,(.45,.65),OR); cluster(sg*4.9,-H/2+2.1,.9,.7,8,0,(.42,.6),OR)
            else:
                Q=[]
                for i in range(900):
                    y=1.02-abs(rd.gauss(0,.13)); mx=1.9 if y>.95 else .3+1.1*max(0,(y-.70))/.30; x=rd.uniform(-.1,mx); s=rd.uniform(.36,.80)*(.5+.6*max(0,y-.6)/.4); X,Y=XY(x,y,r)
                    if y<.66 or x+s>1.95 or any(math.hypot(X-a,Y-b)<(s+c)*.74 for a,b,c in Q): continue
                    Q.append((X,Y,s)); bal(X,Y,.6+.6*rd.random(),s,None,rd.uniform(-.35,.35))
                for x,y,s in((.55,.65,.17),(.2,.60,.13),(1.35,.86,.17),(1.9,.955,.14)): X,Y=XY(x,y,r); star(X,Y,.9,s,M['g'],rd.random())
    top('frame-'+W,1000,1200,(0,H/2-6 if W=='top' else -H/2+6),10)
if W=='swag':
    if TH in('vine','coast','forest'):
        for i in range(26 if TH!='coast' else 20): t=(i+.5)/(26 if TH!='coast' else 20)*2-1; x=t*4.6; y=1.25-.5*(1-t*t)*-1*-1; twigs(x,y+rd.uniform(-.1,.2),.2+.03*(i%5),rd.uniform(.42,.62),(math.pi if x>0 else 0)*1+rd.uniform(-.7,.7)+(-.35 if x<0 else .35)*(abs(t)>.6),i)
    if TH=='vine':
        for x,s in((-4.6,1.0),(4.6,1.0),(-3.6,.72),(3.6,.72),(-2.5,.55),(2.5,.55),(-1.4,.42),(1.4,.42)): grapes(x,.75-.02*x*x,1.0,s,rd.uniform(-.08,.08))
        for sg in(-1,1): cluster(sg*4.7,1.35,1.0,.68,9,6); cluster(sg*3.0,1.1,1.0,.42,6,4)
        cluster(0,.95,1.0,.62,9,7)
    elif TH=='coast':
        for sg in(-1,1): cluster(sg*4.6,1.2,1.0,.70,9,4); cluster(sg*2.2,1.0,1.0,.42,6,3); [lemonat(sg*x,y,1.5,s) for x,y,s in((3.9,.55,.36),(3.2,.95,.30),(1.5,.7,.27),(4.95,.25,.38),(2.9,.40,.24),(.75,.95,.24))]
        cluster(0,.95,1.0,.55,8,4)
    elif TH=='forest':
        for i in range(34): x=rd.uniform(-5.2,5.2); L=(.35+1.9*(abs(x)/5.2)**2)*rd.uniform(.7,1.15); put(VN[i%3],(x,1.05,.3),L,(0,0,-1.57+rd.uniform(-.08,.08)))
        for sg in(-1,1): cluster(sg*4.7,1.3,1.1,.72,10,0,(.42,.62),OR); cluster(sg*2.5,1.1,1.1,.42,6,0,(.45,.65),OR); orc(sg*3.9,1.0,1.2,.95,-1.0 if sg<0 else math.pi+1.0); orc(sg*1.5,.95,1.2,.7,-1.1 if sg>0 else math.pi+1.1)
        cluster(0,1.0,1.1,.5,8,0,(.42,.62),OR)
    else: # ชายผ้าใบริ้วขอบโค้ง มีหลอดไฟ
        n=16
        for i in range(n):
            u,v=np.meshgrid(np.linspace(0,1,13),np.linspace(0,1,24)); x=-5.4+(i+u)*10.8/n; y=2.6-v*(1.75+.42*np.sin(u*math.pi)); grid('aw',x,y,.35*np.sin(v*2.2)+.05*np.sin(u*math.pi),[M['red'],M['cream']][i%2]).modifiers.new('s','SOLIDIFY').thickness=.03
        R_.bulbs([(-5.4+10.8*i/n,.82,.7) for i in range(n+1)],'b',.10,EB); tube([(-5.5,2.05,.42),(5.5,2.05,.42)],.05,M['g'],8); 
        for i in range(9): star(-4.6+1.15*i,1.45,.45,.16,M['g'],.0)
        flags((-5.3,.9,.2),(0,.9,.2),.32,8,.46); flags((0,.9,.2),(5.3,.9,.2),.32,8,.46)
        for sg in(-1,1): [bal(sg*x,y,1.4,s,i) for x,y,s,i in((4.7,.1,.55,0),(4.1,.55,.42,2),(5.1,.9,.45,1))]
    top('swag',1300,728,(0,-.35),10.4,40)
if W=='spray':
    if TH=='fair':
        for x,y,s,i in((-1.1,.3,.95,0),(.2,.7,.85,2),(-.5,-.7,.75,1),(.9,-.3,.62,3),(-1.7,-.7,.6,4)): bal(x,y,1+.2*i,s,i,rd.uniform(-.2,.2)); tube([(x,y-1.1*s,.9),(x*.5-.1,-1.7,.8),(-.2,-2.6,.8)],.016,M['g'],5)
        e=bow(satinm('rb','#fff0d8',.3),s=.34); e.location=(-.2,-2.2,1.6)
    else:
        for i in range(8): twigs(-.6,-.5,.3,.95 if TH!='forest' else 1.2,.2+i*.85,i)
        cluster(-.8,-.5,.8,1.45,18,8,fl=OR+[FL[4]] if TH=='forest' else None)
        if TH=='vine': grapes(.9,.2,1.4,.85,.3); grapes(.6,-1.2,1.4,.7,.6)
        if TH=='coast': [lemonat(*p) for p in((1.0,.3,1.6,.45),(.7,-1.3,1.6,.42),(-1.9,.9,1.6,.40))]
        if TH=='forest': orc(-.3,-.2,1.6,1.4,.5); orc(-.6,-.8,1.6,1.3,-.5)
    top('spray',560,560,(0,0),6.2)
if W=='petals':
    for i in range(6):
        x=-5+2*i; u=np.linspace(-1,1,21); v=np.linspace(0,1,21); U,Vv=np.meshgrid(u,v)
        if TH=='fair': # กระดาษสี: แถบ วงกลม ดาว
            if i%3==0: grid('p',U*.32,(Vv-.5)*1.5,.3*np.sin(Vv*5+i),M[('red','teal')[i//3]],False).modifiers.new('s','SOLIDIFY').thickness=.02
            elif i%3==1: turned(x,0,0,[(0,0),(.55,0),(.55,.05),(0,.05)],M[('gold','pink')[i//3]],32); continue
            else: star(x,0,0,.7,M[('cream','gold')[i//3]],.3*i); continue
        else:
            w_=np.sin(np.pi*np.clip(Vv*.80+.17,0,1))**.55; c=dict(vine=('#f3dcbc','#d98a5a','#fff2dc','#b0505a'),coast=('#ffffff','#a9c6ee','#f4f8ff','#7fa6dd'),forest=('#f7c5dc','#fff4f8','#e59abf','#ffffff'))[TH]
            if i in(4,5) and TH!='coast' or (TH=='coast' and i==5): S=Soup(); S.leaf(np.array([-.7,0,0]),(1,.1,0),(0,0,1),(OLIVE if TH=='vine' else LEMON if TH=='coast' else BROAD)[i%3],1.5); o=S.done(M['olive'] if TH=='vine' else M['lf2'] if TH=='coast' else M['leaf2']); o.location=(x,0,0); o.rotation_euler=(0,0,.5); continue
            grid('p',U*.62*w_,(Vv-.5)*1.4-.10*np.abs(U)**2*(Vv>.8),.30*U*U*w_+.25*(Vv-.5)**2*(1+i%2),mat('p%d'%i,lin(c[i%4]),.5,sss=.2))
        o=bpy.context.collection.objects[-1]; o.location=(x,0,.2); o.rotation_euler=(rd.uniform(-.3,.3),rd.uniform(-.3,.3),rd.uniform(0,3))
    top('petals',720,120,(0,0),12)
# ---------- ซองและแผ่นหน้า ----------
def foilm(c='#e2b462',r=.24): return goldm('fo',c,r)
def foil_garden(m,x0,y0,s,a0,n,z=.06,seed=0,sp=1.2):
    """ลายพฤกษาปั๊มฟอยล์ แผ่จากมุม"""
    S=Soup(); r=random.Random(seed)
    for i in range(n): a=a0+(i/(n-1)-.5)*sp if n>1 else a0; twig(S,np.array([x0,y0,0.]),s*r.uniform(.75,1.05),11,(math.cos(a),math.sin(a),0),r,OLIVE if i%2 else BROAD,.30*s/3,.020,.5*(-1)**i,1,True,.75,0)
    o=S.done(m); o.scale.z=.35; o.location.z=z+.03; return o
if W in('gback','gfront'):
    EW,EH=4.4,5.7; pt=lambda k,h:[(-EW*k,EH),(EW*k,EH),(EW*k*.10,EH+h*.985),(0,EH+h),(-EW*k*.10,EH+h*.985)]; rn=lambda k,h,n=48:[(EW*k*math.cos(math.pi*i/n),EH+h*math.sin(math.pi*i/n)) for i in range(n+1)]
    A1=dict(vine=paper('e1','#1c1917',.75,.4,20),coast=paper('e1','#2f63b2',.7,.35,20),forest=paper('e1','#2f4a35',.75,.4,20),fair=paper('e1','#d8473f',.7,.3,20))[TH]; ED=M.get('g') or foilm(dict(vine='#d9a85c',coast='#f2f4f8',forest='#d8c27a')[TH]) if TH!='coast' else mat('ed',lin('#ffffff'),.4)
    LI=dict(vine=paper('li','#ecd9ba',.8,.2),forest=paper('li','#e6ecd8',.8,.2),fair=paper('li','#2b2768',.8,.2)).get(TH) or C_.tilemat('out/b/azfloor.png')
    if W=='gback':
        T=pt if TH in('vine','forest') else rn; poly([(-EW,0),(EW,0),(EW,EH),(-EW,EH)],.02,A1); poly(T(1,4.2),.03,A1)
        def lined(P,z,m): o=poly(P,z,m,.01); uv=o.data.uv_layers.new(name='UVMap'); [setattr(uv.data[l.index],'uv',(o.data.vertices[l.vertex_index].co.x/2.6,o.data.vertices[l.vertex_index].co.y/2.6)) for l in o.data.loops]; return o
        I=T(.93,3.85); lined(I,.09,LI); lined([(-EW+.14,.1),(EW-.14,.1),(EW-.14,EH),(-EW+.14,EH)],.075,LI); tube([(x,y,.12) for x,y in I+[I[0]]],.04,ED,8)
        if TH=='vine': foil_garden(foilm('#c98f45',.35),0,EH+.3,3.0,1.57,5,.12,3,1.9)
        if TH=='forest': [put(FE[i%3],(0,EH+.3,.14),2.6-abs(i-3)*.12,(0,0,1.57+(i-3)*.33)) for i in range(7)]
        if TH=='fair': [star(rd.uniform(-3.4,3.4),EH+rd.uniform(.3,2.2),.12,rd.uniform(.08,.2),M['g'],rd.random()) for i in range(22)]
        BOX=(-5,5,-.9,11)
    else:
        dp=[(EW*math.cos(math.pi*i/40),EH-2.7*math.sin(math.pi*i/40)) for i in range(1,40)] if TH in('coast','fair') else [(EW*.10,EH-2.85),(0,EH-2.9),(-EW*.10,EH-2.85)]; P=[(-EW,0),(EW,0),(EW,EH)]+dp+[(-EW,EH)]
        if TH=='fair': # หน้าซองริ้วละครสัตว์
            poly(P,.30,M['cream']); 
            for i in range(-6,7,2): x0,x1=i*.68-.34,i*.68+.34; f=lambda x:EH-2.7*math.sqrt(max(0,1-(x/EW)**2)); xs=np.linspace(x0,x1,9); poly([(x0,0.01),(x1,.01)]+[(x,f(x)-.02) for x in xs[::-1]],.345,A1,.02)
        else: poly(P,.32,A1)
        E=[(x,y-.13) for x,y in P[2:]]; E[0]=(EW-.05,EH-.1); E[-1]=(-EW+.05,EH-.1); tube([(x,y,.42) for x,y in E],.045,ED,8)
        if TH=='vine': gm_=foilm('#d9a85c'); [foil_garden(gm_,sg*4.3,.1,3.4,1.57+sg*.62,5,.42,i+2,1.25) for i,sg in enumerate((-1,1))]
        if TH=='coast': [twigs(sg*4.3,.3,.6,1.05,1.0 if sg<0 else math.pi-1.0,i,2,6) for i,sg in enumerate((-1,1))]
        if TH in('coast','vine'): [cluster(sg*3.6,.35,1.0,1.05,13,8) for sg in(-1,1)]; [cluster(sg*4.4,1.9,.9,.6,7,5) for sg in(-1,1)]; [cluster(sg*1.9,.0,1.,.5,6,4) for sg in(-1,1)]
        if TH=='vine': grapes(-2.6,1.3,1.8,.7,.3); grapes(2.6,1.3,1.8,.7,-.3)
        if TH=='coast': [lemonat(sg*x,y,2.0,s) for sg in(-1,1) for x,y,s in((2.55,.75,.36),(4.1,2.7,.32),(1.3,.05,.27))]
        if TH=='forest':
            for sg in(-1,1): [put(FE[i%3],(sg*4.3,.1,.5+.05*i),rd.uniform(2,3.1),(0,-.08,(.15+i*.2) if sg<0 else math.pi-.15-i*.2)) for i in range(8)]; cluster(sg*3.7,.5,1.2,1.0,14,0,(.42,.62),OR); orc(sg*3.6,1.0,1.5,1.3,1.0 if sg<0 else math.pi-1.0); cluster(sg*2.2,.05,1.2,.5,6,0,(.45,.65),OR)
        if TH=='fair': [bal(sg*x,y,1.4,s,i) for sg in(-1,1) for x,y,s,i in((4.1,.5,.8,0),(3.1,.2,.62,2),(4.4,1.9,.58,1),(3.4,1.35,.5,3),(2.3,.0,.42,4))]
        if TH=='fair': star(0,EH-2.75,.5,.95,M['g'],0); star(0,EH-2.75,.66,.62,M['red'],0)
        else: # ตราครั่ง
            wx=dict(vine=goldm('sl','#b5783c',.34),coast=mat('sl',lin('#f2c02e'),.3,Coat_Weight=.6),forest=mat('sl',lin('#c9a35a'),.32,Coat_Weight=.5,Metallic=.5))[TH]; seal(0,EH-2.85,.42,.80,wx) if 0 else None
            n=90; R_a=[.80*(1+.05*math.sin(5*a)+.035*math.sin(9*a+1)) for a in np.linspace(0,6.2832,n,endpoint=False)]; pr=((1,.0),(1.0,.12),(.93,.19),(.80,.18),(.74,.11),(.70,.10),(.001,.10)); Vv=[(math.cos(a)*r*f,EH-2.85+math.sin(a)*r*f,.42+h) for f,h in pr for a,r in zip(np.linspace(0,6.2832,n,endpoint=False),R_a)]; o=mesh('wx',np.array(Vv),np.array([(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(6) for i in range(n)]),np.full(6*n,4)); o.data.materials.append(wx); S=Soup(); [twig(S,np.array([0,EH-3.2,.54]),.62,7,(math.sin(a),math.cos(a),0),rd,OLIVE,.22,.014,.3*a,0,True,.8,0) for a in(-.5,0,.5)]; S.done(wx)
        BOX=(-5.2,5.2,-.9,6.6)
    x0,x1,y0,y1=BOX; top(W,(x1-x0)*100,(y1-y0)*100,((x0+x1)/2,(y0+y1)/2),x1-x0,40)
# ---------- หน้าซองเต็มจอ แยกสองชั้นให้พลิกได้ ----------
if W in('envb','envf') and TH in('vine','forest'):
    HH=H/2; yv=-.6; bk=paper('bk1','#1a1715',.72,.45,16) if TH=='vine' else paper('bk1','#2f4a35',.75,.4,16); G=foilm('#dcab5e',.25)
    if W=='envb':
        poly([(-5.6,-HH-1),(5.6,-HH-1),(5.6,HH+1),(-5.6,HH+1)],-.2,bk); [foil_garden(G,sg*5.1,-HH-.2,5.6,1.57+sg*.55,6,.0,i+7,1.15) for i,sg in enumerate((-1,1))]; foil_garden(G,0,-HH-.3,4.2,1.57,5,.0,21,1.7)
        tube([(-4.6,-HH+.5,.02),(-4.6,HH,.02)],.018,G,5); tube([(4.6,-HH+.5,.02),(4.6,HH,.02)],.018,G,5)
    else:
        P=[(-5.6,HH+1),(-5.6,3.4),(-.5,yv+.12),(0,yv),(.5,yv+.12),(5.6,3.4),(5.6,HH+1)]; poly(P,.4,bk,.06); tube([(x,y+.18,.49) for x,y in P[1:-1]],.03,G,7); [foil_garden(G,sg*5.2,HH+.2,5.2,-1.57-sg*.5,6,.5,i+13,1.0) for i,sg in enumerate((-1,1))]
        wx=goldm('sl','#a8743c',.36); n=120; y0=yv+.25; Rr=[1.02*(1+.045*math.sin(5*a)+.03*math.sin(9*a+1)) for a in np.linspace(0,6.2832,n,endpoint=False)]; pr=((1,.0),(1.0,.16),(.93,.25),(.80,.24),(.75,.15),(.70,.14),(.001,.14)); Vv=[(math.cos(a)*r*f,y0+math.sin(a)*r*f,.5+h) for f,h in pr for a,r in zip(np.linspace(0,6.2832,n,endpoint=False),Rr)]; o=mesh('wx',np.array(Vv),np.array([(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(6) for i in range(n)]),np.full(6*n,4)); o.data.materials.append(wx); S=Soup(); [twig(S,np.array([0,y0-.5,.67]),.92,8,(math.sin(a),math.cos(a),0),rd,OLIVE,.28,.018,.3*a,0,True,.8,0) for a in(-.55,0,.55)]; S.done(wx)
    top(W,1080,2340,(0,0),10,40)
if W=='envb' and TH=='coast': # ผนังกระเบื้องคราม
    tl=C_.tilemat('out/b/azfloor.png'); N=6; s=10/N; k=int(H/s)+2
    for j in range(k):
        for i in range(N):
            x,y=-5+i*s,H/2-(j+1)*s; o=bx(-s/2+.03,s/2-.03,-s/2+.03,s/2-.03,0,.16+rd.uniform(-.015,.015),M['wh'],.03); o.location=(x+s/2,y+s/2,0); X=np.array([[-s/2+.05,s/2-.05]]*2); Y=np.array([[-s/2+.05]*2,[s/2-.05]*2]); g=grid('t',X,Y,X*0+.182,tl); g.location=(x+s/2,y+s/2,0); g.rotation_euler=(rd.uniform(-.006,.006),rd.uniform(-.006,.006),0)
    poly([(-6,-12),(6,-12),(6,12),(-6,12)],-.1,mat('gt',lin('#e8e2d4'),.9)); top(W,1080,2340,(0,0),10,40)
if W=='envf' and TH=='coast': # พวงเลมอนมุมบนกับป้ายเคลือบขาวกลางผนัง
    for r in(0,1): [twigs(XY(x,y,r)[0],XY(x,y,r)[1],1.2+.1*i,s,a if not r else math.pi-a,i,3,6) for i,(x,y,s,a) in enumerate(((-.3,.0,1.5,-.5),(-.3,.05,1.4,-.9),(.6,-.01,1.2,-1.),(-.3,.12,1.1,-1.2),(-.2,.98,1.3,.6),(-.2,.92,1.1,1.0),(.8,1.0,1.0,.9)))]
    O=[(3.35*math.cos(a)*(1-.10*math.cos(4*a)),2.2*math.sin(a)*(1-.10*math.cos(4*a))) for a in np.linspace(0,6.2832,120,endpoint=False)]; O=[(x,y+.9) for x,y in O]
    top(W,1080,2340,(0,0),10,40)
if W.startswith('leaf') and TH=='forest': # ม่านใบไม้สี่ชั้น leaf0..3 ครึ่งซ้าย
    k=int(W[4]); r_=random.Random(40+k); ex=(.35,.0,-.25,-.5)[k]
    for i in range((70,60,46,30)[k]):
        y=r_.uniform(-H/2-1,H/2+1); x=r_.uniform(-5.6,(1.3,.6,-.6,-1.9)[k]); a=r_.uniform(-.9,.9)+(.4 if y<0 else -.4); s=(1.0,1.15,1.35,1.7)[k]*r_.uniform(.8,1.3)
        if i%3==0: put(FE[i%3],(x-1.5*s,y,.3*(i%5)),2.2*s,(0,-.1,a))
        else: put(BT[i%3],(x-1.2*s,y,.3*(i%5)),1.25*s,(0,-.1,a))
    for i in range((5,8,9,7)[k]): orc(r_.uniform(-5,(.2,-.4,-1.6,-3)[k]),r_.uniform(-10,10),2.2,1.3*(1+.2*k),r_.uniform(-.8,.8))
    top(W,760,1387,(0,0),10*760/640,26,EXP+ex-.0)
# ---------- ภาพสถานที่ ----------
def rooft(x0,x1,y0,y1,z,p,m,n=None):
    """หลังคากระเบื้องกาบ จั่วขนานแกน x"""
    c=(y0+y1)/2; e=.14; n=n or int((x1-x0)/.13)
    for sy,yy in((-1,y0-e),(1,y1+e)):
        for i in range(n):
            x=x0-e+(x1-x0+2*e)*(i+.5)/n; P=[(x,yy+(c-yy)*t,z-.05+(p+.05)*t) for t in np.linspace(0,1,12)]; tube(P,[(.075+.012*((k*3)%4)/3) for k in range(12)],rd.choice(m),8)
    tube([(x0-e-.02,c,z+p+.03),(x1+e+.02,c,z+p+.03)],.085,m[0],10); o=mesh('gb',np.array([(x0,y0,z-.05),(x0,y1,z-.05),(x0,c,z+p-.03),(x1,y0,z-.05),(x1,y1,z-.05),(x1,c,z+p-.03)]),np.array([0,1,2,3,4,5]),np.array([3,3]),smooth=False); return o
def fl_front(x,y,z,r,n=12,lf=10,fl=None):
    """ช่อหันหน้าหากล้อง (แกน -y)"""
    for i in range(lf): a=i/lf*6.28; o=put(rd.choice(LF),(x+math.cos(a)*r*.45,y,z+math.sin(a)*r*.45),r*rd.uniform(.4,.6)); o.rotation_euler=Vector((math.cos(a),-.35,math.sin(a))).to_track_quat('X','Z').to_euler()
    for i in range(n): k=(i/n)**.55; a=i*2.39996; s=r*rd.uniform(.34,.6)*(1.2-.45*k); v=Vector((math.cos(a)*k,-.3*(1-k),math.sin(a)*k)); orient(put(rd.choice(fl or FL),Vector((x,y-.1,z))+v*r*.8,s),Vector((0,-1,0))+v*.75)
def shot(ex=0,z=2.0,wd=9.2,h=3.2): setup(int(1000*q),int(980*q),sm(48),exposure=ex,look=LK); cam((0,-26,h),(0,0,z),lens=36*26/wd); render(OUT+'barn.png')
if W=='barn':
    if TH=='vine': # บ้านหินทัสกันกลางไร่
        st,mo=M['st'],M['mort']; rm=[fmat('rm%d'%i,a,900,999,'#ffffff',1,b,sc=3) for i,(a,b) in enumerate((('#a85a3a','#c97a52'),('#b86a45','#d89068'),('#94492f','#b8653f')))]; dw=paper('dw','#6b4a32',.6,.5,20); sh=paper('sh','#5f7a5c',.6,.3); gl=mat('gls',lin('#ffd79a'),.3); gl.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.66,.30,1); gl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.6
        stones(st,-2.9,1.5,0,2.7,-1.0,rd,.26,.4,mo); bx(-2.9,1.5,-.65,1,0,2.72,mo,0); rooft(-2.9,1.5,-1.0,1.1,2.7,.85,rm); stones(st,1.5,3.6,0,1.9,-.7,rd,.26,.4,mo); bx(1.5,3.6,-.4,1,0,1.9,mo,0); rooft(1.5,3.6,-.7,1,1.9,.6,rm)
        stones(st,-3.9,-2.55,0,4.1,-1.25,rd,.26,.4,mo); bx(-3.9,-2.55,-.9,.2,0,4.1,mo,0); rooft(-3.95,-2.5,-1.25,.2,4.1,.5,rm)
        def win(x,z,w,h,y,sht=True):
            bx(x-w-.07,x+w+.07,y-.06,y+.05,z-.10,z,st[2],.02); bx(x-w-.05,x+w+.05,y-.05,y+.05,z+h,z+h+.12,st[2],.02); bx(x-w,x+w,y-.03,y+.05,z,z+h,gl,.0); bx(x-.015,x+.015,y-.045,y,z,z+h,dw,0); bx(x-w,x+w,y-.045,y,z+h*.5-.015,z+h*.5+.015,dw,0)
            if sht: [bx(x+sg*(w+.03)+(0 if sg>0 else -w*.9),x+sg*(w+.03)+(w*.9 if sg>0 else 0),y-.08,y-.02,z,z+h,sh,.01) for sg in(-1,1)]
        for x in(-1.9,-.65,.6): win(x,1.65,.20,.62,-1.02)
        win(-3.22,2.9,.18,.6,-1.27,False); win(-3.22,1.5,.18,.6,-1.27,False); win(2.55,.75,.26,.62,-.72); win(-1.9,.55,.2,.6,-1.02); 
        A=[(-.46*math.cos(a),1.15+.46*math.sin(a)) for a in np.linspace(0,math.pi,20)]; P=[(-.62-.46,0)]; dr=A_.plate([(-.46,0)]+A+[(.46,0)],[],dw,.05,.01); dr.rotation_euler=(math.pi/2,0,0); dr.location=(-.05,-1.05,0) if 1 else 0; 
        for i in range(13): a=math.pi*i/12; o=bx(-.09,.09,-.1,.06,-.13,.13,rd.choice(st),.02); o.location=(-.05-.58*math.cos(a),-1.05,1.15+.58*math.sin(a)); o.rotation_euler=(0,-(a-math.pi/2)*-1,0)
        # ซุ้มเถาองุ่นหน้าบ้านและพวง
        for x in(1.75,3.5): tube([(x,-2.0,0),(x,-2.0,1.75)],.06,dw,8)
        for k in range(9): tube([(1.55+k*.25,-2.2,1.80),(1.55+k*.25,-.7,1.95)],.03,dw,6)
        tube([(1.5,-2.05,1.76),(3.75,-2.05,1.76)],.05,dw,8); [put(GLF,(rd.uniform(1.5,3.75),rd.uniform(-2.3,-1),1.95+rd.uniform(-.05,.15)),rd.uniform(.25,.40),(rd.uniform(.4,1.3),0,rd.uniform(0,6))) for i in range(80)]
        for i in range(7): e=grapes(1.7+.3*i,-2.12,1.66,.34); e.rotation_euler=(math.pi/2,0,0)
        cp=[cypress3(M['cyp'],i,1400) for i in range(2)]; [put(cp[i%2],(x,y,-.05),h,(0,0,i)) for i,(x,y,h) in enumerate(((-4.6,.6,5.2),(4.25,.6,4.6),(-5.2,1.2,3.8),(4.9,1.2,3.4)))]
        for sg,x in((-1,-1.2),(1,1.05)): N_.urn(M,x,-1.7,0,.7,rd); fl_front(x,-1.75,.82,.42,14,10)
        for x,z,r in((-3.6,.35,.75),(-2.5,.22,.55),(3.7,.3,.65),(2.7,.2,.5)): fl_front(x,-2.5,z,r,15,12)
        for i in range(120): x=rd.choice((-1,1))*rd.uniform(1.6,4.6); N_.lavender(M,x,rd.uniform(-3.0,-2.3),-.1,rd.uniform(.4,.7),rd)
        el=[(5.0*math.cos(a),-1.2+2.5*math.sin(a)) for a in np.linspace(0,6.2832,80,endpoint=False)]; poly(el,-.12,paper('gr','#cdb189',.9,.6,20),.1)
        world((1,.84,.70),.5); area((-9,-10,8),(0,0,2),2.6,2100,(1,.80,.56)); area((8,-6,5),(0,0,2),5,420,(1,.86,.78)); shot(.0,2.0,10.6,3.4)
    if TH=='coast': # โบสถ์ขาวโดมครามริมผา
        w=M['wh']; bl=C_.f_dome(M); wall=paper('wl','#fffdf8',.8,.5,8); bx(-2.6,2.6,-1,2,0,2.3,wall,.08); bx(-2.72,2.72,-1.12,2,2.3,2.45,w,.04); turned(0,.4,2.45,[(1.45,0),(1.45,.55),(1.55,.6),(1.55,.7)],wall,48); turned(0,.4,3.15,[(1.42*math.cos(t),1.42*math.sin(t)) for t in np.linspace(0,1.55,18)]+[(0,1.42)],mat('dmb',lin('#2a69b4'),.28,Coat_Weight=.6),64); turned(0,.4,4.55,[(.12,0),(.10,.06),(.04,.10),(.11,.20),(.11,.27),(.03,.36),(0,.52)],w,24)
        dw=mat('dr',lin('#2a69b4'),.4,Coat_Weight=.3); A=[(.55*math.cos(a),1.25+.55*math.sin(a)) for a in np.linspace(math.pi,0,24)]; d=A_.plate([(-.55,0)]+A+[(.55,0)],[],dw,.05,.01); d.rotation_euler=(math.pi/2,0,0); d.location=(0,-1.05,0); tube([(x*1.12,-1.08,z*1.04) for x,z in [(-.55,0)]+A+[(.55,0)]],.07,w,8); tube([(0,-1.12,0),(0,-1.12,1.78)],.015,w,5)
        for sg in(-1,1): bx(sg*1.65-.26,sg*1.65+.26,-1.06,-.95,1.0,1.75,dw,.02); bx(sg*1.65-.34,sg*1.65+.34,-1.1,-.98,.92,1.0,w,.02); bx(sg*1.65-.012,sg*1.65+.012,-1.09,-1.04,1.0,1.75,w,0)
        # หอระฆังสามช่อง
        bx(2.7,3.9,-.7,.3,0,2.9,wall,.06); bx(2.62,3.98,-.78,.38,2.9,3.0,w,.03); [bx(x,x+.2,-.6,.2,3.0,3.8,wall,.04) for x in(2.7,3.7)]; bx(2.7,3.9,-.6,.2,3.8,4.0,wall,.05); turned(3.3,-.2,3.35,[(0,.42),(.05,.40),(.12,.30),(.16,.10),(.24,0),(.20,0)],goldm('bell','#e0b050'),24); turned(3.3,-.2,4.0,[(.5,0),(.48,.15),(.36,.36),(.15,.5),(0,.53)],mat('dmc',lin('#2a69b4'),.28,Coat_Weight=.6),40)
        for k,(y,wd) in enumerate(((-1.5,2.2),(-1.9,2.6),(-2.3,3.0))): bx(-wd/2,wd/2,y,-1,-.16*(k+1),-.16*k,w,.03)
        el=[(4.9*math.cos(a),-.8+2.6*math.sin(a)) for a in np.linspace(0,6.2832,80,endpoint=False)]; poly(el,-.62,paper('gr','#efe6d6',.9,.5,16),.16)
        for sg in(-1,1):
            tp=C_.tilep(M); turned(sg*1.75,-2.0,-.45,[(0,0),(.27,0),(.29,.05),(.36,.32),(.42,.56),(.40,.70),(.45,.75),(.45,.81)],tp,40); 
            for i in range(20): a=i*2.4; e=C_.lemonbranch(K,rd,i,1,2,.30); d=Vector((math.cos(a),math.sin(a)*.9-.2,rd.uniform(-.1,1.1))).normalized(); e.location=(sg*1.75,-2.0,1.0+.4*rd.random()); e.scale=(.42,)*3; e.rotation_euler=d.to_track_quat('X','Z').to_euler()
            tube([(sg*1.75,-2,.3),(sg*1.75,-2,1.2)],.05,M['bark'],8)
        bg=[mk(('#a8246a','#e0529a','#ffb6d8'),6),mk(('#b83a78','#ee7ab4','#ffd0e6'),7)] # เฟื่องฟ้า
        for i in range(120): t=rd.random(); x=-2.6+rd.gauss(0,.28)+.9*max(0,t-.55); z=.1+2.5*t; orient(put(rd.choice(bg),(x,-1.25-rd.random()*.2,z),rd.uniform(.12,.22)),(rd.uniform(-.6,.4),-1,rd.uniform(-.3,.6))); (i%2) and put(rd.choice(LF),(x,-1.1,z),.2,(rd.uniform(0,3),0,rd.uniform(0,6)))
        for x,z,r in((-3.5,-.2,.7),(3.4,-.2,.75),(-4.2,.1,.55),(4.2,.1,.5)): fl_front(x,-2.4,z,r,14,6)
        for i,(x,z,s) in enumerate(((-3.0,-.35,.22),(-3.9,-.4,.2),(2.7,-.4,.22),(3.9,-.45,.2))): lemonat(x,-3.0,z,s)
        world((.86,.93,1),.7); area((-9,-10,10),(0,0,2),2.2,2300,(1,.95,.84)); area((8,-6,5),(0,0,2),5,420,(.86,.92,1)); shot(-.05,2.05,9.6,2.8)
    if TH=='forest': # เรือนกระจกกลางป่า ไฟอุ่นข้างใน
        f=mat('fr',lin('#f4f1e4'),.4,Coat_Weight=.3); gls=bpy.data.materials.new('gs'); gls.use_nodes=True; p=gls.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.86,.96,.90,1); p.inputs['Roughness'].default_value=.05; p.inputs['Alpha'].default_value=.16; W2,D2,h1,h2=2.5,1.7,2.1,3.7
        for sy in(-1,1):
            for i in range(9): x=-W2+2*W2*i/8; tube([(x,sy*D2,.35),(x,sy*D2,h1)],.03 if i%4 else .055,f,6); tube([(x,sy*D2,h1),(x,sy*D2*.45,h1+(h2-h1)*.72),(x,0,h2)],.025 if i%4 else .045,f,6)
            [tube([(-W2,sy*D2,z),(W2,sy*D2,z)],w,f,6) for z,w in((.35,.05),(1.2,.025),(h1,.05))]; tube([(-W2,sy*D2*.45,h1+(h2-h1)*.72),(W2,sy*D2*.45,h1+(h2-h1)*.72)],.03,f,6); bx(-W2,W2,sy*D2-.06,sy*D2+.06,0,.35,M['bark'],.02); bx(-W2,W2,sy*D2-.005,sy*D2+.005,.35,h1,gls,0)
        tube([(-W2,0,h2),(W2,0,h2)],.05,f,8); [turned(x,0,h2,[(.05,0),(.09,.08),(.03,.16),(.05,.24),(0,.5)],f,16) for x in(-W2,0,W2)]
        # มุขหน้าโค้ง
        A=[(.62*math.cos(a),1.7+.62*math.sin(a)) for a in np.linspace(math.pi,0,24)]; tube([(x,-D2-.12,z) for x,z in [(-.62,0)]+A+[(.62,0)]],.07,f,8); tube([(-.85,-D2-.1,0),(-.85,-D2-.1,h1+.2),(0,-D2-.1,h1+1.0),(.85,-D2-.1,h1+.2),(.85,-D2-.1,0)],.06,f,8); [tube([(x,-D2-.14,.1),(x,-D2-.14,2.2)],.02,f,5) for x in(-.31,0,.31)]; tube([(-.6,-D2-.14,.9),(.6,-D2-.14,.9)],.025,f,5)
        b=[blob(M['leaf'],i,150,(.12,.20)) for i in range(2)]+[blob(M['leaf2'],4,150,(.12,.20))]; fe=[F_.fern(M['fern'],i) for i in range(3)]; [put(rd.choice(b),(rd.uniform(-2.2,2.2),rd.uniform(-1.2,1.2),.4+rd.random()*.9),rd.uniform(.35,.6),(0,0,i)) for i in range(20)]; eb=R_.em('b','#ffd79a',10); [R_.bulbs([(-2.4+4.8*t,y,2.55-.5*4*t*(1-t)*.6) for t in np.linspace(0,1,15)],'b',.05,eb) for y in(-1.1,0,1.1)]; [R_.lamp('b',x,0,1.9,45,(1,.72,.40),.3) for x in(-1.5,0,1.5)]
        for i in range(90): x=rd.choice((-1,1))*rd.uniform(1.0,4.5); y=rd.uniform(-3.0,-1.9) if abs(x)<3 else rd.uniform(-3,1); (put(rd.choice(fe),(x,y,-.05),rd.uniform(.6,1.1),(0,0,i)) if i%2 else put(rd.choice(b),(x,y+.3,.12),rd.uniform(.4,.75),(0,0,i)))
        for sg in(-1,1): fl_front(sg*1.25,-2.6,.35,.5,16,0,OR); fl_front(sg*2.7,-3.1,.25,.55,16,0,OR); fl_front(sg*3.8,-3.0,.4,.45,12,0,OR)
        for sg in(-1,1): [put(VN[i%3],(sg*(.7+.03*i),-D2-.25,h1+.45-.05*i),rd.uniform(.8,1.7),(0,1.57,0)) for i in range(7)]; fl_front(sg*.6,-D2-.3,h1+.25,.32,10,0,OR)
        fl_front(0,-D2-.3,h1+.85,.3,9,0,OR); el=[(5.0*math.cos(a),-.6+3.0*math.sin(a)) for a in np.linspace(0,6.2832,80,endpoint=False)]; poly(el,-.12,M['moss'],.1); [bx(-.55+.02*k,.55-.02*k,-2.3-.42*k-.36,-2.3-.42*k,-.04,.03,M['rock'],.03) for k in range(4)]
        for i,(x,y,h) in enumerate(((-4.2,1.6,5.4),(4.3,1.7,5.0))): F_.trunk(M['bark'],x,y,-.2,h,.22,rd); [put(rd.choice(b),(x+rd.gauss(0,.8),y+rd.gauss(0,.5),h*.85+rd.gauss(0,.6)),rd.uniform(.7,1.1),(rd.random()*6,0,i)) for i in range(22)]
        world((.86,.96,.88),.5); area((-8,-10,10),(0,0,2),2.4,1700,(1,.97,.84)); area((8,-5,5),(0,0,2),5,420,(.84,1,.90)); shot(.0,2.15,10.4,3.6)
    if TH=='fair':
        E=R_.em('b','#ffd08a',7); R_.carousel(M,E,0,0,1.,'b',10,.15); [R_.lamp('b',2.0*math.cos(a),2.0*math.sin(a),2.6,60) for a in np.linspace(0,6.2832,8)]; [R_.lamp('b',x,-3.6,2.7,55) for x in(-1.8,0,1.8)]
        for sg in(-1,1):
            for x,y,z,s,i in((3.6,-3.2,.6,.42,0),(4.2,-2.9,1.05,.38,2),(3.2,-3.5,.3,.32,1),(4.5,-3.2,.45,.34,3),(3.75,-3.0,1.4,.33,4),(4.3,-2.8,1.8,.3,1)): R_.ball_(M,i,sg*x,y,z,s,(0,0,0),(sg*3.9,-3,-.2))
        el=[(5.1*math.cos(a),-.6+3.4*math.sin(a)) for a in np.linspace(0,6.2832,80,endpoint=False)]; poly(el,-.14,paper('gr','#7a5f8a',.7,.5,16),.12); world((1,.84,.78),.45); area((-8,-10,9),(0,0,2),2.6,1500,(1,.90,.78)); area((8,-6,5),(0,0,2),5,500,(1,.74,.62)); shot(.05,2.65,10.2,4.0)
# ---------- ของเล่นเฉพาะธีม ----------
def tiny(name,w,h,wid,s=36,ex=None,tilt=2.,cz=0): world(CC[0],.6); area((-5,-7,7),(0,0,cz),3,700,CC[1]); area((5,3,4),(0,0,cz),3,340,CC[2]); area((5,-6,-1),(0,0,cz),4,110,CC[2]); setup(int(w*q),int(h*q),sm(s),exposure=EXP if ex is None else ex,look=LK); cam((0,-30,cz+tilt),(0,0,cz),ortho=wid*max(1,h/w)); render(OUT+name+'.png')
if W=='boat': C_.boat(M,0,0,-1.55,1.); tiny('boat',520,620,3.4,cz=.1)
if W=='dolph': # โลมากระโดด หัวไปทางขวา
    m=mat('df',lin('#5f86b4'),.25,Coat_Weight=.8); m2=mat('db',lin('#e6eff8'),.3,Coat_Weight=.6); P=[]; R=[]
    for t in np.linspace(0,1,40): a=2.75-2.35*t; P.append((2.0*math.cos(a),0,2.0*math.sin(a)-1.3)); R.append(float(np.interp(t,[0,.12,.35,.6,.78,.88,.93,1],[.05,.12,.34,.44,.38,.27,.13,.05])))
    tube(P,R,m,24); tube([(x*.955-.0,-.05,z*1.0-.09) for x,z,_ in [(p[0],p[2],0) for p in P[10:36]]],[r*.86 for r in R[10:36]],m2,20)
    def fin(p,d,L,w_,y=0): S=Soup(); S.leaf(np.array(p,float),d,(0,-1,0),leafgrid(1,.42,.6,.7,.0,.0,nv=11,nu=5),L); o=S.done(m); o.modifiers.new('s','SOLIDIFY').thickness=.05; return o
    fin((.05,0,.85),(-.75,0,.9),.75,.3); fin((.75,-.30,.05),(-.35,-.5,-1),.75,.3); x,_,z=P[0]; fin((x+.1,0,z),(-.5,-.5,-.55),.72,.3); fin((x+.1,0,z),(-.65,.5,-.1),.72,.3); e=A_.sph(mat('ey',lin('#16202c'),.1),1,12); k=P[34]; put(e,(k[0]+.03,-.24,k[2]+.10),.045); tiny('dolph',520,420,4.4,tilt=1,cz=-.1)
if W=='bottle': # ขวดแก้วใส่จดหมาย
    g=mat('gls',(.82,.95,.96),.02,Transmission_Weight=1,IOR=1.3); pr=[(0,-1.5),(.50,-1.5),(.60,-1.40),(.60,.35),(.52,.68),(.26,.95),(.20,1.10),(.20,1.42),(.25,1.45),(.25,1.55),(.19,1.56)]; o=turned(0,0,0,pr,g,48); o.modifiers.new('s','SOLIDIFY').thickness=.03; turned(0,0,1.36,[(0,0),(.16,0),(.20,.36),(0,.38)],paper('ck','#c79a63',.8,.8,20),24)
    X,Y=np.meshgrid(np.linspace(0,1,50),np.linspace(-1.05,.5,20)); a=X*9.5; r=.30-.02*a/1.; grid('sc',r*np.cos(a),r*np.sin(a),Y,paper('sp','#fbeed2',.8,.4,20)); tube([(.31*math.cos(a),.31*math.sin(a),-.25) for a in np.linspace(0,6.2832,30)],.028,mat('rb',lin('#2f63b2'),.5),8); [put(A_.sph(paper('sd','#f0dcb4',.9,.6),1,8),(rd.uniform(-.45,.45),rd.uniform(-.3,.3),-1.36+rd.random()*.08),.10) for i in range(60)]
    tiny('bottle',420,800,1.75,cz=.05,ex=.35)
if W=='chime': # กระดิ่งลมสำริดเดี่ยว กับกิ่งไม้
    g=goldm('bz','#c9a45c',.30); turned(0,0,0,[(.03,.98),(.12,.96),(.26,.84),(.36,.55),(.40,.25),(.50,.03),(.52,0),(.46,-.01),(.38,.2)],g,48); tube([(.40*math.cos(a),.40*math.sin(a),.28) for a in np.linspace(0,6.2832,40)],.018,g,6); tube([(.045*math.cos(a),0,1.03+.06*math.sin(a)) for a in np.linspace(0,6.2832,20)],.016,g,6); put(A_.sph(g,1,16),(0,0,-.08),.10); tube([(0,0,.3),(0,0,-.55)],.010,g,5); X,Z=np.meshgrid(np.linspace(-.16,.16,7),np.linspace(-1.35,-.55,14)); grid('tg',X,.04*np.sin(Z*6),Z,paper('tp','#f6efdc',.8,.3)); fl_front(0,-.45,.98,.20,7,0,OR); tiny('bell',300,640,1.25,cz=-.15)
if W=='bfly': # ผีเสื้อ ปีกกางบน ปีกเดียวใช้พลิกในหน้าเว็บ
    mm=petalmat('bw','#2a5a7a','#7cc0c8','#e8fbf4'); S=Soup()
    for a,L,w_ in((.85,1.35,.62),(-.55,1.0,.62)): V,C,sh=leafgrid(L,w_,.62,.62,.03,.04,nv=17,nu=13); c,s=math.cos(a),math.sin(a); S.add(V@np.array([[c,s,0],[-s,c,0],[0,0,1]]),gridfaces(*sh),1.0-.95*(V[:,0]/L)**4-.2*(np.abs(V[:,1])/w_))
    S.done(mm); dk=mat('dk',lin('#1f3138'),.5)
    for a,L in((1.15,1.2),(.85,1.33),(.55,1.15),(-.25,.85),(-.6,1.0),(-.95,.85)): tube([(0,0,.05),(L*.95*math.cos(a),L*.95*math.sin(a),.08)],[.018,.006],dk,5)
    [put(A_.sph(mat('sp',lin('#fffbe8'),.5),1,8),(x,y,.09),r) for x,y,r in((.72,1.02,.05),(.88,.86,.04),(.55,1.10,.035),(.72,-.62,.045),(.86,-.45,.035))]; top('wing',300,420,(.50,.25),1.72,36,.2)
if W=='glass': # นาฬิกาทราย ไม่มีทราย (ทรายวาดในหน้าเว็บ)
    g=mat('gls',(1,1,1),.0,Transmission_Weight=1,IOR=1.22); G=goldm('gd','#dca650',.24); pr=[(.02,-1.42),(.62,-1.40),(.78,-1.15),(.74,-.75),(.45,-.32),(.09,-.04),(.075,0),(.09,.04),(.45,.32),(.74,.75),(.78,1.15),(.62,1.40),(.02,1.42)]; o=turned(0,0,0,pr,g,64); o.modifiers.new('s','SOLIDIFY').thickness=.03; o.modifiers.new('b','SUBSURF').render_levels=1
    for z in(-1.72,1.44): turned(0,0,z,[(0,0),(.98,0),(1.02,.05),(1.02,.10),(.94,.14),(.94,.20),(.86,.28),(0,.28)],G,64)
    for a in(.6,2.54,3.74,5.68): turned(.86*math.cos(a),.86*math.sin(a),-1.45,[(.05,0),(.09,.08),(.05,.2),(.045,.6),(.09,1.2),(.12,1.45),(.09,1.7),(.045,2.3),(.05,2.7),(.09,2.82),(.05,2.9)],G,20)
    for z in(-1.45,1.42): S=Soup(); [twig(S,np.array([.92*math.cos(a),.92*math.sin(a),z]),.5,5,(-math.sin(a),math.cos(a),.0),rd,OLIVE,.2,.012,.6,0) for a in np.linspace(3.3,6.1,6)]; S.done(G)
    tiny('glass',560,860,2.3,ex=.2)
if W=='horse': R_.horse(M,0,0,0,0,1.); tiny('horse',560,680,3.1,cz=.15)
if W=='gond':
    for i in range(4): clear(); M=R_.mats(); R_.gondola(M,i); tiny(f'gond{i}',240,320,1.15,cz=-.68,tilt=5,s=28)
if W=='balls':
    for i in range(5): clear(); M=R_.mats(); R_.ball_(M,i,0,0,0,1); tiny(f'ball{i}',240,300,2.05,cz=-.03,tilt=1,s=28)
