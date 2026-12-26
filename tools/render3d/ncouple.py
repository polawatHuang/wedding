"""คู่บ่าวสาวนั่งบนพระจันทร์เสี้ยว: ncouple.py <เฟรม> [low]"""
import sys; ARGV=sys.argv[1]; LOW='low' in sys.argv; sys.argv=['x','0,']
exec(open('./thai.py').read().split("if __name__")[0].replace("ARGV=sys.argv[1]; LOW='low' in sys.argv;",""))
from nlib import crescent,moonmat,star,bake,put
def glitter(name,c0,c1,h=1.0):
    """ผ้าไล่สีจากงาช้างลงน้ำเงิน โรยเกล็ดดาว"""
    m=mat(name,lin(c0),.42,sheen=.4); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; uv=n.new('ShaderNodeUVMap'); s=n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs[0],s.inputs[0]); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.25; r.color_ramp.elements[0].color=(*lin(c0),1); r.color_ramp.elements[1].position=1; r.color_ramp.elements[1].color=(*lin(c1),1); l.new(s.outputs[1],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color'])
    tc=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=62; l.new(tc.outputs['Object'],v.inputs[0]); q=n.new('ShaderNodeMath'); q.operation='LESS_THAN'; q.inputs[1].default_value=.16; l.new(v.outputs['Distance'],q.inputs[0]); sp=n.new('ShaderNodeSeparateColor'); l.new(v.outputs['Color'],sp.inputs[0]); g=n.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.55; l.new(sp.outputs[0],g.inputs[0]); k=n.new('ShaderNodeMath'); k.operation='MULTIPLY'; l.new(q.outputs[0],k.inputs[0]); l.new(g.outputs[0],k.inputs[1]); p.inputs['Emission Color'].default_value=(1,.86,.58,1); k2=n.new('ShaderNodeMath'); k2.operation='MULTIPLY'; k2.inputs[1].default_value=1.5; l.new(k.outputs[0],k2.inputs[0]); l.new(k2.outputs[0],p.inputs['Emission Strength']); return m
def sit(b): # เลื่อนสะโพกลงบนจันทร์
    return b
HIP=.98
def groom2(p):
    TX=[('outfits','toigo_suit_with_jacket_and_bowtie',dict(tint=(.07,.09,.20),rough=.7)),('hair','short04',dict(tint=(.20,.15,.13),rough=.42)),('shoes','shoes02',dict(tint=(.04,.04,.05),rough=.2)),('eyebrows','eyebrow001',dict(tint=(.14,.10,.09)))]
    m=human('man',dict(MALE,**SM),'young_asian_male',armpose(p),TX+EYE,tone=(1.0,.92,.86)); objs=[o for k,o in m.items() if k not in('P','J')]; z=m['J']['upperleg01.L'].z
    for o in objs: o.location.z=-z
    m['root']=root(objs,p['root']); return m
def bride2(p,i):
    ps=armpose(p); f=human('fem',dict(FEM,**SM),'young_asian_female',ps,[('hair','rehmanpolanski_hair_bun_brown',dict(tint=(.34,.23,.18),rough=.4)),('eyebrows','eyebrow004',dict(tint=(.2,.14,.12)))]+EYE,'spine04____head',(1.0,.94,.89)); O=[o for k,o in f.items() if k not in('P','J')]
    R=shape(FEM); M,J=pose_mats(R,ps); N=normals(R); x,y,z=R.T; arm=bones('arm','wrist','finger','meta'); yb=yy(J,'breast.L'); yh=yy(J,'upperleg01.L'); yw=yy(J,'spine04'); T=np.arange(len(R))<13380; G=glitter('gw','#fff3e6','#8c9be6')
    top=yb+.36-.5*np.clip(-(z-.2),0,1)*.9
    fx=lambda B:np.c_[B[:,0],np.where(B[:,1]>top-.15,np.minimum(B[:,1],top),B[:,1]),B[:,2]]; O.append(garment('bod',R,N,M,(y<top+.14)&(y>yh-.4)&(arm<.35),.07,G,5,fix=fx,uv=np.c_[np.zeros(len(R)),np.zeros(len(R))]))
    # กระโปรงไหลตามต้นขา ผ่านเข่า แล้วทิ้งชายปลิวไปด้านข้าง
    P=f['P']; Jb=f['J']; hip=(Jb['upperleg01.L']+Jb['upperleg01.R'])/2; kn=(Jb['lowerleg01.L']+Jb['lowerleg01.R'])/2; ft=(Jb['foot.L']+Jb['foot.R'])/2; wa=Jb['spine04']; ph=i/12*6.2832
    path=[wa+Vector((0,0,.0)),(wa+hip)/2+Vector((0,-.02,.0)),hip+Vector((0,-.10,.03)),hip.lerp(kn,.55)+Vector((0,0,.015)),kn+Vector((0,-.045,.0)),kn.lerp(ft,.35)+Vector((.03,-.10,0)),kn.lerp(ft,.8)+Vector((.10,-.10,0)),ft+Vector((.22,-.04,-.10)),ft+Vector((.40,.05,-.24))]; rad=[(.125,.095),(.155,.115),(.185,.125),(.19,.105),(.185,.105),(.22,.13),(.29,.17),(.38,.21),(.50,.24)]
    n=len(path); na,nh=300,110; V=[];UV=[]
    def cr(A,t):
        k=min(n-2,int(t)); u=t-k; q=[A[max(0,k-1)],A[k],A[k+1],A[min(n-1,k+2)]]; return .5*((2*q[1])+(q[2]-q[0])*u+(2*q[0]-5*q[1]+4*q[2]-q[3])*u*u+(3*q[1]-q[0]-3*q[2]+q[3])*u**3)
    PA=[np.array(v) for v in path]; RA=[np.array(r) for r in rad]
    for j in range(nh+1):
        t=j/nh*(n-1); c=cr(PA,t); d=cr(PA,min(n-1,t+.05))-cr(PA,max(0,t-.05)); d/=np.linalg.norm(d); X=np.array([1.,0,0]); X=X-d*X.dot(d); X/=np.linalg.norm(X); Y=np.cross(d,X); rx,ry=cr(RA,t); fr=max(0,(j/nh-.42)/.58); 
        for a_ in range(na):
            a=a_/na*6.2832; w=1+fr*(.13*math.sin(9*a+2*fr+ph*0)+.07*math.sin(16*a+1.5-3*fr)+.05*math.sin(5*a+ph+4*fr)); e=.02*fr*math.sin(3*a+ph); V.append(c+X*math.cos(a)*rx*w+Y*math.sin(a)*ry*w+np.array([.05*fr**2*math.sin(ph+a),0,e])); UV.append((a_/na,(j/nh)**1.4))
    F=np.array([(j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i) for j in range(nh) for i in range(na)]); o=mesh('sk',np.array(V),F,np.full(len(F),4),np.array(UV),F.ravel()); o.data.materials.append(G); O.append(o)
    hj=np.array(Jb['head>']); hb=np.array(Jb['head']); vv=[];n1,n2=50,60 # ผ้าคลุมปลิวตามลม
    for j in range(n2+1):
        t=j/n2
        for q in range(n1+1): u=q/n1*2-1; wd=.05+.24*t**.8; vv.append((hb[0]+u*wd+.44*t**1.35+.02*math.sin(5*t+ph),hb[1]+.10+.10*t+.03*math.sin(u*11+4*t+ph)*t,hj[2]-.06-.85*t+.24*t*t+.05*math.sin(4*t-ph)*t))
    o=mesh('veil',np.array(vv),np.array([(j*(n1+1)+q,j*(n1+1)+q+1,(j+1)*(n1+1)+q+1,(j+1)*(n1+1)+q) for j in range(n2) for q in range(n1)]),np.full(n1*n2,4)); o.data.materials.append(mat('tulle',(.92,.94,1),.6,Alpha=.34)); O.append(o)
    z=Jb['upperleg01.L'].z
    for o in O: o.location.z-=z
    # ดาวทองติดผม
    GD=goldm('hs','#f6cf7e',.2); ST=star(GD)
    for k in range(-3,4): o=put(ST,Vector(hj)+Vector((k*.026,.0-.004*k*k,.012-.0028*k*k-z)),.017-.0018*abs(k)); o.rotation_euler=(math.pi/2-.3,0,k*.2); O.append(o)
    f['root']=root(O,p['root']); return f
def frame2(i):
    a=i/12*math.pi; s=math.sin(a-math.pi/2)*.5+.5; w=math.sin(i/12*math.pi)
    pm=dict(root=(8,-.215,.0),lgL=80,lgR=84,knL=96+5*s,knR=74-10*s,lzL=-7,lzR=5,ftL=18,ftR=16,dnL=40,dnR=42,swL=6,swR=20,elL=20,elR=30,ht=-7-2*s,hy=20,hd=6,bend=1)
    pf=dict(root=(-8,.215,-.0),lgL=80,lgR=80,knL=70-6*s,knR=66+6*s,lzL=0,lzR=0,ftL=24,ftR=24,dnL=46,dnR=46,swL=16,swR=16,elL=40,elR=40,ht=15+2*s,hy=-14,hd=5,side=5+1*s,bend=2)
    return pm,pf
def fix(b): # Body คิดความสูงจากเท้า ท่านั่งต้องคิดจากสะโพก
    b.up=np.array([b.p['root'][1],b.p['root'][2],-tobl(np.atleast_2d(b.j('upperleg01.L')))[0,2]]); b.go(); return b
if __name__=='__main__':
    D='./out/f/ni/cp/'; os.makedirs(D,exist_ok=True)
    fs=[int(x) for x in ARGV.split(',') if x] if ',' in ARGV else range(*map(int,ARGV.split('-')))
    for i in fs:
        clear(); pm,pf=frame2(i); m=fix(Body('m',pm)); f=fix(Body('f',pf))
        # แขนชายโอบหลัง มือแตะเอวเจ้าสาวอีกฝั่ง มืออีกข้างกุมมือกันบนตัก
        solve(m,'L',f.loc(.165,.02,.24),nz([.35,-.75,-.25]),nz([-1,-.2,0]),nz([.2,1,-.5]),1)
        lap=np.array([.0,-.40,.135]); solve(m,'R',lap+np.array([-.085,.02,.03]),nz([.95,-.25,-.12]),nz([.1,.1,-1]),nz([-.8,.2,-.6]),1)
        solve(f,'R',lap+np.array([.12,.03,.005]),nz([-.95,-.2,.02]),nz([0,0,-1]),nz([.1,.2,-1]),1); solve(f,'L',f.loc(.13,-.36,.13),nz([-.75,-.6,-.1]),nz([0,0,-1]),nz([.8,.2,-.6]),1)
        groom2(pm); bride2(pf,i)
        MM=moonmat(.5); o=crescent(MM,1.28,.40,1.10,.30,disp=.5); o.rotation_euler=(0,math.radians(-(90+16)),0); o.location=(.02,.10,.955); bpy.context.view_layer.update()
        world((.42,.48,.95),.42); area((-3,-5,4),(0,0,.3),2.5,260,(.88,.90,1)); area((2.5,3.5,3),(0,0,.4),2,420,(1,.80,.52)); area((0,-2.2,-1.6),(0,0,0),1.6,46,(1,.80,.50)); area((-3,3,1.5),(0,0,.5),1.5,200,(.60,.66,1))
        setup(*((420,420,8) if LOW else (640,640,26)),exposure=.35,look='AgX - Medium High Contrast'); c=cam((0,-14,.9),(.02,0,.40),lens=50,ortho=None); c.data.lens=36*14/3.42; render(D+f'{"low" if LOW else ""}{i:03d}.png')
