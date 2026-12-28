"""จับชิ้นเรนเดอร์ของสามธีมกระดาษมาประกอบเป็นไฟล์ที่การ์ดใช้: python p3pack.py <โฟลเดอร์ปลายทาง>"""
import sys; ARG=sys.argv[:]; O=sys.argv[1]+'/'; P=sys.argv[2]+'/' if len(sys.argv)>2 else '../p4/out/'; sys.argv=sys.argv[:1]
from p3art import *
import os
wbp=lambda p,im,q=80:(os.makedirs(os.path.dirname(O+p),exist_ok=True),cv2.imwrite(O+p+'.webp',np.clip(im,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q]))
def fit(im,w): k=w/im.shape[1]; a=im.astype('f4'); a[...,:3]*=a[...,3:]/255; a=cv2.resize(a,(w,round(im.shape[0]*k)),interpolation=cv2.INTER_AREA); a[...,:3]/=np.maximum(a[...,3:],1)/255; return a
def wine(im):
    # กุหลาบที่เรนเดอร์ออกมาซีดกว่าต้นแบบ กดให้เข้มเป็นสีไวน์ เฉพาะพิกเซลที่ออกแดง
    a=im.astype('f4'); b,g,r=a[...,0],a[...,1],a[...,2]; m=np.clip((r-np.maximum(g,b)-14)/26,0,1); l=(.5*r+.35*g+.15*b)/255; l=np.clip(l*1.15,0,1); t=np.stack([20+l*70,4+l*46,42+l*225],-1)*np.clip(l*2.2,.35,1)[...,None]; a[...,:3]=a[...,:3]*(1-m[...,None])+t*m[...,None]; return a
def soft(im,l=0,t=0,r=0,b=0):
    h,w=im.shape[:2]; Y,X=np.mgrid[0:h,0:w]; m=np.ones((h,w),'f4')
    for d,s in((X,l),(Y,t),(w-1-X,r),(h-1-Y,b)):
        if s: m*=np.clip(d/s,0,1)**.8
    a=im.astype('f4').copy(); a[...,3]*=m; return a
def wax(col): 
    im=rd('wax').astype('f4'); l=im[...,:3].mean(-1); s=l/np.percentile(l[im[...,3]>200],82); c=hexc(col)[::-1]; im[...,:3]=np.clip(c*np.clip(s,0,1.25)[...,None]**1.15+np.clip(s-1.12,0,1)[...,None]*220,0,255); return im
def trim(im):
    ys,xs=np.where(im[...,3]>12); return im[max(0,ys.min()-6):ys.max()+7,max(0,xs.min()-6):xs.max()+7]
B=lambda n:soft(rd('b_'+n)); V=lambda n:wine(rd('w_'+n))
# ---- ซีล
W_,H=900,1950
def seal():
    blue='#7592b4'; Y,X=np.mgrid[0:H,0:W_].astype('f4')
    pap=paperT(H,W_,blue,21,11); vig=1-.13*((X/W_-.5)**2+(Y/H-.5)**2)*2; 
    tip,ap=905,846
    # ปากซองเป็นรูปตัว V ปลายมน เงาตามรอยพับทำให้กระดาษดูหนา
    def tri(tp,rd_=46,ex=0): d=np.minimum(tp-Y-np.abs(X-450)*tp/450*1.0,9e9)*(450/math.hypot(450,tp)); b=np.sqrt(np.maximum(0,rd_**2-(X-450)**2)); return d
    dF=tri(tip); 
    # ปลายมน: ลบส่วนแหลมด้วยวงกลม
    cy=tip-92; r_=(92)*450/math.hypot(450,tip); rnd=np.where(Y>cy+r_*450/math.hypot(450,tip)*.0, r_-np.hypot(X-450,Y-cy),9e9); low=(Y>cy)&(np.abs(X-450)<r_*1.02); dF=np.where(low,np.minimum(rnd,9e9),dF); dF=np.where((Y>cy+r_),-5,dF)
    mF=np.clip(dF+.5,0,1); dP=-tri(ap); mP=np.clip(dP+.5,0,1)
    seam=(np.abs(X-450)*(H-ap-40)/450+ap+40)-Y; low_=seam<0 # ชิ้นล่างทับชิ้นข้าง
    sh=np.where(low_,1.03,.97-.16*np.exp(-np.maximum(0,seam)/16)); lip=np.exp(-np.abs(seam+1.5)/1.6)*22*low_
    pk=(pap*(vig*sh)[...,None]+lip[...,None])*(1-.22*np.exp(-np.maximum(dP,0)/10)*0)[...,None]+ (np.exp(-np.abs(dP-1.5)/1.5)*20)[...,None]
    pocket=np.dstack([pk[...,::-1],mP*255])
    fl=pap[::-1]*(1.05-.10*(Y/tip)**2)[...,None]+(np.exp(-np.abs(dF-2)/1.7)*26)[...,None]; flap=np.dstack([fl[...,::-1],mF*255])
    inn=paperT(H,W_,'#34506f',9,8); F=B('corner'); m=inn.copy()
    for (x,y,s,r) in((150,180,.42,20),(520,120,.36,200),(780,260,.42,90),(330,420,.36,140),(600,520,.34,310),(60,470,.32,60),(450,770,.3,20)): m=over(m,F,x,y,s,r,a=.62,sh=0)
    lw=m.mean(-1,keepdims=True); m=m*.55+(hexc('#34506f')*.5+lw*np.array([.62,.80,1.02],'f4')*.6)*.45; m*=(1-.35*np.clip(Y/900,0,1))[...,None]
    wx=wax('#4c6c97'); po=B('posy')
    b=m; b=over(b,pocket,450,975,1,sh=.30); b=over(b,flap,450,975,1,sh=.42,so=(0,12),sb=14)
    for a_ in((585,985,.40,-28,False),(318,985,.34,28,True)): b=over(b,po,*a_[:4],a_[4],sh=.35)
    b=over(b,wx,450,905,265/wx.shape[1],sh=.45,so=(2,8),sb=9)
    wbp('seal/envelope',b[...,::-1],80); wbp('seal/pocket',pocket[int(0):],62); wbp('seal/flap',flap[:920],70); wbp('seal/inner',m[:960,:,::-1],62); wbp('seal/wax',fit(wx,420),84)
    wbp('seal/corner',fit(B('corner'),760),80); wbp('seal/posy',fit(po,620),80); wbp('seal/bouquet',fit(trim(rd('b_bouquet')),800),80)
    w=rd('wash'); wbp('seal/wash',fit(w,900),60); wbp('seal/petals',fit(rd('b_pet'),480),84); wbp('seal/gift-back',fit(rd('b_gb'),760),80); wbp('seal/gift-front',fit(rd('b_gf'),900),80); wbp('seal/ribbon',fit(rd('ribbon'),640),78)
def gatsby():
    d=rd('doors'); d=d[...,:3].astype('f4'); d=(d/255)**1.04*255; d[...,0]*=1.0; wbp('gatsby/envelope',cv2.resize(d,(900,1950),interpolation=cv2.INTER_AREA),80)
    f=rd('feather'); wbp('gatsby/feather',fit(f,760),66); wbp('gatsby/pearls',fit(rd('pearls'),1100),78); wbp('gatsby/bow',fit(rd('bow'),420),80)
    s=rd('satin'); t=tint(s[...,:3],'#d9d0bd',.55,1.0); wbp('gatsby/satin',cv2.resize(t[...,::-1].astype('f4'),(900,1620),interpolation=cv2.INTER_AREA),52)
    # กลีบของธีมนี้คือขนนกจิ๋วกับกระดาษทอง
    p=np.zeros((80,480,4),'f4'); ff=fit(f,74)
    for i in range(6):
        if i%2==0: h=ff.shape[0]; p[(80-h)//2:(80-h)//2+h,i*80+3:i*80+77]=ff if i%4==0 else ff[:,::-1]
        else:
            q=np.zeros((80,80,4),'f4'); c=[(24,18),(56,24),(54,58),(22,62)] if i<3 else [(40,14),(62,40),(40,66),(18,40)]; m=np.zeros((80,80),'f4'); cv2.fillConvexPoly(m,np.array(c),1.,cv2.LINE_AA); g=np.linspace(.7,1.25,80)[None]*np.ones((80,1)); q[...,:3]=np.array([84,184,236])*g[...,None]; q[...,3]=m*255; p[:,i*80:i*80+80]=q
    wbp('gatsby/petals',p,80); wbp('gatsby/gift-back',fit(rd('g_gb'),760),80); wbp('gatsby/gift-front',fit(rd('g_gf'),900),80)
def velvet():
    pap=paperT(H,W_,'#f6efe5',31,7); s=rd('satin')[...,:3]; dark=tint(s,'#6a1226',.16,1.25); dark=np.clip(dark*.82,0,255)
    wbp('velvet/satin',cv2.resize(dark[...,::-1].astype('f4'),(900,1620),interpolation=cv2.INTER_AREA),56)
    c=V('corner'); b=pap.copy()
    # กรอบเส้นคู่สีไวน์ กับช่อกุหลาบสองมุม คนละฝั่งของรอยฉีก
    ln=np.zeros((H,W_),'f4')
    for k,t in((46,3),(60,1)): cv2.rectangle(ln,(k,k),(W_-k,H-k),1.,t,cv2.LINE_AA)
    b=b*(1-ln[...,None]*.7)+hexc('#7c1b30')*ln[...,None]*.7
    b=over(b,c,770,190,.72,0,sh=.35); b=over(b,c,130,1760,.74,180,sh=.35)
    wbp('velvet/sheet',b[...,::-1],80)
    st=cv2.resize(dark[300:1100].astype('f4').transpose(1,0,2)[:, ::1],(900,112),interpolation=cv2.INTER_AREA); st=np.clip(st*1.25,0,255); yy=np.linspace(-1,1,112)[:,None,None]; st=st*(1-.35*yy**4); strap=np.dstack([st[...,::-1],np.full((112,900),255.)]).astype('f4')
    r=rd('ribbon').astype('f4'); l=r[...,:3].mean(-1)/235; r[...,:3]=np.clip(hexc('#8a1a31')[::-1]*np.clip(l,0,1.2)[...,None]**1.5*1.05+np.clip(l-1.0,0,1)[...,None]*160,0,255); wbp('velvet/ribbon',fit(r,640),80); wbp('velvet/strap',strap,72)
    e=over(b,strap,450,1190,1,sh=.4,so=(0,8),sb=8); e=over(e,r,450,1240,560/r.shape[1],sh=.45,so=(2,10),sb=10); wbp('velvet/envelope',e[...,::-1],80)
    wbp('velvet/corner',fit(c,760),80); wbp('velvet/posy',fit(V('posy'),620),80); wbp('velvet/band',fit(V('band'),1100),80); wbp('velvet/bouquet',fit(trim(V('bouquet')),640),82); wbp('velvet/petals',fit(V('pet'),480),86)
    wbp('velvet/gift-back',fit(rd('w_gb'),760),80); wbp('velvet/gift-front',fit(V('gf'),900),80)
seal(); gatsby(); velvet()
for k in('a','b'): a=rd('torn-'+k); cv2.imwrite(O+f'print/torn-{k}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,40]) if os.makedirs(O+'print',exist_ok=True) is None else 0
for t in('seal','gatsby','velvet'):
    p=f'out/f/{t}/p/table.png'
    if os.path.exists(p): im=cv2.imread(p,-1); wbp(t+'/table',fit(im,1000),78)
