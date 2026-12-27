"""ตุ๊กตาแยกชั้น: lay.py <rose|lotus|night> <เฟรม,เฟรม|a-b> [low]
ออกสามอย่างต่อเฟรม: b=ตัวไม่มีผม ผ้าสีกลาง · m=แผนที่ (แดง=ผิว เขียว=ผ้าย้อมได้ น้ำเงิน=เจ้าบ่าว) · g0-3/f0-3=ผมทีละทรง"""
import sys,os,time
TH,FR=sys.argv[1:3]; LOW='low' in sys.argv; sys.argv=['x','0,']
B='./'; sys.path.insert(0,B)
import human as H
GH=['short04','short02','culturalibre_hair_05','afro01']; FH=['rehmanpolanski_hair_bun_brown','long01','ponytail01','toigo_curled_under_bob_with_bangs']
_h=H.human; _p=H.pack; GOT={}
def pack(f):
    m,a=_p(f)
    if 'hair' in f: a={k:v for k,v in a.items() if k!='deleteVerts'} # ผมเป็นคนละชั้น ห้ามเจาะหนังศีรษะตามทรง
    return m,a
H.pack=pack
def human(name,t,s,pose,wear,*a,**k):
    man=name=='man'; w=[x for x in wear if x[0]!='hair']+[('hair',i,dict(tint=(.62,.60,.58),rough=.45)) for i in(GH if man else FH)]
    if man: w=[(q,i,dict(d,file='outfit_toigo_suit_with_jacket_and_bowtie_dye.png',tint=(.9,.9,.9),rough=.7)) if q=='outfits' else (q,i,d) for q,i,d in w]
    r=_h(name,t,s,pose,w,*a,**k); GOT[name]=r; return r
H.human=human
if TH=='rose':
    from couple import *
    import couple; couple.human=human
    def scene(i):
        a,b,tr=frame(i); man(a); f=woman(b,tr); bouquet(f,1-ss((i-23)/6)); lights(); setup(620,620,30,exposure=.7,look='AgX - Medium High Contrast'); cam((.16,-12,1.5),(.16,0,.98),lens=171)
elif TH=='lotus':
    src=open(B+'thai.py').read().split("if __name__")[0].replace("ARGV=sys.argv[1]","ARGV=''").replace("'jk','#b8456a'","'jk','#dcdcdc'").replace("'sb','#f08aa6'","'sb','#e2e2e2'").replace("#f2789a","#e2e2e2").replace("'br','#e58a9c'","'br','#dadada'")
    exec(src); 
    def scene(i):
        a,b=frame(i); groom(a); bride(b); light(); setup(600,720,26,exposure=.28,look='AgX - Medium High Contrast'); c=cam((0,-12,1.40),(0,0,.955),lens=190); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36*12.05/2.16
elif TH in('vine','coast','forest','fair','zoo'):
    from couple import *
    import couple,ik,pose4; couple.human=human; couple.armpose=ik.armpose
    def scene(i):
        a,b=getattr(pose4,TH)(i); man(a); f=woman(b,.25)
        if TH=='fair': pose4.balloons(i)
        if TH=='zoo': pose4.zoofriends(i)
        lights(); hh=dict(fair=2.62,forest=2.24,zoo=2.46).get(TH,2.16); setup(640,640,28,exposure=.62,look='AgX - Medium High Contrast'); cx=dict(zoo=.04).get(TH,0); cam((cx,-12,hh/2+.27),(cx,0,hh/2-.09),lens=36*12/hh)
elif TH=='space':
    from couple import *
    import couple,ik,astro; couple.human=human; couple.armpose=ik.armpose
    def scene(i):
        a,b=astro.pose(i); astro.person('m',a,i); astro.person('f',b,i); astro.flag(i)
        astro.lights(); hh=2.72; setup(640,640,28,exposure=-.05,look='AgX - Medium High Contrast'); cam((0,-12,hh/2+.27),(0,0,hh/2-.10),lens=36*12/hh)
elif TH=='villa':
    from couple import *
    import couple,ik,pose3; couple.human=human; couple.armpose=ik.armpose
    def scene(i):
        a,b=pose3.villa(i); man(a); woman(b,.25); lights(); setup(640,640,28,exposure=.62,look='AgX - Medium High Contrast'); cam((0,-12,1.35),(.06,0,.99),lens=36*12/2.16)
elif TH=='palace':
    s=open(B+'ncouple.py').read(); i0=s.index("exec(open"); s=s[i0:].replace("exec(open('./thai.py').read().split(\"if __name__\")[0].replace(\"ARGV=sys.argv[1]; LOW='low' in sys.argv;\",\"\"))","")
    exec(open(B+'thai.py').read().split("if __name__")[0].replace("ARGV=sys.argv[1]","ARGV=''")); h,t=s.split("if __name__=='__main__':"); exec(h.replace("'#fff3e6','#8c9be6'","'#fbf4ea','#efd9c4'"))
    from sala import bx,turned,tube
    from glib import satinm,paper
    from flora import rose,petalmat,bake,put,sprig,leafmat
    def bench():
        '''ตั่งกำมะหยี่ขาทอง กับกุหลาบที่ปลายตั่ง'''
        G=goldm('bg','#e2ad58',.28); V=paper('bv','#b9685c',.8,.3,40,.5); bx(-.66,.66,-.20,.26,-.165,-.095,V,.03); bx(-.69,.69,-.23,.29,-.21,-.165,G,.012); bx(-.67,.67,-.21,.27,-.25,-.21,paper('bw','#e9cfae',.5,.2),.008)
        P_=paper('bs','#e7c3ab',.7,.3,30,.3); import numpy as np
        # ผ้าคลุมจีบรอบตั่งยาวถึงพื้น บังขากับชายกระโปรงด้านหน้า
        n=260; per=[(-.67,.27),(.67,.27),(.67,-.21),(-.67,-.21)]; Q=[]
        for a,b in zip(per,per[1:]+per[:1]):
            for k in range(n//4): t=k/(n//4); Q.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
        V_=[]; 
        for z in np.linspace(-.24,-.74,9):
            for k,(x,y) in enumerate(Q): w=.006+.012*(-.24-z)/.38; e=1+w*math.sin(k*.75)/.3*.5; V_.append((x*e,y*e+(.02*(-.24-z)),z))
        m=len(Q); o=mesh('val',np.array(V_),np.array([(j*m+k,j*m+(k+1)%m,(j+1)*m+(k+1)%m,(j+1)*m+k) for j in range(8) for k in range(m)]),np.full(8*m,4)); o.data.materials.append(P_); tube([(x*1.02,y*1.02+.005,-.675) for x,y in Q]+[(Q[0][0]*1.02,Q[0][1]*1.02+.005,-.675)],.009,G,6)
        for k in range(24): x=-.66+1.32*k/23; bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=.0085,location=(x,.293,-.187)); bpy.context.object.data.materials.append(G)
        rd=random.Random(4); R=[bake(rose('q',petalmat('q%d'%k,*c),k,n=24,nu=9,nv=9)) for k,c in enumerate((('#c4867a','#e9b8a6','#fbe2d0'),('#d8b08e','#f5dfc6','#fff6e6'),('#8f3f46','#bb6a66','#e4a897')))]; S_=[bake(sprig('s',leafmat('l','#5a5f34','#a8a468'),k,n=6)) for k in range(3)]
        for x in(.66,-.70):
            for k in range(12): v=Vector((rd.gauss(0,1),rd.gauss(.4,.8),rd.gauss(.3,.8))).normalized()*.085; o=put(rd.choice(R),Vector((x,.10,-.10))+v,rd.uniform(.035,.058)); o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); o=put(rd.choice(S_),Vector((x,.10,-.10))+v*.7,.055); o.rotation_euler=v.to_track_quat('X','Z').to_euler()
    import random
    loop=t[t.index('for i in fs:')+len('for i in fs:'):]; import textwrap; loop=textwrap.dedent(loop.lstrip('\n')).replace('clear(); ','',1); loop=loop[:loop.index('MM=moonmat')]+'''bench(); bpy.context.view_layer.update()
world((1,.78,.62),.55); area((-2.4,4.5,3),(0,0,.2),2.4,210,(1,.82,.62)); area((3.2,2.5,1.2),(0,0,.1),1.5,90,(1,.66,.40)); area((.6,-4,1.6),(0,0,.3),2.2,420,(1,.66,.42))
setup(640,640,26,exposure=.35,look='AgX - Medium High Contrast'); c=cam((.09,14,1.5),(.09,0,.275),lens=50); c.data.lens=36*14.1/1.98'''
    code=compile(loop,'n','exec')
    def scene(i):
        globals()['i']=i; exec(code,globals()); bpy.context.view_layer.update(); import bmesh
        # ชายกระโปรงอยู่หน้าตั่ง มองจากหลังแล้วแลบออกข้าง ๆ เป็นชิ้นลอย ตัดส่วนที่ต่ำกว่าที่นั่งทิ้ง
        for o in GOT_ALL():
            b=bmesh.new(); b.from_mesh(o.data); W=o.matrix_world; d=[v for v in b.verts if (W@v.co).z<-.17]; bmesh.ops.delete(b,geom=d,context='VERTS'); b.to_mesh(o.data); b.free()
    GOT_ALL=lambda: [o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.split('.')[0] in DYE_F|{'body'}]
else:
    s=open(B+'ncouple.py').read(); i0=s.index("exec(open"); s=s[i0:].replace("exec(open('thai.py').read().split(\"if __name__\")[0].replace(\"ARGV=sys.argv[1]; LOW='low' in sys.argv;\",\"\"))","")
    exec(open(B+'thai.py').read().split("if __name__")[0].replace("ARGV=sys.argv[1]","ARGV=''")); h,t=s.split("if __name__=='__main__':"); exec(h.replace("'#fff3e6','#8c9be6'","'#fbf6f2','#c9cbd6'"))
    loop=t[t.index('for i in fs:')+len('for i in fs:'):]; import textwrap; loop=textwrap.dedent(loop.lstrip('\n')).replace('clear(); ','',1).split('; render(D+')[0].replace('*((420,420,8) if LOW else (640,640,26))','640,640,26')
    code=compile(loop,'n','exec')
    def scene(i): globals()['i']=i; exec(code,globals())
def emit(col,alphaof=None):
    m=bpy.data.materials.new('e'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; o=n['Material Output']; e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); l.new(e.outputs[0],o.inputs[0]); return m
def suitmask():
    """สูทย้อม แต่เสื้อเชิ้ตขาวไม่ย้อม: แยกจากความสว่างของลายผ้า"""
    m=emit((0,1,1)); n=m.node_tree.nodes;l=m.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(H.A+'textures/outfit_toigo_suit_with_jacket_and_bowtie.png',check_existing=True); b=n.new('ShaderNodeRGBToBW'); l.new(t.outputs[0],b.inputs[0]); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[0].color=(0,1,1,1); r.color_ramp.elements[1].position=.55; r.color_ramp.elements[1].color=(0,0,1,1); l.new(b.outputs[0],r.inputs[0]); l.new(r.outputs[0],[x for x in n if x.type=='EMISSION'][0].inputs[0]); return m
OUT=f'./out/f/lay{"_low" if LOW else ""}/{TH}/'; os.makedirs(OUT,exist_ok=True)
fs=[int(x) for x in FR.split(',') if x] if ',' in FR else range(*map(int,FR.split('-')))
DYE_F={'jk','sk','bodice','skirt','bod','sabai','tail','nung','gown','jong','fold'}
for i in fs:
    if os.path.exists(OUT+f'{i:03d}_f3.png') and not LOW: continue
    t0=time.time(); clear(); GOT.clear(); scene(i); S=bpy.context.scene; S.render.use_persistent_data=False
    if LOW: S.render.resolution_percentage=70; S.cycles.samples=10
    hg=[GOT['man'][k] for k in GH]; hf=[GOT['fem'][k] for k in FH]; hair=hg+hf; objs=[o for o in S.objects if o.type=='MESH']; other=[o for o in objs if o not in hair]
    if i==fs[0]: print('OBJ',sorted({o.name.split('.')[0] for o in other}))
    def rn(n): S.render.filepath=OUT+f'{i:03d}_{n}.png'; bpy.ops.render.render(write_still=True)
    def anc(o,r):
        while o:
            if o==r: return True
            o=o.parent
    mroot=GOT['man']['body'].parent
    pins=[o for o in other if o.name.split('.')[0]=='bd' and False]
    # พวงมะลิรอบมวยเป็นของทรงมวยเท่านั้น ทรงอื่นจะเห็นลอยอยู่
    glass=[o for o in other if o.name.split('.')[0]=='helmet']; other=[o for o in other if o not in glass]
    ja=[o for o in other if TH=='lotus' and o.data.materials and o.data.materials[0].name.split('.')[0]=='ja']; other=[o for o in other if o not in ja]
    for h in hair+ja+glass: h.hide_render=True
    rn('b')
    # ผม: อย่างอื่นเป็นช่องเจาะ จึงบังกันถูกต้องตามจริง
    for o in other: o.is_holdout=True
    sm=S.cycles.samples; S.cycles.samples=max(8,sm*2//3)
    for L,hs in(('g',hg),('f',hf)):
        for k,h in enumerate(hs):
            h.hide_render=False
            pts=[]; from bpy_extras.object_utils import world_to_camera_view as w2c
            bpy.context.view_layer.update(); step=max(1,len(h.data.vertices)//600)
            for v in list(h.data.vertices)[::step]: q=w2c(S,S.camera,h.matrix_world@v.co); pts.append((q.x,q.y))
            xs,ys=zip(*pts); R=S.render; R.use_border=True; R.use_crop_to_border=False; R.border_min_x=max(0,min(xs)-.03); R.border_max_x=min(1,max(xs)+.03); R.border_min_y=max(0,min(ys)-.03); R.border_max_y=min(1,max(ys)+.03)
            rn(L+str(k)); h.hide_render=True
    S.render.use_border=False
    if ja:
        hf[0].hide_render=False; hf[0].is_holdout=True
        for o in ja: o.hide_render=False
        rn('j'); hf[0].hide_render=True
        for o in ja: o.hide_render=True
    if glass: # หมวกแก้วเป็นชั้นบนสุด ครอบผมได้ทุกทรง
        for o in other: o.hide_render=True
        for o in glass: o.hide_render=False
        rn('j')
        for o in other: o.hide_render=False
        for o in glass: o.hide_render=True
    # แผนที่
    for o in other: o.is_holdout=False
    SK=[emit((1,0,0)),emit((1,0,1))]; CL=[emit((0,1,0)),emit((0,1,1))]; NO=[emit((0,0,0)),emit((0,0,1))]; SU=suitmask()
    for o in other:
        b=o.name.split('.')[0]; m=int(bool(anc(o,mroot)))
        if 'eyebrow' in b or b=='veil' : o.hide_render=True; continue
        M=SK[m] if b.endswith('_body') else SU if 'suit_with' in b else CL[m] if b in DYE_F else NO[m]
        o.data.materials.clear(); o.data.materials.append(M)
        for p in o.data.polygons: pass
        o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons))
    for o in S.objects:
        if o.type=='LIGHT': o.hide_render=True
    S.world.node_tree.nodes['Background'].inputs[1].default_value=0; S.view_settings.view_transform='Raw'; S.view_settings.look='None'; S.view_settings.exposure=0; S.cycles.samples=16; S.cycles.use_denoising=False; S.cycles.max_bounces=0; rn('m')
    print('T',i,round(time.time()-t0,1),flush=True)
