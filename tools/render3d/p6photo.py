# ครอปและปรับสีรูปถ่ายของธีม ivy pearl autumn อ่านจาก hi/<รหัสรูป>.jpg ที่ดาวน์โหลดเอง (ไม่ commit)
import cv2,numpy as np,sys
from scipy.ndimage import gaussian_filter as G
rd=lambda p:cv2.imread('hi/'+p+'.jpg').astype('f4')[...,::-1]/255
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],'f4')
def crop(im,x,y,w,h,W,H): return cv2.resize(im[int(y):int(y+h),int(x):int(x+w)],(W,H),interpolation=cv2.INTER_AREA)
def sv(p,im,q=80): cv2.imwrite('out/'+p+'.webp',(np.clip(im,0,1)*255+.5).astype('u1')[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
lum=lambda a:(a@np.array([.3,.59,.11],'f4'))[...,None]
def grade(a,sat,sh,hi,amt,con=1.,gam=1.):
    a=np.clip(a,0,1)**gam; l=lum(a); a=l+(a-l)*sat; t=hx(sh)*(1-l)+hx(hi)*l; a=a*(1-amt)+t*amt*(.35+.9*l); return (a-.5)*con+.5
def skin(a): return np.clip((a[...,:1]-a[...,2:]-.10)/.18,0,1)*np.clip((a[...,:1]-a[...,1:2]-.03)/.08,0,1)
def green(a,k=.8,dark=.75):
    """พื้นหลังเป็นเขียวเข้มทั้งภาพ ผิวคนคงโทนเดิม"""
    l=lum(a); s=G(skin(a)[...,0],2)[...,None]; bg=l**1.25*dark*np.array([.62,1.0,.74],'f4')*1.25+hx('#04120b')*.6; bg=bg+(a-l)*.12; return bg*(1-s)*k+a*(1-s)*(1-k)+a*s*.96
W=sys.argv[1:]
if 'ivy' in W:
    c=crop(rd('17292696'),60,0,1800,2700,1000,1500); u=(cv2.resize(c,(500,750),interpolation=cv2.INTER_AREA)*255).astype('u1'); k=500/316; P=lambda *q:(np.array(q)*k).astype(int)
    m=np.full((750,500),cv2.GC_BGD,'u1'); poly=P((0,150),(55,98),(120,92),(140,140),(140,85),(190,70),(245,100),(250,140),(316,128),(316,475),(0,475)); cv2.fillPoly(m,[poly],cv2.GC_PR_FGD)
    cv2.fillPoly(m,[P((163,185),(222,185),(205,262),(190,275),(160,250),(140,215))],cv2.GC_PR_BGD); cv2.fillPoly(m,[P((178,195),(215,192),(200,250),(185,250),(165,225))],cv2.GC_BGD); cv2.fillPoly(m,[P((40,260),(110,250),(210,300),(200,400),(60,380))],cv2.GC_FGD); cv2.fillPoly(m,[P((250,190),(310,160),(310,440),(250,420))],cv2.GC_FGD); cv2.fillPoly(m,[P((160,110),(195,95),(225,130),(215,165),(175,165))],cv2.GC_FGD); cv2.fillPoly(m,[P((95,130),(125,130),(145,155),(150,175),(120,200),(60,220),(50,150))],cv2.GC_FGD)
    cv2.grabCut(u,m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK); f=np.isin(m,(1,3)).astype('u1'); n,L,st,_=cv2.connectedComponentsWithStats(f); f=(L==1+st[1:,4].argmax()).astype('f4'); M=np.clip((G(cv2.resize(f,(1000,1500),interpolation=cv2.INTER_CUBIC),4)-.40)/.45,0,1)[...,None]
    l=lum(c); bg=np.clip(l,0,1)**1.35*.62; bg=bg*.72*np.array([.68,.95,.76],'f4')+hx('#06180f')*.7; pe=l+(c-l)*.82; pe=pe*np.array([.97,1.,.95],'f4'); g=bg*(1-M)+pe*M
    r=crop(rd('1122626'),0,0,1900,2850,1000,1500); rl=lum(r); Y,X=np.mgrid[0:1500,0:1000]/np.array([1500,1000]).reshape(2,1,1)
    # กุหลาบขาวแทรกหลังคู่บ่าวสาว ขอบบนสองข้าง
    r1=np.roll(r[:,::-1],(-300,-120),(0,1)); q=lum(r1); k=np.clip((.42-Y)/.16,0,1)*np.clip(np.abs(X-.5)*3.4-.5,0,1); k=G(k,20)[...,None]*np.clip((q-.24)/.24,0,1)*(1-M); g=g*(1-k)+(q+(r1-q)*.45)*.86*k
    sv('ivy/lead',(g-.5)*1.05+.49,82)
    c=crop(rd('5037207'),0,0,1900,2660,1000,1400); l=lum(c); red=np.clip((c[...,:1]-np.maximum(c[...,1:2],c[...,2:])-.28)/.12,0,1); red=G(red[...,0],3)[...,None]*(np.mgrid[0:1400,0:1000][1]<420)[...,None]; blu=np.clip((c[...,2:]-c[...,:1]-.06)/.12,0,1); sk=np.clip((c[...,:1]-c[...,2:]-.05)/.1,0,1)
    o=l+(c-l)*.8; o=o*(1-blu)+(l*np.array([.50,.80,.66],'f4')*.9)*blu; o=o*(1-red)+(l*np.array([.42,.72,.55],'f4')*.9)*red; bgm=np.clip((c[...,1:2]-c[...,:1]+.03)/.06,0,1)*(1-blu)*(1-sk); o=o*(1-bgm)+(l**1.2*np.array([.68,.95,.76],'f4')*.85)*bgm; sv('ivy/coda',(o-.5)*1.03+.48,80)
    c=crop(rd('32552696'),330,960,1200,1500,900,1125); l=lum(c); o=l+(c-l)*.62; blu=np.clip((c[...,2:]-c[...,:1]-.10)/.12,0,1); o=o*(1-blu)+l*np.array([.45,.70,.60],'f4')*blu; gr=np.clip((c[...,1:2]-np.maximum(c[...,:1],c[...,2:]))/.05,0,1); o=o*(1-gr)+(l**1.15*np.array([.62,.90,.66],'f4')*.85)*gr; sv('ivy/walk',o*.96,80)
    b=rd('1122626'); l=lum(b); q=l+(b-l)*.55; q=q*np.array([.92,1.0,.90],'f4')+hx('#0a2015')*.35*(1-l); sv('ivy/roses',crop(q,0,0,1900,2850,900,1350),74)
if 'autumn' in W:
    a=rd('27733732'); sv('autumn/lead',grade(crop(a,400,800,1090,1390,1090,1390),1.12,'#2a120a','#ffe8cf',.18,1.06,.98),86)
    a=rd('38061389'); sv('autumn/coda',grade(crop(a,120,300,1780,2300,1000,1292),1.06,'#2a120a','#ffe6cc',.12,1.04,1.),80)
    a=rd('34193828'); sv('autumn/walk',grade(crop(a,330,0,1015,1267,1000,1248),1.0,'#2a120a','#ffe6cc',.14,1.03,1.),80)
    a=rd('19986468'); sv('autumn/barn',grade(crop(a,0,250,1900,1862,1000,980),.82,'#2c140b','#ffe7cc',.24,1.04,1.02),78)
    a=rd('30539610'); sv('autumn/table',grade(crop(a,0,900,1900,1520,1100,880),.95,'#2c140b','#ffe7cc',.18,1.04,.95),78)
# มุกกุหลาบใช้ภาพถ่ายคมจริง ห้ามใส่ฟิลเตอร์ภาพวาด (เคยทำแล้วหน้าคนเละ)
if 'pearl' in W:
    g=lambda c,s=.92,gam=1.:grade(c,s,'#4a2a2c','#fff3ea',.12,1.03,gam)
    sv('pearl/lead',g(crop(rd('5729053'),64,330,1184,1650,1100,1533),.95,1.06),86)
    c=crop(rd('2959192'),420,0,930,1264,1000,1359); sv('pearl/coda',g(c,.9,.86),86)
    c=crop(rd('14703685'),150,0,1390,1264,1100,1000); l=lum(c); gr=np.clip((c[...,1:2]-np.maximum(c[...,:1],c[...,2:]))/.10,0,1); c=c*(1-gr*.55)+l*np.array([.92,1.0,.84],'f4')*gr*.55; sv('pearl/barn',g(c,.85,1.08),84)
    c=crop(rd('38295581'),0,900,1500,1200,1100,880); sv('pearl/table',g(c,.82,.95),84)
if 'ivy' in W:
    c=crop(rd('27399922'),600,1320,820,920,800,900); l=lum(c); o=l+(c-l)*.55; o=o*np.array([.93,1.0,.93],'f4'); sv('ivy/duo',(o-.5)*1.05+.48,80)
    c=crop(rd('28976226'),0,1000,1900,1520,1100,880); l=lum(c); gr=np.clip((c[...,1:2]-np.maximum(c[...,:1],c[...,2:])+.02)/.06,0,1); o=l+(c-l)*.5; o=o*(1-gr)+(l**1.1*np.array([.60,.92,.68],'f4')*.95)*gr; sv('ivy/table',o*np.array([.95,1.0,.93],'f4'),76)
