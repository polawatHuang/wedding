# ครอปและปรับสีรูปถ่ายของสิบเอ็ดธีม (mocha ... letter) อ่านจาก hi/<รหัสรูป Pexels>.jpg ที่ดาวน์โหลดเอง (ไม่ commit)
# รัน: python p9photo.py [ธีม ...]  ออกที่ out/<ธีม>/
import cv2,numpy as np,sys,os
from scipy.ndimage import gaussian_filter as G
rd=lambda p:cv2.imread('hi/'+p+'.jpg').astype('f4')[...,::-1]/255
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],'f4')
lum=lambda a:(a@np.array([.3,.59,.11],'f4'))[...,None]
def cr(id,x,y,w,W,H,flip=False):
    """ครอปเป็นสัดส่วนของรูป (x,y,w = 0..1) ความสูงคิดจาก W:H"""
    a=rd(id); h_,w_=a.shape[:2]; cw=w*w_; ch=cw*H/W; y0=min(y*h_,max(0,h_-ch)); x0=x*w_; ch=min(ch,h_-y0); c=a[int(y0):int(y0+ch),int(x0):int(x0+cw)]; c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA); return c[:,::-1] if flip else c
def sv(p,im,q=78): os.makedirs('out/'+os.path.dirname(p),exist_ok=True); cv2.imwrite('out/'+p+'.webp',(np.clip(im,0,1)*255+.5).astype('u1')[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
def grade(a,sat,sh,hi,amt,con=1.,gam=1.):
    a=np.clip(a,0,1)**gam; l=lum(a); a=l+(a-l)*sat; t=hx(sh)*(1-l)+hx(hi)*l; a=a*(1-amt)+t*amt*(.35+.9*l); return (a-.5)*con+.5
def band(a,test,col,k=1.,g=1.):
    """ย้อมเฉพาะช่วงสีที่ test บอก ให้ทั้งรูปอยู่ในสีของธีม"""
    m=G(np.clip(test,0,1)[...,0],2)[...,None]*k; return a*(1-m)+lum(a)**g*hx(col)*1.6*m
R,G_,B=lambda a:a[...,:1],lambda a:a[...,1:2],lambda a:a[...,2:]
blue=lambda a:(B(a)-R(a)-.04)/.10; greenish=lambda a:(G_(a)-np.maximum(R(a),B(a))-.01)/.05; purple=lambda a:(np.minimum(R(a),B(a))-G_(a)-.02)/.08; skin=lambda a:np.clip((R(a)-B(a)-.10)/.18,0,1)*np.clip((R(a)-G_(a)-.03)/.08,0,1)
W=sys.argv[1:] or 'mocha emerald folk meadow olive navy locket glass gilt euca letter mauve terra dusk garden toile relief arch podere jade etch vellum'.split()
if 'mocha' in W:
    g=lambda c,**k:grade(c,.72,'#2c1a10','#ffeeda',.26,1.03,k.get('gam',.96)); sv('mocha/lead',g(cr('8231428',.02,.10,.96,1000,1300))); sv('mocha/coda',g(cr('3785644',.22,0,.62,1000,1080),gam=.86)); sv('mocha/barn',g(cr('713643',.18,0,.64,1000,1000),gam=.9)); sv('mocha/table',g(cr('15270073',0,.30,1,1100,880)))
if 'emerald' in W:
    g=lambda c,s=.6,gam=1.:grade(c,s,'#04140d','#f3efdc',.26,1.05,gam); sv('emerald/lead',g(cr('19740881',.05,.08,.92,1000,1320),.7,.86)); sv('emerald/coda',g(cr('41594788',.14,.22,.82,1000,1250),.7,.85)); sv('emerald/barn',grade(cr('752328',.10,.0,.80,1000,760),.8,'#04140d','#ffe9b8',.2,1.05,.72)); sv('emerald/table',g(cr('19869793',0,.22,1,1100,1300),.62,.92))
if 'folk' in W:
    g=lambda c,s=.8,gam=1.:grade(c,s,'#22170d','#f6e8cc',.22,1.04,gam); sv('folk/lead',g(cr('36002840',.22,.34,.70,1000,1180),.85,.88)); sv('folk/barn',g(cr('36752926',0,.40,1,1000,860),.5)); sv('folk/coda',g(cr('3152298',.08,.10,.84,1000,1200),.85)); sv('folk/walk',g(cr('41386887',.08,.14,.80,1000,1150),.85)); sv('folk/table',g(cr('19986468' if os.path.exists('hi/19986468.jpg') else '15283448',0,.35,1,1100,880),.7))
if 'meadow' in W:
    g=lambda c,s=.8,gam=1.:grade(c,s,'#2a1012','#fff1e4',.18,1.02,gam); sv('meadow/lead',g(cr('32195266',.06,.24,.90,1000,1200),.9,.8)); sv('meadow/barn',g(cr('40547630',0,.05,1,1000,1100),.35)); sv('meadow/coda',g(cr('3775266',.12,.0,.72,1000,1000),.9,.72)); sv('meadow/walk',g(cr('37907820',.0,.18,1,1000,1100),.9)); sv('meadow/table',g(cr('24896798',0,.18,1,1100,880),.6))
if 'olive' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#23260f','#fff3da',.24,1.02,gam); sv('olive/lead',g(cr('33719590',0,.0,1,1000,1480),.8,.82)); a=cr('7119194',.12,.18,.80,900,1300); sv('olive/walk',g(a,.7,.92)); sv('olive/barn',g(cr('38835089',.0,.28,1,1000,1250),.62)); sv('olive/coda',g(cr('36805028',0,.08,1,1000,1250),.6)); sv('olive/table',g(cr('9974546',0,.38,1,1100,880),.7,.8))
if 'navy' in W:
    bw=lambda c,gam=1.:(lum(c)**gam)*np.array([1.,.985,.955],'f4')*.97+.015
    nv=lambda c,s=.7:grade(band(c,blue(c),'#1b2d55',.75),s,'#0a1228','#fff4e2',.18,1.04,.95)
    sv('navy/lead',bw(cr('9932952',.0,.02,1,1000,1200),.9)); sv('navy/coda',nv(cr('16027569',.06,.35,.64,1000,1200))); sv('navy/walk',bw(cr('10360896',.30,.05,.50,900,900),.8)); sv('navy/duo',bw(cr('27530521',.12,.0,.66,900,900),.95)); c=cr('32741414',0,.16,1,1000,1100); c=band(c,purple(c),'#8f94ac',.8); sv('navy/barn',grade(band(c,blue(c),'#16264c',.92,1.1),.72,'#0a1228','#fff0d8',.2,1.05,1.)); sv('navy/table',grade(cr('19351606',.1,0,.8,1100,880),.6,'#0a1228','#fff0d8',.16,1.03))
if 'locket' in W:
    g=lambda c,s=.85,gam=1.:grade(c,s,'#24060c','#fff0e2',.2,1.04,gam); sv('locket/lead',g(cr('2253870',.22,.0,.62,1000,1000),.75)); a=rd('17691004'); h,w=a.shape[:2]; sv('locket/him',g(cr('17691004',.0,.058,.567,640,640),.7)); sv('locket/her',g(cr('17691004',.278,.2015,.489,640,640),.7)); c=cr('32994470',0,.16,1,1000,1150); c=band(c,purple(c),'#6b1022',.85,1.05); c=band(c,blue(c),'#c9b8ae',.7); sv('locket/barn',grade(c,.85,'#24060c','#fff0e2',.16,1.05)); c=cr('20519804',.0,.04,1,1000,1100); sv('locket/coda',g(c,.75)); c=cr('38300106',0,.12,1,1100,880); sv('locket/table',g(c,.7))
if 'glass' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#1c2413','#fff6e2',.2,1.0,gam); sv('glass/lead',np.clip(grade(cr('14737651',0,.0,1,1000,1330),.85,'#2a3018','#fff3d8',.24,.92,.62)*1.03+.02,0,1)); sv('glass/barn',g(cr('9974546',.0,.0,1,1000,1480),.7,.72)); sv('glass/walk',g(cr('19869793',.10,.30,.86,700,800),.7,.85)); sv('glass/coda',g(cr('27039598',.12,.22,.78,1000,1200),.8,.80)); sv('glass/table',g(cr('19986488',0,.35,1,1100,880),.7))
if 'gilt' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#2b2a1c','#fff0dc',.2,1.02,gam); sv('gilt/lead',g(cr('16446632',.40,.0,.56,1000,1180),.8,.9)); sv('gilt/coda',g(cr('3414048',.08,.18,.84,1000,1200),.75)); sv('gilt/barn',g(cr('39820686',.16,0,.70,1000,900),.6)); sv('gilt/table',g(cr('19351606',.1,0,.8,1100,880),.7))
if 'euca' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#1d2618','#fffaea',.16,1.0,gam); sv('euca/lead',g(cr('41537650' if os.path.exists('hi/41537650.jpg') else '20831610',.04,.24,.94,1000,1150),.8,.85)); sv('euca/coda',g(cr('37907820',.0,.28,1,1000,1100),.7)); sv('euca/barn',g(cr('17596023',0,.10,1,1000,1100),.6,.92)); sv('euca/table',g(cr('19986488',0,.35,1,1100,880),.7))
if 'letter' in W:
    c=cr('1777843',.10,.08,.80,1000,1150); c=band(c,blue(c)*np.clip((.50-lum(c))/.12,0,1),'#3a4f6d',.55); sv('letter/lead',grade(c,.62,'#1c2c42','#fff6ec',.14,1.0,.95)); g=lambda c,s=.6,gam=1.:grade(c,s,'#1c2c42','#fff6ec',.2,1.0,gam); sv('letter/coda',g(cr('28304535',.26,.0,.56,1000,1080),.6)); c=cr('19351606',.1,0,.8,1100,880); sv('letter/table',g(c,.35)); sv('letter/barn',g(cr('38845444',.0,.1,1,1000,1000)))
if 'mauve' in W:
    g=lambda c,s=.7,gam=1.:grade(c,s,'#33232a','#fff2ec',.26,1.0,gam); c=cr('2340872',.12,.02,.52,1000,1240); c=band(c,purple(c),'#b79aa6',.55,.9); sv('mauve/lead',g(c,.75,.95)); sv('mauve/walk',g(cr('34525884',.0,.02,1,1000,900),.62)); sv('mauve/barn',g(cr('3036354',.0,.0,1,1000,760),.55,.72)); sv('mauve/coda',g(cr('15283469',.17,.12,.74,1000,1200),.62,.92),82); sv('mauve/table',g(cr('11985351',0,.0,1,1100,820),.55))
if 'terra' in W:
    g=lambda c,s=.85,gam=1.:grade(c,s,'#2a130a','#ffe9cf',.24,1.02,gam); sv('terra/lead',g(cr('13066383',.0,.24,1,1000,900),.85,.85)); sv('terra/coda',g(cr('15865466',.30,.0,.62,1000,1200),.8,.9)); sv('terra/walk',g(cr('15865458',.24,.0,.62,1000,1000),.8,.9)); sv('terra/barn',g(cr('28374832',.12,.06,.80,1000,800),.7,.85)); sv('terra/table',g(cr('31985705',0,.0,1,1100,820),.8,.85))
if 'dusk' in W:
    g=lambda c,s=.8,gam=1.:grade(c,s,'#16233b','#ffe9d2',.24,1.0,gam); sv('dusk/lead',g(cr('13267140',.02,.10,.96,1000,1320),.82,.92)); sv('dusk/duo',g(cr('18112492',.05,.2,.9,900,900),.8)); sv('dusk/walk',g(cr('1630855',.22,.28,.42,800,900),.75)); sv('dusk/barn',g(cr('7201409',.18,.0,.70,1000,820),.6)); sv('dusk/table',g(cr('36496717',0,.22,1,1100,900),.8)); sv('dusk/party',g(cr('37376164',0,.3,1,1000,760),.8)); sv('dusk/coda',g(cr('14600071',.20,.0,.60,1000,1200),.75))
if 'garden' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#20281a','#fffaf0',.16,1.0,gam); sv('garden/lead',g(cr('7945026',.12,.0,.62,900,960),.8,.85)); sv('garden/walk',g(cr('9999264',.20,.0,.62,900,900),.75)); sv('garden/barn',g(cr('38545968',.0,.0,1,1000,700),.8,.8)); sv('garden/coda',g(cr('14283862',.0,.24,1,1000,1220),.8,.9)); sv('garden/table',g(cr('29040932',0,.0,1,1100,820),.7,.85))
if 'toile' in W:
    g=lambda c,s=.55,gam=1.:grade(c,s,'#211410','#f6e8d2',.34,1.02,gam); sv('toile/lead',g(cr('32552696',.24,.36,.52,1000,1000),.5,.85)); sv('toile/coda',g(cr('26665107',.12,.33,.68,1000,1200),.62,.78),82); sv('toile/table',g(cr('34241958',0,.3,1,1100,880),.7,.85))
if 'relief' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#2b0c12','#ffeadb',.26,1.02,gam); sv('relief/lead',g(cr('38621540',.24,.36,.56,1000,1240),.8,.72)); sv('relief/coda',g(cr('8289296',.0,.12,1,1000,1250),.8)); sv('relief/table',g(cr('39820687',0,.3,1,1100,880),.7,.85))
    sv('relief/fab1',grade(cr('8465948',.0,.0,.6,420,560),0,'#1d0208','#c0384c',1.0,1.25,2.6)); sv('relief/fab2',grade(cr('1545348',.28,.04,.46,420,560),.25,'#2b1710','#d9b698',.8,1.05,.62)); sv('relief/fab3',grade(cr('8465948',.3,.1,.6,420,560),.2,'#8d5044','#f3cdbb',.9,1.1,1.3))
if 'arch' in W:
    g=lambda c,s=.75,gam=1.:grade(c,s,'#1f2a16','#fff6e8',.18,1.0,gam); sv('arch/lead',g(cr('26741258',.12,.20,.76,1000,1250),.75,.8)); sv('arch/barn',g(cr('37989312',.20,.0,.62,1000,1240),.7,.72)); sv('arch/coda',g(cr('10383768',.04,.02,.92,1000,1200),.75,.85)); sv('arch/table',g(cr('37415974',0,.0,1,1100,730),.6,.85))
if 'podere' in W:
    g=lambda c,s=.7,gam=1.:grade(c,s,'#1a1c10','#fff0da',.24,1.03,gam); sv('podere/lead',g(cr('33363331',.24,.0,.46,1000,1360),.75,.85)); sv('podere/barn',g(cr('28546322',.02,.20,.96,1000,1120),.6,.9)); sv('podere/coda',g(cr('40101804',.14,.33,.66,1000,1240),.7,.80),82); sv('podere/table',g(cr('35985242',0,.0,1,1100,730),.7,.72))
    sv('podere/g1',g(cr('35985244',.18,.0,.60,520,700),.75,.68)); sv('podere/g2',g(cr('34808249',.06,.10,.88,520,700),.6)); sv('podere/g3',g(cr('2253866',.24,.0,.52,520,660),.7,.8)); sv('podere/g4',g(cr('40561645',.08,.10,.80,520,440),.6,.85))
if 'jade' in W:
    c=cr('15984476',.16,.0,.66,1000,1240); l=lum(c); b=np.clip(blue(c),0,1); dk=np.clip((.42-l)/.12,0,1); c=band(c,b*dk,'#1d5a49',.95,.85); c=band(c,b*(1-dk),'#cfc8bb',.88,.9); c=c*(1-np.clip((l-.80)/.12,0,1)*np.clip(1-skin(c)*3,0,1)*np.linspace(1,.0,c.shape[0])[:,None,None]**.6*(1-hx('#c4baa9'))); sv('jade/lead',grade(c,.7,'#0a1f18','#fff0de',.22,1.02,.95))
    g=lambda c,s=.7,gam=1.:grade(c,s,'#061712','#fff0dc',.24,1.04,gam); sv('jade/coda',g(cr('37711907',.08,.26,.84,1000,1220),.75,.82)); sv('jade/barn',g(cr('37331161',0,.16,1,1000,760),.75,.75)); sv('jade/table',g(cr('35985204',0,.36,1,1100,880),.65,.8))
if 'etch' in W:
    bw=lambda c,gam=1.:(lum(c)**gam)*np.array([1.,.975,.935],'f4')*.96+.02; g=lambda c,s=.55,gam=1.:grade(c,s,'#211f14','#fbecd6',.28,1.02,gam)
    sv('etch/lead',bw(cr('40450834',.06,.03,.86,900,1240),.92)); sv('etch/walk',g(cr('36604901',.30,.14,.66,640,1000),.6,.9)); sv('etch/duo',g(cr('34574357',.04,.26,.80,640,1000),.6,.9)); sv('etch/cloth',g(cr('7166021',.10,.02,.88,480,500),.7,.9)); sv('etch/coda',g(cr('40101804',.12,.34,.72,1000,1200),.6,.8)); sv('etch/table',g(cr('29040917',0,.0,1,1100,730),.5,.9))
if 'vellum' in W:
    g=lambda c,s=.7,gam=1.:grade(c,s,'#2a0a10','#ffeadb',.28,1.0,gam); c=cr('4873580',.18,.0,.62,1000,1080); c=band(c,greenish(c),'#8a6a5c',.7); sv('vellum/coda',g(c,.6,.95)); sv('vellum/lead',g(cr('10895030',.40,.0,.55,1000,1180),.8,.72)); sv('vellum/table',g(cr('30742026',0,.34,1,1100,880),.75,.8))
