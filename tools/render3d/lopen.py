"""ฉากเปิดธีมบัวหลวง: lopen.py <เฟรม,เฟรม|a-b> [low]"""
import sys; A=sys.argv[1]; LOW='low' in sys.argv; sys.argv=['x']
from lotus import *
S='./out/f/lo/'; N=64
fr=[int(x) for x in A.split(',') if x] if ',' in A else range(*map(int,A.split('-')))
ss=lambda x:(lambda t:t*t*(3-2*t))(min(1,max(0,x)))
FOG=lin('#ffd2bd')
for f in fr:
    clear(); t=f/(N-1); rd=random.Random(4)
    # กลีบนอกคลายก่อน ชั้นในตามมา มีจังหวะหายใจเล็กน้อยก่อนบาน
    op=lambda k: .02+.98*ss((t-.05-.095*k)/.44)
    sky('#8f86c4','#f7a9b4','#ffd2bd','#ffcf7a',(-.10,1,.20),1.0,.0016)
    wm=water(70,'#2c4d4c',.05,1.1,(8,26,FOG,1.0),t*.5)
    M=lotusmat(); K=lmats(); fl=lotus('L',M,op,3,True,1,K); H=1.62
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(0,0,H); e.rotation_euler=(D2(4+9*ss((t-.2)/.7)),0,.35*t)
    for o in fl: o.parent=e
    # แสงทองส่องจากใจดอกตอนบาน
    g=ss((t-.42)/.5); gl=bpy.data.lights.new('g','POINT'); gl.energy=26*g; gl.color=(1,.72,.30); gl.shadow_soft_size=.22; go=bpy.data.objects.new('g',gl); bpy.context.collection.objects.link(go); go.location=(0,-.05,H+.78)
    st=mat('stk',lin('#5b7a3f'),.5); stalk((.1,.1,-.5),(0,0,H+.05),st,.055,.12,2)
    PM=[padmat('p1'),padmat('p2','#2d5a3a','#83a765'),padmat('p3','#3a5c34','#9aa75c')]
    for x,y,R,z,s in((-1.9,1.1,1.25,.04,1),(2.0,.6,1.35,.05,2),(-1.35,-1.55,1.0,.03,3),(1.55,-1.7,1.05,.03,4),(-3.1,3.6,1.4,.05,5),(2.9,3.9,1.3,.05,6),(.4,5.2,1.2,.05,7),(-2.7,7,1.3,.05,8),(3.4,7.8,1.3,.05,9),(.2,-3.0,.8,.03,10)):
        o=pad('p',PM[s%3],R,s,.05,.06); o.location=(x,y,z); o.rotation_euler=(rd.uniform(-.04,.04),rd.uniform(-.04,.04),s)
    o=pad('p',PM[1],1.15,12,.12,.34); o.location=(-2.35,2.2,1.5); o.rotation_euler=(.35,.2,1); stalk((-2.2,2.4,-.3),(-2.35,2.2,1.45),st,.04,.1,5)
    o=pad('p',PM[0],1.2,13,.14,.30); o.location=(2.55,2.7,1.9); o.rotation_euler=(.3,-.25,2); stalk((2.4,2.9,-.3),(2.55,2.7,1.85),st,.04,.1,6)
    for x,y,h,oo,sc,s in((-1.55,4.0,2.3,.05,.62,5),(1.75,5.2,2.7,.62,.70,6),(-3.0,6.2,2.2,.9,.72,7),(.75,8.0,2.5,.0,.66,8)):
        L=lotus('b',M,oo,s,oo>.3,0,K); q=bpy.data.objects.new('q',None); bpy.context.collection.objects.link(q); q.location=(x,y,h); q.scale=(sc,)*3; q.rotation_euler=(.12,0,s)
        for o in L: o.parent=q
        stalk((x,y,-.3),(x,y,h+.02),st,.04,.15,s)
    for m in bpy.data.materials: # หมอกให้ของไกล
        if m.name[:2] in('p1','p2','p3','st','lt','po','se'):
            o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,9.2,19,FOG)
    area((-3.5,-3,5.5),(0,0,1.8),2.6,260,(1,.90,.84)); area((2.6,3.4,3.6),(0,0,2.2),1.5,330,(1,.78,.50)); area((-3,2.6,3),(0,0,2.2),1.6,130,(1,.62,.72))
    s=setup(*((320,694,10) if LOW else (540,1170,9)),film=False,exposure=.55+.25*ss((t-.72)/.28),look='AgX - High Contrast'); s.render.image_settings.color_mode='RGB'
    # กล้องค่อย ๆ ลอยขึ้นและดันเข้าไปมองใจดอก
    k=ss((t-.10)/.90); p=Vector((0,-9.0,2.75)).lerp(Vector((0,-4.4,6.1)),k); a=Vector((0,0,2.42)).lerp(Vector((0,.05,H+.42)),ss(t/.8))
    c=cam(p,a,lens=60); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=60-6*k; c.data.dof.use_dof=True; c.data.dof.focus_distance=(p-Vector((0,0,2.3))).length-.4*(1-k); c.data.dof.aperture_fstop=1.6
    render(S+(f'low{f:03d}.png' if LOW else f'{f:03d}.png'))
