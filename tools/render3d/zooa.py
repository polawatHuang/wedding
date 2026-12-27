"""สัตว์ของธีมสวนสัตว์: ปั้นจากทรงกลมกับกรวยมนที่หลอมเข้าหากัน แล้วใส่กระดูกให้ขยับได้
ทุกตัวหันหน้าไปทาง +x ยืนบน z=0 สีคิดที่ท่าตั้งต้นจึงไม่ไหลเวลาขยับ
zooa.py <ชื่อสัตว์,...> [low] = ภาพตรวจงาน"""
import sys,os; ARG=sys.argv[1:]
from kit7 import *
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
A3=lambda *a:np.array(a,float)
def rotm(ax,deg):
    ax=A3(*ax)/np.linalg.norm(ax); a=math.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
_SP={}
def fsph(m,r=1,seg=14,sc=(1,1,1)):
    """ทรงกลมที่ไม่เรียก bpy.ops (ops อัปเดตทั้งฉากทุกครั้ง ช้ามากในหนังหลายเฟรม) และใช้เมชซ้ำ"""
    k=(m.name,r,seg,sc); d=_SP.get(k)
    try:
        if d and d.name: return d
    except ReferenceError: pass
    n,h=seg,seg//2+2; V=[(0,0,r*sc[2])]+[(r*sc[0]*math.sin(a)*math.cos(b),r*sc[1]*math.sin(a)*math.sin(b),r*sc[2]*math.cos(a)) for a in np.linspace(0,math.pi,h+1)[1:-1] for b in np.arange(n)/n*6.28318]+[(0,0,-r*sc[2])]; F=[];S=[]
    for j in range(n): F+=[0,1+j,1+(j+1)%n]; S.append(3)
    for i in range(h-2):
        for j in range(n): F+=[1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n]; S.append(4)
    b=1+(h-2)*n
    for j in range(n): F+=[b+j,b+n,b+(j+1)%n]; S.append(3)
    o=mesh('sph',np.array(V),np.array(F),np.array(S)); d=o.data; d.materials.append(m); bpy.data.objects.remove(o); d.use_fake_user=True; _SP[k]=d; return d
A_.sph=lambda m,r=1,seg=14: fsph(m,r,seg)
def ball(m,sx=1,sy=1,sz=1,seg=18): return fsph(m,1,seg,(sx,sy,sz))
Xa,Ya,Za=(1,0,0),(0,1,0),(0,0,1)
class Spec:
    def __init__(s): s.B={}; s.P=[]; s.O=[]; s.k=.08
    def bone(s,n,par,a,b=None): s.B[n]=(par,A3(*a),A3(*(b if b is not None else a)))
    def cone(s,bn,a,b,ra,rb,k=None): s.P.append(('c',bn,A3(*a),A3(*b),ra,rb,k))
    def ell(s,bn,c,r,R=None,k=None): s.P.append(('e',bn,A3(*c),A3(*r),R if R is not None else np.eye(3),0,k))
    def chain(s,n,par,pts,rs,k=None):
        for i in range(len(pts)-1): q=f'{n}{i}'; s.bone(q,par if i==0 else f'{n}{i-1}',pts[i],pts[i+1]); s.cone(q,pts[i],pts[i+1],rs[i],rs[i+1],k)
def sd(p,X):
    if p[0]=='c': _,_,a,b,ra,rb,_=p; ab=b-a; L=ab@ab+1e-12; t=np.clip(((X-a)@ab)/L,0,1); return np.linalg.norm(X-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
    _,_,c,r,R,_,_=p; q=(X-c)@R; k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def build(s,res):
    lo=np.min([np.minimum(p[2],p[3])-max(p[4],p[5]) if p[0]=='c' else p[2]-max(p[3]) for p in s.P],0)-.12; hi=np.max([np.maximum(p[2],p[3])+max(p[4],p[5]) if p[0]=='c' else p[2]+max(p[3]) for p in s.P],0)+.12
    n=np.ceil((hi-lo)/res).astype(int); ax=[lo[i]+np.arange(n[i])*res for i in range(3)]; D=np.full(n,9.,'f4')
    for p in s.P:
        k=p[6] or s.k
        if p[0]=='c': l=np.minimum(p[2],p[3])-max(p[4],p[5]); h=np.maximum(p[2],p[3])+max(p[4],p[5])
        else: l=p[2]-max(p[3]); h=p[2]+max(p[3])
        i0=np.maximum(((l-2.2*k-lo)/res).astype(int),0); i1=np.minimum(((h+2.2*k-lo)/res).astype(int)+2,n); sl=tuple(slice(a,b) for a,b in zip(i0,i1)); X=np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)],indexing='ij'),-1); d=sd(p,X).astype('f4'); e=D[sl]; q=np.maximum(k-np.abs(e-d),0)/k; D[sl]=np.minimum(e,d)-q*q*q*k/6
    V,F,_,_=marching_cubes(D,0,spacing=(res,)*3); V=V+lo; F=F[:,::-1]
    # น้ำหนักกระดูก: ใกล้ผิวของชิ้นไหนตามชิ้นนั้น
    names=list(s.B); W=np.zeros((len(V),len(names))); own=np.full(len(V),9.); ow=np.zeros(len(V),int)
    for j,p in enumerate(s.P): d=np.maximum(sd(p,V),0)+.012; i=names.index(p[1]); W[:,i]=np.maximum(W[:,i],1/d**2.6); m=d<own; own[m]=d[m]; ow[m]=j
    W/=W.sum(1,keepdims=True); return V,F,W,names,ow
CACHE={}
def geo(sp,res):
    if (sp,res) not in CACHE:
        f=f'tex/zoo_{sp}_{int(res*1e4)}.npz'; src=os.path.getmtime('zooa.py')
        if os.path.exists(f) and os.path.getmtime(f)>src: d=np.load(f,allow_pickle=True); CACHE[sp,res]=(SP[sp](),d['V'],d['F'],d['W'],list(d['n']),d['C'])
        else: s=SP[sp](); V,F,W,n,ow=build(s,res); C=s.color(V,ow,s); np.savez(f,V=V.astype('f4'),F=F.astype('i4'),W=W.astype('f4'),n=np.array(n),C=C.astype('f4')); CACHE[sp,res]=(s,V,F,W,n,C)
    return CACHE[sp,res]
def fk(s,pose):
    """pose: กระดูก → [(แกน, องศา), ...] หรือ ('t',dx,dy,dz)"""
    M={}
    for n,(par,a,b) in s.B.items():
        L=np.eye(4)
        for q in pose.get(n,[]):
            T=np.eye(4)
            if q[0]=='t': T[:3,3]=q[1:]
            else: R=rotm(*q); T[:3,:3]=R; T[:3,3]=a-R@a
            L=T@L
        M[n]=(M[par] if par else np.eye(4))@L
    return M
_MT={}
def skin_mat(rough=.62,sheen=.35,name='zsk',bump=.10,coat=0.):
    m=bpy.data.materials.get(name)
    if m: return m
    m=mat(name,(1,1,1),rough,sheen=sheen,sss=.06,Coat_Weight=coat); n=m.node_tree.nodes;l=m.node_tree.links; p=n['Principled BSDF']; a=n.new('ShaderNodeAttribute'); a.attribute_name='col'; l.new(a.outputs['Color'],p.inputs['Base Color']); r=n.new('ShaderNodeAttribute'); r.attribute_name='rest'; z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=46; z.inputs['Detail'].default_value=4; l.new(r.outputs['Vector'],z.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.02; b.inputs['Strength'].default_value=bump; l.new(z.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); return m
def animal(sp,loc=(0,0,0),rz=0.,s=1.,pose={},res=.016,deco=None,sm=None):
    """วางสัตว์หนึ่งตัว คืน (วัตถุว่างแม่, เมทริกซ์กระดูก)"""
    S,V,F,W,n,C=geo(sp,res); M=fk(S,pose); T=np.stack([M[k] for k in n]); H=np.c_[V,np.ones(len(V))]; P=np.zeros((len(V),3))
    for j in range(len(n)):
        w=W[:,j]; k=w>1e-3
        if k.any(): P[k]+=w[k,None]*(H[k]@T[j].T)[:,:3]
    P/=np.where(W>1e-3,W,0).sum(1,keepdims=True); o=mesh('an',P,F,np.full(len(F),3)); a=o.data.color_attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype('f4').ravel()); r=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); r.data.foreach_set('vector',V.astype('f4').ravel()); o.data.materials.append(sm or skin_mat()); md=o.modifiers.new('s','SMOOTH'); md.iterations=3; md.factor=.5
    e=bpy.data.objects.new('ani',None); bpy.context.collection.objects.link(e); o.parent=e; e.location=loc; e.rotation_euler=(0,0,math.radians(rz)); e.scale=(s,)*3; old=set(bpy.data.objects); done=set(old)
    def on(b,fn):
        """ของที่ติดกระดูก b วาดที่ท่าตั้งต้น แล้วขยับตาม"""
        f=set(bpy.data.objects); fn(); g=bpy.data.objects.new('bn_'+b,None); bpy.context.collection.objects.link(g)
        for q in bpy.data.objects:
            if q not in f and q is not g and not q.parent: q.parent=g
        g.parent=e; g.matrix_local=Matrix(M[b].tolist())
    S.extra(on,S) if hasattr(S,'extra') else None
    if deco: deco(on,S)
    return e,M
# ---------- วัสดุของรายละเอียด ----------
def m_(n,c,r=.4,**k): return bpy.data.materials.get(n) or mat(n,lin(c),r,**k)
def eye(x,y,z,r,sg,look=(.8,.55,.12),lash=True,white=True,lid=None):
    """ตากลมดำเงา มีแสงตาและขนตา"""
    d=A3(look[0],sg*look[1],look[2]); d/=np.linalg.norm(d); b=ball(m_('eyb','#1c1210',.04,Coat_Weight=1),1,1,1,28); o=put(b,(x,y,z),r)
    if white: o=put(ball(m_('eyw','#ffffff',.2),1,1,1,12),tuple(A3(x,y,z)+d*r*.80+A3(.10*r,-.10*r*sg*0,.42*r)),r*.24); o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1); o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.8
    if lash:
        for k in(-1,0,1): p=A3(x,y,z)+A3(-.25+.45*k*.6,sg*.55,.78)*r; q=p+A3(-.10+.35*k,sg*.55,.40)*r*.9; tube([tuple(p),tuple((p+q)/2+A3(0,0,.03*r)),tuple(q)],r*.07,m_('eyb','#1c1210',.04),5)
def smile(P,r=.012,c='#5a3226'): tube(P,r,m_('sm'+c,c,.6),6)
_bz=lambda Q,u:(1-u)**3*Q[0]+3*u*(1-u)**2*Q[1]+3*u*u*(1-u)*Q[2]+u**3*Q[3]
hexc=lambda c:np.array(lin(c)[:3]); st=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); mix=lambda a,b,t:a+(b-a)*np.asarray(t)[:,None]
bone_of=lambda s,ow:np.array([p[1] for p in s.P])[ow]
def blush(C,V,c,r,col='#f29a8c',k=.6): d=np.linalg.norm(V-A3(*c),axis=1)/r; return mix(C,hexc(col),k*np.exp(-d**2*1.6))
def legs(s,xs,y,zt,rt,rb,foot,par='root',knee=.52,spl=.0,lift=0):
    for i,x in enumerate(xs):
        for sg in(-1,1): n=f"{'fh'[i>0]}{'RL'[sg>0]}"; zk=zt*knee; s.bone(n+'0',par,(x,sg*y,zt),(x,sg*(y+spl),zk)); s.bone(n+'1',n+'0',(x,sg*(y+spl),zk),(x,sg*(y+spl),foot)); s.cone(n+'0',(x,sg*y,zt),(x,sg*(y+spl),zk),rt,(rt+rb)/2); s.cone(n+'1',(x,sg*(y+spl),zk),(x,sg*(y+spl),foot),(rt+rb)/2,rb); s.ell(n+'1',(x+foot*.25,sg*(y+spl),foot*.62),(rb*1.22,rb*1.14,foot*.62),k=.03)
def tailb(s,p,pts,rs): s.chain('tl',p,pts,rs,.04)
# ---------- ช้าง ----------
def elephant():
    s=Spec(); s.k=.13; s.bone('root',None,(0,0,.95)); s.ell('root',(-.05,0,1.02),(.74,.52,.53)); s.ell('root',(-.42,0,.98),(.42,.47,.47)); s.bone('head','root',(.50,0,1.28)); s.ell('head',(.84,0,1.40),(.40,.40,.42)); s.ell('head',(.86,0,1.62),(.27,.29,.24),k=.10); s.ell('head',(1.00,0,1.20),(.27,.30,.24),k=.10)
    legs(s,(.40,-.48),.29,.80,.205,.185,.10,knee=.5); s.ell('root',(.33,0,.98),(.38,.44,.44))
    P=[(1.14,0,1.30),(1.34,0,1.12),(1.44,0,.90),(1.47,0,.70),(1.46,0,.52),(1.46,0,.37),(1.51,0,.25),(1.60,0,.19)]; s.chain('tk','head',P,[.195,.170,.148,.128,.112,.100,.092,.088],.07)
    for sg,n in((-1,'eR'),(1,'eL')): s.bone(n,'head',(.72,sg*.34,1.52)); R=rotm(Za,-sg*62)@rotm(Ya,8); s.ell(n,(.58,sg*.62,1.44),(.36,.045,.40),R,.05); s.ell(n,(.62,sg*.60,1.22),(.23,.042,.27),R,.06); s.ell('head',(1.13,sg*.17,1.16),(.12,.10,.10),k=.05)
    tailb(s,'root',[(-.80,0,1.12),(-.92,0,.92),(-.95,0,.70)],[.05,.032,.024]); s.ell('tl1',(-.95,0,.64),(.045,.045,.09),k=.02)
    def color(V,ow,s):
        b=bone_of(s,ow); C=np.tile(hexc('#9db2c6'),(len(V),1)); C=mix(C,hexc('#c3d2dd'),st(-V[:,2],-1.0,-.55)*.7*(~np.char.startswith(b,'tk'))); e=(b=='eR')|(b=='eL'); ay=np.abs(V[:,1]); u=(V[:,0]-.58)*.469-(ay-.62)*.883; v=(V[:,0]-.58)*.883+(ay-.62)*.469; r=np.minimum(np.hypot(u/.275,(V[:,2]-1.45)/.31),np.hypot((u-.02)/.155,(V[:,2]-1.22)/.20)); C=mix(C,hexc('#f3aba3'),e*st(v,.004,.022)*st(-r,-1.06,-.82)*.95); C=blush(C,V,(1.06,.33,1.22),.13); C=blush(C,V,(1.06,-.33,1.22),.13)
        f=(np.char.endswith(b,'1')&(np.char.startswith(b,'f')|np.char.startswith(b,'h')))&(V[:,2]<.13);
        for x in(.40,-.48):
            for sg in(-1,1):
                for k in(-1,0,1): a=k*.62; C=mix(C,hexc('#f6e6da'),st(-np.linalg.norm((V-A3(x+.20*math.cos(a)+.028,sg*.29+.19*math.sin(a),.055))/A3(.055,.055,.06),axis=1),-1.05,-.85))
        w=st(np.sin(V[:,2]*62),.55,1.)*np.char.startswith(b,'tk')*.16; return mix(C,hexc('#8fa3b6'),w)
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(1.135,sg*.262,1.435,.062,sg); tube([(1.02+.36*u,sg*(.215+.05*math.sin(u*2.2)),1.17-.24*math.sin(u*2.0)*(1-.18*u)) for u in np.linspace(0,1,14)],list(np.linspace(.044,.036,11))+[.030,.020,.006],m_('tusk','#fff6e4',.3,Coat_Weight=.5),10)
        on('head',h)
    s.color=color; s.extra=extra; return s
# ---------- ยีราฟ ----------
def giraffe():
    s=Spec(); s.k=.10; s.bone('root',None,(0,0,1.5)); R=rotm(Ya,-16); s.ell('root',(0,0,1.62),(.58,.29,.32),R); s.ell('root',(.30,0,1.72),(.28,.26,.30)); s.ell('root',(-.36,0,1.52),(.27,.27,.29))
    for i,x in enumerate((.34,-.40)):
        for sg in(-1,1): n=f"{'fh'[i]}{'RL'[sg>0]}"; zt=(1.52,1.36)[i]; s.bone(n+'0','root',(x,sg*.15,zt),(x+(.02,-.02)[i],sg*.16,.74)); s.bone(n+'1',n+'0',(x+(.02,-.02)[i],sg*.16,.74),(x,sg*.16,.10)); s.cone(n+'0',(x,sg*.15,zt),(x+(.02,-.02)[i],sg*.16,.74),(.13,.16)[i],.072); s.ell(n+'1',(x+(.03,-.02)[i],sg*.16,.74),(.078,.074,.09),k=.05); s.cone(n+'1',(x+(.02,-.02)[i],sg*.16,.74),(x,sg*.16,.14),.062,.056,.04); s.cone(n+'1',(x+.01,sg*.16,.11),(x+.025,sg*.16,.05),.066,.082,.02)
    N=9; T=np.linspace(0,1,N); P=[(.42+.50*t+.05*math.sin(t*3.1),0,1.78+1.62*t) for t in T]; s.chain('nk','root',P,list(.225-.125*T**.75),.12); e=P[-1]
    s.bone('head',f'nk{N-2}',e); s.ell('head',(e[0]+.06,0,e[2]+.09),(.170,.135,.150),k=.06); s.cone('head',(e[0]+.13,0,e[2]+.05),(e[0]+.38,0,e[2]-.05),.112,.090,.07); s.ell('head',(e[0]+.39,0,e[2]-.055),(.115,.108,.088),k=.05)
    for sg,n in((-1,'eR'),(1,'eL')): s.bone(n,'head',(e[0]-.01,sg*.10,e[2]+.15)); s.ell(n,(e[0]-.05,sg*.215,e[2]+.165),(.036,.125,.058),rotm(Xa,sg*16)@rotm(Za,sg*18),.03); s.cone('head',(e[0]+.03,sg*.055,e[2]+.20),(e[0]-.005,sg*.072,e[2]+.36),.028,.026,.03); s.ell('head',(e[0]-.008,sg*.073,e[2]+.375),(.044,.044,.042),k=.012)
    tailb(s,'root',[(-.60,0,1.60),(-.72,0,1.36),(-.74,0,1.10)],[.036,.024,.02]); s.ell('tl1',(-.74,0,1.0),(.045,.04,.12),k=.02); s.e=e
    def color(V,ow,s):
        b=bone_of(s,ow); cr,br=hexc('#fbe3ae'),hexc('#c9793a'); rg=np.random.default_rng(3); Q=rg.uniform((-.9,-.5,.5),(1.6,.5,3.7),(2600,3)); keep=[];
        for q in Q:
            r=.19 if q[2]<1.95 else .165-.035*(q[2]-1.95)
            if all(np.linalg.norm((q-k)*A3(1,1,.85))>r for k in keep): keep.append(q)
        t=cKDTree(np.array(keep)*A3(1,1,.85)); X=V+.018*np.stack([np.sin(V[:,2]*31+V[:,1]*17),np.sin(V[:,0]*29),np.sin(V[:,0]*23+V[:,1]*31)],-1); d,_=t.query(X*A3(1,1,.85),2); g=st(d[:,1]-d[:,0],.022,.038); fade=st(V[:,2],.62,.95)*(1-np.isin(b,('head','eR','eL')))*(1-(V[:,2]>e[2]-.03)); C=mix(np.tile(cr,(len(V),1)),br,g*fade); h=b=='head'; C=mix(C,hexc('#f6d08e'),h*.55); C=mix(C,hexc('#fff0d6'),h*st(V[:,0],e[0]+.20,e[0]+.33)*.95); C=mix(C,hexc('#8a4a26'),h*st(V[:,2],e[2]+.325,e[2]+.345)); C=mix(C,hexc('#7a4528'),(V[:,2]<.115)*1.); C=mix(C,hexc('#8a4a26'),(b=='tl1')*(V[:,2]<1.09)); ee=np.isin(b,('eR','eL')); C=mix(C,hexc('#f4b7a0'),ee*st(V[:,0]-(e[0]-.05),.004,.016)*st(-np.abs(np.abs(V[:,1])-.22),-.10,-.06)*.9)
        for sg in(-1,1): C=blush(C,V,(e[0]+.24,sg*.12,e[2]-.03),.065); C=mix(C,hexc('#6b3a26'),st(-np.linalg.norm((V-A3(e[0]+.475,sg*.045,e[2]-.03))/A3(.03,.016,.013),axis=1),-1.1,-.9))
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(e[0]+.150,sg*.118,e[2]+.105,.042,sg)
            smile([(e[0]+.36+.11*math.cos(a),.098*math.sin(a),e[2]-.095+.018*abs(math.sin(a))) for a in np.linspace(-1.35,1.35,20)],.006)
        on('head',h)
        for i in range(8):
            def f(i=i):
                a,b=s.B[f'nk{i}'][1:]; r=.225-.125*(i/8)**.75
                for k in range(5): t=k/5; p=a+(b-a)*t+A3(-r*.93,0,.0); put(ball(m_('gm','#9a5528',.8),1,.55,1.1,10),tuple(p),.052*(1.1-.35*i/8))
            on(f'nk{i}',f)
    s.color=color; s.extra=extra; return s
# ---------- สิงโต ----------
def lion():
    s=Spec(); s.k=.09; s.bone('root',None,(0,0,.75)); s.ell('root',(-.02,0,.80),(.56,.27,.28)); s.ell('root',(.32,0,.84),(.28,.28,.32)); s.ell('root',(-.40,0,.76),(.26,.25,.27)); legs(s,(.38,-.44),.165,.66,.125,.088,.075); s.bone('head','root',(.45,0,1.02)); s.cone('head',(.40,0,.98),(.66,0,1.18),.24,.24); s.ell('head',(.74,0,1.28),(.285,.30,.285)); s.ell('head',(1.0,0,1.19),(.115,.15,.10),k=.06); s.ell('head',(.97,0,1.11),(.09,.10,.06),k=.05)
    for sg,n in((-1,'eR'),(1,'eL')): s.bone(n,'head',(.72,sg*.22,1.5)); s.ell(n,(.70,sg*.25,1.55),(.045,.095,.095),k=.03)
    tailb(s,'root',[(-.62,0,.84),(-.80,0,.90),(-.94,0,1.06),(-.98,0,1.26)],[.045,.034,.030,.028]); s.ell('tl2',(-.99,0,1.34),(.07,.065,.12),k=.02)
    def color(V,ow,s):
        b=bone_of(s,ow); C=np.tile(hexc('#f2bd68'),(len(V),1)); C=mix(C,hexc('#ffe6b8'),st(-V[:,2],-.68,-.52)*(np.abs(V[:,1])<.2)*(b=='root')); C=mix(C,hexc('#fff0d2'),st(-np.linalg.norm((V-A3(1.02,0,1.15))/A3(.17,.18,.135),axis=1),-1.1,-.85)); C=mix(C,hexc('#fff0d2'),st(V[:,0],1.0,1.02)*0+(np.char.endswith(b,'1')&(V[:,2]<.15)&~np.char.startswith(b,'t'))*.8); C=mix(C,hexc('#b9602c'),(b=='tl2')*st(V[:,2],1.21,1.25)); C=mix(C,hexc('#f0a08c'),np.isin(b,('eR','eL'))*st(V[:,0],.718,.732)*st(-np.hypot(np.abs(V[:,1])-.25,V[:,2]-1.55),-.072,-.05))
        for sg in(-1,1): C=blush(C,V,(.97,sg*.21,1.20),.075)
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(.985,sg*.125,1.345,.042,sg,(1,.3,.1))
            put(ball(m_('ln','#7a3a2c',.3,Coat_Weight=.6),.7,1.15,.75,18),(1.110,0,1.245),.046); tube([(1.112,0,1.21),(1.113,0,1.165)],.006,m_('sm','#5a3226',.6),6)
            for sg in(-1,1): smile([(1.113-.02*t,sg*.075*t,1.165-.028*math.sin(t*3.0)) for t in np.linspace(0,1,10)],.006); [put(ball(m_('sm','#5a3226',.6),1,1,1,8),(1.10-.004*k,sg*(.055+.026*k),1.20-.012*(k%2)),.0065) for k in range(3)]
            # แผงคอเป็นปอยขนซ้อนสามชั้น รอบหน้าเหมือนดอกทานตะวัน
            for lay,(R0,n,L,x0,c) in enumerate(((.265,17,.27,.80,'#d98a3e'),(.29,18,.36,.66,'#c26d30'),(.29,16,.42,.50,'#a95426'))):
                for k in range(n):
                    a=(k+.5*(lay%2))/n*6.2832; d=A3(-.42-.12*lay,math.cos(a),math.sin(a)); d/=np.linalg.norm(d); p=A3(x0,math.cos(a)*R0,1.28+math.sin(a)*R0); sd_=np.cross(d,A3(1,0,0)); sw=.10*math.sin(k*2.4+lay); L_=L*(1+.12*math.sin(k*3.7)); Q=[p-d*.10,p+d*L_*.25,p+d*L_*.6+sd_*sw*L_*.8+A3(-.05,0,0),p+d*L_*.92+sd_*sw*L_*2.6+A3(-.10,0,-.03)]; tube([tuple(np.array(_bz(Q,u))) for u in np.linspace(0,1,12)],[.07,.082,.092,.098,.100,.098,.092,.083,.070,.054,.036,.012],m_('mn%d'%lay,c,.62,sheen=.5),10)
        on('head',h)
    s.color=color; s.extra=extra; return s
# ---------- ม้าลาย ----------
def zebra():
    s=Spec(); s.k=.09; s.bone('root',None,(0,0,1.0)); s.ell('root',(0,0,1.06),(.58,.27,.30)); s.ell('root',(.34,0,1.08),(.26,.25,.29)); s.ell('root',(-.38,0,1.08),(.27,.26,.29)); legs(s,(.36,-.42),.15,.92,.115,.058,.085,knee=.55)
    P=[(.46,0,1.20),(.60,0,1.40),(.70,0,1.60),(.76,0,1.78)]; s.chain('nk','root',P,[.21,.165,.135,.125],.08); s.bone('head','nk2',P[-1]); s.ell('head',(.82,0,1.82),(.165,.132,.150),k=.06); s.cone('head',(.88,0,1.80),(1.12,0,1.62),.115,.092,.06); s.ell('head',(1.14,0,1.605),(.11,.104,.095),k=.05)
    for sg,n in((-1,'eR'),(1,'eL')): s.bone(n,'head',(.76,sg*.07,1.93)); s.ell(n,(.73,sg*.105,2.02),(.036,.048,.115),rotm(Xa,-sg*16),.03)
    tailb(s,'root',[(-.62,0,1.14),(-.74,0,.98),(-.77,0,.78)],[.036,.026,.024]); s.ell('tl1',(-.77,0,.66),(.05,.045,.13),k=.02)
    def color(V,ow,s):
        b=bone_of(s,ow); x,y,z=V.T; w=.05*np.sin(z*11+x*4)+.03*np.sin(y*15); u=x*1.0+.32*(z-1.0)*np.clip(-x*1.6,0,1); f=np.sin((u+w)*46); neck=np.char.startswith(b,'nk'); ax=(A3(.76,0,1.78)-A3(.46,0,1.2)); ax/=np.linalg.norm(ax); f=np.where(neck,np.sin((V@ax+w*.5)*50),f); lg=(np.char.startswith(b,'f')|np.char.startswith(b,'h'))&(b!='head'); f=np.where(lg,np.sin((z+.10*np.abs(x-np.where(x>0,.36,-.42)))*62),f); h=b=='head'; hd=A3(.82,0,-.60); hd/=np.linalg.norm(hd); f=np.where(h,np.sin((V@hd+.35*np.abs(y))*66),f); m=st(f,.05,.32); m=m*np.where(h,1-st(x,1.02,1.06),1); C=mix(np.tile(hexc('#fffaf2'),(len(V),1)),hexc('#3a3340'),m); C=mix(C,hexc('#5a4a55'),h*st(x,1.09,1.13)); C=mix(C,hexc('#3a3340'),lg*(z<.10)*1.); C=mix(C,hexc('#fffaf2'),(b=='root')*st(-z,-.86,-.79)); C=mix(C,hexc('#3a3340'),(b=='tl1')*(z<.76)); ee=np.isin(b,('eR','eL')); C=mix(C,hexc('#fffaf2'),ee*1.); C=mix(C,hexc('#f3b1a6'),ee*st(x-.73,.006,.02)*(z>1.96)); C=mix(C,hexc('#3a3340'),ee*st(z,2.085,2.10))
        for sg in(-1,1): C=blush(C,V,(.99,sg*.12,1.70),.06)
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(.915,sg*.118,1.86,.042,sg); put(ball(m_('eyb','#1c1210',.04),1,.6,.8,10),(1.225,sg*.045,1.635),.014)
            for k in range(7): t=k/6; tube([(.80-.10*t,0,1.92+.0*t),(.80+.05-.14*t,0,2.06-.02*t)],[.045,.012],m_('zm','#3a3340',.7,sheen=.5),8)
            smile([(1.13+.108*math.cos(a),.09*math.sin(a),1.565+.02*abs(math.sin(a))) for a in np.linspace(-1.3,1.3,18)],.005,'#2a222c')
        on('head',h)
        for i in range(3):
            def f(i=i):
                a,b=s.B[f'nk{i}'][1:]; r=[.20,.165,.135][i]
                for k in range(7): t=k/7; p=a+(b-a)*t; n_=A3(-.90,0,.42); tube([tuple(p+n_*r*.7),tuple(p+n_*(r+.115))],[.045,.014],m_('zm' if (i*7+k)%3 else 'zw','#3a3340' if (i*7+k)%3 else '#fffaf2',.7,sheen=.5),8)
            on(f'nk{i}',f)
    s.color=color; s.extra=extra; return s
# ---------- เพนกวิน ----------
def penguin():
    s=Spec(); s.k=.08; s.bone('root',None,(0,0,.1)); s.ell('root',(0,0,.44),(.25,.27,.40)); s.ell('root',(.02,0,.30),(.27,.285,.27)); s.bone('head','root',(0,0,.72)); s.ell('head',(.02,0,.90),(.205,.215,.205))
    for sg,n in((-1,'wR'),(1,'wL')): s.bone(n,'root',(0,sg*.22,.66)); s.cone(n,(0,sg*.24,.63),(-.02,sg*.40,.34),.062,.040,.05); s.bone('t'+n[1],'root',(.06,sg*.12,.10)); s.ell('t'+n[1],(.13,sg*.125,.035),(.135,.095,.040),k=.02)
    s.cone('root',(-.18,0,.16),(-.31,0,.06),.07,.025)
    def color(V,ow,s):
        b=bone_of(s,ow); x,y,z=V.T; C=np.tile(hexc('#34406b'),(len(V),1)); bl=st(x-.055-.55*np.abs(y)*np.clip(np.abs(y),0,1)*1.5,0,.03)*st(-z,-.72,-.68)*(b=='root'); C=mix(C,hexc('#fffaf0'),bl); fa=np.minimum(np.hypot((np.abs(y)-.085)/.105,(z-.92)/.125),np.hypot(y/.15,(z-.82)/.10)); C=mix(C,hexc('#fffaf0'),(b=='head')*st(-fa,-1.05,-.95)*st(x,.05,.08)); C=mix(C,hexc('#ffc65a'),st(-np.hypot((z-.70)/.045,(np.abs(y)-.02)/.17),-1.15,-.7)*(x>.05)*.9); C=mix(C,hexc('#f59a3e'),np.char.startswith(b,'t')*1.)
        for sg in(-1,1): C=blush(C,V,(.20,sg*.125,.85),.045,'#f7a08e',.8)
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(.205,sg*.078,.935,.030,sg,(1,.15,.1),False)
            put(ball(m_('bk','#f59a3e',.35,Coat_Weight=.5),1.25,.85,.62,18),(.232,0,.872),.05)
        on('head',h)
    s.color=color; s.extra=extra; return s
# ---------- ฟลามิงโก ----------
def flamingo():
    s=Spec(); s.k=.06; s.bone('root',None,(0,0,.95)); s.ell('root',(0,0,1.05),(.30,.165,.175),rotm(Ya,14)); s.cone('root',(-.20,0,1.10),(-.42,0,1.00),.10,.03)
    P=[(.20,0,1.10),(.33,0,1.16),(.41,0,1.28),(.38,0,1.42),(.29,0,1.53),(.26,0,1.66),(.33,0,1.76)]; s.chain('nk','root',P,[.09,.066,.054,.048,.045,.044,.046],.05); s.bone('head','nk5',P[-1]); s.ell('head',(.37,0,1.785),(.085,.068,.070),k=.03); s.cone('head',(.43,0,1.775),(.52,0,1.72),.036,.034,.03); s.cone('head',(.52,0,1.72),(.545,0,1.655),.034,.014,.02)
    for sg,n in((-1,'fR'),(1,'fL')): s.bone(n+'0','root',(0,sg*.06,.92),(0,sg*.06,.50)); s.bone(n+'1',n+'0',(0,sg*.06,.50),(0,sg*.06,.03)); s.cone(n+'0',(0,sg*.06,.92),(0,sg*.06,.52),.030,.017,.03); s.ell(n+'1',(0,sg*.06,.50),(.026,.024,.03),k=.015); s.cone(n+'1',(0,sg*.06,.50),(0,sg*.06,.03),.016,.015,.01); s.ell(n+'1',(.05,sg*.06,.016),(.08,.05,.016),k=.01)
    def color(V,ow,s):
        b=bone_of(s,ow); C=np.tile(hexc('#f58578'),(len(V),1)); C=mix(C,hexc('#ffb3a2'),st(V[:,2],1.2,1.7)*.7); C=mix(C,hexc('#ee7a78'),(b=='root')*st(-V[:,0],.05,.35)*.8); C=mix(C,hexc('#fff2e6'),(b=='head')*st(V[:,0],.435,.45)); C=mix(C,hexc('#3a2a33'),(b=='head')*st(-V[:,2],-1.725,-1.705)); return mix(C,hexc('#e87f7c'),np.char.startswith(b,'f')*1.)
    def extra(on,s): on('head',lambda:[eye(.400,sg*.058,1.80,.017,sg,lash=False) for sg in(-1,1)])
    s.color=color; s.extra=extra; return s
# ---------- ลูกฮิปโปแคระ ----------
def hippo():
    s=Spec(); s.k=.10; s.bone('root',None,(0,0,.45)); s.ell('root',(-.06,0,.50),(.52,.33,.32)); s.ell('root',(-.30,0,.50),(.30,.31,.31)); legs(s,(.24,-.34),.19,.38,.125,.105,.075,knee=.5); s.bone('head','root',(.32,0,.60)); s.ell('head',(.52,0,.70),(.27,.255,.245)); s.ell('head',(.74,0,.61),(.205,.235,.165),k=.09)
    for sg,n in((-1,'eR'),(1,'eL')): s.bone(n,'head',(.44,sg*.17,.88)); s.ell(n,(.42,sg*.20,.925),(.035,.058,.055),k=.03); s.ell('head',(.60,sg*.13,.875),(.075,.062,.06),k=.04); s.ell('head',(.86,sg*.095,.715),(.055,.05,.04),k=.03)
    tailb(s,'root',[(-.56,0,.58),(-.65,0,.48)],[.035,.022])
    def color(V,ow,s):
        b=bone_of(s,ow); x,y,z=V.T; C=np.tile(hexc('#8d7f92'),(len(V),1)); C=mix(C,hexc('#eab9b4'),st(-z,-.42,-.24)*np.isin(b,('root',))); C=mix(C,hexc('#eab9b4'),(b=='head')*st(x-.9*(z-.60),.76,.90)*.75); C=mix(C,hexc('#eab9b4'),(b=='head')*st(-z,-.56,-.48)); C=mix(C,hexc('#f0a9a4'),np.isin(b,('eR','eL'))*st(x,.432,.445))
        for sg in(-1,1): C=blush(C,V,(.70,sg*.24,.64),.085,'#ff8f8a',.8)
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(.655,sg*.155,.885,.043,sg); put(ball(m_('eyb','#1c1210',.04),1,.8,.6,10),(.905,sg*.095,.735),.016)
            smile([(.72+.228*math.cos(a),.232*math.sin(a),.555+.035*abs(math.sin(a))**2) for a in np.linspace(-1.25,1.25,24)],.007,'#5a3a48')
        on('head',h)
    s.color=color; s.extra=extra; s.gloss=1; return s
# ---------- แพนด้า ----------
def panda():
    s=Spec(); s.k=.09; s.bone('root',None,(0,0,.2)); s.ell('root',(0,0,.38),(.33,.36,.38)); s.bone('head','root',(.04,0,.74)); s.ell('head',(.08,0,.96),(.285,.335,.275)); s.ell('head',(.32,0,.89),(.10,.13,.09),k=.06)
    for sg,n in((-1,'aR'),(1,'aL')): s.bone('e'+n[1],'head',(.04,sg*.24,1.16)); s.ell('e'+n[1],(.03,sg*.255,1.195),(.055,.10,.10),k=.025); s.bone(n,'root',(.05,sg*.30,.62)); s.cone(n,(.06,sg*.30,.60),(.30,sg*.24,.46),.115,.098,.05); s.bone('l'+n[1],'root',(.12,sg*.2,.15)); s.cone('l'+n[1],(.12,sg*.22,.16),(.42,sg*.27,.13),.135,.125,.05)
    def color(V,ow,s):
        b=bone_of(s,ow); x,y,z=V.T; C=np.tile(hexc('#fffaf2'),(len(V),1)); dk=hexc('#3b3642'); C=mix(C,dk,np.isin(b,('aR','aL','lR','lL','eR','eL'))*1.); C=mix(C,dk,(b=='root')*st(-np.abs(z-.63-.15*np.maximum(-x,0)),-.10,-.07))
        for sg in(-1,1): C=mix(C,dk,(b=='head')*(x>.1)*st(-np.hypot(((y*sg-.128)+.55*(z-.99))/.062,(z-.985)/.088),-1.08,-.92)); C=blush(C,V,(.30,sg*.20,.87),.06); C=mix(C,hexc('#f0b7ad'),(b=='l'+'RL'[sg>0])*(x>.50)*st(-np.hypot(y-sg*.27,z-.13),-.075,-.055))
        return C
    def extra(on,s):
        def h():
            for sg in(-1,1): eye(.318,sg*.112,1.00,.034,sg,(1,.2,.1),False)
            put(ball(m_('ln2','#3b3642',.3,Coat_Weight=.6),.7,1.1,.75,14),(.412,0,.925),.032); [smile([(.415-.02*t,sg*.05*t,.885-.018*math.sin(t*3)) for t in np.linspace(0,1,8)],.005,'#3b3642') for sg in(-1,1)]
        on('head',h)
    s.color=color; s.extra=extra; return s
SP=dict(elephant=elephant,giraffe=giraffe,lion=lion,zebra=zebra,penguin=penguin,flamingo=flamingo,hippo=hippo,panda=panda)
if __name__=='__main__':
    low='low' in ARG
    for n in ARG[0].split(','):
        clear(); animal(n,(0,0,0),-90+38,res=.02 if low else .013); H=dict(elephant=2.1,giraffe=4.1,lion=2.1,zebra=2.4,penguin=1.3,flamingo=2.,hippo=1.3,panda=1.45)[n]
        world((.80,.90,1),.8); area((-4,-7,H+3),(0,0,H*.5),2.4,900 if H>1.6 else 500,(1,.93,.82)); area((5,-3,H),(0,0,H*.5),3,220,(.75,.85,1)); area((3,6,H+2),(0,0,H*.6),2,500,(1,.86,.66)); setup(520,620,14,exposure=.1,look='AgX - Medium High Contrast'); cam((0,-20,H*.5+3),(.12,0,H*.47),ortho=H*1.16); render(f'out/f/zoo/t_{n}.png')
