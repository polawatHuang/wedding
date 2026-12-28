import sys;sys.path.insert(0,'.')
from flora import *
TH=sys.argv[1]; q=.45 if 'low' in sys.argv else 1.
PL=dict(seal=dict(blue='#5f7fa3',lin='#dfe7f1',gold='#cfd3da',por='#ffffff',L=(('#5d7690','#a9bdd2'),('#7388a0','#c3d0de')),wine=('#4f6f98','#86a3c6','#c9d8ea'),peach=('#dcdde0','#f8f6f2','#ffffff'),blush=('#8ba6c6','#bccee3','#eef3f9'),clay=('#e4ddd0','#fbf6ec','#ffffff')),gatsby=dict(blue='#0f4a38',lin='#e9d9ae',gold='#e2b04a',por='#fffaf0',L=(('#1f4d38','#6f9a78'),('#2c5a44','#8fb08e')),wine=('#e0d3b8','#fbf3e0','#ffffff'),peach=('#d9d2c4','#fbf8f0','#ffffff'),blush=('#c79a3c','#ecc878','#fff0c4'),clay=('#d8cbb0','#f6ecd6','#ffffff')),velvet=dict(blue='#4a0f1e',lin='#7a1c30',gold='#d9a95a',por='#fff8f0',L=(('#3f5a42','#8fa889'),('#55705a','#a9bfa2')),wine=('#3a0610','#6e1224','#a32c40'),peach=('#e2d8c8','#fbf5ea','#ffffff'),blush=('#5a0a18','#8f1a2e','#c04a58'),clay=('#dccab4','#f8eedd','#ffffff')),zoo=dict(blue='#4f8a52',lin='#f7b27a',gold='#e9b558',por='#fffaf0',L=(('#3f6e36','#8fbc5e'),('#5b8a4a','#b5d582')),wine=('#d9632e','#f79a5a','#ffdcb0'),peach=('#e2cfa8','#fff6e0','#ffffff'),blush=('#e0787a','#f8b0a6','#ffe6dc'),clay=('#e0a52c','#ffd564','#fff3c0')),space=dict(blue='#39428f',lin='#cdd0f2',gold='#e6b45c',por='#fffaf4',L=(('#5d6f8a','#aebfd2'),('#7685a8','#c5cfe6')),wine=('#d95f45','#ff8f72','#ffd6c6'),peach=('#e6d5cc','#fbf3ec','#ffffff'),blush=('#a99be0','#d3c8f6','#f5f0ff'),clay=('#f0b9a2','#ffdccb','#fff4ec')),sky=dict(blue='#7f9fd2',lin='#dfe9f8',gold='#e6cfa2',por='#ffffff',L=(('#7f93a6','#c6d3dd'),('#93a89a','#d5e0d4')),wine=('#8fabdc','#c6d8f5','#f3f8ff'),peach=('#dfe6f2','#f8faff','#ffffff'),blush=('#ecc9ae','#fbe6d4','#fffaf2'),clay=('#b7cbec','#e0eafb','#ffffff')),villa=dict(blue='#8b8a68',lin='#f3cfc6',gold='#e3b768',por='#fff6f1',L=(('#5b6b48','#a3b088'),('#6f7d5c','#bcc7a2')),wine=('#b9645f','#dd918b','#f3c0b4'),peach=('#dcb9a4','#f7e6d6','#fffaf2'),blush=('#8a6fb5','#b7a2dc','#e9def8'),clay=('#c98883','#eeb9b0','#fbe0d6')),palace=dict(blue='#c08a3e',lin='#c97f6a',gold='#e8b45f',por='#fff1dc',L=(('#5a5f34','#a8a468'),('#6b5f36','#bda66c')),wine=('#8f3f46','#bb6a66','#e4a897'),peach=('#d8b08e','#f5dfc6','#fff6e6'),blush=('#c4867a','#e9b8a6','#fbe2d0'),clay=('#a9605a','#d79a8b','#f3cdb8')),vine=dict(blue='#2c2422',lin='#8a4a5a',gold='#e0ab5a',por='#fbf1de',L=(('#4f5a34','#a3ab74'),('#6a7050','#b9bd96')),wine=('#4a1f30','#7a3a50','#b87a86'),peach=('#d9ab86','#f5dfc4','#fffaf0'),blush=('#a8543a','#d98a68','#f3c7a8'),clay=('#c98f7a','#ecc3b0','#fbe8dc')),coast=dict(blue='#2f63b2',lin='#f3d56a',gold='#e2bf6a',por='#ffffff',L=(('#35583a','#8aae7c'),('#54785a','#a9c79a')),wine=('#3b69b4','#7fa6e0','#d6e5fa'),peach=('#e3e9f2','#fbfdff','#ffffff'),blush=('#dcb83a','#f6dc78','#fff6cf'),clay=('#9fb9e0','#d3e1f5','#ffffff')),forest=dict(blue='#3f6a4c',lin='#e9d3dd',gold='#d3b566',por='#fdfdf4',L=(('#2f5a38','#8fb884'),('#4a7450','#aecb9e')),wine=('#b56a90','#e3a6c4','#fbe2ee'),peach=('#dfe3d2','#fafbf2','#ffffff'),blush=('#cf8fb0','#f3c6da','#fff2f8'),clay=('#c9d6b4','#eef3df','#ffffff')),fair=dict(blue='#d8473f',lin='#2f9a97',gold='#f0b44c',por='#fff6e6',L=(('#1f5a58','#5fb0a6'),('#38654a','#9cc095')),wine=('#9a2529','#dd5049','#ff9f8c'),peach=('#e3c49a','#fff0d8','#ffffff'),blush=('#bd7820','#f5b545','#ffe3a4'),clay=('#b0504a','#f29a94','#ffdcd4')))[TH]; PAL=PL; clear(); rd=random.Random(6)
def lathe(name,prof,m,n=96,loc=(0,0,0),wob=0):
    V=[];F=[]
    for r,z in prof:
        for i in range(n): a=i/n*6.28318; k=1+wob*math.cos(12*a)*(r/prof[-1][0] if prof[-1][0] else 0)**6; V.append((r*k*math.cos(a),r*k*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=mesh(name,np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); o.location=loc; s=o.modifiers.new('s','SUBSURF'); s.render_levels=2; return o
por=mat('por',lin(PL['por']),.12,Coat_Weight=.6); gold=mat('gold',lin(PL['gold']),.2,Metallic=1); blue=mat('blue',lin(PL['blue']),.15,Coat_Weight=.7); lin_=mat('linen',lin(PL['lin']),.85,sheen=.5)
gl=mat('glass',(1,1,1),0,Transmission_Weight=1,IOR=1.45); wn=mat('wine',lin('#7a0a1e'),.02,Transmission_Weight=.75,IOR=1.33); wax=mat('wax',lin('#fff0dc'),.4,sss=.6)
def setting(x,y,s=1,food=False):
    o=[lathe('ch',[(0,.02),(1.0,.02),(1.45,.06),(1.72,.13),(1.76,.14)],blue),lathe('rim',[(1.70,.135),(1.76,.15),(1.79,.14)],gold),lathe('pl',[(0,.10),(.85,.10),(1.0,.13),(1.34,.21),(1.38,.21)],por),lathe('r2',[(1.33,.215),(1.38,.225),(1.4,.21)],gold),lathe('b',[(0,.2),(.6,.2),(.72,.25),(.98,.32),(1.0,.32)],por),lathe('r3',[(.96,.325),(1.0,.335),(1.02,.32)],gold)]
    for k in o: k.location=(x,y,0); k.scale=(s,)*3
def bar(pts,w,m,z=.05):
    V=[];F=[]
    for (px,py,wd,h) in pts: V+=[(px-wd*w,py,z),(px-wd*w*.6,py,z+h),(px+wd*w*.6,py,z+h),(px+wd*w,py,z)]
    for j in range(len(pts)-1):
        for i in range(3): a=j*4+i; F.append((a,a+1,a+5,a+4))
    o=mesh('br',np.array(V),np.array(F),np.full(len(F),4)); o.data.materials.append(m); s=o.modifiers.new('s','SUBSURF'); s.render_levels=3; return o
def knife(x,y): bar([(x,y-1.5,.5,.05),(x,y-1.45,1,.08),(x,y-.2,.7,.08),(x,y-.1,.9,.06),(x+.02,y+.6,1.15,.03),(x+.04,y+1.3,.9,.02),(x-.02,y+1.55,.2,.01)],.085,gold)
def fork(x,y):
    bar([(x,y-1.5,.6,.05),(x,y-1.4,1,.08),(x,y-.3,.5,.07),(x,y+.5,.5,.09),(x,y+.75,1.5,.12),(x,y+.95,1.9,.1)],.08,gold)
    for i in range(4): u=(i-1.5)*.085; bar([(x+u,y+.9,.3,.1),(x+u,y+1.3,.28,.08),(x+u,y+1.55,.12,.05)],.09,gold)
setting(0,-.5); fork(-2.15,-.5); fork(-2.55,-.55); knife(2.15,-.5); knife(2.5,-.5)
# ผ้าเช็ดปากพับ กับกุหลาบบนจาน
V=[];F=[]
for j in range(31):
    for i in range(31): u,v=i/30-.5,j/30-.5; V.append((u*.62*(1+.5*abs(v)),v*1.7,.36+.07*math.cos(u*15)*(.3+abs(v))+.05*(1-4*v*v)))
for j in range(30):
    for i in range(30): a=j*31+i; F.append((a,a+1,a+32,a+31))
o=mesh('nap',np.array(V),np.array(F),np.full(len(F),4)); o.location=(0,-.5,0); o.rotation_euler=(0,0,.5); o.data.materials.append(lin_); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03
RS=[bake(rose(k,petalmat(k,*PAL[k]),i+2,n=36,nu=11,nv=11,openness=1)) for i,k in enumerate(('wine','peach','blush','clay'))]; LM=[leafmat('a',*PL['L'][0]),leafmat('b',*PL['L'][1])]; SP=[bake(sprig('s',LM[i%2],i)) for i in range(5)]
put(RS[2],(-.05,-.45,.55),.36,(.3,.2,1)); put(SP[1],(.1,-.6,.52),.33,(0,-.1,-.9)); put(SP[2],(-.1,-.3,.5),.3,(0,-.1,2.3))
# แก้วไวน์ เทียน แจกันดอกไม้
def glass(x,y,s,w=True):
    p=[(0,.02),(.42,.03),(.44,.05),(.10,.09),(.045,.2),(.045,1.0),(.10,1.12),(.38,1.35),(.50,1.7),(.46,2.1),(.40,2.4)]; o=lathe('gl',p,gl,64,(x,y,0)); o.scale=(s,)*3; so=o.modifiers.new('t','SOLIDIFY'); so.thickness=.025
    if w: o=lathe('wn',[(0,1.14),(.09,1.15),(.34,1.36),(.455,1.62),(.46,1.7),(.0,1.7)],wn,64,(x,y,0)); o.scale=(s,)*3
glass(2.0,1.75,.92); glass(2.95,1.35,.78,False); 
fl=bpy.data.materials.new('fl'); fl.use_nodes=True; fl.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.55,.18,1); fl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=30
for x,y,h in((-2.35,2.5,2.5),(-1.5,3.0,3.1),(1.35,3.1,2.8)):
    lathe('cs',[(0,.02),(.40,.03),(.42,.07),(.12,.14),(.08,.3),(.13,.42),(.15,.55)],gold,64,(x,y,0)); lathe('cn',[(.115,.5),(.11,h),(.09,h+.03),(0,h)],wax,48,(x,y,0)); lathe('ff',[(0,h+.06),(.05,h+.14),(.045,h+.22),(.015,h+.36),(0,h+.42)],fl,24,(x,y,0)); L=bpy.data.lights.new('c','POINT'); L.energy=14; L.color=(1,.6,.25); L.shadow_soft_size=.08; lo=bpy.data.objects.new('c',L); bpy.context.collection.objects.link(lo); lo.location=(x,y,h+.5)
for i in range(38):
    a=rd.uniform(0,6.28); r=rd.uniform(0,1); x=math.cos(a)*r*2.9; y=2.35+math.sin(a)*r*.62; o=put(rd.choice(RS),(x,y,.22+.55*(1-abs(x)/3.0)*rd.uniform(.4,1)),rd.uniform(.2,.42)); o.rotation_euler=Vector((x*.35,(y-2.9)*.8,.8)).to_track_quat('Z','Y').to_euler()
for i in range(44): x=rd.uniform(-3.1,3.1); s=1 if x>0 else -1; put(rd.choice(SP),(x*.9,2.3+rd.uniform(-.4,.5),.2+rd.uniform(0,.3)),rd.uniform(.3,.5),(0,-rd.uniform(0,.6),(0 if s>0 else math.pi)+rd.uniform(-.9,.9)))
catcher(60)
setup(int(1100*q),int(880*q),int(60+30*(q>.6)),exposure=.35,look='AgX - Medium High Contrast'); world(dict(seal=(.93,.96,1),gatsby=(1,.92,.76),velvet=(1,.88,.84),sky=(.92,.95,1),villa=(1,.94,.92),palace=(1,.82,.68),vine=(1,.86,.72),coast=(.92,.96,1),forest=(.93,1,.92),fair=(1,.86,.80),space=(.95,.92,1),zoo=(1,.97,.90))[TH],.6); area((-6,5,8),(0,0,0),2.5,1100,(1,.9,.78)); area((6,-5,6),(0,0,0),5,260,(1,.8,.76))
cam((0,-10.5,9.6),(0,1.0,.8),lens=57); render(f'./out/f/{TH}/p/table.png')
