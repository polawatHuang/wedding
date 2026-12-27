"""สร้างโลโก้ JQ Wedding สมุทรปราการ ทุกแบบเป็น SVG  ใช้: python logo.py <โฟลเดอร์ฟอนต์> <โฟลเดอร์ออก>
ตัว J กับ Q คล้องกันเหมือนห่วงแหวน: J อยู่หน้าตอนบน Q อยู่หน้าตอนล่าง
ตัวอักษรแปลงเป็นเส้นแล้ว เปิดที่ไหนก็หน้าตาเหมือนกันโดยไม่ต้องมีฟอนต์"""
import sys,os,io,math,numpy as np,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True); NAME='JQ Wedding สมุทรปราการ'

# ---------- เส้นโค้ง: แกนกลางกับความหนา ----------
def spline(P,n):
    P=np.array(P,float); t=np.r_[0,np.cumsum(np.sqrt(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1)))]; m=len(P)
    A=np.zeros((m,m)); B=np.zeros((m,P.shape[1])); h=np.diff(t); A[0,0]=A[-1,-1]=1
    for i in range(1,m-1): A[i,i-1:i+2]=h[i-1],2*(h[i-1]+h[i]),h[i]; B[i]=6*((P[i+1]-P[i])/h[i]-(P[i]-P[i-1])/h[i-1])
    M=np.linalg.solve(A,B); u=np.linspace(0,t[-1],n); i=np.clip(np.searchsorted(t,u,'right')-1,0,m-2); a=((t[i+1]-u)/h[i])[:,None]; b=1-a; H=h[i][:,None]
    return a*P[i]+b*P[i+1]+((a**3-a)*M[i]+(b**3-b)*M[i+1])*H*H/6
def smooth(Q):
    Q=np.array(Q); T=np.gradient(Q,axis=0); return ''.join('C%.1f %.1f %.1f %.1f %.1f %.1f'%(*(Q[i]+T[i]/3),*(Q[i+1]-T[i+1]/3),*Q[i+1]) for i in range(len(Q)-1))
def ribbon(P,fat=0,n=30):
    s=spline(P,n); c,w=s[:,:2],np.maximum(s[:,2],0)+fat; d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; N=np.stack([d[:,1],-d[:,0]],1); a,b=c+N*w[:,None]/2,(c-N*w[:,None]/2)[::-1]
    return 'M%.1f %.1f'%tuple(a[0])+smooth(a)+'L%.1f %.1f'%tuple(b[0])+smooth(b)+'Z'
def oval(cx,cy,rx,ry,rev=False):
    k=.5523; P=[(cx+rx,cy),(cx+rx,cy+ry*k),(cx+rx*k,cy+ry),(cx,cy+ry),(cx-rx*k,cy+ry),(cx-rx,cy+ry*k),(cx-rx,cy),(cx-rx,cy-ry*k),(cx-rx*k,cy-ry),(cx,cy-ry),(cx+rx*k,cy-ry),(cx+rx,cy-ry*k),(cx+rx,cy)]
    if rev: P=P[::-1]
    f=lambda p:'%.1f %.1f'%p; return 'M'+f(P[0])+''.join('C'+' '.join(f(p) for p in P[i:i+3]) for i in range(1,13,3))+'Z'
CX,CY=572,512
def bowl(f=0): return oval(CX,CY,252+f/2,262+f/2)+oval(CX,CY,182-f/2,247-f/2,True)
STEM=[(497,150,66),(497,300,66),(497,470,66),(496,560,65),(484,640,58),(450,703,43),(392,740,29),(322,738,21),(270,702,17),(250,652,18)]
TAIL=[(424,862,5),(474,824,17),(530,808,33),(596,822,46),(668,850,52),(746,862,42),(812,834,24),(858,782,4)]
NECK=[(560,765,14),(536,786,13),(506,806,10),(470,828,6)]
def jay(f=0):
    # ปีกบนโค้งเข้าหาก้านทั้งสองข้าง
    g=f/2; return ribbon(STEM,f)+f'M{382-g} {128-g}H{612+g}V{143+g}C{566+g} {145+g} {530+g} {156+g} {530+g} {196+g}H{464-g}C{464-g} {156+g} {428-g} {145+g} {382-g} {143+g}Z'+oval(274,640,34+g,34+g)
def cue(f=0): return bowl(f)
# ---------- กิ่งใบ ----------
def leaf(x,y,a,L,w):
    """ใบสองซีก ซีกหนึ่งทึบ อีกซีกเป็นเส้น เห็นเส้นกลางใบชัดแม้ย่อเล็ก"""
    c,s=math.cos(a),math.sin(a); T=lambda u,v:'%.1f %.1f'%(x+(u*c-v*s)*L,y+(u*s+v*c)*L); k=w
    return f'M{T(0,0)}C{T(.22,-k)} {T(.66,-k*1.05)} {T(1,0)}C{T(.7,-.10*k)} {T(.35,-.16*k)} {T(0,0)}Z'+f'M{T(.03,.02)}C{T(.30,k*.93)} {T(.70,k*.86)} {T(1,0)}C{T(.68,.10*k)} {T(.34,.12*k)} {T(.03,.02)}Z'
def spray(fat=0):
    P=[(330,96,3),(420,58,6),(530,44,8),(640,58,9),(740,100,8),(826,168,6),(884,250,3)]; s=spline(P,60); o=ribbon(P,fat)
    for i,sd,L in[(25,1,92),(31,-1,100),(37,1,108),(43,-1,104),(49,1,100),(54,-1,88)]:
        d=s[i+1,:2]-s[i,:2]; o+=leaf(*s[i,:2],math.atan2(d[1],d[0])+sd*.72,L*1.08,.36)
    d=s[-1,:2]-s[-2,:2]; return o+leaf(*s[-1,:2],math.atan2(d[1],d[0]),98,.34)
HEART=lambda x,y,s:f'M{x} {y+s*.9:.1f}C{x-s*1.5:.1f} {y-s*.1:.1f} {x-s*.9:.1f} {y-s:.1f} {x} {y-s*.35:.1f}C{x+s*.9:.1f} {y-s:.1f} {x+s*1.5:.1f} {y-s*.1:.1f} {x} {y+s*.9:.1f}Z'
def mark(fill='gold',fat=0,gap=11,leaves=True,uid='g'):
    gold=fill=='gold'; f=lambda k:f'url(#{uid}{k})' if gold else fill; d=''
    if gold:
        G=lambda k,x1,y1,x2,y2,*s:f'<linearGradient id="{uid}{k}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in s)+'</linearGradient>'
        d+=G('j',380,128,560,760,(0,'#a4672a'),(.2,'#dcae6a'),(.42,'#b97a35'),(.68,'#e9c48a'),(.86,'#b5752f'),(1,'#93561d'))+G('q',330,270,820,780,(0,'#b5752f'),(.24,'#edca92'),(.46,'#bb7c37'),(.72,'#a3642a'),(.88,'#dfb270'),(1,'#a4672a'))+G('t',424,820,858,840,(0,'#a4672a'),(.35,'#e6bf83'),(.65,'#b5752f'),(1,'#93561d'))+G('l',330,40,930,340,(0,'#a4672a'),(.5,'#d9a963'),(1,'#a4672a'))
    # สลับหน้าหลังด้วย mask: ครึ่งบน J ตัดร่องบน Q ครึ่งล่าง Q ตัดร่องบน J พื้นหลังจึงใสจริง
    Z='x="0" y="-60" width="1144" height="1200"'; M=lambda k,cut,y0,y1:f'<clipPath id="{uid}c{k}"><path d="M0 {y0}H1144V{y1}H0Z"/></clipPath><mask id="{uid}{k}" maskUnits="userSpaceOnUse" {Z}><path fill="#fff" d="M0 -60H1144V1140H0Z"/><path fill="#000" clip-path="url(#{uid}c{k})" d="{cut}"/></mask>'
    d+=M('m1',jay(gap*2+fat),-60,500)+M('m2',bowl(gap*2+fat),500,1140)
    o=f'<defs>{d}</defs><path mask="url(#{uid}m1)" fill-rule="evenodd" fill="{f("q")}" d="{bowl(fat)}"/><path fill="{f("t")}" d="{ribbon(TAIL,fat)}{ribbon(NECK,fat)}"/><path mask="url(#{uid}m2)" fill="{f("j")}" d="{jay(fat)}"/>'
    if leaves: o+=f'<path fill="{f("l")}" d="{spray(fat*.5)}"/><path fill="{f("l")}" transform="translate(-34 34) rotate(180 572 512)" d="{spray(fat*.5)}"/>'
    return o
# ---------- ตัวหนังสือเป็นเส้น ----------
_c={}
def face(name,**ax):
    k=(name,*ax.items())
    if k not in _c:
        f=TTFont(f'{FD}/{name}.ttf'); f=instantiateVariableFont(f,ax) if ax else f; b=io.BytesIO(); f.save(b); _c[k]=(f,hb.Font(hb.Face(b.getvalue())))
    return _c[k]
def text(s,size,track=0,name='Playfair',**ax):
    f,h=face(name,**ax); u=hb.Buffer(); u.add_str(s); u.guess_segment_properties(); hb.shape(h,u,{'liga':False}); k=size/f['head'].unitsPerEm; gs=f.getGlyphSet(); order=f.getGlyphOrder(); x=0; pen=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'))
    for g,p in zip(u.glyph_infos,u.glyph_positions):
        gs[order[g.codepoint]].draw(TransformPen(pen,(k,0,0,-k,x+p.x_offset*k,-p.y_offset*k))); x+=p.x_advance*k+(track if p.x_advance else 0)
    return pen.getCommands(),x-track
INK='#8a5320'
def put(t,cx=None,x=0,y=0,fill=INK): d,w=t; return f'<path fill="{fill}" transform="translate({(cx-w/2 if cx is not None else x):.1f} {y})" d="{d}"/>'
def svg(n,vb,body): open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img"><title>{NAME}</title>{body}</svg>')
def group(b,x=0,y=0,s=1): return f'<g transform="translate({x:.1f} {y:.1f}) scale({s:.4f})">{b}</g>'
for n,(f,ink) in {'gold':('gold',INK),'wine':('#5c1420',)*2,'white':('#fff',)*2}.items():
    svg(f'mark-{n}','98 -20 914 1098',mark(f))
    W=text('JQ WEDDING',170,20,wght=500); T=text('สมุทรปราการ',84,0,'Trirong-Medium'); X=700
    r=lambda y,w:f'<path fill="{ink}" d="M{X-W[1]/2:.0f} {y}H{X-w/2-40:.0f}v3H{X-W[1]/2:.0f}ZM{X+W[1]/2:.0f} {y}H{X+w/2+40:.0f}v3H{X+W[1]/2:.0f}Z"/>'
    svg(f"logo-{n}","0 0 1400 1530",group(mark(f),X-572*.98,40,.98)+put(W,X,y=1292,fill=ink)+put(T,X,y=1438,fill=ink)+r(1412,T[1]))
    # แนวนอนสำหรับหัวเว็บ ตัดกิ่งใบออกเพราะใช้สูงแค่ราว 44px
    H1=text('JQ Wedding',330,2,wght=560); H2=text('สมุทรปราการ',176,0,'Trirong-Medium')
    svg(f'header-{n}',f'212 100 {810+max(H1[1],H2[1]):.0f} 800',mark(f,7,14,False)+put(H1,x=990,y=520,fill=ink)+put(H2,x=1000,y=776,fill=ink))
def icon(n,bg,fg,r,k,fat,gap,leaves): s=512*k/(1090 if leaves else 770); cy=529 if leaves else 505; svg(n,'0 0 512 512',f'<rect width="512" height="512" rx="{r}" fill="{bg}"/>'+group(mark(fg,fat,gap,leaves),256-(555 if leaves else 547)*s,256-cy*s,s))
icon('icon','#5c1420','#ffe3c4',112,.84,20,18,False); icon('avatar','#5c1420','#ffe3c4',0,.80,3,13,True); icon('avatar-light','#fdeee7','gold',0,.80,3,13,True)
