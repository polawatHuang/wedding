"""ช่อดอกไม้ของธีมชุดที่ห้า (สิบธีม) ใช้เครื่องมือย้อมและจัดช่อจาก p10flora : python p15flora.py <cut เดิม> <pr> <ปลายทาง> <cut ใหม่> [ธีม ...]"""
import sys,os
N=sys.argv[4].rstrip('/')+'/'; only=sys.argv[5:]; sys.argv=sys.argv[:4]+['_']
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'p10flora.py')).read(); exec(_s[:_s.rindex("for t in ONLY or")])
new=lambda n,box=None:(lambda a:trim(a if not box else a[int(box[1]*a.shape[0]):int(box[3]*a.shape[0]),int(box[0]*a.shape[1]):int(box[2]*a.shape[1])]))(cv2.imread(N+n+'.png',-1).astype('f4'))
SRC.update(lilya=lambda:new('lilya'),lilyb=lambda:new('lilyb'),pae=lambda:petal(new('6341499')),pop=lambda:new('10193604'),ruf2=lambda:rd('15169359'))
def petal(a):
    """รูปต้นทางตัดขอบดอกไป ทำขอบเป็นกลีบหยักรอบดอก จะได้ไม่เห็นเส้นตรง"""
    h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; X,Y=(x-w*.47)/(w*.47),(y-h*.52)/(h*.47); t=np.arctan2(Y,X); R=.90+.055*np.cos(7*t+.6)+.035*np.cos(13*t+2)+.02*np.cos(23*t); m=np.clip((R-np.hypot(X,Y))*90,0,1); a[...,3]*=m; sh=np.clip((R-np.hypot(X,Y))/.16,0,1); a[...,:3]*=(.62+.38*sh)[...,None]; return a
def cen(a,col='#d9a23a',k=.9,r=.16):
    """แต้มเกสรกลางดอก"""
    h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; m=np.clip(1.6-np.hypot((x-w/2)/(w*r),(y-h*.5)/(h*r)),0,1)[...,None]*k; l=lum(a)[...,None]; a[...,:3]=a[...,:3]*(1-m)+hx(col)*(.35+l)*m; return a
W=('#120106','#4f0818','#a02f44'); D=('#0b0103','#3a0515','#7f263a'); BL=('#31475f','#7893b4','#dbe6f2'); WH=('#8d8874','#e6e1d4','#ffffff')
wine=lambda n,g=1.1,c=W:dye(src(n),*c,g)
gy=lambda c=('#8a7f72','#e6ddd0','#ffffff'):dye(src('gyp'),*c,.7)
gr=lambda n,k=0:dye(src(n),*[('#1a2414','#566b43','#a9ba90'),('#243026','#66806a','#bccbb8'),('#1d2a14','#5c7a3a','#b4c98a')][k],1.)
def lw(c=('#16030a','#4a1222','#8f4352')): return [(green('bough',*c),-60),(green('leaf',*c),90),(green('euca',*c),-90)]
def lg(k=0): return [(gr('leaf',k),90),(gr('euca',k),-90),(gr('soft',k),-60)]
def pop():
    """โบตั๋นไวน์เกสรทองเหมือนต้นแบบ ย้อมเฉพาะกลีบ เก็บเกสรจริงไว้"""
    o=src('pop'); y=np.clip((o[...,1]-o[...,2]*.52-18)/26,0,1)[...,None]; y=cv2.GaussianBlur(y,(0,0),2)[...,None]; d=dye(src('pop'),'#120106','#560a1b','#b04056',.95); d[...,:3]=d[...,:3]*(1-y)+o[...,:3]*y*np.array([.7,.86,.9]); return d
def setof(t):
    if t=='candela': return lw(),dict(a=wine('rose'),b=wine('old',1.05,D),h=dye(src('ball'),*BL,1.),k=dye(src('ball'),'#26394f','#6683a6','#c6d7ea',1.05),y=wine('old',1.05),g=gy(('#8f8278','#e6d9d2','#ffffff')))
    if t=='keepsake': return lg(),dict(a=pop(),b=wine('pae',1.05,D),h=white('cream'),k=warm(dye(src('wild'),'#a39a86','#f1ebdc','#fffdf6',.7),'#e2b76a',.8),y=warm(dye(src('wild'),'#a39a86','#f1ebdc','#fffdf6',.7),'#e2b76a',.8),g=gy())
    if t=='satin': w=dye(src('ball'),'#a39a78','#efe9d6','#ffffff',.75); return lg(),dict(a=w,b=w,h=w,k=w,y=warm(dye(src('wild'),'#a39a86','#f4eede','#fffdf6',.7),'#dcd6a0',.5),g=gy())
    if t=='bordeaux': return lw(('#120206','#430d1c','#84384a')),dict(a=wine('pae',1.05,('#120106','#530a1f','#a8354f')),b=wine('ball',1.05),h=wine('ball',1.,('#1c030b','#6b1230','#c05a78')),k=wine('ball',1.05),y=wine('old',1.05,D),g=dye(src('spray'),*W,1.))
    if t=='blush': P=('#a8586a','#efb3bd','#fff0ef'); return lg(1),dict(a=cen(dye(src('peony'),*P,.95),'#e0b070',.5),b=dye(src('rose'),*P,.9),h=cen(dye(src('anem'),'#b86a7a','#f4c3c9','#fff6f4',.85),'#c98a4a',.9),k=dye(src('ball'),'#7c5a88','#c3a0cc','#f0e0f4',.95),y=cen(dye(src('wild'),'#b86a7a','#f4c3c9','#fff6f4',.8),'#d9a050',.9),g=dye(src('umb'),'#6f4a80','#b58cc2','#ead6f0',1.))
    if t=='crystal': I=('#3f5f88','#9db8d8','#eff6fd'); L=('#5b7390','#a3b7cc','#e6eef6'); return [(dye(src('leaf'),*L,1.),90),(dye(src('euca'),*L,1.),-90),(dye(src('bough'),*L,1.),-60)],dict(a=dye(src('rose'),*I,1.),b=dye(src('rose'),'#8a9bb0','#e9eff5','#ffffff',.72),h=dye(src('ball'),*I,1.),k=dye(src('cream'),'#8a9bb0','#e9eff5','#ffffff',.72),y=dye(src('wild'),'#6f90b8','#c6d9ec','#ffffff',.8),g=gy(('#8797aa','#dfe8f1','#ffffff')))
    if t=='lace': return lg(),dict(a=wine('pae',1.0,('#150106','#5d0b20','#b03a52')),b=wine('peony',1.05,D),h=white('cream'),k=white('cream'),y=wine('old',1.05),g=gy(('#94886e','#ebe2cd','#ffffff')))
    if t=='lily':
        A=dye(src('lilya'),'#120107','#520a1b','#a5364c',1.25); B=dye(src('lilyb'),'#0c0105','#4a0818','#9c3047',.95); return lg(),dict(a=A,b=B,h=B,k=A,y=B,g=gy())
    if t=='aisle': return lg(),dict(a=wine('rose'),b=wine('pae',1.05,D),h=dye(src('ball'),'#2c4c74','#7fa3cc','#e0edf9',1.),k=white('rose'),y=warm(dye(src('wild'),'#b08d8d','#f4dfdc','#fffaf6',.75),'#e2b76a',.7),g=gy())
    if t=='cocoa': return lg(2),dict(a=white('rose'),b=white('cream'),h=white('peony'),k=white('bud'),y=warm(dye(src('wild'),'#a9a98c','#f6f4e4','#ffffff',.7),'#e6c04a',1.),g=gy())
def make(t):
    L,S=setof(t); G=lambda p,Q:[p.put(S['g'],x,y,w,r,f,.2) for x,y,w,r,f in Q]
    if t=='lily':
        # ลิลลี่เป็นดอกยาว จัดเป็นช่อเฉียงเข้าหากลางการ์ด
        p=Pad(900,900); ring(p,L,690,210,70,12,330,90,290); bunch(p,S,[('a',560,150,420,-62,0),('b',770,440,430,150,0),('a',640,330,500,-20,1)]); p.out('lily/corner')
        p=Pad(900,900); ring(p,L,690,210,70,12,330,90,290); bunch(p,S,[('b',470,170,400,-120,0),('a',760,470,440,-100,0),('b',680,260,520,-160,1)]); p.out('lily/corner2')
        p=Pad(620,620); ring(p,L,310,340,70,11,230); bunch(p,S,[('a',200,270,320,-30,0),('b',400,300,380,10,0)]); p.out('lily/posy')
        p=Pad(1400,640); ring(p,L,420,400,60,10,270,150,390); ring(p,L,960,400,60,10,270,150,390); bunch(p,S,[('a',260,370,400,-50,0),('b',1130,360,420,50,0),('a',880,380,420,10,1),('b',560,360,500,-10,0)]); p.out('lily/band',82); return
    if t=='bordeaux':
        p=Pad(700,900); [p.put(dye(src('spray'),*W,1.),x,y,w,r,f,.3) for x,y,w,r,f in((330,420,640,0,0),(210,380,540,-28,1),(470,400,560,26,0),(330,560,500,-10,1),(420,620,420,40,0),(230,620,420,-42,1))]; p.out('bordeaux/amar')
    p=Pad(900,900); ring(p,L,650,250,70,13,300,80,290); ring(p,L,350,140,40,8,250,90,280); ring(p,L,790,620,30,8,250,50,250); G(p,[(330,240,290,-40,0),(620,660,290,60,1),(470,330,240,10,0)])
    bunch(p,S,{'candela':[('y',300,110,200,0,0),('h',460,150,290,20,0),('b',790,620,250,60,0),('h',800,450,310,60,0),('a',560,290,280,30,0),('a',700,200,420,0,0)],
      'crystal':[('k',310,110,210,0,0),('h',470,150,280,20,0),('y',790,690,170,60,0),('b',800,500,300,60,0),('y',480,320,180,30,0),('a',680,230,430,0,0)],
      'aisle':[('k',290,110,210,0,0),('h',450,150,300,20,0),('a',800,650,240,60,0),('h',810,480,300,60,0),('b',540,300,260,30,0),('k',830,330,230,0,0),('a',680,190,380,0,0)],
      'cocoa':[('y',280,130,200,0,0),('b',440,140,230,20,0),('y',790,690,190,60,0),('k',820,560,170,60,0),('a',800,420,270,60,0),('y',520,300,210,30,0),('a',660,200,380,0,0)],
      'blush':[('k',270,110,200,0,0),('y',420,150,240,20,0),('k',800,660,230,60,0),('b',810,500,260,60,0),('y',540,330,220,30,0),('h',820,320,260,0,0),('a',650,210,430,0,0)]
      }.get(t,[('y',300,120,190,0,0),('k',450,160,250,20,0),('y',790,650,200,60,0),('b',790,470,300,60,0),('k',540,320,200,30,0),('a',670,210,430,0,0)])); p.out(t+'/corner')
    p=Pad(620,620); ring(p,L,310,310,80,13,225); G(p,[(150,180,250,-40,0),(480,450,260,120,0),(450,170,230,40,1)])
    bunch(p,S,[('h',200,360,240,0,0),('k' if t!='bordeaux' else 'y',420,210,200,0,0),('y',420,410,190,20,0),('b',230,200,190,20,0),('a',320,300,310,0,0)]); p.out(t+'/posy')
    p=Pad(620,900); ring(p,L,300,330,60,12,270,60,320); ring(p,L,290,640,40,9,250,30,250); G(p,[(330,120,250,0,0),(430,560,260,60,1),(200,820,240,160,0)])
    bunch(p,S,[('y',380,130,180,20,0),('b',260,690,260,0,0),('y',410,760,170,0,0),('h',380,520,280,40,0),('k',180,520,200,0,0),('a',290,310,350,0,0)]); p.out(t+'/side')
    p=Pad(1400,640); [ring(p,L,x,340,60,9,250,a0,a1) for x,a0,a1 in((170,150,390),(450,180,360),(700,170,370),(950,180,360),(1230,150,390),(420,20,160),(1000,20,160))]; G(p,[(330,200,280,0,0),(1080,200,280,20,1),(560,500,260,180,0),(880,510,260,160,1),(90,500,240,200,0),(1320,500,240,160,0)])
    bunch(p,S,[('y',80,330,210,30,0),('k',210,230,210,0,0),('y',360,470,190,20,0),('h',270,370,300,40,0),('b',540,240,230,80,0),('y',870,240,210,190,1),('a',460,360,330,-15,0),('k',1190,230,210,0,1),('y',1060,470,180,70,0),('h',1150,370,300,200,1),('y',1330,340,210,160,1),('b',950,360,320,25,1),('k',600,480,170,0,0),('y',830,490,170,50,0),('a',705,350,410,0,0)]); p.out(t+'/band',82)
for t in only or ['candela','keepsake','satin','bordeaux','blush','crystal','lace','lily','aisle','cocoa']: make(t); print(t,flush=True)
