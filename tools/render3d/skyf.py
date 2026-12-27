"""ธีมประตูสู่ฟ้า ฉากเปิดและฉากหลัก: skyt.py film <a-b|เฟรม,เฟรม> [low] · skyt.py env|hero [low]"""
import sys; W=sys.argv[1]; LOW='low' in sys.argv; AR=[a for a in sys.argv[2:] if a!='low']; sys.argv=['x']
from glib import *
N=64; EX=.82; D='out/f/sky/'
def hinge(o,loc,axis,a):
    e=bpy.data.objects.new('hg',None); bpy.context.collection.objects.link(e); e.location=loc; setattr(e.rotation_euler,axis,a); o.parent=e; return e
def scene(t):
    clear(); pp=paper(); st=satinm(c='#fff1dc',rough=.26); wt=paper('wt','#ffffff',.6,.1); q=2 if not LOW else 4
    X,Y=np.meshgrid(np.linspace(-4.9,4.9,3),np.linspace(-.9,20.4,3)); grid('fr',X,Y,X*0-.02,imgmat(B+'fresco_d.png',.16))
    o=relief('skyorn.png',9,19.5,wt,.17,2,thr=.045,x0=-4.5,z=-.03)
    fl=ss((t-.52)/.36); dr=ss((t-.24)/.42); u=ss((t-.02)/.20)
    if fl<.999: # แผ่นพับบนล่าง
        for sg,y in((1,-.05),(-1,19.55)):
            o=relief('flap.png',9.1,5.6,pp,.12,q,x0=-4.55); o.scale=(1,sg,1); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03; so.offset=-1 if sg>0 else 1; hinge(o,(0,y,.12),'x',-sg*-1*-1*-math.radians(118*fl)*1)
    if dr<.999: # บานซ้ายขวา
        for sg in(-1,1):
            o=relief('door.png',4.55,19.7,pp,.13,q,flip=False); o.scale=(1 if sg<0 else -1,1,1); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05; so.offset=-1; hinge(o,(sg*4.55,-.1,.26),'y',sg*math.radians(112*dr)*1)
    if t<.30: # โบว์คลาย แล้วร่วง
        fa=max(0,(t-.12)/.17); e=bow(st,s=1.18,u=u); e.location=(0,9.1-13*fa**2,.22+.8*fa); e.rotation_euler=(.25*fa,0,.35*fa)
        for sg in(-1,1): # สายคาด
            x=np.linspace(0,4.7,40); v=np.linspace(-1,1,9); XX,VV=np.meshgrid(x,v); o=grid('bd',sg*(XX+7*ss((t-.10)/.15)),9.15+VV*(.46-.14*np.exp(-XX/.5))-.6*fa*XX*.2,.36+.02*np.cos(VV*5)+.05*np.exp(-XX/.35)*np.cos(VV*9),st); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.02
    world((.90,.94,1),.42); area((-9,23,8.5),(0,9.5,0),2.6,3600,(1,.93,.83)); area((9,3,9),(0,8,0),5,900,(.92,.92,1)); area((-10,6,3.0),(2,10,0),2.2,620,(1,.90,.80))
    g=ss((t-.24)/.3)*(1-ss((t-.66)/.3)); 
    if g>.01: area((0,10,1.0),(0,10,9),6,420*g,(1,.80,.52))
    k=ss((t-.45)/.55); c=topcam(9-.0*k,9.75,22-0*k); return k
import glib; glib.FAST=True
if W=="film":
    A=AR[0]; fr=[int(x) for x in A.split(',') if x] if ',' in A else range(*map(int,A.split('-')))
    for f in fr: scene(f/(N-1)); out(D+(f'low{f:03d}.png' if LOW else f'{f:03d}.png'),*((270,585,8) if LOW else (640,1387,10)),film=False,ex=EX)
if W=='env': scene(0); out(D+'env.png',*((360,780,12) if LOW else (1080,2340,40)),film=False,ex=EX)
if W=='hero': scene(1); out(D+'hero.png',*((360,780,12) if LOW else (900,1950,40)),film=False,ex=EX)
