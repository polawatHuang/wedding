"""ธีมไร่องุ่นสีทอง: vinet.py hero|env|film <a-b> [low]"""
import sys; ARG=sys.argv[1:]
from kit7 import *
W=ARG[0] if __name__=='__main__' else ''; LOW='low' in ARG; D='out/f/vine/'; FOG='#f2bd8c'
def ter(x,y):
    """เนินไร่: ลาดลงจากระเบียง ลงหุบแล้วยกเป็นเนินซ้อนไกลออกไป"""
    x=np.asarray(x,float); y=np.asarray(y,float); s=np.clip((y-9)/16,0,1); z=-.5-5.2*s*s*(3-2*s); z+=np.exp(-((y-46)/15)**2)*(4.6+2.2*np.sin(x*.13+1.0)); z+=np.exp(-((y-82)/18)**2)*(8.0+3.0*np.sin(x*.075+2.6)); z+=np.exp(-((y-128)/22)**2)*(12.8+4.2*np.sin(x*.045+.6)); return z+nz2(x,y,16,3,3)*1.0*np.clip((y-12)/20,0,1)
def mats():
    M=A_.mk(); f=lambda n,a,b,**k: fmat(n,a,26,150,FOG,1.0,b,**k); M.update(land=f('ld','#7f8a3c','#cdb45c',sc=.35),vine=petalmat('vn','#2f3f16','#5f7a2a','#b3b256'),cyp=petalmat('cy','#18281a','#2f4a2b','#6b7d42'),wall=f('wl','#e2b98a','#f2d3a4',sc=1.2),roof=f('rf','#a8532f','#cf7f4e',sc=2.5),dk=f('dk','#4a3a30','#5d4a3a'),road=f('rd','#e9c992','#f3dcae'))
    for k in('vine','cyp'): m=M[k]; o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,26,150,lin(FOG),1.0)
    M['st']=[fmat('s%d'%i,a,900,999,FOG,1,b,sc=5,bump=.05) for i,(a,b) in enumerate((('#a98662','#cfae86'),('#94765a','#bb9a76'),('#b8977a','#dcc09c'),('#80685a','#a88b72')))]; M['mort']=mat('mo',lin('#6d5646'),.95); M['terra']=fmat('tr','#a5684a',900,999,FOG,1,'#cf9a74',sc=2.4,bump=.03)
    M['olive']=petalmat('ol','#3f4a2a','#7d8a5a','#c9cfa0'); M['olive2']=fogmat('ol2',('#4a5230','#7d8752','#b9b878')); M['fruit']=mat('of',lin('#4a4630'),.3,Coat_Weight=.4); M['bark']=paper('bk','#6a543f',.9,1.2,14); M['lav']=petalmat('lv','#4a3d7a','#8472b8','#c4b4e6'); return M
def fogmat(n,c):
    m=petalmat(n,*c); o=m.node_tree.nodes['Material Output']; fogmix(m,o.inputs[0].links[0].from_socket,26,150,lin(FOG),1.0); return m
def casa(M,x,y,s,rz=0,tower=True):
    """บ้านหินทัสกัน หลังคากระเบื้องดินเผา"""
    old=set(bpy.data.objects); 
    def house(x0,x1,y0,y1,h,p=.55,win=3):
        bx(x0,x1,y0,y1,-1.5,h,M['wall'],.02); e=.14; c=(y0+y1)/2; V=[(x0-e,y0-e,h-.05),(x1+e,y0-e,h-.05),(x1+e,c,h+p),(x0-e,c,h+p),(x1+e,y1+e,h-.05),(x0-e,y1+e,h-.05)]; o=mesh('rf',np.array(V),np.array([0,1,2,3,3,2,4,5]),np.array([4,4]),smooth=False); o.data.materials.append(M['roof']); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.09
        for i in range(win): xx=x0+(x1-x0)*(i+.5)/win; bx(xx-.10,xx+.10,y0-.02,y0+.05,h*.55,h*.55+.30,M['dk'],.005); bx(xx-.13,xx+.13,y0-.03,y0+.02,h*.55-.05,h*.55,M['road'],.003); bx(xx-.10,xx+.10,y0-.02,y0+.05,h*.12,h*.12+.34,M['dk'],.005)
    house(-1.7,1.2,-.6,.7,1.45,.5,4); house(1.2,2.6,-.4,.6,1.0,.4,2); 
    if tower: house(-2.5,-1.6,-.5,.5,2.35,.32,1)
    e=bpy.data.objects.new('cs',None); bpy.context.collection.objects.link(e)
    for o in bpy.data.objects:
        if o not in old and o is not e and not o.parent: o.parent=e
    e.location=(x,y,float(ter(x,y))+.2); e.scale=(s,)*3; e.rotation_euler=(0,0,rz)
def olives(M,seed,L=2.4,n=11,sub=1,ls=.52):
    rd=random.Random(seed); S=Soup(); N=[]; twig(S,np.zeros(3),L,n,(1,0,.05),rd,OLIVE,ls,.030,.5,sub,True,.75,.10,(0,0,1),N); o=S.done(M['olive']); O=[o]
    for p,d,t,k in N:
        if rd.random()<.13: q=put(M['oball'],p+np.array([rd.uniform(-.05,.05),-.09,.05]),.052); O.append(q)
    return A_.join(O)
def urn(M,x,y,z,s,rd,tree=None):
    turned(x,y,z,[(r*s,h*s) for r,h in((.0,0),(.26,0),(.28,.05),(.22,.10),(.30,.24),(.40,.46),(.43,.62),(.38,.76),(.37,.80),(.45,.84),(.46,.90),(.40,.91),(.36,.86))],M['terra'],48)
    for h in(.36,.62): tube([(x+(.375 if h<.5 else .432)*s*math.cos(a),y+(.375 if h<.5 else .432)*s*math.sin(a),z+h*s) for a in np.linspace(0,6.2832,40)],.014*s,M['terra'],6)
def build():
    clear(); rd=random.Random(3); M=mats(); M['oball']=ball(M['fruit'],1,1,1.35)
    # พื้นเนิน
    ys=np.r_[np.linspace(9.2,60,170),np.linspace(61,180,120)]; us=np.linspace(-1,1,180); U,Yy=np.meshgrid(us,ys); Xx=U*(5+Yy*.42); grid('land',Xx,Yy,ter(Xx,Yy),M['land'])
    # แถวองุ่น: แต่ละแปลงหันคนละทิศ เส้นแถวจึงโอบไปตามเนิน
    vb=[blob(M['vine'],i,60,(.17,.27),.9) for i in range(4)]; n=0
    for (cx,cy,wx,wy,ang,sp) in((-6.2,22,7.5,12.5,.10,1.75),(6.4,23,7.5,13,-.16,1.75),(-10,43,10,9,.42,2.1),(9,43,11,9,-.45,2.1),(-17,70,13,11,.75,2.8),(12,74,16,10,-.55,2.8)):
        c,s=math.cos(ang),math.sin(ang)
        for a in np.arange(-wx*1.4,wx*1.4,sp):
            for b in np.arange(-wy*1.4,wy*1.4,.36*sp):
                x,y=cx+a*c-b*s,cy+a*s+b*c
                if abs(x-cx)>wx or abs(y-cy)>wy or abs(x)>2.6+y*.27 or y<10.6 or abs(x-road(y))<.8+.01*y: continue
                o=put(rd.choice(vb),(x,y,float(ter(x,y))+.16*sp),.33*sp*rd.uniform(.85,1.15),(0,0,rd.uniform(0,6))); o.scale.z*=1.05; n+=1
    print('vines',n)
    # ถนนขาวคดเคี้ยวขึ้นบ้าน มีไซเปรสเรียง
    ry=np.linspace(11,57,150); 
    X=np.stack([road(ry)-.30-.004*ry,road(ry)+.30+.004*ry]); Yq=np.stack([ry,ry]); grid('road',X,Yq,ter(X,Yq)+.06,M['road'])
    cy=[cypress3(M['cyp'],i) for i in range(3)]
    for y in np.arange(27,56,3.0):
        for sg in(-1,1): x=road(y)+sg*(.9+.012*y); put(rd.choice(cy),(x,y,float(ter(x,y))-.1),rd.uniform(2.3,3.1),(0,0,rd.uniform(0,6)))
    casa(M,road(57)+2.2,58,1.25,-.12); casa(M,-13,84,1.35,.2,False)
    for dx,dy,h in((-2.6,-.4,5.2),(-3.4,.6,4.3),(5.9,.3,5.0),(6.7,1,4.0),(6.3,-.8,3.4)): x,y=road(57)+dx,58+dy; put(rd.choice(cy),(x,y,float(ter(x,y))-.1),h,(0,0,h))
    for x,y,h in((-6.4,33,5.4),(-7.3,34,4.6),(-5.7,35,3.8),(8.2,30,5.0),(9.0,31.5,4.2),(-18,80,6),(-19.5,82,5),(-9.5,85,5.4),(18,88,6),(20,89,5),(22,92,6),(-30,118,8),(-26,121,7),(9,120,7.5),(12,123,6.5),(30,121,8)): put(rd.choice(cy),(x,y,float(ter(x,y))-.1),h,(0,0,x))
    tr=[blob(M['olive2'],i+9,150,(.13,.2)) for i in range(2)] # ต้นมะกอกพุ่มเงิน
    for i in range(46): y=rd.uniform(26,100); x=rd.uniform(-1,1)*(2+y*.27); (abs(x-road(y))>2.2) and put(rd.choice(tr),(x,y,float(ter(x,y))+.25),rd.uniform(.8,1.3),(0,0,rd.uniform(0,6)))
    # ระเบียงหิน กำแพงเตี้ย กระถางดินเผา
    k=0
    for j in range(16):
        y=3.0+j*.42; x=-3.6+(j%2)*.3
        while x<3.6: w=rd.uniform(.5,.85); bx(x+.008,x+w-.008,y+.008,y+.412,-.12,rd.uniform(-.008,.004),rd.choice(M['st']),.014); x+=w
    bx(-4,4,2,9.6,-.3,-.03,M['mort'],0)
    stones(M['st'],-4.2,-1.02,0,.66,8.35,rd,.20,.42,M['mort']); stones(M['st'],1.02,4.2,0,.66,8.35,rd,.20,.42,M['mort'])
    for sg in(-1,1): # เสาหินสองข้างช่องบันได
        a,b=sorted((sg*.98,sg*1.42)); stones(M['st'],a,b,0,.98,8.22,rd,.22,.62,M['mort']); bx(a-.05,b+.05,8.16,8.90,.98,1.06,M['st'][2],.02); urn(M,sg*1.20,8.52,1.06,.52,rd)
        for i in range(30): r=rd.random()**.5*.26; an=rd.uniform(0,6.28); lavender(M,sg*1.20+r*math.cos(an),8.52+r*math.sin(an),1.48,rd.uniform(.32,.50),rd)
    bx(-4.2,-1.05,8.28,8.84,.66,.73,M['st'][2],.02); bx(1.05,4.2,8.28,8.84,.66,.73,M['st'][2],.02)
    K=roses(); 
    for sg in(-1,1):
        urn(M,sg*1.62,6.75,0,.92,rd); bouquet3(K,sg*1.62,6.75,.92,.50,rd,34,30); urn(M,sg*1.20,7.55,0,.55,rd); bouquet3(K,sg*1.20,7.55,.53,.27,rd,20,18)
        for i in range(70): x=sg*rd.uniform(1.55,2.3); y=rd.uniform(4.9,6.1); lavender(M,x+sg*.1,y,-.02,rd.uniform(.4,.72),rd)
    # กิ่งมะกอกห้อยมุมบน อยู่ใกล้กล้อง
    OB=[olives(M,i) for i in range(4)]
    for sg in(-1,1):
        for i,(x,z,a,s) in enumerate(((1.62,5.02,-2.6,.58),(1.60,4.78,-2.25,.60),(1.62,4.5,-2.0,.52),(1.2,5.08,-2.4,.55),(1.62,4.15,-1.85,.46),(.85,5.12,-2.2,.40),(1.58,3.8,-1.72,.34),(1.45,4.95,-1.95,.5))):
            o=put(OB[(i+(sg>0))%4],(sg*x,4.6+.12*i,z),s*rd.uniform(.92,1.06)); o.rotation_euler=(Matrix.Rotation(a if sg>0 else math.pi-a,3,'Y').inverted()@Matrix.Rotation(-math.pi/2 if 0 else math.pi/2,3,'X')).to_euler()
    # แสงตะวันเฉียงหลังขวา + ฟิลล์อุ่นด้านหน้า
    sky('#8fa0c8','#e8b48f','#ffcf90',None,power=.55); sunlight((-.70,-.55,-.42),4.6,(1,.72,.42),.05); area((-3.5,-1.5,6),(0,7,1),4,300,(1,.86,.70)); area((3.5,2,4.5),(0,7,.6),2,60,(1,.8,.62))
    return M
def road(y): return -1.2+3.4*np.sin(y*.105+.3)*np.clip((np.asarray(y)-8)/30,0,1)*1.5+.03*np.asarray(y)
_LV=[]
def lavender(M,x,y,z,h,rd):
    if not _LV:
        for s in range(4):
            S=Soup(); r=random.Random(s); S.tube([(0,0,0),(.02*r.uniform(-1,1),0,.5),(.05*r.uniform(-1,1),0,.72)],.012,.05,4); g=[leafgrid(1,.4,.9,.8,.2,.1,nv=4,nu=3)]
            for i in range(26): t=i/26; a=i*2.4; S.leaf(np.array([.04*math.cos(a)*(1-t*.6),.04*math.sin(a)*(1-t*.6),.62+.38*t]),np.array([math.cos(a),math.sin(a),.9]),np.array([0,0,1]),g[0],.075*(1-.5*t),r.uniform(-.1,.2))
            _LV.append(bake(S.done(M['lav'])))
            S=Soup(); 
            for i in range(9): a=r.uniform(0,6.28); S.leaf(np.zeros(3),np.array([math.cos(a)*.5,math.sin(a)*.5,1]),np.array([math.cos(a),math.sin(a),0]),LONG[0],r.uniform(.35,.6))
            _LV.append(bake(S.done(M['olive'])))
    k=rd.randrange(4)*2; put(_LV[k],(x,y,z),h,(rd.uniform(-.25,.25),rd.uniform(-.25,.25),rd.uniform(0,6))); put(_LV[k+1],(x,y,z),h*.9,(0,0,rd.uniform(0,6)))
def roses():
    cr=V_.clayrose; K=[cr(petalmat('q%d'%i,*c),i+2,o) for i,(c,o) in enumerate(((('#c9a06a','#f0d9b0','#fff6e2'),1.05),(('#b8683e','#e59a68','#ffd3a6'),1),(('#7c2230','#a8404a','#dd8a80'),.9),(('#d8b48a','#fae6cc','#fffaf0'),1)))]
    lm=[leafmat('g1','#3f4a24','#93a064'),leafmat('g2','#5a6238','#b7bb86')]; return K,[bake(sprig('s',lm[i%2],i,n=7,size=.5)) for i in range(4)]
def bouquet3(K,x,y,z,r,rd,n=30,lf=24):
    R,L=K
    for i in range(lf): d=Vector((rd.gauss(0,1),rd.gauss(0,1),abs(rd.gauss(0,1))*.9)).normalized(); o=put(rd.choice(L),Vector((x,y,z))+d*r*.45,r*rd.uniform(.4,.62)); o.rotation_euler=d.to_track_quat('X','Z').to_euler()
    for i in range(n): d=Vector((rd.gauss(0,1),rd.gauss(-.3,1),abs(rd.gauss(.3,.8)))).normalized(); o=put(rd.choice(R),Vector((x,y,z))+d*r*rd.uniform(.62,.95),r*rd.uniform(.26,.46)); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def comp(f,sky,hor,out_,y0=0,zoom=1.):
    """วางฉากบนฟ้าเขียน (โปร่งแล้วค่อยรวม สีฟ้าจึงไม่ซีดตามการแปลงแสง)"""
    a=cv2.imread(f,-1).astype('f4')/255; h,w=a.shape[:2]; k=cv2.imread(sky).astype('f4')/255; hh=int(h*(1-hor)*zoom); ww=int(w*max(1.,zoom)*1.02); k=cv2.resize(k,(max(ww,int(hh*k.shape[1]/k.shape[0])),hh),interpolation=cv2.INTER_AREA); x=(k.shape[1]-w)//2; k=k[:,x:x+w]; b=np.zeros((h,w,3),'f4'); n=min(h,hh); b[:n]=k[-n:] if zoom>=1 and hh>=n else k[:n]; b[n:]=k[-1:]; o=a[...,:3]*a[...,3:]+b*(1-a[...,3:]); cv2.imwrite(out_,(np.clip(o,0,1)*255).astype('u1'))
if W=='hero': build(); pcam(0,2.4,1.10,.47); out(D+'hero_t.png',*((450,975,14) if LOW else (900,1950,64)),film=True,ex=.35); comp(D+'hero_t.png','out/b/sky_vine.png',.47,D+'hero.png')
