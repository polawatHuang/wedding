"""ทะเลเมฆใต้ฟ้าดาว: nhero.py env|hero <q>"""
import sys; W=sys.argv[1]; Q=float(sys.argv[2]); sys.argv=['x']
from nlib import *
clear(); rd=random.Random(5); OUT=S+'f/ni/'; FOG=lin('#2a2c66')
hero=W=='hero'; nsky(True,None,1.3,'#03061a','#0b1236','#2a2c66')
CM=cloudmat(); C=[cloud(CM,i) for i in range(7)]
for i in range(330 if hero else 300): # ทะเลเมฆ ใกล้ใหญ่ ไกลเล็กลงเอง
    y=5+75*rd.random()**1.7; w=.25*y+3; x=rd.uniform(-w,w); s=rd.uniform(.9,1.9)*(1+y*.012); gap=(1-min(1,abs(x)/2.6))*(y<16)*hero; o=put(rd.choice(C),(x,y,-3.0-1.0*gap+rd.uniform(-.35,.35)+.004*y),s,(rd.uniform(-.1,.1),rd.uniform(-.1,.1),rd.uniform(0,6.28))); o.scale=(s*1.3,s,s*rd.uniform(.7,1.15))
if hero: # เมฆก้อนใหญ่สองข้าง ปล่อยกลางให้พระจันทร์
    for sg in(-1,1):
        for x,y,z,s in((2.0,9,-2.3,1.0),(2.7,11,-1.4,1.2),(2.2,14,-1.6,1.1),(3.3,15,-.4,1.3),(1.5,7.4,-2.75,.8),(4.4,20,.9,1.5)): put(rd.choice(C),(sg*x+rd.uniform(-.2,.2),y,z+rd.uniform(-.2,.2)),s,(0,0,rd.uniform(0,6)))
fogmix(CM,CM.node_tree.nodes['Material Output'].inputs[0].links[0].from_socket,9,52,FOG)
G=goldm('g','#f0c878',.22)
if hero: # ดาวและจันทร์ทองห้อยเส้นด้ายมุมบน
    ST=star(G); th=mat('th',lin('#e9c98f'),.3,Metallic=1); pe=mat('pe',lin('#f4f0ff'),.15,Coat_Weight=1); bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=1); b=bpy.context.object; bpy.ops.object.shade_smooth(); b.data.materials.append(pe); PE=b.data; bpy.data.objects.remove(b)
    for sg in(-1,1):
        for x,L,s,k in((1.40,1.15,.12,0),(1.16,1.75,.10,0),(.90,.85,.085,0),(1.30,2.35,.075,0),(.66,.45,.06,0)):
            zt=5.25; X=sg*x; z=zt-L*(1 if sg>0 else .86); tube([(X,9,zt+.5),(X,9,z)],.004,th,5); o=put(ST,(X,9,z-s),s,(math.pi/2+rd.uniform(-.2,.2),0,rd.uniform(-.5,.5)))
            for j in range(int(L*4)): put(PE,(X,9,z+.12+j*.25),.013+.010*(j%3==0))
area((0,16,3),(0,8,-3),5,420 if hero else 60,(1,.78,.52)); area((-9,2,9),(0,14,-3),6,330,(.45,.55,1)); area((9,30,9),(0,18,-2),7,700,(.72,.55,1)); area((0,2,3),(0,9,-2),3,24,(.8,.8,1))
s=setup(int(900*Q),int(1950*Q),14 if Q<.5 else 40,film=False,exposure=.55,look='AgX - High Contrast'); s.render.image_settings.color_mode='RGB'
c=cam((0,0,1.45),(0,10,1.45),lens=50); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36*12/9.2; c.data.shift_y=.10; c.data.dof.use_dof=True; c.data.dof.focus_distance=11 if hero else 40; c.data.dof.aperture_fstop=.42
render(OUT+W+('_low' if Q<.5 else '')+'.png')

# แสงนวลหลังพระจันทร์ เติมทีหลังให้ไล่เนียนไม่เป็นวง
from PIL import Image
p=OUT+W+('_low' if Q<.5 else '')+'.png'; a=np.asarray(Image.open(p).convert('RGB'),'f4')/255; h,w=a.shape[:2]; Y,X=np.mgrid[:h,:w]; cx,cy=(w*.5,h*(.66 if hero else .60)); r=np.hypot(X-cx,(Y-cy)*1.05)/w
for col,sg,k in (((1.,.80,.52),.24,.50 if hero else .10),((.62,.50,1.),.52,.40 if hero else .30)): a=1-(1-a)*(1-np.array(col)*k*np.exp(-(r/sg)**2/1.0)[...,None])
a+=np.random.default_rng(1).normal(0,.006,a.shape); Image.fromarray((np.clip(a,0,1)*255).astype('u1')).save(p)
