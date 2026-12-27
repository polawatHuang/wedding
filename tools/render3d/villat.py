"""ธีมวิลล่าหลังม่าน: villat.py film <a-b|เฟรม,เฟรม> [low] · env|hero [low]
วิลล่าเป็นงานปั้นนูนสีพาสเทลบนผนังปูน ม่านรวบเปิดตามการโอบของเชือก"""
import sys; W=sys.argv[1]; LOW='low' in sys.argv; AR=[a for a in sys.argv[2:] if a!='low']; sys.argv=['x']
from glib import *
from flora import PAL
N=64; D='out/f/villa/'; EX=.55
P=dict(wall='#f8e6df',roof='#e3b3a0',trim='#fffaf5',shut='#4b4652',door='#8c93b4',glass='#cfd6e4',green='#7f8c6c',dgreen='#5b6b52',wist='#a492cc',wist2='#c9b8e6',rose='#d98a86',cream='#fbeee2',gold='#d9b06a')
def box(x0,x1,y0,y1,z1,m,z0=0,bev=.025): return bx(x0,x1,y0,y1,z0,z1,m,bev)
def mats():
    M={k:paper(k,c,.72,.22,18) for k,c in P.items()}; M['glass']=mat('gl',lin(P['glass']),.12,Coat_Weight=.6); M['gold']=goldm('gd','#e3b768',.3); 
    r=M['roof']; n=r.node_tree.nodes;l=r.node_tree.links; tc=n.new('ShaderNodeTexCoord'); br=n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.15; br.inputs['Row Height'].default_value=.10; br.inputs['Mortar Size'].default_value=.012; br.inputs['Mortar Smooth'].default_value=.7; br.inputs['Color1'].default_value=(*lin('#e6b7a5'),1); br.inputs['Color2'].default_value=(*lin('#dda694'),1); br.inputs['Mortar'].default_value=(*lin('#b98071'),1); l.new(tc.outputs['Object'],br.inputs['Vector']); l.new(br.outputs[0],n['Principled BSDF'].inputs['Base Color']); b=n.new('ShaderNodeBump'); b.invert=True; b.inputs['Distance'].default_value=.05; l.new(br.outputs[1],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); return M
def window(M,x,y,w,h,z,shut=True,arch=False,bal=False):
    box(x-w/2-.06,x+w/2+.06,y-.06,y+h+.06,z+.07,M['trim']); box(x-w/2,x+w/2,y,y+h,z+.075,M['glass'],bev=.005)
    for i in range(1,3): box(x-w/2+w*i/3-.012,x-w/2+w*i/3+.012,y,y+h,z+.10,M['trim'],bev=.004)
    for i in range(1,4): box(x-w/2,x+w/2,y+h*i/4-.012,y+h*i/4+.012,z+.10,M['trim'],bev=.004)
    box(x-w/2-.10,x+w/2+.10,y-.13,y-.05,z+.14,M['trim']); box(x-w/2-.10,x+w/2+.10,y+h+.05,y+h+.12,z+.13,M['trim'])
    if shut:
        for sg in(-1,1):
            c=x+sg*(w/2+.06+w*.26); a=w*.23; box(c-a,c+a,y-.04,y+h+.04,z+.09,M['shut'],bev=.01)
            for i in range(11): yy=y+.03+(h-.06)*i/11; o=box(c-a+.03,c+a-.03,yy,yy+h/17,z+.115,M['shut'],bev=.005)
    if bal:
        box(x-w*.95,x+w*.95,y-.20,y-.12,z+.30,M['trim']); tube([(x-w*.95,y+.22,z+.30),(x+w*.95,y+.22,z+.30)],.018,M['shut'],6)
        for i in range(15): xx=x-w*.95+w*1.9*i/14; tube([(xx,y-.12,z+.30),(xx,y+.22,z+.30)],.009,M['shut'],5)
def raceme(cols,seed,L=1.,R=.2,n=None):
    """ช่อวิสทีเรีย รวมเป็นเมชเดียว จะได้โปรยได้มากโดยไม่หนัก"""
    rd=random.Random(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); b=bpy.context.object; bv=np.array([v.co for v in b.data.vertices]); bf=np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b); V=[];F=[];C=[]; n=n or int(150*L)
    for k in range(n):
        t=k/n; a=k*2.39996; r=R*(1-t)**.75*min(1,t*7+.35)*rd.uniform(.75,1.1); s=(.052*(1-t)**.35+.012)*rd.uniform(.85,1.2); c=np.array([math.cos(a)*r,-t*L,math.sin(a)*r]); q=bv*np.array([s*1.15,s*.8,s*.9]); an=rd.uniform(0,6.28); q=q@np.array([[math.cos(an),-math.sin(an),0],[math.sin(an),math.cos(an),0],[0,0,1]]); F+=[tuple(f+len(V)) for f in bf]; V+=list(q+c); C+=[min(1,max(0,.15+.75*(1-t)*rd.uniform(.6,1.2)+.25*(r/R)))]*len(bv)
    o=mesh('rc',np.array(V),np.array(F),np.full(len(F),3)); at=o.data.color_attributes.new('g','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.array([(c,c,c,1) for c in C],'f4').ravel()); o.data.materials.append(cols); me=o.data; bpy.data.objects.remove(o); return me
def clayrose(m,seed,op=1): return bake(rose('r',m,seed,openness=op,n=26,nu=11,nv=9))
def kit():
    K={}; K['w']=[raceme(petalmat('w%d'%i,*c),i,L,R) for i,(c,L,R) in enumerate(((('#5a3f92','#8a6cc4','#cbb6ee'),1.,.20),(('#7650ab','#a988d8','#e2d2f8'),1.2,.20),(('#6a4aa4','#9c7dd0','#e8dafa'),.75,.18)))]
    K['r']=[clayrose(petalmat('r%d'%i,*c),i+2,o) for i,(c,o) in enumerate(((('#b9645f','#dd918b','#f3c0b4'),1),(('#dcb9a4','#f7e6d6','#fffaf2'),1.05),(('#c98883','#eeb9b0','#fbe0d6'),.95),(('#a24a52','#c97073','#e8a59c'),.8)))]
    lm=[leafmat('l1','#5b6b48','#a3b088'),leafmat('l2','#6f7d5c','#bcc7a2')]; K['l']=[bake(sprig('s',lm[i%2],i,n=7,size=.5)) for i in range(5)]; return K
def roseband(K,y0,y1,rd,x0=-4.9,x1=4.9,z=.4,n=26,sc=(.42,.8)):
    for i in range(n*2): put(rd.choice(K['l']),(rd.uniform(x0,x1),rd.uniform(y0-.1,y1+.15),z+rd.uniform(-.1,.12)),rd.uniform(.32,.55),(rd.uniform(-.3,.3),-rd.uniform(.0,.6),rd.uniform(.2,2.9)))
    P_=[]; k=0
    while len(P_)<n and k<4000:
        k+=1; s=rd.uniform(*sc); x,y=rd.uniform(x0,x1),rd.uniform(y0,y1)
        if all(math.hypot(x-a,y-b)>(s+c)*.50 for a,b,c in P_): P_.append((x,y,s)); put(rd.choice(K['r']),(x,y,z+.12+.1*s),s,(rd.uniform(-.35,.35),rd.uniform(-.35,.35),rd.uniform(0,6.28)))
def villa(M,K,s=1.,x=0,y=0,full=True):
    """หน้าบ้านสองชั้น หันตรง สูง ~5.6 กว้าง ~7.6"""
    old=set(bpy.data.objects); rd=random.Random(8); w=3.65
    box(-w,w,0,4.55,.30,M['wall']); box(-1.05,1.05,0,4.75,.42,M['wall']); box(-w-.08,w+.08,2.22,2.34,.40,M['trim']); box(-w-.15,w+.15,4.45,4.62,.52,M['trim'])
    V=[(-w-.3,4.60,.42),(w+.3,4.60,.42),(w-.75,5.65,.12),(-w+.75,5.65,.12)]; o=mesh('rf',np.array(V),np.array([(0,1,2,3)]),np.array([4]),smooth=False); o.data.materials.append(M['roof']); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.10
    V=[(-1.35,4.62,.62),(1.35,4.62,.62),(0,5.42,.62)]; o=mesh('gb',np.array(V+[(a,b,.2) for a,b,c in V]),np.array([0,1,2,0,3,4,1,1,4,5,2,2,5,3,0]),np.array([3,4,4,4]),smooth=False); o.data.materials.append(M['wall']); tube([(-1.45,4.62,.66),(0,5.50,.66),(1.45,4.62,.66)],.06,M['trim'],8); 
    bpy.ops.mesh.primitive_torus_add(major_radius=.20,minor_radius=.035,location=(0,4.90,.64)); bpy.context.object.data.materials.append(M['trim'])
    for i in range(24): xx=-w+.05+(2*w-.1)*i/23; box(xx-.05,xx+.05,4.34,4.46,.42,M['trim'],bev=.01)
    for xx in(-2.95,-1.85,1.85,2.95): window(M,xx,2.75,.46,1.15,.30)
    window(M,0,2.75,.56,1.25,.42,True,bal=True)
    for xx in(-2.4,2.4): window(M,xx,.55,1.05,1.25,.30,False)
    # ประตูโค้ง
    A=[(-.42,0),(.42,0)]+[(.42*math.cos(a),1.25+.42*math.sin(a)) for a in np.linspace(0,math.pi,19)]; 
    def slab(A,z,m,k=1.):
        A=[(a*k,b) for a,b in A]; n=len(A); o=mesh('dr',np.array([(a,b,z) for a,b in A]+[(a,b,.3) for a,b in A]),np.r_[np.arange(n),np.array([(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]).ravel()[::-1]],np.r_[n,np.full(n,4)],smooth=False); o.data.materials.append(m); return o
    T=[(-.56,0),(.56,0)]+[(.56*math.cos(a),1.25+.56*math.sin(a)) for a in np.linspace(0,math.pi,19)]; slab(T,.54,M['trim']); slab(A,.56,M['door']); box(-.008,.008,0,1.62,.575,M['shut'],bev=.002); 
    for sg in(-1,1):
        for yy in(.18,.78): box(sg*.21-.12,sg*.21+.12,yy,yy+.45,.585,M['door'],bev=.02)
        turned(sg*.05,.78,.56,[(0,.05),(.022,.04),(.022,.0)],M['gold'],12); box(sg*.84-.07,sg*.84+.07,1.25,1.52,.60,M['gold']); L=bpy.data.lights.new('l','POINT'); L.energy=.5; L.color=(1,.75,.45); q=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(q); q.location=(sg*.84,1.38,.75)
    if full: # วิสทีเรียเลื้อยหน้าบ้าน พุ่มไม้ ไซเปรส
        for i in range(130):
            t=rd.random(); xx=-3.7+2.75*t**1.05; yy=2.5+.35*math.sin(t*5)-.25*t+rd.uniform(-.22,.3); put(rd.choice(K['w']),(xx,yy,.42+rd.uniform(0,.12)),rd.uniform(.5,.98)*(1.1-.3*t),(0,0,rd.uniform(-.08,.08)))
        for i in range(44): xx=2.9+.85*rd.random(); yy=3.1-2.0*(3.75-xx)+rd.uniform(-.3,.6); put(rd.choice(K['w']),(xx,yy,.42),rd.uniform(.4,.62),(0,0,rd.uniform(-.08,.08)))
        for i in range(60): t=rd.random(); xx=-3.7+2.9*t; put(rd.choice(K['l']),(xx,2.62+.35*math.sin(t*5)-.25*t+rd.uniform(-.12,.2),.45),rd.uniform(.15,.26),(rd.uniform(-.4,.4),-.3,rd.uniform(0,6.28)))
        bush=[clump(M[c],i) for i,c in enumerate(('green','dgreen','green'))]
        for sg in(-1,1):
            for i in range(9): xx=sg*(1.0+i*.36); put(bush[i%3],(xx,.18,.45),.34,(0,0,i)); 
            for i in range(26): put(K['r'][1],(sg*(.85+rd.random()*3.0),.12+rd.random()*.38,.75+rd.random()*.05),rd.uniform(.07,.11),(rd.uniform(-.3,.3),0,i))
            for xx,h in((sg*4.05,4.3),(sg*4.55,3.3)): cypress(M['dgreen'],xx,0,h,.38)
    e=bpy.data.objects.new('vl',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,0); e.scale=(s,)*3; return e
_C={}
def clump(m,seed,n=130):
    rd=random.Random(seed); V=[];F=[]; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); b=bpy.context.object; bv=np.array([v.co for v in b.data.vertices]); bf=np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b)
    for i in range(n): d=np.array([rd.gauss(0,1) for _ in range(3)]); d/=np.linalg.norm(d); r=rd.uniform(.10,.17); F+=[tuple(f+len(V)) for f in bf]; V+=list(bv*r+d*rd.uniform(.72,.92))
    o=mesh('cp',np.array(V),np.array(F),np.full(len(F),3)); o.data.materials.append(m); me=o.data; bpy.data.objects.remove(o); return me
def cypress(m,x,y,h,w):
    rd=random.Random(int(x*10)); V=[];F=[]; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); b=bpy.context.object; bv=np.array([v.co for v in b.data.vertices]); bf=np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b)
    for i in range(520): t=rd.random()**1.1; r=w*math.sin(math.pi*min(1,t*.86+.12))**.7*(1-.45*t); a=rd.uniform(0,6.28); s=rd.uniform(.05,.085); F+=[tuple(f+len(V)) for f in bf]; V+=list(bv*np.array([s*.7,s*1.9,s*.8])+np.array([math.cos(a)*r,t*h,math.sin(a)*r*.6+.2]))
    o=mesh('cy',np.array(V),np.array(F),np.full(len(F),3)); o.data.materials.append(m); o.location=(x,y,0)
def fountain(M,x,y,s=1.):
    old=set(bpy.data.objects); wt=mat('wa',lin('#bcd3e2'),.08,Coat_Weight=1)
    # มองเฉียงจากบน: วงรีสามชั้น
    def ring(R,k,yy,z,m,r): n=80; o=tube([(R*math.cos(i/n*6.2832),yy+R*k*math.sin(i/n*6.2832),z-R*k*math.sin(i/n*6.2832)*.5) for i in range(n+1)],r,m,10)
    def disc(R,k,yy,z,m): n=64; o=mesh('ds',np.array([(R*math.cos(i/n*6.2832),yy+R*k*math.sin(i/n*6.2832),z) for i in range(n)]),np.arange(n),np.array([n]),smooth=False); o.data.materials.append(m)
    disc(1.5,.30,0,.32,wt); ring(1.55,.30,0,.42,M['trim'],.10); ring(1.62,.30,-.16,.34,M['wall'],.09); box(-.10,.10,-.05,.75,.75,M['trim']); disc(.62,.28,.78,.80,wt); ring(.64,.28,.78,.86,M['trim'],.06); box(-.06,.06,.78,1.22,.95,M['trim']); disc(.30,.28,1.25,1.0,wt); ring(.32,.28,1.25,1.03,M['trim'],.045)
    ds=mat('ds',(.93,.97,1),.2,Alpha=.75)
    for R,y0,y1 in((.30,1.24,.80),(.62,.76,.02)):
        for i in range(15): a=i/14*math.pi; xx=R*math.cos(a); tube([(xx*(1+.16*t),y0-R*.28*math.sin(a)-(y0-y1)*t*t,1.05+.05*t) for t in np.linspace(0,1,8)],.012,ds,5)
    e=bpy.data.objects.new('ft',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,0); e.scale=(s,)*3
def curtain(m,sg,k,M,y0=8.3,y1=18.7,W=4.75,z=1.2):
    """ม่านข้างเดียว k=0 ปิดสนิท k=1 รวบด้วยเชือกที่ความสูงสองในห้า"""
    nu,nv=220,150; U=np.linspace(0,1,nu); T=np.linspace(0,1,nv); X=np.zeros((nv,nu));Y=X.copy();Z=X.copy(); tie=.60
    for j,t in enumerate(T):
        top=1-.30*k; 
        if t<tie: q=t/tie; wd=top+( .20-top)*(q**2.1)
        else: q=(t-tie)/(1-tie); wd=.20+.17*q**.8
        wd=(1-k)+wd*k if k<1 else wd; f=1-wd; dl=.5*k*(1-k)*math.sin(t*3.1)*.35
        lag=wd+dl*(t**1.5); ph=U*2*math.pi*8.5; a=(.13+.10*f)*(1-.35*math.exp(-((t-tie)/.07)**2)*k)
        fold=np.sin(ph+.8*np.sin(t*2+U*5))+.35*np.sin(ph*2.03+1+t*2); X[j]=W-(U)*W*lag; X[j]=sg*X[j]; Y[j]=y1-(y1-y0)*t*(1+.0*k)+.55*k*np.sin(U*math.pi)*(t**2)*.5-.25*k*(U**2)*max(0,1-abs(t-tie)/.4); Z[j]=z+fold*a+.10*U
    o=grid('ct',X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03; b=o.modifiers.new('b','SUBSURF'); b.render_levels=1
    # ชายพู่มุกตามขอบใน
    e=[(X[j,-1],Y[j,-1],Z[j,-1]+.05) for j in range(0,nv,2)]; pe=M['pearl']
    for x,y,zz in e: put(pe,(x-sg*.02,y,zz),.055)
    if k>.35: # เชือกรวบ
        j=int(tie*nv); a=ss((k-.35)/.5); xi=abs(X[j,-1]); tube([(sg*(W+.1),Y[j,0]+.5,z+.1),(sg*(xi+(W-xi)*.55),Y[j,0]-.02,z+.55*a),(sg*(xi-.05),Y[j,-1]+.12,z+.42*a),(sg*(xi-.02),Y[j,-1]+.10,z-.1)],.055,M['cord'],8); 
        if a>.6: tassel(M,sg*(xi+(W-xi)*.5),Y[j,0]-.10,z+.62,a)
def tassel(M,x,y,z,s=1):
    put(M['ball'],(x,y,z),.11*s); 
    for i in range(16): a=i/16*6.28; tube([(x+.04*math.cos(a),y-.06,z+.04*math.sin(a)),(x+.10*math.cos(a),y-.62*s,z+.07*math.sin(a))],.014,M['cord'],5)
def swags(m,M,y=19.55,z=1.75):
    """ระบายบนสามช่วง ผ้าทิ้งโค้งซ้อนชั้น"""
    for x0,x1,zz in((-4.9,-1.45,0),(1.45,4.9,0),(-1.85,1.85,.22)):
        nu,nv=90,60; X=np.zeros((nv,nu));Y=X.copy();Z=X.copy()
        for j in range(nv):
            t=j/(nv-1)
            for i in range(nu): u=i/(nu-1)*2-1; sag=(1-u*u)*(.25+1.45*t); X[j,i]=(x0+x1)/2+u*(x1-x0)/2*(1-.05*t); Y[j,i]=y-.10-sag-.18*t*(abs(u)); Z[j,i]=z+zz+(.20*abs(math.sin(t*math.pi*5.2+.5*u*u))**.7)*(1-.55*abs(u)**3)+.10*t*(1-u*u)
        o=grid('sw',X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03; b=o.modifiers.new('b','SUBSURF'); b.render_levels=1
        for i in range(0,nu,2): put(M['pearl'],(X[-1,i],Y[-1,i]-.03,Z[-1,i]+.05),.055)
    for x in(-1.62,1.62): put(M['ball'],(x,y-.28,z+.62),.24); tassel(M,x,y-.5,z+.62,1.5)
    box(-4.9,4.9,y-.22,y+.5,z+.12,M['cream'],z0=z-.3)
def label(M,x,y,z,s=1):
    """ป้ายโลหะขอบหยัก ลายกุหลาบทอง"""
    n=240; A=np.linspace(0,6.2832,n,endpoint=False); k=1+.045*np.cos(8*A)+.03*np.cos(16*A); px=1.16*s*k*np.sign(np.cos(A))*np.abs(np.cos(A))**.72; py=1.42*s*k*np.sign(np.sin(A))*np.abs(np.sin(A))**.72
    e=bpy.data.objects.new('lb',None); bpy.context.collection.objects.link(e); e.location=(x,y,z)
    for f,h,m in((1,.0,M['trim']),(.86,.07,M['pink'])):
        V=[(a*f,b*f,h) for a,b in zip(px,py)]+[(a*f*.97,b*f*.97,h+.07) for a,b in zip(px,py)]; F=np.r_[np.array([(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]).ravel(),np.arange(n)+n]; o=mesh('lb',np.array(V),F,np.r_[np.full(n,4),n],smooth=False); o.data.materials.append(m); o.parent=e; b=o.modifiers.new('b','BEVEL'); b.width=.02; b.segments=2
    for a,b in list(zip(px,py))[::6]: q=put(M['pearl'],(a*.93,b*.93,.09),.042*s); q.parent=e
    g=relief('corner.png',1.5*s,2.0*s,M['gold'],.10,4,thr=.08); 
    bpy.data.objects.remove(g)
    R=M['grose']; 
    for xx,yy,q in((0,.18,.36),(-.36,-.16,.25),(.36,-.12,.25)): o=put(R,(xx*s,yy*s,.17),q*s,(.0,0,xx*4)); o.parent=e
    for xx,yy,a in((0,-.25,-1.57),(-.3,.45,2.2),(.3,.45,.9),(-.62,-.2,3.4),(.62,-.2,-.2),(-.2,-.5,-2.2),(.2,-.5,-.95)): o=put(M['gleaf'],(xx*.55*s,yy*.7*s,.15),.24*s,(0,0,a)); o.parent=e
    return e
def extra(M):
    def sph(m): bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=9,radius=1); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(m); d=b.data; bpy.data.objects.remove(b); return d
    M['pearl']=sph(mat('pr',lin('#fff4ea'),.2,Coat_Weight=.8,sss=.1)); M['cord']=satinm('cd','#e9cfae',.45); M['ball']=sph(M['cord']); M['pink']=paper('pk','#fbe6e2',.6,.12); M['grose']=clayrose(M['gold'],3,.9); M['gleaf']=bake(sprig('s',M['gold'],2,L=1.4,n=4,size=.5))
def linen():
    m=mat('ln',lin('#8b8a68'),.9,sheen=.4); n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); p=n['Principled BSDF']; hs=[]
    for ax in(0,1):
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(60,3.2,1) if ax==0 else (3.2,60,1); l.new(tc.outputs['Object'],mp.inputs[0]); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; z.inputs['Detail'].default_value=4; l.new(mp.outputs[0],z.inputs['Vector']); hs.append(z.outputs[0])
    a=n.new('ShaderNodeMath'); a.operation='ADD'; l.new(hs[0],a.inputs[0]); l.new(hs[1],a.inputs[1]); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.05; b.inputs['Strength'].default_value=.55; l.new(a.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.75; e[0].color=(*lin('#6f6f50'),1); e[1].position=1.25 if 0 else 1; e[1].color=(*lin('#a3a17e'),1); h=n.new('ShaderNodeMath'); h.operation='MULTIPLY'; h.inputs[1].default_value=.85; l.new(a.outputs[0],h.inputs[0]); l.new(h.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); return m
def scene(t):
    clear(); M=mats(); extra(M); K=kit(); rd=random.Random(3)
    dr=ss((t-.04)/.44); k=ss((t-.40)/.52)
    pl=paper('pl','#f3cfc6',.85,.5,9); X,Y=np.meshgrid(np.linspace(-5.4,5.4,3),np.linspace(-1,20.5,3)); grid('bk',X,Y,X*0,pl)
    villa(M,K,1.08,0,2.75); fw=paper('gv','#efe0d2',.9,.8,30)
    V=[(-.75,2.8,.10),(.75,2.8,.10),(2.3,-.2,.10),(-2.3,-.2,.10)]; o=mesh('path',np.array(V),np.array([(3,2,1,0)]),np.array([4]),smooth=False); o.data.materials.append(fw)
    for sg in(-1,1): # กำแพงเตี้ยสองข้าง
        for i in range(3): y=1.75-.62*i; box(sg*(1.55+.42*i) if sg>0 else -5.3,5.3 if sg>0 else -(1.55+.42*i),y,y+.60,.42+.18*i,M['cream'],bev=.05)
        roseband(K,1.15,2.05,rd,sg*5 if sg<0 else 2.2,-2.2 if sg<0 else 5,.75,9,(.30,.5)); roseband(K,-.15,1.0,rd,-5 if sg<0 else 2.05,-2.05 if sg<0 else 5,1.0,8,(.5,.85))
    cm=satinm('cv','#fbe8d8',.5,.35)
    curtain(cm,-1,k,M); curtain(cm,1,k,M); swags(cm,M)
    if dr<.999:
        ln=linen()
        for sg in(-1,1):
            e=bpy.data.objects.new('h',None); bpy.context.collection.objects.link(e); e.location=(sg*4.8,0,3.2); o=bx(-0 if sg<0 else -4.78,4.78 if sg<0 else 0,-1,20.6,-.12,0,ln,.03); o.parent=e; e.rotation_euler=(0,sg*math.radians(108*dr),0)
            if sg>0: b=label(M,-4.75,10.2,.03,1.12); b.parent=e
    world((1,.93,.90),.40); area((-9,24,12),(0,9,0),2.6,3300,(1,.94,.86)); area((9,6,11),(0,7,0),5,620,(.98,.90,.96)); area((-10,3,4),(1,5,0),2.5,380,(1,.90,.82)); topcam(9,9.75,24)
if __name__=='__main__':
    import glib; glib.FAST=True
    if W=='film':
        A=AR[0]; fr=[int(x) for x in A.split(',') if x] if ',' in A else range(*map(int,A.split('-')))
        for f in fr: scene(f/(N-1)); out(D+(f'low{f:03d}.png' if LOW else f'{f:03d}.png'),*((270,585,8) if LOW else (640,1387,10)),film=False,ex=EX)
    if W=='env': scene(0); out(D+'env.png',*((360,780,12) if LOW else (1080,2340,40)),film=False,ex=EX)
    if W=='hero': scene(1); out(D+'hero.png',*((360,780,12) if LOW else (900,1950,40)),film=False,ex=EX)
