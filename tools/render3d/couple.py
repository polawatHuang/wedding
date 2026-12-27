import sys;sys.path.insert(0,'./out/b')
from human import *
from mathutils import noise
X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
EL=(-.62,-.78,0);ER=(-.62,.78,0)
# คีย์ท่า: root=(หมุนรอบตัว, x, y) ที่เหลือเป็นองศาของข้อต่อ
def armpose(p):
    g=p.get; o={}
    for s,sg,E in(('L',1,EL),('R',-1,ER)):
        o['upperarm01.'+s]=[(X,-g('sw'+s,0)),(Z,-sg*g('dn'+s,40))]; o['lowerarm01.'+s]=[(Z,-sg*g('in'+s,0)),(E,g('el'+s,12))]
        o['clavicle.'+s]=[(Z,sg*g('sh'+s,0))]
        o['upperleg01.'+s]=[(X,-g('lg'+s,0)),(Z,-sg*g('lz'+s,6))]; o['lowerleg01.'+s]=[(X,g('kn'+s,2))]; o['foot.'+s]=[(X,g('ft'+s,0)),(Z,sg*g('lz'+s,6))]
        o['wrist.'+s]=[(X,g('wr'+s,0))]
        for f in range(2,6): o[f'finger{f}-1.{s}']=[(E if 0 else (0,0,1),-sg*12)]; o[f'finger{f}-2.{s}']=[((0,0,1),-sg*16)]
    o['spine03']=[(X,g('bend',0)),(Y,g('tw',0)),(Z,g('side',0))]; o['neck01']=[(X,g('nk',0)),(Y,g('nty',0))]; o['head']=[(X,g('hd',0)),(Z,g('ht',0)),(Y,g('hy',0))]
    return o
TUX=[('outfits','toigo_suit_with_jacket_and_bowtie',dict(tint=(.035,.032,.04),rough=.75)),('hair','short04',dict(tint=(.5,.36,.28),rough=.45)),('shoes','shoes02',dict(tint=(.05,.05,.05),rough=.25)),('eyebrows','eyebrow001',dict(tint=(.3,.2,.15)))]
EYE=[('eyeMesh',None,dict(file='eyes_brown.png',alpha=False,rough=.1))]
def root(objs,g):
    e=bpy.data.objects.new('root',None); bpy.context.collection.objects.link(e); e.rotation_euler=(0,0,math.radians(g[0])); e.location=(g[1],g[2],0)
    for o in objs: o.parent=e
    return e
def man(p):
    m=human('man',MALE,'young_caucasian_male',armpose(p),TUX+EYE,tone=(.86,.76,.70)); objs=[o for k,o in m.items() if k not in('P','J')]
    z=m['P'][:,2].min(); m['z']=z
    for o in objs: o.location.z=-z
    root(objs,p['root']); return m
def satin():
    m=mat('satin',(.97,.93,.91),.4,sheen=.3,sss=.05); n=m.node_tree.nodes;l=m.node_tree.links
    w=n.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value=95; t=n.new('ShaderNodeTexCoord'); l.new(t.outputs['Object'],w.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.18; b.inputs['Distance'].default_value=.004; l.new(w.outputs['Distance'],b.inputs['Height']); l.new(b.outputs['Normal'],n['Principled BSDF'].inputs['Normal']); return m
def woman(p,train=1.0,color=None,hair='rehmanpolanski_hair_bun_brown',flare=1,name='fem'):
    HAIR=[('hair',hair,dict(tint=(.62,.42,.34) if 'bun' in hair else (.45,.3,.24),rough=.42)),('eyebrows','eyebrow004',dict(tint=(.4,.25,.2)))]
    ps=armpose(p); f=human('fem',FEM,'young_caucasian_female',ps,HAIR+EYE,'spine04____head',(.93,.84,.79)); objs=[o for k,o in f.items() if k not in('P','J')]
    R=shape(FEM); M,J=pose_mats(R,ps); w=wmat(); F=BA['faceVerts'].reshape(-1,4); body=(F<13380).all(1)
    bi={b['name']:i for i,b in enumerate(BM['bones'])}
    arm=w[:,[i for n,i in bi.items() if any(k in n for k in('arm','wrist','finger','meta'))]].sum(1); 
    y=R[:,1]; yb=J['breast.L____head'][1]; yh=J['upperleg01.L____head'][1]
    yw=J['spine04____head'][1]
    # ท่อนบน: คัดผิวลำตัวแล้วดันออกเป็นผ้า ขอบบนเว้ารูปหัวใจ
    N=np.zeros_like(R); q=R[F[body]]; fn=np.cross(q[:,2]-q[:,0],q[:,3]-q[:,1]); 
    for k in range(4): np.add.at(N,F[body][:,k],fn)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    top=yb+.34-.55*np.clip(-(R[:,2]-.2),0,1)*.9
    ok=(y<top)&(y>yh-.2)&(arm<.35); sel=body&ok[F].all(1); B=R+N*.075
    # ให้ผ้าพาดเรียบเหนือหน้าอก
    bn=(sel.sum() and np.setdiff1d(np.unique(F[sel]),[])); cnt=np.bincount(F[sel].ravel(),minlength=len(R)); al=np.bincount(F[body].ravel(),minlength=len(R)); ed=(cnt>0)&(cnt<al)&(y>yb-.3)&(arm<.5); B[ed,1]=np.maximum(B[ed,1],top[ed]); V=skin(B,w,M); used=np.unique(F[sel]); mp=-np.ones(len(R),int); mp[used]=range(len(used)); sat=satin()
    if color: sat.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=0; sat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.72; sat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*color,1)
    o=mesh('bodice',tobl(V[used]),mp[F[sel]],np.full(sel.sum(),4)); o.data.materials.append(sat); so=o.modifiers.new('so','SOLIDIFY'); so.thickness=.004; sm=o.modifiers.new('sm','SMOOTH'); sm.iterations=14 if color else 5; sb=o.modifiers.new('s','SUBSURF'); sb.render_levels=2; objs.append(o)
    # กระโปรง: ผิวหมุนรอบเอว จีบลึกขึ้นเมื่อใกล้พื้น หางลากด้านหลัง
    P=f['P']; z0=P[:,2].min(); yw=(J['spine04____head'][1] if 'spine04____head' in J else yh+1); torso=(arm<.1)&(np.arange(len(R))<13380)
    band=torso&(abs(y-yw)<.18); c=R[band].mean(0); rx=(R[band][:,0].max()-R[band][:,0].min())/2+.14; rz=(R[band][:,2].max()-R[band][:,2].min())/2+.2
    hb=torso&(abs(y-yh)<.5); hx=abs(R[hb][:,0]).max()+.12; hz=(R[hb][:,2].max()-R[hb][:,2].min())/2+.12; hc=(R[hb][:,2].max()+R[hb][:,2].min())/2
    na,nh=360,90; fl=R[:13380,1].min(); H=yw-fl; VV=[]
    for j in range(nh+1):
        t=j/nh; h=t*H; ht=(yw-yh)/H; k=min(1,t/ht); k=(1-(1-k)**2); fr=max(0,(t-ht*.7)/(1-ht*.7))
        for i in range(na):
            a=i/na*2*math.pi; ca,sa=math.cos(a),math.sin(a)
            bx=rx+(hx-rx)*k+fr**1.15*3.6*flare; bz=rz+(hz-rz)*k+fr**1.15*3.3*flare
            if sa<0: bz+=train*(fr**2.6)*5.2*(-sa)**1.5
            fo=(.55*math.sin(13*a+1.3*math.sin(2*a)+.8*t)+.3*math.sin(23*a+2+2*math.sin(3*a))+.5*noise.noise(Vector((ca*2.2,sa*2.2,t*1.2))))
            r=1+fo*.115*fr**.8*(1.25-.35*fr); zc=c[2]+(hc-c[2])*k
            VV.append((bx*r*ca,yw-h+(.05*fo*fr if t>.97 else 0),zc+bz*r*sa))
    VV=np.array(VV); FF=[(j*na+i,(j+1)*na+i,(j+1)*na+(i+1)%na,j*na+(i+1)%na) for j in range(nh) for i in range(na)]
    # ตามสะโพกเฉพาะส่วนบน
    Rm=np.array([bi['root']]); T=M[bi['root']]; VV=(np.c_[VV,np.ones(len(VV))]@T.T)[:,:3]
    o=mesh('skirt',tobl(VV),np.array(FF),np.full(len(FF),4)); o.data.materials.append(sat); objs.append(o)
    z=tobl(np.array([[0,fl,0]]))[0,2]
    z0=z
    for o in objs: o.location.z=-z
    # ผ้าคลุมผมโปร่ง
    hj=f['J']['head>']; hb=f['J']['head']; vv=[];n1,n2=60,60
    for j in range(n2+1):
        t=j/n2*.5
        for i in range(n1+1):
            u=i/n1*2-1; wd=.05+.30*t**.8; z=hj.z-.07-t*(hj.z-.07-tobl(np.array([[0,fl,0]]))[0,2])*.97
            back=hb.y+.10+.02*math.sin(t*3)+.16*t**1.5+.5*train*max(0,t-.6)**1.6+.022*t*math.sin(u*17+1.5*math.sin(t*3))*(1+t)-.06*u*u*(1-t)
            vv.append((hb.x+u*wd,back,z))
    o=mesh('veil',np.array(vv),np.array([(j*(n1+1)+i,j*(n1+1)+i+1,(j+1)*(n1+1)+i+1,(j+1)*(n1+1)+i) for j in range(n2) for i in range(n1)]),np.full(n1*n2,4)); o.data.materials.append(mat('tulle',(1,.97,.95),.6,Alpha=.42)); f['veil']=o
    if not color: objs.append(o)
    else: bpy.data.objects.remove(o)
    f['z']=z0; f['root']=root(objs,p['root']); f['skirt']=objs[-1]; return f
WALK_M=dict(root=(180,-.27,0),swL=4,swR=-4,elL=12,elR=16,dnL=34,dnR=30)
WALK_F=dict(root=(180,.27,0),swL=4,swR=8,elL=22,elR=14,dnL=42,dnR=30)
KISS_M=dict(root=(90,-.2,0),swL=27,swR=26,elL=12,elR=10,inL=66,inR=66,dnL=40,dnR=40,bend=6,nk=12,hd=12,ht=-12,lgL=5,lgR=-7)
KISS_F=dict(root=(-90,.17,0),swL=108,swR=102,elL=12,elR=16,inL=38,inR=34,dnL=54,dnR=54,bend=3,nk=-8,hd=-14,ht=-9)

def bouquet(f,k=1):
    if k<.05: return
    """ช่อดอกไม้ในมือขวาเจ้าสาว ใช้กุหลาบชุดเดียวกับกรอบ"""
    from flora import rose,petalmat,sprig,leafmat,bake,put,PAL
    import random; rd=random.Random(2); h=(f['J']['finger3-1.R']+f['J']['finger3-2.R'])/2-Vector((0,0,f['z'])); w=(f['J']['wrist.R']-Vector((0,0,f['z']))); d=(h-w).normalized()
    R=[bake(rose(k,petalmat(k,*PAL[k]),i,n=26,nu=9,nv=9)) for i,k in enumerate(('wine','blush','peach','clay'))]; lm=leafmat('q','#2c3310','#8b9a4a'); S=[bake(sprig('s',lm,i,n=7)) for i in range(3)]; c=h+d*.07
    for i in range(24):
        v=Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1))).normalized()*.085; o=put(rd.choice(R),c+v,rd.uniform(.028,.05)*k); o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); o.parent=f['root']
        if i%2==0: o=put(rd.choice(S),c+v*.6,.05*k); o.rotation_euler=v.to_track_quat('X','Z').to_euler(); o.parent=f['root']
def lights():
    world((1,.80,.76),.75); area((.3,4.5,4.0),(0,0,1.2),2.2,520,(1,.80,.62)); area((-3.4,1.6,2.2),(0,0,1.1),1.5,150,(1,.62,.6)); area((2.4,-4.4,2.8),(0,0,1.1),3,230,(1,.88,.82))
def lerp(a,b,t):
    o={}
    for k in set(a)|set(b):
        if k=='root': o[k]=tuple(x+(y-x)*t for x,y in zip(a[k],b[k]))
        else: o[k]=a.get(k,D.get(k,0))*(1-t)+b.get(k,D.get(k,0))*t
    return o
D=dict(dnL=40,dnR=40,elL=12,elR=12,lzL=6,lzR=6,knL=2,knR=2)
ss=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
def frame(i):
    """0-20 เดิน, 18-38 หันหากัน, 34-50 โน้มจูบ"""
    KF=dict(KISS_F); KF['root']=(270,*KISS_F['root'][1:]); turn=ss((i-18)/19); kiss=ss((i-33)/16); walk=1-ss((i-15)/8); th=i/20*2*math.pi*1.25
    nearM=dict(root=(90,-.31,0),swL=22,swR=14,elL=30,elR=34,inL=20,inR=20,dnL=38,dnR=38,hd=6,nk=4); nearF=dict(root=(270,.30,0),swL=48,swR=44,elL=34,elR=34,dnL=48,dnR=48,hd=-6,nk=-4)
    m=lerp(lerp(WALK_M,nearM,turn),KISS_M,kiss); f=lerp(lerp(WALK_F,nearF,turn),KF,kiss)
    look=math.sin(math.pi*ss((i-4)/16))*(1-turn); m['hy']=-34*look; f['hy']=30*look  # แอบหันมองกันก่อน
    for p,ph in((m,0),(f,math.pi)):
        s=math.sin(th+ph)*walk; p['lgL']=p.get('lgL',0)+15*s; p['lgR']=p.get('lgR',0)-15*s; p['knL']=p.get('knL',2)+walk*16*max(0,math.cos(th+ph)); p['knR']=p.get('knR',2)+walk*16*max(0,-math.cos(th+ph)); p['swL']=p.get('swL',0)-7*s; p['swR']=p.get('swR',0)+5*s; p['tw']=2.5*s
    return m,f,.62+.0*i
if __name__=='__main__':
    S='./out/f/cp/'; os.makedirs(S,exist_ok=True)
    fr=[int(x) for x in sys.argv[-1].split(',')] if ',' in sys.argv[-1] else range(*map(int,sys.argv[-1].split('-')))
    for i in fr:
        clear(); a,b,tr=frame(i); man(a); f=woman(b,tr); bouquet(f,1-ss((i-23)/6)); lights(); setup(620,620,30,exposure=.7,look='AgX - Medium High Contrast'); c=cam((.16,-12,1.5),(.16,0,.98),lens=171); render(S+f'{i:03d}.png')
