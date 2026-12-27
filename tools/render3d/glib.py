"""ของใช้ร่วมกันของธีมประตูสู่ฟ้า วิลล่าหลังม่าน และวังทองยามเย็น"""
import sys;sys.path.insert(0,'.')
from sala import *
import cv2
ss=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
B='out/b/'
def hmap(f): return cv2.imread(B+f,cv2.IMREAD_UNCHANGED).astype('f4')/65535*2-.2
def grid(name,X,Y,Z,m,uv=True,keep=None,smooth=True):
    """ผืนตารางจากอาร์เรย์ (แถว,คอลัมน์)"""
    h,w=X.shape; I=np.arange(h*w).reshape(h,w); F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
    if keep is not None: k=keep.ravel()[F].any(1); F=F[k]
    U=np.stack(np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h)),-1).reshape(-1,2); o=mesh(name,np.stack([X,Y,Z],-1).reshape(-1,3),F,np.full(len(F),4),U,F.ravel()) if uv else mesh(name,np.stack([X,Y,Z],-1).reshape(-1,3),F,np.full(len(F),4)); o.data.materials.append(m); return o
def relief(f,W,H,m,k=.13,step=2,flip=False,thr=None,z=0,x0=0,y0=0):
    """กระดาษปั๊มนูนจากแผนที่ความสูง"""
    a=hmap(f); a=cv2.resize(a,(a.shape[1]//step,a.shape[0]//step),interpolation=cv2.INTER_AREA)[::-1]; a=a[:,::-1] if flip else a; h,w=a.shape; X,Y=np.meshgrid(np.linspace(0,W,w),np.linspace(0,H,h)); return grid('rl',X+x0,Y+y0,a*k+z,m,keep=None if thr is None else a>thr)
def paper(name='pp',c='#fffaf3',rough=.75,grain=.35,scale=26,sheen=.1):
    m=mat(name,lin(c),rough,sheen=sheen,sss=.05); n=m.node_tree.nodes;l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=scale; z.inputs['Detail'].default_value=6; l.new(tc.outputs['Object'],z.inputs['Vector']); b=n.new('ShaderNodeBump'); b.inputs['Distance'].default_value=.02; b.inputs['Strength'].default_value=grain; l.new(z.outputs[0],b.inputs['Height']); l.new(b.outputs[0],n['Principled BSDF'].inputs['Normal']); return m
def satinm(name='st',c='#fffaf2',rough=.34,sheen=.5):
    m=mat(name,lin(c),rough,sheen=sheen,sss=.08); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Anisotropic'].default_value=.6; p.inputs['Specular IOR Level'].default_value=.7; return m
def imgmat(f,em=.0,rough=.9,name='im'):
    m=mat(name,(1,1,1),rough); n=m.node_tree.nodes;l=m.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(f)); u=n.new('ShaderNodeUVMap'); l.new(u.outputs[0],t.inputs[0]); p=n['Principled BSDF']; l.new(t.outputs[0],p.inputs['Base Color']); l.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=em; return m
def topcam(W,cy,d=22,asp=2.1667):
    c=cam((0,cy,d),(0,cy,0),lens=50); c.rotation_euler=(0,0,0); c.data.sensor_fit='HORIZONTAL'; c.data.sensor_width=36; c.data.lens=36*d/W; return c
FAST=False # ฟิล์มหลายสิบเฟรม ลดการเด้งแสงลง ตาแทบไม่เห็นต่าง
def out(path,w,h,sm,ex=.3,look='AgX - Medium High Contrast',film=True):
    s=setup(w,h,sm,film=film,exposure=ex,look=look)
    if not film: s.render.image_settings.color_mode='RGB'
    if FAST: s.cycles.max_bounces=4; s.cycles.diffuse_bounces=2; s.cycles.glossy_bounces=3; s.cycles.adaptive_threshold=.06; s.cycles.use_light_tree=True
    render(path); return s
# ---------- โบว์ริบบิ้น ----------
def loop(m,sg,L,W,z=.32,seed=0,droop=.25):
    """ห่วงโบว์: ออกด้านหน้า วนกลับด้านหลัง จีบแน่นที่ปม"""
    n,k=70,41; X=np.zeros((n,k));Y=X.copy();Z=X.copy()
    for i in range(n):
        s=i/(n-1); q=math.sin(math.pi*s); x=L*q**.72; pin=math.exp(-(q/.34)**2); w=W*(.20+.80*q**.8)*(1-.12*(s-.5)); fr=1 if s<.5 else -1
        for j in range(k):
            v=j/(k-1)*2-1; X[i,j]=sg*(.10+x+.10*L*v*v*q*-1*.6); Y[i,j]=v*w/2+.16*L*q-droop*L*q*q*.55+.05*math.sin(3*v+seed)*q; Z[i,j]=z+.42*math.cos(math.pi*s)*(q**.55)*(L/2.6)+.13*pin*math.cos(v*9+seed)+.055*math.cos(v*6+seed+2*s)*(1-.5*q)+.05*math.sin(5*s+v*2)
    o=grid('bw',X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.022; b=o.modifiers.new('b','SUBSURF'); b.render_levels=1; return o
def tail(m,sg,L,W,ang,z=.30,ph=0,seed=0):
    n,k=90,25; X=np.zeros((n,k));Y=X.copy();Z=X.copy(); x=y=0; a=ang
    for i in range(n):
        s=i/(n-1); w=W*(.28+.72*min(1,s*3.2)**.7); c,d=math.cos(a),math.sin(a)
        for j in range(k):
            v=j/(k-1)*2-1; e=.45*W*(1-abs(v))*(-1)*max(0,(s-.86)/.14); X[i,j]=x-d*v*w/2+c*e; Y[i,j]=y+c*v*w/2+d*e; Z[i,j]=z+.16*math.sin(7.5*s+seed+ph)*(.3+s)+.09*math.cos(v*6+seed)*math.exp(-s*5)+.06*v*math.sin(9*s+seed*2)
        a=ang+.28*math.sin(3.4*s+seed+ph*.6)*sg; x+=math.cos(a)*L/n; y+=math.sin(a)*L/n
    o=grid('tl',X,Y,Z,m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.02; return o
def bow(m,k=1.,s=1.,u=0.,W=1.45):
    """โบว์ทั้งพวง u=0 ผูกแน่น u=1 หลุดออกหมด"""
    e=bpy.data.objects.new('bow',None); bpy.context.collection.objects.link(e); L=2.55*(1-.93*ss(u)); O=[]
    if L>.3: O+=[loop(m,-1,L,W*(1-.45*u),seed=1),loop(m,1,L*1.03,W*(1-.45*u),seed=2.3)]
    O+=[tail(m,-1,3.9+1.6*u,.92,-math.pi/2-.42*(1-u*.7),ph=u*5,seed=.4),tail(m,1,4.2+1.9*u,.92,-math.pi/2+.40*(1-u*.7),ph=u*4,seed=2.)]
    n=28; r=1-.35*u; X=np.zeros((n,n));Y=X.copy();Z=X.copy()
    for i in range(n):
        for j in range(n):
            a=i/(n-1)*math.pi-math.pi/2; v=j/(n-1)*2-1; q=math.sqrt(max(0,1-abs(v)**3.2)); X[i,j]=.40*r*math.sin(a)*(.75+.25*abs(v)); Y[i,j]=v*.46*r; Z[i,j]=.34+(.42*math.cos(a)**.6*(.55+.45*q)+.03*math.cos(v*9+a))*r
    O.append(grid('kn',X,Y,Z,m)); 
    for o in O: o.parent=e
    e.scale=(s,)*3; return e
# ---------- นกพิราบ ----------
def feather(L,w,m,bend=.12):
    n,k=12,5; X=np.zeros((n,k));Y=X.copy();Z=X.copy()
    for i in range(n):
        t=i/(n-1); q=w*(math.sin(math.pi*min(1,t*.86+.12))**.6)*(1-.25*t)
        for j in range(k): v=j/(k-1)*2-1; X[i,j]=t*L; Y[i,j]=v*q; Z[i,j]=.05*w*(1-v*v)*3-bend*L*t*t
    return X,Y,Z
def dove(m,mb,flap=.4,s=1.):
    """นกพิราบ หันหัวไปทาง +x กระพือปีกตามมุม flap (เรเดียน)"""
    e=bpy.data.objects.new('dv',None); bpy.context.collection.objects.link(e); O=[]
    P=[(-1.15,.0,.05,.10,.03),(-.8,0,.04,.20,.10),(-.35,0,.0,.31,.25),(.1,0,.0,.37,.34),(.5,0,.05,.35,.33),(.8,0,.17,.25,.25),(.98,0,.30,.19,.20),(1.14,0,.40,.185,.19),(1.28,0,.41,.13,.13),(1.36,0,.39,.05,.05)]
    n=24; V=[(x,y+ry*math.cos(a),z+rz*math.sin(a)) for x,y,z,ry,rz in P for a in np.linspace(0,6.2832,n,endpoint=False)]; F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)]; o=mesh('bd',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); b=o.modifiers.new('s','SUBSURF'); b.render_levels=2; O.append(o)
    bk=mesh('bk',np.array([(1.33,.035,.40),(1.33,-.035,.40),(1.33,0,.44),(1.50,0,.36)]),np.array([(0,1,3),(1,2,3),(2,0,3)]),np.full(3,3)); bk.data.materials.append(mb); O.append(bk)
    for y in(-.165,.165): bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.028,location=(1.17,y,.45)); q=bpy.context.object; q.data.materials.append(mb); O.append(q)
    def add(X,Y,Z,M): p=np.stack([X,Y,Z],-1)@np.array(M.to_3x3()).T+np.array(M.translation); O.append(grid('ft',p[...,0],p[...,1],p[...,2],m,False))
    for i in range(9): a=math.pi+(i-4)*.115; add(*feather(1.0,.12,m,.05),Matrix.Translation((-.75,(i-4)*.02,.05+.006*i))@Matrix.Rotation(a,4,'Z'))
    for sg in(-1,1):
        for row,(N,L0,L1,w,dz) in enumerate(((15,.85,1.75,.13,0),(13,.52,.92,.13,.035),(11,.30,.5,.13,.06))):
            for i in range(N):
                t=i/(N-1); r=.18+1.30*t; bend=.35*max(0,t-.45); fl=flap+(-.55*flap)*max(0,t-.4)*1.4; px=.42+.30*math.sin(t*2.0)-.05*t; ang=math.pi-(.15+1.10*t**1.5); L=(L0+(L1-L0)*t**1.1)
                M=Matrix.Translation((px,0,.18+dz))@Matrix.Rotation(0,4,'X'); R=Matrix.Translation((0,sg*.18,.16))@Matrix.Rotation(sg*fl,4,'X')@Matrix.Translation((px,sg*r,dz-.004*i))@Matrix.Rotation(sg*ang,4,'Z'); add(*feather(L,w*(1+.25*(1-t)),m,.10),R)
    for o in O: o.parent=e
    e.scale=(s,)*3; return e
