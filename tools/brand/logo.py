"""สร้างโลโก้ วันวิวาห์ WanWiwa ทุกแบบเป็น SVG  ใช้: python logo.py <โฟลเดอร์ฟอนต์> <โฟลเดอร์ออก>
พิกัดอยู่ในกรอบ 1840x880 ตัวอักษรแปลงเป็นเส้นแล้ว เปิดที่ไหนก็หน้าตาเหมือนกันโดยไม่ต้องมีฟอนต์"""
import sys,os,numpy as np,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import io
FD,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)

# ---------- เส้นโค้ง: แกนกลางกับความหนา ----------
def spline(P,n):
    P=np.array(P,float); t=np.r_[0,np.cumsum(np.sqrt(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1)))]; m=len(P)
    A=np.eye(m)*0; B=np.zeros((m,P.shape[1])); h=np.diff(t); A[0,0]=A[-1,-1]=1
    for i in range(1,m-1): A[i,i-1:i+2]=h[i-1],2*(h[i-1]+h[i]),h[i]; B[i]=6*((P[i+1]-P[i])/h[i]-(P[i]-P[i-1])/h[i-1])
    M=np.linalg.solve(A,B); u=np.linspace(0,t[-1],n); i=np.clip(np.searchsorted(t,u,'right')-1,0,m-2); a=((t[i+1]-u)/h[i])[:,None]; b=1-a; H=h[i][:,None]
    return a*P[i]+b*P[i+1]+((a**3-a)*M[i]+(b**3-b)*M[i+1])*H*H/6
def smooth(Q):
    Q=np.array(Q); T=np.gradient(Q,axis=0); return ''.join('C%.1f %.1f %.1f %.1f %.1f %.1f'%(*(Q[i]+T[i]/3),*(Q[i+1]-T[i+1]/3),*Q[i+1]) for i in range(len(Q)-1))
def ribbon(P,fat=1,grow=0,n=26):
    s=spline(P,n); c,w=s[:,:2],np.maximum(s[:,2],0)*fat+grow; d=np.gradient(c,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; N=np.stack([d[:,1],-d[:,0]],1); a,b=c+N*w[:,None]/2,(c-N*w[:,None]/2)[::-1]
    return 'M%.1f %.1f'%tuple(a[0])+smooth(a)+'L%.1f %.1f'%tuple(b[0])+smooth(b)+'Z', (a,b)
S1=[(52,626,2),(66,686,9),(112,735,15),(200,755,17),(320,733,24),(430,680,36),(540,606,44),(640,526,45),(730,446,38),(810,382,27),(872,347,18),(918,336,14)]
S2=[(763,824,16),(786,788,38),(818,742,46),(880,654,46),(965,546,46),(1060,450,42),(1170,360,33),(1290,298,24),(1420,265,17),(1530,260,14),(1640,284,14),(1722,338,14),(1772,408,11),(1786,468,7),(1754,540,1)]
# ---------- ก้านตัว W ----------
A='M136 329H327C296 334 276 348 288 382L428 648L470 655L570 580L622 560L443 806Q437 816 431 806L208 385C192 352 170 335 136 329Z'
B='M424 329H621C590 334 566 348 580 382L790 770Q800 800 780 826Q760 844 742 822L500 385C484 352 458 335 424 329Z'
C='M862 352Q912 312 948 344Q958 354 966 370L1162 726L1286 448L1318 496L1141 830Q1135 840 1128 830L916 412Q888 362 862 352Z'
E='M1243 352L1290 332H1405C1366 337 1350 352 1360 384L1474 676L1590 386C1602 354 1590 338 1552 332H1700C1662 340 1646 358 1632 388L1445 806Q1439 816 1433 806Z'
STAR='M931 24C935 108 944 176 1048 203C958 212 940 236 931 308C922 236 904 212 808 203C918 176 927 108 931 24Z'
LINES='M346 206.5L790 204V208.5ZM1514 206.5L1068 204V208.5Z'
SH=[ # แสงบนก้าน บางและอ่อน ให้ดูเป็นทองโดยไม่รก
 'M1292 368Q1404 570 1444 772Q1362 590 1292 368Z']
def mark(fill='gold',fat=1,gap=9,lines=True,star=1,uid='g'):
    r1,_=ribbon(S1,fat); r2,_=ribbon(S2,fat); g1,_=ribbon(S1,fat,gap*2); g2,_=ribbon(S2,fat,gap*2); gold=fill=='gold'
    st=STAR if star==1 else None; f=lambda k:f'url(#{uid}{k})' if gold else fill
    d=''
    if gold:
        G=lambda k,x1,y1,x2,y2,*s:f'<linearGradient id="{uid}{k}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in s)+'</linearGradient>'
        d+=G('a',180,330,440,812,(0,'#8f4d1b'),(.35,'#b3692c'),(.66,'#e2ae78'),(.8,'#b77235'),(1,'#a4602a'))+G('b',500,330,770,835,(0,'#9a5620'),(.3,'#c98a50'),(.5,'#a75f27'),(1,'#b97536'))+G('c',910,330,1140,835,(0,'#b8743b'),(.06,'#b8743b'),(.25,'#a25a23'),(.6,'#b87032'),(1,'#a5622b'))
        d+=G('e',1290,330,1440,812,(0,'#a35c24'),(.38,'#dfa668'),(.6,'#c07c40'),(1,'#a4602b'))+G('s',50,700,918,336,(0,'#9b5a26'),(.18,'#d9a165'),(.45,'#b06a2e'),(.7,'#cb8a4c'),(1,'#b8743b'))+G('t',768,822,1786,300,(0,'#b97536'),(.14,'#f0c691'),(.34,'#c88748'),(.6,'#a9662c'),(.85,'#cf955a'),(1,'#9b5a26'))
        d+=G('x',808,24,1048,308,(0,'#93501e'),(.5,'#e8b67c'),(1,'#93501e'))
        d+=f'<linearGradient id="{uid}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".45" stop-color="#ffe9cc" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>'
    # เจาะร่องรอบเส้นโค้งด้วย mask พื้นหลังจึงใสจริง วางบนสีไหนก็ได้
    m=lambda k,p:f'<mask id="{uid}{k}" maskUnits="userSpaceOnUse" x="0" y="0" width="1840" height="880"><path fill="#fff" d="M0 0H1840V880H0Z"/><path fill="#000" d="{p}"/></mask>'
    d+=m('1',g1)+m('2',g2)
    o=f'<defs>{d}</defs><path mask="url(#{uid}1)" fill="{f("a")}" d="{A}"/><path mask="url(#{uid}1)" fill="{f("b")}" d="{B}"/><path mask="url(#{uid}2)" fill="{f("c")}" d="{C}"/>'
    o+=f'<path mask="url(#{uid}2)" fill="{f("e")}" d="{E}"/><path fill="{f("s")}" d="{r1}"/><path fill="{f("t")}" d="{r2}"/>'
    if gold: o+=f'<path mask="url(#{uid}2)" fill="url(#{uid}h)" d="{SH[0]}"/>'
    if star==1: o+=f'<path fill="{f("x")}" d="{STAR}"/>'
    elif star: o+=f'<path fill="{f("x")}" transform="translate(931 180) scale({star}) translate(-931 -203)" d="{STAR}"/>'
    if gold: o+='<path fill="#fff6e6" d="M931 150L936 198L984 203L936 208L931 256L926 208L878 203L926 198Z"/>'
    if lines: o+=f'<path fill="{"#a4602a" if gold else fill}" d="{LINES}"/>'
    return o
# ---------- ตัวหนังสือเป็นเส้น ----------
_c={}
def face(name,**ax):
    k=(name,*ax.items())
    if k not in _c:
        f=TTFont(f'{FD}/{name}.ttf'); f=instantiateVariableFont(f,ax) if ax else f; b=io.BytesIO(); f.save(b); _c[k]=(f,hb.Font(hb.Face(b.getvalue())))
    return _c[k]
def text(s,size,track=0,name='Cinzel',**ax):
    f,h=face(name,**ax); u=hb.Buffer(); u.add_str(s); u.guess_segment_properties(); hb.shape(h,u,{'liga':False}); k=size/f['head'].unitsPerEm; gs=f.getGlyphSet(); order=f.getGlyphOrder(); x=0; pen=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'))
    for g,p in zip(u.glyph_infos,u.glyph_positions):
        gs[order[g.codepoint]].draw(TransformPen(pen,(k,0,0,-k,x+p.x_offset*k,-p.y_offset*k))); x+=p.x_advance*k+(track if p.x_advance else 0)
    return pen.getCommands(),x-track
INK='#7a4417'
def put(t,cx=None,x=0,y=0,fill=INK): d,w=t; return f'<path fill="{fill}" transform="translate({(cx-w/2 if cx is not None else x):.1f} {y})" d="{d}"/>'
def svg(n,w,h,body,vb=None,title='วันวิวาห์ WanWiwa'): open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb or f"0 0 {w} {h}"}" role="img"><title>{title}</title>{body}</svg>')
def group(b,x=0,y=0,s=1): return f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
SETS={'gold':('gold',INK),'wine':('#5c1420',)*2,'white':('#fff',)*2}
for n,(f,ink) in SETS.items():
    svg(f'mark-{n}',1840,860,mark(f),'30 10 1780 840')
    W=text('WANWIWA',250,62,'Cinzel',wght=560); T=text('WEDDING E-CARD STUDIO',66,17,'Jost',wght=400); TH=text('วันวิวาห์',178,0,'Trirong-Medium'); X=1000
    rule=lambda y,w:f'<path fill="{ink}" d="M{X-W[1]/2:.0f} {y}H{X-w/2-46:.0f}v3H{X-W[1]/2:.0f}ZM{X+W[1]/2:.0f} {y}H{X+w/2+46:.0f}v3H{X+W[1]/2:.0f}Z"/>'
    svg(f'logo-{n}',2000,1330,group(mark(f),80,20)+put(W,X,y=1130,fill=ink)+put(T,X,y=1262,fill=ink)+rule(1237,T[1]))
    svg(f'logo-th-{n}',2000,1390,group(mark(f),80,20)+put(W,X,y=1130,fill=ink)+put(TH,X,y=1338,fill=ink)+rule(1282,TH[1]))
    # แนวนอนสำหรับหัวเว็บ ตัดเส้นข้างดาวออกและเส้นโค้งหนาขึ้น เพราะใช้สูงแค่ราว 44px
    H1=text('วันวิวาห์',300,0,'Trirong-Medium'); H2=text('WANWIWA',150,30,'Cinzel',wght=620)
    svg(f'header-{n}',0,0,mark(f,1.25,12,False)+put(H1,x=1900,y=470,fill=ink)+put(H2,x=1906,y=740,fill=ink),f'30 10 {1880+max(H1[1],H2[1]):.0f} 850')
def icon(n,bg,fg,r,k=.86,fat=1.7):
    s=512*k/1780; svg(n,512,512,f'<rect width="512" height="512" rx="{r}" fill="{bg}"/>'+group(mark(fg,fat,17,False,1.25),f'{256-920*s:.1f}',f'{256-440*s:.1f}',f'{s:.4f}'))
# แท็บเว็บเห็นแค่ 16-32px ตัว WW เต็มเส้นบางเกินไป จึงใช้ W เดี่ยวกับดาว
V='M1236 332H1440C1404 338 1384 352 1394 384L1480 640L1576 392C1588 356 1572 338 1530 332H1716C1676 340 1656 358 1640 392L1462 830Q1454 844 1446 830L1290 392C1276 354 1262 338 1236 332Z'
svg('icon',512,512,f'<rect width="512" height="512" rx="112" fill="#5c1420"/><g fill="#ffe3c4" transform="translate(-376.6 49.6) scale(.48)"><mask id="k" maskUnits="userSpaceOnUse" x="600" y="0" width="1200" height="900"><path fill="#fff" d="M600 0H1800V900H600Z"/><path fill="#000" stroke="#000" stroke-width="34" d="{V}"/></mask><g mask="url(#k)"><path transform="translate(-316)" d="{V}"/></g><path d="{V}"/><path transform="translate(1318 170) scale(1.05) translate(-931 -166)" d="{STAR}"/></g>')
icon('avatar','#5c1420','#ffe3c4',0,.72,1.4); 
s=.24; svg('avatar-light',512,512,'<rect width="512" height="512" fill="#fdeee7"/>'+group(mark('gold',1.15),f'{256-920*s:.1f}',f'{256-440*s:.1f}',s))
