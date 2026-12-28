"""จับชิ้นเรนเดอร์ของสามธีม ivy pearl autumn มาแต่งสีและย่อ: python p6pack.py <โฟลเดอร์ปลายทาง>"""
import sys; O=sys.argv[1]+'/'; sys.argv=sys.argv[:1]
from p3art import *
def fit(im,w): k=w/im.shape[1]; a=im.astype('f4').copy(); a[...,:3]*=a[...,3:]/255; a=cv2.resize(a,(w,round(im.shape[0]*k)),interpolation=cv2.INTER_AREA); a[...,:3]/=np.maximum(a[...,3:],1)/255; return a
def out(n,im,q=80): cv2.imwrite(O+n+'.webp',np.clip(im,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
def sat(im,k,g=1.): a=im.astype('f4').copy(); l=(a[...,:3]@np.array([.11,.59,.3],'f4'))[...,None]; a[...,:3]=np.clip(l+(a[...,:3]-l)*k,0,255); a[...,:3]=(a[...,:3]/255)**g*255; return a
def leaf(im,col='#2f6a45'):
    # ใบที่เรนเดอร์ออกมาเทา ย้อมเขียวเฉพาะส่วนมืด กลีบขาวคงเดิม
    a=im.astype('f4').copy(); l=(a[...,:3]@np.array([.11,.59,.3],'f4'))/255; c=a[...,:3].max(-1)-a[...,:3].min(-1); m=np.clip((.62-l)/.16,0,1)*np.clip((a[...,1]-a[...,2]-1)/5,0,1); t=hexc(col)[::-1]*np.clip(l*2.1,.12,1.7)[...,None]; a[...,:3]=a[...,:3]*(1-m[...,None])+t*m[...,None]; return a
def fade(im,l=0,t=0,r=0,b=0):
    h,w=im.shape[:2]; Y,X=np.mgrid[0:h,0:w]; m=np.ones((h,w),'f4')
    for d,s in((X,l),(Y,t),(w-1-X,r),(h-1-Y,b)):
        if s: m*=np.clip(d/s,0,1)**.8
    a=im.astype('f4').copy(); a[...,3]*=m; return a
G_={'i':lambda im:leaf(im),'r':lambda im:sat(im,1.75,1.05),'f':lambda im:sat(im,1.5,1.08)}
for k,t in(('i','ivy'),('r','pearl'),('f','autumn')):
    f=G_[k]; out(t+'/corner',fit(f(rd(k+'_corner')),760)); out(t+'/posy',fit(f(rd(k+'_posy')),560)); out(t+'/gift-front',fit(f(rd(k+'_gf')) if k!='f' else sat(rd('f_gf'),1.12,1.3),900)); out(t+'/gift-back',fit(rd(k+'_gb') if k!='r' else sat(rd('r_gb'),1.6),760))
    if k!='f': out(t+'/petals',fit(sat(rd(k+'_pet'),1.6),480),86)
wx=rd('wax').astype('f4'); l=wx[...,:3].mean(-1); s=l/np.percentile(l[wx[...,3]>200],82); wx[...,:3]=np.clip(hexc('#a8623f')[::-1]*np.clip(s,0,1.25)[...,None]**1.2+np.clip(s-1.1,0,1)[...,None]*240,0,255); out('pearl/wax',fit(wx,360),84)
P=lambda n:sat(rd(n),1.7,.58)
out('pearl/ball',fit(P('ball'),160),88); out('pearl/drape',fit(P('drape'),700),84); out('pearl/rope',fit(P('rope'),260),82); out('pearl/shell-in',fit(sat(rd('shell_in'),1.9,.55),760),84); out('pearl/shell-out',fit(sat(rd('shell_out'),1.4,.78),760),84)

# ช่อมุมที่ย้อมเขียวแล้ว ให้ p6art.js ใช้วางบนกระดาษตัด
cv2.imwrite(rd.__defaults__[0]+'i2_corner.png' if rd.__defaults__ else 'out/f/p3/i2_corner.png',np.clip(leaf(rd('i_corner')),0,255).astype('u1'))
# ซองของขวัญ pearl เรนเดอร์ออกมาเทา ย้อมชมพูนวลเฉพาะส่วนที่ไม่มีสี ดอกไม้คงเดิม
for n,w in(('gift-front',900),('gift-back',760)):
    a=cv2.imread(O+'pearl/'+n+'.webp',-1).astype('f4'); l=a[...,:3].mean(-1,keepdims=True)/255; c=(a[...,:3].max(-1)-a[...,:3].min(-1))[...,None]; m=np.clip((20-c)/10,0,1)*np.clip((l-.5)/.15,0,1); a[...,:3]=a[...,:3]*(1-m)+np.clip(l*1.16,0,1)*hexc('#e9c9c0')[::-1]*m; out('pearl/'+n,a)
