import bpy,json,gzip,struct,math,numpy as np,os
from mathutils import Matrix,Vector
A='./out/pk/a3/package/assets/'
def pack(f):
    b=gzip.open(A+f).read(); m=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+m]); base=8+m
    T={'Uint32Array':'<u4','Uint16Array':'<u2','Uint8Array':'u1','Float32Array':'<f4'}
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],base+a['offset']).copy() for a in h['arrays']}
BM,BA=pack('base.pack'); TM,TA=pack('targets.pack'); CAT=json.load(open(A+'catalog.json'))
def item(kind,id):
    c=CAT[kind]
    if isinstance(c,str): return dict(file=c,material=dict(roughness=.1,alpha='opaque',diffuse=''))
    return c if isinstance(c,dict) else [x for x in c if x['id']==id][0]
def shape(t):
    P=BA['positions'].reshape(-1,3).astype(float).copy()
    for k,w in t.items():
        o,n,s=TM['targets'][k]; i=np.cumsum(TA['idx'][o:o+n].astype(int))
        for ax,c in enumerate('xyz'):
            v=(TA[c+'lo'][o:o+n].astype(int)|(TA[c+'hi'][o:o+n].astype(int)<<8)); v=np.cumsum(v)&65535; v=np.where(v>32767,v-65536,v)
            P[i,ax]+=v*s*w
    return P
def rot(ax,deg): return np.array(Matrix.Rotation(math.radians(deg),3,Vector(ax)))
def pose_mats(P,pose):
    J={k:P[v].mean(0) for k,v in BM['joints'].items()}; B={b['name']:b for b in BM['bones']}; M={}
    def get(n):
        if n in M: return M[n]
        b=B[n]; R=np.eye(3)
        for ax,d in pose.get(n,[]): R=R@rot(ax,d) # หมุนในแกนโลกของท่าพัก
        h=J[b['head']]; L=np.eye(4); L[:3,:3]=R; L[:3,3]=h-R@h
        M[n]=(get(b['parent'])@L) if b['parent'] else L; return M[n]
    return np.array([get(b['name']) for b in BM['bones']]),J
W=None
def wmat():
    global W
    if W is None:
        n=len(BA['wOff'])-1; W=np.zeros((n,len(BM['bones'])),'f4')
        for i in range(n):
            a,b=BA['wOff'][i],BA['wOff'][i+1]; np.add.at(W[i],BA['wBone'][a:b],BA['wVal'][a:b])
        W/=np.maximum(W.sum(1,keepdims=True),1e-6)
    return W
def skin(V,w,M):
    H=np.c_[V,np.ones(len(V))]; T=np.einsum('vb,bij->vij',w,M); return np.einsum('vij,vj->vi',T,H)[:,:3]
def tobl(V): return np.c_[V[:,0],-V[:,2],V[:,1]]*.1
def mesh(name,V,F,sizes,uv=None,uvi=None,smooth=True):
    me=bpy.data.meshes.new(name); F=np.asarray(F).ravel(); sizes=np.asarray(sizes)
    me.vertices.add(len(V)); me.vertices.foreach_set('co',np.asarray(V,'f4').ravel()); me.loops.add(len(F)); me.loops.foreach_set('vertex_index',F.astype('i4'))
    st=np.r_[0,np.cumsum(sizes)[:-1]]; me.polygons.add(len(sizes)); me.polygons.foreach_set('loop_start',st.astype('i4'))
    if uv is not None: l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',uv.reshape(-1,2)[uvi].astype('f4').ravel())
    me.update(calc_edges=True); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def mat(name,color=(1,1,1),rough=.6,img=None,alpha=False,sss=0,tint=None,normal=None,sheen=0,bright=1,**kw):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    if sheen: p.inputs['Sheen Weight'].default_value=sheen
    for k,v in kw.items(): p.inputs[k.replace('_',' ')].default_value=v
    if img:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img,check_existing=True); src=t.outputs['Color']
        if tint: x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; l.new(src,x.inputs[6]); x.inputs[7].default_value=(*tint,1); src=x.outputs[2]
        l.new(src,p.inputs['Base Color'])
        if alpha: l.new(t.outputs['Alpha'],p.inputs['Alpha'])
    return m
def human(name,targets,skin_id,pose,wear,hidebelow=None,tone=(1,1,1)):
    """wear: [(kind,id,mat kwargs)] คืน dict ของ object และตำแหน่งข้อต่อหลังจัดท่า"""
    P=shape(targets); M,J=pose_mats(P,pose); w=wmat(); out={}; hide=set()
    for kind,id,kw in wear:
        it=item(kind,id); m,a=pack(it['file']); r=a['refs'].reshape(-1,3); ww=a['weights'].reshape(-1,3)
        sc=np.array([abs(P[i][ax]-P[j][ax])/d for ax,(i,j,d) in zip((0,1,2),m['scale'])])
        V=(P[r]*ww[...,None]).sum(1)+a['offsets'].reshape(-1,3)*sc
        wp=(w[r]*ww[...,None]).sum(1); wp=np.clip(wp,0,None); wp/=wp.sum(1,keepdims=True)
        V=skin(V,wp,M)
        if 'deleteVerts' in a: hide|=set(a['deleteVerts'].tolist())
        id=id or kind; o=mesh(name+'_'+id,tobl(V),a['faceVerts'],a['faceSizes'],a['uvs'],a['faceUVs']); mt=it['material']
        kw=dict(kw); d=dict(rough=mt['roughness'],img=A+'textures/'+(kw.pop('file',None) or mt[kw.pop('tex','diffuse')]),alpha=mt['alpha']!='opaque'); d.update(kw); o.data.materials.append(mat(name+id,**d))
        out[id]=o
    F=BA['faceVerts'].reshape(-1,4); UI=BA['faceUVs'].reshape(-1,4); V=skin(P,w,M)
    keep=~np.isin(F,list(hide)).any(1)&(F<13380).all(1)
    if hidebelow: keep&=(P[F][:,:,1].min(1)>P[BM['joints'][hidebelow]].mean(0)[1])|(np.abs(P[F][:,:,0]).min(1)>2.3)
    o=mesh(name+'_body',tobl(V),F[keep],np.full(keep.sum(),4),BA['uvs'],UI[keep].ravel()); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1
    o.data.materials.append(mat(name+'skin',rough=.5,img=A+'textures/skin_'+skin_id+'.jpg',sss=.12,tint=tone)); out['body']=o; out['P']=tobl(V)
    Jn={}
    for i,b in enumerate(BM['bones']): h=J[b['head']]; Jn[b['name']]=Vector(tobl((M[i]@np.r_[h,1])[None,:3])[0]); h=J[b['tail']]; Jn[b['name']+'>']=Vector(tobl((M[i]@np.r_[h,1])[None,:3])[0])
    out['J']=Jn; return out
def setup(w,h,samples=48,film=True,exposure=0,look='AgX - Base Contrast'):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=film; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'
    try: s.view_settings.look=look
    except Exception: pass
    s.view_settings.exposure=exposure; s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=24; s.render.use_persistent_data=True; return s
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc,tgt,lens=50,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; aim(o,tgt); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    bpy.context.scene.camera=o; return o
def area(loc,tgt,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; aim(o,tgt); return o
def world(col,s=1):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*col,1); w.node_tree.nodes['Background'].inputs[1].default_value=s; return w
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
MALE={'macrodetails/caucasian-male-young':.5,'macrodetails/asian-male-young':.5,'macrodetails/universal-male-young-averagemuscle-averageweight':1}
FEM={'macrodetails/caucasian-female-young':.5,'macrodetails/asian-female-young':.5,'macrodetails/universal-female-young-averagemuscle-minweight':.6,'macrodetails/universal-female-young-averagemuscle-averageweight':.4}
for g,D,m in(('male',MALE,'averageweight'),('female',FEM,'minweight')):
    for k,v in((f'macrodetails/height/{g}-young-averagemuscle-{m}-maxheight',.35),(f'macrodetails/proportions/{g}-young-averagemuscle-{m}-idealproportions',.8)):
        if k in TM['targets']: D[k]=v
        else: print('no',k,[t for t in TM['targets'] if t.startswith(k.split('-')[0])][:2])
