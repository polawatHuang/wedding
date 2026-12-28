import cv2,numpy as np
from scipy.ndimage import gaussian_filter as G
rd=lambda p:cv2.imread('src/'+p+'.jpg').astype('f4')[...,::-1]/255
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)],'f4')
def crop(im,x,y,w,h,W,H): return cv2.resize(im[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_AREA)
def sv(p,im,q=80): cv2.imwrite('out/'+p+'.webp',(np.clip(im,0,1)*255+.5).astype('u1')[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q])
lum=lambda a:(a@np.array([.3,.59,.11],'f4'))[...,None]
def grade(a,sat,sh,hi,amt,con=1.,gam=1.):
    a=np.clip(a,0,1)**gam; l=lum(a); a=l+(a-l)*sat; t=hx(sh)*(1-l)+hx(hi)*l; a=a*(1-amt)+(a*.35+t*l*1.25*.65)*amt if 0 else a*(1-amt)+t*amt*(.35+.9*l); return (a-.5)*con+.5
# ซีล: หน้าผากชนกันริมทะเล ปรับฟ้าเทาอมหม่น
a=rd('13924636'); h,w=a.shape[:2]; k=w/1500
c=crop(a,int(300*k),int(0*k),int(900*k),int(1000*k),1080,1200)
l=lum(c); skin=np.clip((c[...,:1]-c[...,2:]-.14)/.22,0,1)*np.clip((.85-l)/.3,0,1); cold=l*np.array([.93,1.0,1.10],'f4')+(c-l)*.10; warm=l+(c-l)*.55; c2=cold*(1-skin)+warm*skin
c2=np.clip(c2,0,1)**.74; c2=c2*.94+.05; sv('seal/lead',c2,82)
# แกตส์บี้
c=crop(rd('17221301'),60,120,1400,2100,1000,1500); g=grade(c,.92,'#04231b','#ffe6ae',.22,1.06,1.0); sv('gatsby/lead',g,80)
c=crop(rd('15966638'),0,150,1500,1950,1000,1300); l=lum(c); g=l+(c-l)*.5; g=g*np.array([1.0,.93,.74],'f4'); sh=np.clip(1-l*1.9,0,1); g=g*(1-sh*.6)+hx('#0a3b2d')*sh*.6*(.35+l*1.6); sv('gatsby/barn',(np.clip(g,0,1)**.95-.5)*1.12+.5,78)
c=crop(rd('10696565'),0,250,1500,1900,1000,1267); l=lum(c); g=grade(c,1.05,'#04241b','#ffdf9a',.20,1.08,1.05); sv('gatsby/coda',g,80)
# เวลเวต
c=crop(rd('18398510'),0,0,1500,2250,1000,1500); g=grade(c,.86,'#22060d','#ffe9dc',.20,1.0,1.0); sv('velvet/lead',g,80)
a=rd('v37989312'); h,w=a.shape[:2]; c=crop(a,int(w*.16),0,int(w*.80),h-12,1000,int(1000*(h-12)/(w*.80))); g=grade(c,.62,'#1c0a0c','#fff0de',.20,1.04,1.1); sv('velvet/barn',g,78)
a=rd('34952496'); h,w=a.shape[:2]; c=crop(a,int(w*.14),int(h*.30),int(w*.70),int(h*.70),1000,int(1000*(h*.70)/(w*.70))); g=grade(c,.75,'#22080f','#fff0e0',.18,1.05,.8); sv('velvet/coda',g,80)
# ภาพสถานที่แบบสีน้ำของธีมซีล: ทำให้เรียบ เก็บเส้น แล้วไล่ลงกระดาษ
a=rd('v38535918'); h,w=a.shape[:2]; c=crop(a,int(w*.12),int(h*.05),int(w*.86),int(h*.93),1100,int(1100*(h*.93)/(w*.86))); u=(c*255).astype('u1')
for i in range(5): u=cv2.bilateralFilter(u,9,42,9)
u=cv2.edgePreservingFilter(u,flags=1,sigma_s=18,sigma_r=.35).astype('f4')/255; l=lum(u); l0=lum(c); ed=np.clip((G(l0[...,0],3.)-G(l0[...,0],.8))*1.9,0,.34)[...,None]
r=np.random.RandomState(4); H,W=l.shape[:2]; n=sum(cv2.resize(r.rand(5*2**k,7*2**k).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)*.55**k for k in range(6)); n=(n-n.mean())/n.std()
ll=np.clip((l-.10)/.75,0,1); pap=hx('#f7f3ee'); blue=hx('#48678f')*(1-ll)+hx('#9fb6d2')*ll; q=np.clip(ll*1.25-.18,0,1); col=blue*(1-q)+np.array([.955,.95,.945],'f4')*q; sat=u-l; col=col+sat*.45; col=col-ed*np.array([1.0,.86,.62],'f4'); col=col*(1-.05*n[...,None])
Y,X=np.mgrid[0:H,0:W]; d=np.minimum(np.minimum(X/W,1-X/W)*1.25,np.minimum(Y/H*1.1,1-Y/H)*1.0); m=np.clip((d-.055+n*.028)/.035,0,1)[...,None]; rim=np.exp(-((d-.066+n*.028)/.008)**2)[...,None]*.10
o=pap*(1-m)+np.clip(col,0,1)*m-rim*(1-hx('#5f7fa3')); al=np.clip(m[...,0]+rim[...,0],0,1); im=(np.dstack([np.clip(o,0,1)[...,::-1],al])*255).astype('u1'); cv2.imwrite('out/seal/barn.webp',im,[cv2.IMWRITE_WEBP_QUALITY,78])
