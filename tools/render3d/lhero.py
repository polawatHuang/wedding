import sys; Q=float(sys.argv[1]); sys.argv=['x']
from sala import *
clear(); rd=random.Random(7); FOG=lin('#ffd2bd')
sky('#a79bd2','#f7b3b8','#ffd2bd','#ffcf7a',(.0,1,.30),1.0,.0016)
water(120,'#2c5450',.05,1.0,(16,60,FOG,1.0))
M=group(sala,(0,22,.05))
wd=mat('pw',lin('#c99a80'),.6); n=wd.node_tree.nodes; 
y=1.0
while y<21.4: # สะพานไม้
    c=bx(-.98+rd.uniform(-.02,.02),.98+rd.uniform(-.02,.02),y,y+.24,.10,.17+rd.uniform(0,.008),wd,.012); y+=.262
for sg in(-1,1):
    bx(sg*.9-.05,sg*.9+.05,1,21.4,.0,.1,M['wood'])
    for y in np.arange(6.5,21.4,2.4): bx(sg*1.02-.055,sg*1.02+.055,y-.055,y+.055,-.3,.62,M['ivory'],.015); turned(sg*1.02,y,.62,[(.07,0),(.09,.03),(.05,.06),(.085,.12),(.06,.20),(.0,.30)],M['gold'],20)
    
# กลีบบัวโปรยบนสะพาน
K=lmats(); LM=lotusmat(); PM=[padmat('p1'),padmat('p2','#2d5a3a','#83a765'),padmat('p3','#3a5c34','#9aa75c')]
st=mat('stk',lin('#5b7a3f'),.5)
FL=[[bake(o) for o in lotus('L',LM,oo,s,oo>.3,1,K)] for oo,s in((1,3),(.72,4),(.45,5),(.02,6),(.9,8))]; PD=[bake(pad('p',PM[i%3],1,i,.08,[.08,.3][i%2])) for i in range(6)]
def fl(x,y,h,s,k,tilt=.15,rz=None):
    a=rd.uniform(0,6.28) if rz is None else rz
    for me in FL[k]: put(me,(x,y,h),s,(tilt*rd.uniform(.4,1.3),tilt*rd.uniform(-1,1),a))
    stalk((x+rd.uniform(-.1,.1),y+rd.uniform(-.1,.1),-.2),(x,y,h+.03*s),st,.028*s/.4*.6,.06,rd.randint(0,99))
def pd(x,y,h,s,k=None,t=.06): put(PD[rd.randint(0,2)*2+(1 if h>.1 else 0)] if k is None else PD[k],(x,y,h),s,(rd.uniform(-t,t),rd.uniform(-t,t),rd.uniform(0,6.28))); h>.1 and stalk((x,y,-.2),(x,y,h),st,.018,.05,rd.randint(0,99))
W=lambda y:3.23*(y+0)/12/2
for i in range(150): # ใบบัวลอยสองข้างสะพาน แน่นใกล้สะพาน โปร่งไกลออกไป
    y=rd.uniform(5.2,40); s=rd.choice([-1,1]); x=s*rd.uniform(1.25,W(y)+1.2+y*.05); pd(x,y,.03+rd.uniform(0,.02),rd.uniform(.28,.62))
for i in range(46): y=rd.uniform(7.2,30); s=rd.choice([-1,1]); x=s*rd.uniform(1.4,W(y)+.7); pd(x,y,rd.uniform(.25,.75),rd.uniform(.28,.5),None,.3)
for i in range(44): y=rd.uniform(7.5,30); s=rd.choice([-1,1]); x=s*rd.uniform(1.4,W(y)+.6); fl(x,y,rd.uniform(.3,1.0),rd.uniform(.17,.27),rd.choice([0,1,1,2,3,4]))
# กอหน้า
for x,y,h,s,k in((-1.02,6.6,.30,.34,0),(-1.38,6.9,.72,.30,1),(-1.2,7.5,1.12,.25,3),(1.05,6.5,.26,.33,4),(1.36,7.0,.66,.32,1),(1.25,7.7,1.02,.26,2),(-1.05,5.9,.05,.26,1),(1.0,5.8,.04,.24,2)): fl(x,y,h,s,k,.22)
for x,y,h,s in((-1.55,6.4,.42,.42),(1.6,6.6,.40,.44),(-1.15,7.9,.55,.4),(1.12,8.2,.5,.4),(-1.0,6.2,.1,.38),(1.05,6.1,.1,.4)): pd(x,y,h,s,None,.25)
# แนวไม้และเขาในหมอก
tr=mat('tr',lin('#6d8f78'),.9)
def ridge(y,h,seed,m):
    V=[];N=140
    for i in range(N+1): x=(i/N*2-1)*40; z=h*(.55+.45*noise.noise(Vector((x*.10,seed,0)))+.16*noise.noise(Vector((x*.7,seed,2)))+.06*noise.noise(Vector((x*2.6,seed,5)))); V+=[(x,y,-.1),(x,y,max(.1,z))]
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(N)]; o=mesh('rg',np.array(V),np.array(F),np.full(N,4)); o.data.materials.append(m)
ridge(44,4.2,1,tr); ridge(56,8,2,tr)
# ช่อราชพฤกษ์ห้อยมุมบน
from random import Random
def floret(m):
    V=[];F=[];C=[]
    for k in range(5):
        a=k*1.2566; b=len(V)
        for j in range(6):
            v=j/5
            for i in(-1,0,1): w=.40*math.sin(math.pi*(.12+.8*v)); x,y=i*w,v; V.append((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),.35*v*v+.2*abs(i)*w)); C.append(.25+.75*v)
        for j in range(5):
            for i in(0,1): q=b+j*3+i; F.append((q,q+1,q+4,q+3))
    o=mesh('f',np.array(V),np.array(F),np.full(len(F),4)); at=o.data.color_attributes.new('g','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.array([(c,c,c,1) for c in C],'f4').ravel()); o.data.materials.append(m); d=o.data; bpy.data.objects.remove(o); return d
YE=[floret(petalmat('y%d'%i,*p)) for i,p in enumerate((('#d08a12','#f6bd3c','#ffe79a'),('#c98a2a','#f3c768','#fff0bf')))]
LV=[bake(sprig('s',leafmat('lv','#4c6b2c','#a5b55f'),i,n=7,size=.55)) for i in range(4)]
for sg in(-1,1):
    for i in range(17):
        y=rd.uniform(9.6,12.5); x=sg*(W(y)-abs(rd.gauss(0,.42))+.12); z0=rd.uniform(5.55,6.3); L=rd.uniform(.7,1.5)*(1.1-.5*min(1,(W(y)-abs(x))/.9)); n=int(L*52)
        for k in range(n):
            t=k/n; a=k*2.39996; r=(.16*(1-t)**.7+.02)*rd.uniform(.7,1.1); o=put(rd.choice(YE),(x+math.cos(a)*r,y+math.sin(a)*r,z0-t*L),(.075*(1-t)**.4+.02)*rd.uniform(.85,1.2)); o.rotation_euler=(rd.uniform(.5,1.5),rd.uniform(-.5,.5),a+math.pi/2)
    for i in range(46): y=rd.uniform(9.6,12.5); x=sg*(W(y)-abs(rd.gauss(0,.40))+.1); put(rd.choice(LV),(x,y,rd.uniform(5.5,6.3)),rd.uniform(.16,.30),(rd.uniform(0,6.28),rd.uniform(.2,1.4),rd.uniform(0,6.28)))
for m in bpy.data.materials:
    if m.name.startswith(('wt',)) or not m.node_tree: continue
    o=m.node_tree.nodes.get('Material Output')
    if o and o.inputs[0].links: fogmix(m,o.inputs[0].links[0].from_socket,14,58,FOG)
area((-5,6,7),(0,16,1.5),4,900,(1,.88,.80)); area((3,34,9),(0,20,2),5,2600,(1,.76,.50)); area((0,4,6),(0,8,.5),3,260,(1,.92,.88))
s=setup(int(900*Q),int(1950*Q),14 if Q<.5 else 36,film=False,exposure=.62,look='AgX - High Contrast'); s.render.image_settings.color_mode='RGB'
c=cam((0,0,1.45),(0,10,1.45),lens=50); c.data.sensor_fit='VERTICAL'; c.data.sensor_height=36; c.data.lens=36*12/8.7; c.data.shift_y=.185
render(S+f'f/lo/hero{"_low" if Q<.5 else ""}.png')
