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
OUT=f'./out/f/lay/{TH}/'; os.makedirs(OUT,exist_ok=True)
fs=[int(x) for x in FR.split(',') if x] if ',' in FR else range(*map(int,FR.split('-')))
DYE_F={'sk','bodice','skirt','bod','sabai','tail','nung','gown','jong','fold'}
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
    ja=[o for o in other if TH=='lotus' and o.data.materials and o.data.materials[0].name.split('.')[0]=='ja']; other=[o for o in other if o not in ja]
    for h in hair+ja: h.hide_render=True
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
