"""ธีมวังทองยามเย็น: palt.py film <a-b|เฟรม,เฟรม> [low] · env|hero [low]
กล้องบินจากหน้าซอง ผ่านซุ้มชั้นนอก ไปหยุดหน้าซุ้มใหญ่ริมทะเลสาบ"""
import sys; W=sys.argv[1]; LOW='low' in sys.argv; AR=[a for a in sys.argv[2:] if a!='low']; sys.argv=['x','x']
from glib import *
import villat as V_
N=64; D='out/f/palace/'; EX=.02
def foil(w,z0,h,n=9,bulge=.46,k=9,ogee=.55):
    """เส้นซุ้มหยักกลีบบัว จากโคนซ้ายไปโคนขวา"""
    B=[]
    for i in range(n+1):
        s=i/n*2-1; a=(1-abs(s)); th=a*math.pi/2; x=-w*math.cos(th)**.92 if s<0 else w*math.cos(th)**.92; z=z0+h*(math.sin(th)**.95*.86+.14*a**3.2/1); B.append(np.array([x if abs(s)>1e-6 else 0,z]))
    P=[]
    for i in range(n):
        a,b=B[i],B[i+1]; m=(a+b)/2; d=b-a; L=np.linalg.norm(d); q=np.array([-d[1],d[0]])/L; mid=i==(n-1)/2
        for j in range(k):
            t=j/k
            if mid and n%2: # กลีบบนสุดแหลมแบบโอจี
                u=abs(t*2-1); P.append((a[0]+d[0]*t,a[1]+d[1]*t+L*(.30*(1-u)**.8+.34*(1-u)**3)))
            else: e=math.sin(math.pi*t); c=a+d*t+q*L*bulge*e**.8; P.append(tuple(c))
    P.append(tuple(B[-1])); return P
def plate(outer,inner,m,th=.4,bev=.03,name='pl'):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=th/2; c.bevel_depth=bev; c.bevel_resolution=2
    for P in [outer]+list(inner):
        s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
        for i,(x,y) in enumerate(P): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def sph(m,r=1,seg=14): bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2+2,radius=r); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(m); d=b.data; bpy.data.objects.remove(b); return d
def glow(c='#ffb35a',e=14,name='ge'):
    m=mat(name,lin(c),.5); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(*lin(c),1); p.inputs['Emission Strength'].default_value=e; return m
def stand(y,fn,x=0,z=0,s=1,rz=0):
    """สร้างลายบนระนาบ XY แล้วตั้งขึ้นหันหาผู้ชม"""
    old=set(bpy.data.objects); fn(); e=bpy.data.objects.new('up',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.rotation_euler=(math.pi/2,0,rz); e.location=(x,y,z); e.scale=(s,)*3; return e
def mk():
    M=dict(stone=paper('stn','#dcb083',.62,.35,7,.05),stone2=paper('st2','#b98555',.6,.35,7,.05),dark=paper('dk','#7a4a2c',.7,.3,8,.05),gold=goldm('gd','#e8b45f',.25),marble=mat('mb',lin('#f0dcc4'),.10,Coat_Weight=.8),glow=glow(),warm=glow('#ffb058',1.6,'gw'),wax=mat('wx',lin('#fff0dc'),.45,sss=.5),cry=mat('cr',lin('#fff2dc'),.05,Coat_Weight=1,Alpha=.85))
    M['pearl']=sph(mat('pr',lin('#fff2e2'),.25,Coat_Weight=.6)); M['bulb']=sph(M['glow']); M['cb']=sph(M['cry'],1,8); return M
def lantern(M,s=1.,seed=0):
    """โคมฉลุทอง แสงลอดช่อง"""
    old=set(bpy.data.objects); G=M['gold']; n=8
    for r,z in((.17,-.42),(.27,-.30),(.30,.0),(.26,.26),(.10,.44)): tube([(r*math.cos(a),r*math.sin(a),z) for a in np.linspace(0,6.2832,33)],.022,G,6)
    pr=[(.17,-.42),(.27,-.30),(.30,0),(.26,.26),(.10,.44)]
    for i in range(n): a=i/n*6.2832; tube([(r*math.cos(a),r*math.sin(a),z) for r,z in pr],.016,G,6); b=a+.39; tube([(.255*math.cos(b+.39*q),.255*math.sin(b+.39*q),-.15+.15*abs(q)*1.6) for q in np.linspace(-1,1,7)],.010,G,5)
    turned(0,0,.44,[(.11,0),(.13,.03),(.06,.10),(.03,.18),(.04,.22),(0,.26)],G,20); turned(0,0,-.60,[(0,0),(.03,.04),(.02,.09),(.09,.14),(.17,.18)],G,20)
    gm=glow('#ff9f45',1.5,'lg'); turned(0,0,-.40,[(.12,0),(.22,.12),(.25,.40),(.21,.64),(.08,.82)],gm,20); O=[o for o in bpy.data.objects if o not in old]; return join(O)
def join(O):
    """รวมเป็นเมชเดียว ใช้ซ้ำได้"""
    bpy.ops.object.select_all(action='DESELECT'); d=bpy.context.evaluated_depsgraph_get(); R=[]
    for o in O:
        if o.type not in('MESH','CURVE'): continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(d)); q=bpy.data.objects.new('j',me); q.matrix_world=o.matrix_world; bpy.context.collection.objects.link(q); R.append(q)
    for o in O: bpy.data.objects.remove(o)
    for q in R: q.select_set(True)
    bpy.context.view_layer.objects.active=R[0]; bpy.ops.object.join(); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); return me
def chandelier(M):
    old=set(bpy.data.objects); G=M['gold']; bpy.context.view_layer.update()
    turned(0,0,-.9,[(0,0),(.06,.05),(.04,.12),(.16,.24),(.20,.34),(.07,.46),(.05,.9),(.12,1.0),(.06,1.1),(.04,1.7),(.09,1.78),(.03,1.86),(.02,2.6)],G,28)
    for R,z,n in((1.12,-.15,14),(.74,.42,10),(.40,.92,7)):
        tube([(R*math.cos(a),R*math.sin(a),z-.10) for a in np.linspace(0,6.2832,60)],.022,G,6)
        for i in range(n):
            a=i/n*6.2832; c,s=math.cos(a),math.sin(a); tube([(c*R*t,s*R*t,z-.22*math.sin(math.pi*t)-.02+.10*t) for t in np.linspace(.05,1,12)],.020,G,6); turned(c*R,s*R,z+.04,[(0,0),(.07,.02),(.075,.05),(.03,.07)],G,12); turned(c*R,s*R,z+.10,[(.026,0),(.026,.20),(0,.21)],M['wax'],10); put(M['bulb'],(c*R,s*R,z+.37),.034).scale=(.028,.028,.062)
            for k in range(5): put(M['cb'],(c*R,s*R,z-.10-.075*k),.030-.003*k+.012*(k==4))
            b=(i+1)/n*6.2832
            for t in np.linspace(.1,.9,8): x=c*(1-t)+math.cos(b)*t; y=s*(1-t)+math.sin(b)*t; put(M['cb'],(R*x,R*y,z-.12-.22*4*t*(1-t)),.020)
    for i in range(16): # สายคริสตัลจากยอดลงวงใหญ่
        a=i/16*6.2832
        for t in np.linspace(.04,.96,16): r=.10+1.0*t**1.7; put(M['cb'],(r*math.cos(a),r*math.sin(a),1.35-1.42*t**.75),.017)
    return join([o for o in bpy.data.objects if o not in old])
def dome(m,x,y,z,r,gold):
    turned(x,y,z,[(r*.9,0),(r*.92,r*.12),(r*1.0,r*.35),(r*.98,r*.62),(r*.80,r*.95),(r*.45,r*1.22),(r*.14,r*1.42),(r*.06,r*1.6),(r*.09,r*1.7),(0,r*2.05)],m,36)
def palm(m,x,y,z,h,seed):
    rd=random.Random(seed); tube([(x+.12*h*math.sin(t*1.2)*rd.choice([1]),y,z+h*t) for t in np.linspace(0,1,10)],[.045*h*(1-.45*t)*.6 for t in np.linspace(0,1,10)],m,7); tx,tz=x+.12*h*math.sin(1.2),z+h; V=[];F=[]
    for i in range(17):
        a=i/17*6.2832+rd.uniform(-.2,.2); L=h*rd.uniform(.38,.52); el=rd.uniform(.1,.9); n=12
        for j in range(n):
            t=j/(n-1); r=L*t*math.cos(el*.6); zz=L*(math.sin(el)*t-1.05*t*t*.8); cx,cy=tx+r*math.cos(a),y+r*math.sin(a)*.6; w=L*.13*math.sin(math.pi*min(1,t*.9+.1)); V+=[(cx-math.sin(a)*w,cy+math.cos(a)*w*.6,tz+zz-w*.55),(cx,cy,tz+zz),(cx+math.sin(a)*w,cy-math.cos(a)*w*.6,tz+zz-w*.55)]
        b=len(V)-3*n; F+=[(b+3*j+q,b+3*j+q+1,b+3*j+q+4,b+3*j+q+3) for j in range(n-1) for q in(0,1)]
    o=mesh('pm',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m)
def strand(K,M,x,y,z0,L,rd):
    """พวงดอกไม้ห้อย ขาวสลับชมพู"""
    n=int(L/.075)
    for k in range(n):
        t=k/n; s=.078*(1-.35*t)*rd.uniform(.8,1.15); put(rd.choice(K['small']),(x+rd.uniform(-.03,.03),y+rd.uniform(-.05,.03),z0-L*t),s,(rd.uniform(0,6.28),rd.uniform(0,6.28),0))
    put(M['pearl'],(x,y,z0-L-.05),.035)
def posy(K,x,y,z,r,rd,n=26,lf=20,up=.6):
    for i in range(lf): d=Vector((rd.gauss(0,1),-abs(rd.gauss(0,1))*.8,abs(rd.gauss(0,1))*up+.1)).normalized(); o=put(rd.choice(K['l']),Vector((x,y,z))+d*r*.55,r*rd.uniform(.32,.55)); o.rotation_euler=d.to_track_quat('X','Z').to_euler()
    for i in range(n): d=Vector((rd.gauss(0,1),-abs(rd.gauss(0,1)),rd.gauss(.25,.8)*up+.2)).normalized(); o=put(rd.choice(K['r']),Vector((x,y,z))+d*r*rd.uniform(.7,.98),r*rd.uniform(.26,.46)); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def kit(M):
    cr=V_.clayrose; K={}
    K['r']=[cr(petalmat('q%d'%i,*c),i+2,o) for i,(c,o) in enumerate(((('#a9605a','#d79a8b','#f3cdb8'),1),(('#d8b08e','#f5dfc6','#fff6e6'),1.05),(('#c4867a','#e9b8a6','#fbe2d0'),.95),(('#8f3f46','#bb6a66','#e4a897'),.85)))]
    K['small']=[cr(petalmat('sw','#e2c6a0','#fbeedb','#fffaf0'),9,.6),cr(petalmat('sp','#d08f80','#f0c3b0','#fde6d8'),8,.6)]; K['small'].append(K['small'][0])
    lm=[leafmat('l1','#5a5f34','#a8a468'),leafmat('l2','#6b5f36','#bda66c')]; K['l']=[bake(sprig('s',lm[i%2],i,n=7,size=.5)) for i in range(5)]; return K
def arch(M,K,y,w,z0,h,OW,OH,LAN,rd,n=9,th=.5,fl=True,big=True,st='stone'):
    """ซุ้มเต็มชุด: ผนังเจาะซุ้ม ขอบลูกปัด เสา ลายปูนทองที่มุม พวงดอกไม้"""
    A=foil(w,z0,h,n); inn=[(-w,-.2)]+A+[(w,-.2)]; out_=[(-OW,-.2),(-OW,OH),(OW,OH),(OW,-.2)]
    def f():
        plate(out_,[inn[::-1]],M[st],th); A2=foil(w+.26,z0,h+.30,n); A3=foil(w-.16,z0-.05,h-.12,n); inn2=[(-w-.26,-.2)]+A2+[(w+.26,-.2)]
        o=plate(inn2,[inn[::-1]],M['stone2' if st=='stone' else 'stone'],th+.22,.04); inn3=[(-w+.16,-.2)]+A3+[(w-.16,-.2)]; o=plate(inn,[inn3[::-1]],M['dark'],.10); o.location.z=-th*.6
        zf=th/2+.13; tube([(x,z,zf) for x,z in inn],.045,M['gold'],8); tube([(x,z,zf-.02) for x,z in inn2],.030,M['gold'],8); tube([(x,z,-th*.45) for x,z in inn3],.026,M['gold'],8)
        L=0; pr=None
        for x,z in [((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(inn,inn2)]: put(M['pearl'],(x,z,zf-.01),.040)
        # กรอบสี่เหลี่ยมลายนูนที่มุมบน
        for sg in(-1,1):
            tube([(sg*(w+.42),.2,zf-.1),(sg*(w+.42),z0+h+.62,zf-.1)],.03,M['gold'],6)
        tube([(-w-.42,z0+h+.62,zf-.1),(w+.42,z0+h+.62,zf-.1)],.04,M['gold'],6)
        for sg in(-1,1): k=(w+.35)/6.4*.98; o=relief('corner.png',6.4*k,8.6*k,M['gold'],.13,2,flip=sg>0,thr=.07); o.location=(-w-.36 if sg<0 else w+.36-6.4*k,z0+h+.55,th/2+.0); o.scale=(1,-1,1)
    stand(y,f)
    for sg in(-1,1): # เสาคู่หน้าซุ้ม
        x=sg*(w+.30); yy=y-th/2-.22; turned(x,yy,-.2,[(.30,0),(.30,.30),(.24,.36),(.27,.46),(.20,.56),(.17,.70),(.15,1.4),(.145,z0-.55),(.17,z0-.50),(.15,z0-.44),(.24,z0-.20),(.27,z0-.08),(.31,z0),(.31,z0+.14)],M['stone'],36)
        for q in range(8): a=q/8*6.2832; tube([(x+.16*math.cos(a),yy+.16*math.sin(a),.55),(x+.150*math.cos(a),yy+.150*math.sin(a),z0-.75)],.018,M['gold'],5)
        for zz,r in((.36,.255),(z0-.70,.165),(z0-.36,.23),(z0-.18,.29)): tube([(x+r*math.cos(a),yy+r*math.sin(a),zz) for a in np.linspace(0,6.2832,30)],.022,M['gold'],6)
        if big: # ช่องไฟข้างเสา
            for zz in(1.5,3.1):
                def nk(): q=foil(.30,.55,.42,5,.40,6); P=[(-.30,0)]+q+[(.30,0)]; plate(P,[],M['warm'],.02,.0); tube([(a,b,.05) for a,b in P+[P[0]]],.030,M['gold'],6)
                stand(y-th/2-.02,nk,sg*(w+.98),zz); put(LAN,(sg*(w+.98),y-th/2-.18,zz+.42),.55); L=bpy.data.lights.new('n','POINT'); L.energy=5; L.color=(1,.62,.28); L.shadow_soft_size=.15; o=bpy.data.objects.new('n',L); bpy.context.collection.objects.link(o); o.location=(sg*(w+.98),y-th/2-.45,zz+.45)
    if fl:
        for sg in(-1,1):
            for i in range(15): x=sg*(w-.35+rd.random()*1.9); strand(K,M,x,y-th/2-.30-rd.random()*.5,z0+h+1.6,1.1+1.5*abs(math.sin(i*1.7))+.5*(abs(x)>w+.3),rd)
            for i in range(6): posy(K,sg*(w-.5+i*.42),y-th/2-.5,z0+h+1.55+.12*(i%2),.42,rd,13,9)
def build():
    clear(); rd=random.Random(5); M=mk(); K=kit(M); LAN=lantern(M); CH=chandelier(M)
    # ฟ้าและทะเลสาบ
    sky('#5f9bc4','#f0b98f','#ef8d6c','#ffc98a',(.10,1,.075),1.25,.0010); FOG=lin('#f0ab8e')
    water(140,'#7a6a68',.03,1.1,(30,110,FOG,1.0))
    for o in bpy.data.objects: 
        if o.data and hasattr(o.data,'polygons') and o.dimensions.x>200: o.location.z=-.9; o.location.y=154-o.dimensions.y/2+0 if 0 else 14+o.dimensions.y/2
    sil=mat('si',lin('#a3685f'),.9); far=mat('fa',lin('#cf8d7a'),.9)
    for x,y,r,z,m in((-7,78,2.4,3.2,sil),(-11,80,1.4,2.6,sil),(-3.2,80,1.4,2.6,sil),(-14,82,1,2,sil),(0,82,1,2,sil),(9,95,1.8,2.4,far),(13,96,1.1,1.8,far),(5.5,96,1.1,1.8,far)): dome(m,x,y,z,r,None); bx(x-r*.95,x+r*.95,y-r,y+r,-1,z+.1,m,.02)
    bx(-15,1,79,82,-1,2.3,sil); bx(5,14,95,98,-1,1.7,far)
    for i,(x,y,h) in enumerate(((-5.0,40,4.6),(-6.4,44,5.6),(5.6,42,5.0),(7.0,46,6.0),(-3.9,46,4.0),(4.6,50,4.2))): palm(sil,x,y,-1.0,h,i)
    def isl(x0,x1,y): 
        n=60; o=mesh('is',np.array([(x0+(x1-x0)*i/n,y,-.95+.5*math.sin(math.pi*i/n)+.25*noise.noise(Vector((i*.4,y,0)))) for i in range(n+1)]+[(x0+(x1-x0)*i/n,y,-1.1) for i in range(n+1)]),np.array([(i,i+1,i+n+2,i+n+1) for i in range(n)]),np.full(n,4)); o.data.materials.append(sil)
    isl(-12,-3.0,44); isl(3.6,13,46); isl(-20,20,76)
    # พื้นหินอ่อน ขั้นบันได ราวระเบียง
    bx(-9,9,-8.6,13.2,-.5,-.2,M['marble'],.02); bx(-9,9,13.2,13.8,-.8,-.42,M['marble'],.02)
    for i in range(-14,15): x=i*.30; turned(x,12.9,-.2,[(.06,0),(.035,.06),(.075,.22),(.03,.40),(.06,.50)],M['stone'],12)
    bx(-5,5,12.8,13.0,.30,.38,M['stone'],.02)
    ff=bx(-9,9,-30,-8.6,-.3,0,M['marble'],.0); ff.name='ffloor'
    # ซุ้มใหญ่ และซุ้มชั้นนอกที่กล้องบินผ่าน
    arch(M,K,10.6,2.38,4.75,3.5,7,14,LAN,rd); arch(M,K,1.2,2.75,4.9,3.7,9,16,LAN,rd,st='stone2',big=False); arch(M,K,-5.0,2.95,4.9,3.9,9,16,LAN,rd,big=False)
    o=put(CH,(0,9.6,9.55),.50); o=put(CH,(0,-1.6,9.3),1.25)
    for x,z in((-1.92,6.15),(1.92,6.15),(-1.42,7.05),(1.42,7.05),(-2.12,4.9),(2.12,4.9),(-.8,7.6),(.8,7.6)): put(LAN,(x,11.15,z),.46); tube([(x,11.15,z+.32),(x,11.15,9.2)],.008,M['gold'],5)
    for x,y,z in((-2.75,8.4,5.6),(2.75,8.4,5.6),(-2.6,-2.5,6.8),(2.6,-2.5,6.8)): put(LAN,(x,y,z),.8); tube([(x,y,z+.55),(x,y,12)],.012,M['gold'],5)
    for i in range(15): # สายไฟหยดน้ำใต้ซุ้ม
        a=-2.05+4.1*i/14; zt=8.05-2.4*(abs(a)/2.2)**2.2; L=.35+.35*(i%3)
        for k in range(int(L/.09)): put(M['bulb'],(a,10.95,zt-.09*k),.011)
    # แจกันดอกไม้และกลุ่มเทียนสองข้าง
    for sg in(-1,1):
        x=sg*2.35; turned(x,8.6,-.2,[(.26,0),(.28,.08),(.12,.18),(.10,.34),(.30,.62),(.34,.86),(.22,1.05),(.28,1.15)],M['gold'],32); posy(K,x,8.6,1.45,.74,rd,44,34)
        for i in range(26 if sg<0 else 18):
            xx=sg*(1.25+rd.random()*1.35); yy=5.6+rd.random()*2.4; h=rd.uniform(.12,.42); w_=(yy)*.54/2
            if abs(xx)>w_+.35: xx=sg*(w_+rd.uniform(-.7,.2))
            turned(xx,yy,-.2,[(.07,0),(.07,h),(.055,h+.01),(0,h)],M['wax'],14); put(M['bulb'],(xx,yy,h-.12),.03).scale=(.026,.026,.058)
        for xx,yy,s in((1.75,6.0,.95),(2.15,6.9,1.2),(1.35,6.6,.72)): put(LAN,(sg*xx,yy,-.2+.60*s),s)
        posy(K,sg*1.95,5.9,-.12,.40,rd,18,14); posy(K,sg*1.5,7.7,-.12,.42,rd,18,14); posy(K,sg*2.5,7.7,.1,.6,rd,24,20)
        for y0,e in((6.4,26),(8.6,40)): L=bpy.data.lights.new('c','POINT'); L.energy=e; L.color=(1,.60,.26); L.shadow_soft_size=.3; o=bpy.data.objects.new('c',L); bpy.context.collection.objects.link(o); o.location=(sg*1.7,y0,.7)
    for y0,z,e in((9.0,6.3,120),(-1.6,7.4,170),(6,8,100)): L=bpy.data.lights.new('c','POINT'); L.energy=e; L.color=(1,.70,.40); L.shadow_soft_size=.6; o=bpy.data.objects.new('c',L); bpy.context.collection.objects.link(o); o.location=(0,y0,z)
    for i in range(120): put(K['pt'] if 'pt' in K else K['small'][1],(rd.uniform(-1.6,1.6),rd.uniform(5.2,9.8),-.18),.05,(rd.uniform(0,6),rd.uniform(0,6),0))
    for a in (area((0,3,6),(0,10,3),5,240,(1,.82,.62)),area((-5,-19,10),(0,-9,4),4,1500,(1,.88,.74)),area((3,40,14),(0,10,2),8,1800,(1,.62,.40))): a.visible_glossy=False
    return M,K,LAN
EY=-9.0; EC=4.15; EW=3.55; EH=7.55
def envelope(M,K):
    """ซองพับสี่กลีบ กระดาษแชมเปญ ขอบทอง กุหลาบนูน ตราครั่งกลาง"""
    rd=random.Random(9); pp=paper('ep','#ecd3bd',.7,.4,14); p2=paper('ep2','#e2c2a9',.7,.4,14); H={}
    def flap(name,P,m,piv,z):
        old=set(bpy.data.objects); plate(P,[],m,.04,.012); I=np.array(P); c=I.mean(0); Q=[tuple(c+(p-c)*.955) for p in I]; tube([(a,b,.05) for a,b in Q+[Q[0]]],.022,M['gold'],6); Q=[tuple(c+(p-c)*.93) for p in I]
        for a,b in zip(Q,Q[1:]+Q[:1]):
            L=math.hypot(b[0]-a[0],b[1]-a[1]); n=int(L/.16)
            for i in range(n): t=i/n; put(M['pearl'],(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.04),.030)
        DEC[name](); e=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(e); e.location=(piv[0],EY-z,EC+piv[1]); e.rotation_euler=(math.pi/2,0,0); bpy.context.view_layer.update()
        for o in bpy.data.objects:
            if o not in old and o is not e and not o.parent: o.parent=e; o.location.x-=piv[0]; o.location.y-=piv[1]
        H[name]=e
    def ros(x,y,s,n=9,lf=9):
        for i in range(lf): a=rd.uniform(0,6.28); put(rd.choice(K['l']),(x+math.cos(a)*s*.5,y+math.sin(a)*s*.5,.06),s*rd.uniform(.35,.6),(0,-.12,a))
        for i in range(n): r=s*(i/n)**.6*.85; a=i*2.4; put(rd.choice(K['r']),(x+math.cos(a)*r,y+math.sin(a)*r,.06+.05*s),s*rd.uniform(.30,.46)*(1.25 if i==0 else 1),(math.sin(a)*-.25,math.cos(a)*.25,i))
    def vine(x,y,L,rd=rd): # ช่อดอกขาวห้อย
        for k in range(int(L/.05)): t=k*.05/L; put(rd.choice(K['small']),(x+rd.uniform(-1,1)*.15*(1-t),y-L*t,.10),.075*(1.1-.5*t),(rd.uniform(-1,1),rd.uniform(-1,1),k))
    def orn(x,y,k,fx,fy): o=relief('corner.png',6.4*k,8.6*k,p2 if 0 else pp,.10,2,flip=fx<0,thr=.06); o.location=(x-(6.4*k if fx<0 else 0),y,.02); o.scale=(1,fy,1)
    def dt():
        for sg in(-1,1): ros(sg*2.75,EH-.75,.95,13,12); ros(sg*1.55,EH-.55,.55,8,8); vine(sg*2.95,EH-1.7,1.6); vine(sg*2.35,EH-1.6,1.1); vine(sg*1.6,EH-1.05,.7); 0
        put(M['pearl'],(0,EH-.8,.06),.09); orn(0,.55,.17,1,1); orn(0,.55,.17,-1,1)
        # ตราครั่งทอง
        n=90; R=[.66*(1+.05*math.sin(5*a)+.035*math.sin(9*a+1)) for a in np.linspace(0,6.2832,n,endpoint=False)]; wx=mat('sl',lin('#b5814a'),.30,Coat_Weight=.6,Metallic=.55); V=[];pr=((1,.06),(1.0,.14),(.93,.21),(.80,.20),(.74,.13),(0.70,.12),(0,.12))
        for f,h in pr: V+=[(math.cos(a)*r*f,-.95+math.sin(a)*r*f,h) for a,r in zip(np.linspace(0,6.2832,n,endpoint=False),R)]
        F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(pr)-1) for i in range(n)]; o=mesh('wax',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(wx); q=V_.clayrose(wx,4,.95); put(q,(0,-.95,.12),.36,(0,0,.4))
        for i in range(6): a=i*1.047; put(bake(sprig('s',wx,2,L=1.2,n=3,size=.55)) if i==0 else put.__defaults__ and LS[0],(math.cos(a)*.26,-.95+math.sin(a)*.26,.13),.16,(0,0,a)) if i else LS.append(bake(sprig('s',wx,2,L=1.2,n=3,size=.55)))
    LS=[]
    def ds(sg):
        def f(): ros(sg*2.85,-1.0,.62,9,9); vine(sg*2.95,-1.6,1.5); vine(sg*2.45,-1.4,.9)
        return f
    def db():
        for sg in(-1,1): ros(sg*2.7,-EH+.85,1.0,14,12); ros(sg*1.55,-EH+.6,.6,8,8); ros(sg*2.95,-EH+2.3,.55,7,8); orn(sg*1.0,-EH+1.0,.16,-sg,1)
    DEC=dict(top=dt,left=ds(-1),right=ds(1),bot=db)
    flap('left',[(-EW,-EH+.4),(-EW,EH),(-.05,.15),(-.05,-.25)],p2,(-EW,0),0); flap('right',[(EW,EH),(EW,-EH+.4),(.05,-.25),(.05,.15)],p2,(EW,0),.02)
    flap('bot',[(-EW,-EH),(EW,-EH),(EW,-EH+1.5),(.35,-.55),(0,-.35),(-.35,-.55),(-EW,-EH+1.5)],pp,(0,-EH),.10)
    tip=[(-EW,EH),(-EW,EH-3.6)]+[(-EW*(1-t)**1.0*1.0,EH-3.6-(EH-3.6+1.15)*(t**1.25)) for t in np.linspace(.04,1,26)]; tip+=[(-x,y) for x,y in tip[-2::-1]]; flap('top',tip,pp,(0,EH),.20); return H
def pose(H,t,c):
    a=ss((t-.03)/.30); b=ss((t-.20)/.30); k=ss((t-.22)/.76)
    H['top'].rotation_euler=(math.pi/2-math.radians(-128*a) if 0 else math.pi/2+math.radians(-132*a),0,0); H['left'].rotation_euler=Matrix.Rotation(math.radians(118*b)*-1*-1*-1,3,'Z').to_4x4().to_3x3().__matmul__(Matrix.Rotation(math.pi/2,3,'X')).to_euler(); H['right'].rotation_euler=(Matrix.Rotation(math.radians(118*b),3,'Z')@Matrix.Rotation(math.pi/2,3,'X')).to_euler(); H['bot'].rotation_euler=(math.pi/2+math.radians(116*b),0,0)
    vis=t<.62
    for e in H.values():
        for o in e.children: o.hide_render=not vis
    f=bpy.data.objects['ffloor']; q=ss((t-.27)/.09); f.location.z=-.2-5*(1-q); f.hide_render=q<=0
    y=-21.0+21.0*k; c.location=(0,y,1.9+.0*k)
def setcam():
    c=cam((0,0,1.9),(0,10,1.9),lens=50); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36/1.17; c.data.shift_y=(.795-.375)/2/1.17; return c
if __name__=='__main__':
    import glib; glib.FAST=True
    M,K,LAN=build(); H=envelope(M,K); c=setcam(); go=lambda p,wh: out(p,*wh,film=False,ex=EX,look='AgX - Medium High Contrast')
    if W=='film':
        A=AR[0]; fr=[int(x) for x in A.split(',') if x] if ',' in A else range(*map(int,A.split('-')))
        for f in fr: pose(H,f/(N-1),c); go(D+(f'low{f:03d}.png' if LOW else f'{f:03d}.png'),(270,585,8) if LOW else (640,1387,10))
    if W=='env': pose(H,0,c); go(D+'env.png',(360,780,12) if LOW else (1080,2340,44))
    if W=='hero': pose(H,1,c); go(D+'hero.png',(360,780,16) if LOW else (900,1950,48))
