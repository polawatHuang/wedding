"""ศาลาไทย: หลังคาซ้อนสามชั้น ช่อฟ้า ใบระกา หางหงส์ หน้าบันลายดอกบัว"""
from lotus import *
import os
from PIL import Image,ImageDraw,ImageFilter
S='./out/'
def kanok():
    """ลายหน้าบัน: ดอกบัวกลาง ก้านขดกนกแตกใบสองข้าง (วาดเองทั้งหมด)"""
    n=900; im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im); c=n/2
    def leaf(x,y,a,L,w):
        P=[];Q=[]
        for j in range(17): t=j/16; b=a+1.1*t*t*(1 if w>0 else -1); r=abs(w)*math.sin(math.pi*t**.7)*(1-t*.2); px,py=x+math.cos(a+.5*(b-a))*L*t,y-math.sin(a+.5*(b-a))*L*t; P.append((px-math.sin(b)*r,py-math.cos(b)*r)); Q.append((px+math.sin(b)*r*.4,py+math.cos(b)*r*.4))
        d.polygon(P+Q[::-1],fill=255)
    for sg in(-1,1):
        for k,(x0,y0,R,tn) in enumerate(((.16,.80,.17,2.1),(.40,.84,.12,1.9),(.13,.50,.10,1.8),(.62,.89,.075,1.8))):
            cx=c+sg*(x0+R*.4)*c; cy=y0*n; pts=[]
            for j in range(90):
                t=j/89; a=tn*6.2832*t; r=R*n*.62*(1-t)**.9+4; x=cx+sg*math.cos(a)*r; y=cy-math.sin(a)*r; pts.append((x,y))
                if j%6==0 and t<.8: leaf(x,y,(a+.5) if sg>0 else math.pi-(a+.5),R*n*.34*(1-t*.5),(1 if sg>0 else -1)*R*n*.09)
            d.line(pts,fill=235,width=int(R*n*.085),joint='curve')
    for k in range(-3,4): # ดอกบัวกลาง
        a=math.pi/2+k*.42; L=n*(.20-.012*abs(k)); P=[]
        for sd in(-1,1):
            for j in range(15): t=j/14 if sd<0 else 1-j/14; w=n*.036*math.sin(math.pi*t**.8); P.append((c+math.cos(a)*L*t-math.sin(a)*w*sd,n*.72-math.sin(a)*L*t-math.cos(a)*w*sd))
        d.polygon(P,fill=255 if k%2==0 else 205); d.line(P+P[:1],fill=60,width=5)
    im.filter(ImageFilter.GaussianBlur(3)).save(S+'b/h_kanok.png')
def goldm(name='gd',c='#e9b355',r=.28):
    m=mat(name,lin(c),r,Metallic=1); n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=7; l.new(tc.outputs['Object'],nz.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.02; b.inputs['Strength'].default_value=.5; l.new(nz.outputs[0],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
def tilem(c1='#c9606c',c2='#e58f90'):
    m=mat('tile',lin(c1),.38,Coat_Weight=.4); n=m.node_tree.nodes;l=m.node_tree.links; uv=n.new('ShaderNodeUVMap'); br=n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.10; br.inputs['Row Height'].default_value=.12; br.inputs['Mortar Size'].default_value=.008; br.inputs['Mortar Smooth'].default_value=.6; br.inputs['Color1'].default_value=(*lin(c1),1); br.inputs['Color2'].default_value=(*lin(c2),1); br.inputs['Mortar'].default_value=(*lin('#8e3b48'),1); l.new(uv.outputs[0],br.inputs['Vector']); l.new(br.outputs[0],n['Principled BSDF'].inputs['Base Color']); b=n.new('ShaderNodeBump'); b.invert=True; b.inputs['Distance'].default_value=.03; l.new(br.outputs[1],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
def prof(HW,H,x): return H*(1-abs(x)/HW)**1.38
def tube(P,R,m,n=10,name='tb',flat=1):
    P=[Vector(p) for p in P]; V=[];F=[]
    for i,p in enumerate(P):
        T=(P[min(len(P)-1,i+1)]-P[max(0,i-1)]).normalized(); A=T.cross(Vector((0,1,0))); A=A.normalized() if A.length>1e-3 else Vector((1,0,0)); B=T.cross(A); r=R[i] if hasattr(R,'__len__') else R
        for k in range(n): a=k/n*6.2832; V.append(p+A*math.cos(a)*r+B*math.sin(a)*r*flat)
    F=[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(len(P)-1) for k in range(n)]; o=mesh(name,np.array([tuple(v) for v in V]),np.array(F),np.full(len(F),4)); o.data.materials.append(m); return o
def flame(x,y,z,dx,dz,s,m,out=[]):
    """ใบระกา/หางหงส์: เปลวแบนปลายสะบัด"""
    d=Vector((dx,0,dz)).normalized(); q=Vector((-d.z,0,d.x)); P=[]
    for j in range(9): t=j/8; P.append(Vector((x,y,z))+d*(s*t)+q*(s*.42*t*t))
    return tube(P,[s*.17*(1-t)**.8+.002 for t in [j/8 for j in range(9)]],m,8,'fl',.45)
def roof(HW,H,y0,y1,z,M,gable=True):
    nx=28; X=[HW*(i/nx*2-1) for i in range(nx+1)]; V=[];UV=[];acc=0
    for y in(y0,y1):
        acc=0
        for i,x in enumerate(X):
            if i: acc+=math.hypot(X[i]-X[i-1],prof(HW,H,X[i])-prof(HW,H,X[i-1]))
            V.append((x,y,z+prof(HW,H,x))); UV.append((y,acc))
    n=nx+1; F=[(i,i+1,n+i+1,n+i) for i in range(nx)]; o=mesh('rf',np.array(V),np.array(F),np.full(nx,4),np.array(UV),np.array(F).ravel()); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.07; so.offset=-1; o.data.materials.append(M['tile'])
    for yy in (y0,): # ลำยอง
        for sg in(-1,1):
            P=[(sg*HW*t,yy-.05,z+prof(HW,H,HW*t)+.02) for t in [j/26 for j in range(27)]]; tube(P,.062,M['gold'],10,'bb',1.3)
            for j in range(2,26,2): # ใบระกาเรียงตามสันเอน
                t=j/26; x=sg*HW*t; e=.02; dz=prof(HW,H,HW*(t+e))-prof(HW,H,HW*(t-e)); nx_,nz_=-dz*sg,2*e*HW; k=math.hypot(nx_,nz_); flame(x,yy-.05,z+prof(HW,H,HW*t)+.05,nx_/k-.55*sg*0,nz_/k,.17,M['gold'])
            flame(sg*HW,yy-.05,z+.02,sg*.8,.65,.46,M['gold']) if sg<0 else tube([Vector((HW,yy-.05,z+.02))+Vector((.8,0,.65)).normalized()*(.46*t)+Vector((-.65,0,.8)).normalized()*(.46*.42*t*t) for t in [j/8 for j in range(9)]],[.46*.17*(1-t)**.8+.002 for t in [j/8 for j in range(9)]],M['gold'],8,'fl',.45)
    # ช่อฟ้า
    zt=z+H; P=[(0,y0-.05,zt),(0,y0-.10,zt+.18),(0,y0-.24,zt+.34),(0,y0-.26,zt+.52),(0,y0-.14,zt+.74),(0,y0-.10,zt+1.0),(0,y0-.18,zt+1.22)]
    Q=[]; 
    for i in range(len(P)-1):
        for t in(0,.33,.66): Q.append(tuple(np.array(P[i])*(1-t)+np.array(P[i+1])*t))
    Q.append(P[-1]); tube(Q,[.075*(1-i/len(Q))**.8+.006+(.03 if 4<i<8 else 0) for i in range(len(Q))],M['gold'],10,'cf')
    tube([(0,y0,zt+.03),(0,y1,zt+.03)],.055,M['gold'],8,'rg')
    for sg in(-1,1): tube([(sg*HW,y0,z+.0),(sg*HW,y1,z)],.045,M['gold'],8,'ev')
    if gable:
        k=.90; pts=[(HW*k*(i/20*2-1)) for i in range(21)]; V=[(x,y0+.06,z+.02+max(0,prof(HW,H,x)-.10)) for x in pts]; V+=[(HW*k,y0+.06,z-.04),(-HW*k,y0+.06,z-.04)]; o=mesh('gb',np.array(V),np.arange(len(V)),np.array([len(V)]),np.array([((v[0]/HW+1)/2*.96+.02,(v[2]-z)/H*.95+.03) for v in V]),np.arange(len(V)),smooth=False); o.data.materials.append(M['gable'])
def bx(x0,x1,y0,y1,z0,z1,m,bev=.02):
    me=bpy.data.meshes.new('bx'); me.from_pydata([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=bpy.data.objects.new('bx',me); bpy.context.collection.objects.link(o); o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; return o
def turned(x,y,z,prf,m,n=32):
    V=[(x+r*math.cos(i/n*6.2832),y+r*math.sin(i/n*6.2832),z+h) for r,h in prf for i in range(n)]; F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(prf)-1) for i in range(n)]; o=mesh('tn',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); return o
def sala():
    if not os.path.exists(S+'b/h_kanok.png'): kanok()
    M=dict(gold=goldm(),tile=tilem(),ivory=mat('iv',lin('#fff3e2'),.45,Coat_Weight=.3),wood=mat('wd',lin('#8c4a35'),.5),red=mat('rd',lin('#a8374a'),.45))
    g=mat('gable',lin('#a12f4a'),.35); n=g.node_tree.nodes;l=g.node_tree.links; p=n['Principled BSDF']; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(S+'b/h_kanok.png'); t.image.colorspace_settings.name='Non-Color'; u=n.new('ShaderNodeUVMap'); l.new(u.outputs[0],t.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(*lin('#8f2440'),1); mx.inputs[7].default_value=(*lin('#f0bd5c'),1); l.new(t.outputs[0],mx.inputs[0]); l.new(mx.outputs[2],p.inputs['Base Color']); l.new(t.outputs[0],p.inputs['Metallic']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.06; l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); M['gable']=g
    # ฐานและบันได
    bx(-2.0,2.0,-.2,4.2,.0,.30,M['ivory']); bx(-1.88,1.88,-.08,4.1,.30,.46,M['gold'],.01); bx(-1.94,1.94,-.14,4.15,.46,.56,M['ivory'])
    for i in range(3): bx(-.85,.85,-.2-.24*(3-i),-.1,.0,.14*(i+1)+.02,M['ivory'])
    for x in(-1.62,1.62):
        for y in(.05,1.35,2.65,3.95):
            bx(x-.17,x+.17,y-.17,y+.17,.56,.74,M['gold'],.02); bx(x-.115,x+.115,y-.115,y+.115,.74,2.72,M['ivory'],.03)
            for z in(.86,2.42): bx(x-.13,x+.13,y-.13,y+.13,z,z+.05,M['gold'],.01)
            turned(x,y,2.5,[(.12,0),(.13,.06),(.24,.22),(.21,.25),(.25,.28)],M['gold'])
    for x in(-1.62,1.62): bx(x-.1,x+.1,-.1,4.1,2.72,2.92,M['wood']); 
    for y in(.05,3.95): bx(-1.75,1.75,y-.1,y+.1,2.72,2.92,M['gold'])
    # ระแนงโค้งใต้คาน (สาหร่ายรวงผึ้ง)
    P=[(x,.0,2.72-.34*abs(x/1.5)**2.2) for x in [i/30*3-1.5 for i in range(31)]]; tube(P,.035,M['gold'],8)
    for i in range(1,30): x,y,z=P[i]; tube([(x,0,z),(x,0,2.74)],.012,M['gold'],6)
    for i in range(1,30,1): x,y,z=P[i]; flame(x,0,z,0,-1,.10,M['gold'])
    for sg in(-1,1): # ราวระเบียง
        bx(sg*1.62-.03,sg*1.62+.03,.05,3.95,1.10,1.17,M['gold'],.01)
        for i in range(34): y=.15+i*.112; tube([(sg*1.62,y,.58),(sg*1.62,y,1.1)],.018,M['ivory'],6)
    roof(2.15,1.15,-.45,1.2,2.86,M); roof(1.9,1.30,-.05,3.0,3.22,M); roof(1.62,1.42,.45,2.6,3.60,M)
    # ผ้าม่านโปร่งผูกข้างเสา
    vm=mat('vl',(1,.93,.90),.7,Alpha=.62)
    for sg in(-1,1):
        V=[];nu,nv=26,40
        for j in range(nv+1):
            t=j/nv; k=1-.62*math.exp(-((t-.55)/.22)**2)-.15*t; 
            for i in range(nu+1): u=i/nu; V.append((sg*(1.5-u*1.05*k*(1 if t<.55 else .75+.25*(t-.55)*1.4)),.12+.045*math.sin(u*22)*(.4+.6*k),2.70-t*2.12))
        F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]; o=mesh('vl',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(vm); tube([(sg*1.5,.05,1.52),(sg*1.28,.0,1.50),(sg*1.15,.08,1.54)],.03,M['gold'],8)
    L=bpy.data.lights.new('l','POINT'); L.energy=130; L.color=(1,.66,.32); L.shadow_soft_size=.4; o=bpy.data.objects.new('l',L); bpy.context.collection.objects.link(o); o.location=(0,1.8,2.35)
    return M
def group(fn,loc=(0,0,0),s=1,rz=0):
    old=set(bpy.data.objects); r=fn(); e=bpy.data.objects.new('grp',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=loc; e.scale=(s,)*3; e.rotation_euler=(0,0,rz); return r
