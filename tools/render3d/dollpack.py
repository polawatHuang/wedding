"""รวมชั้นตุ๊กตาเป็นไฟล์เว็บ: dollpack.py <ธีม> ... ผมถูกตัดเหลือเฉพาะบริเวณหัว ตำแหน่งต่อเฟรมอยู่ใน doll-map.js"""
import cv2,numpy as np,os,json,sys,re,glob
from PIL import Image
L='./out/f/lay/'; A='../../frontend/public/studio/assets/dolls/'; J='../../frontend/public/studio/doll-map.js'
CF=dict(rose=(51,8,400,480,(60,20,500,600),1.03,1.22),lotus=(40,8,400,480,None,1.01,1.18),night=(12,6,560,560,None,1,1.06),villa=(12,6,520,520,None,1.02,1.2),palace=(12,6,520,520,None,1,1.08),vine=(12,6,520,520,None,1.02,1.15),coast=(12,6,520,520,None,1.02,1.15),forest=(12,6,520,520,None,1.02,1.15),fair=(12,6,560,560,None,1,1.1),space=(12,6,560,560,None,1.01,1.1),zoo=(12,6,560,560,None,1.02,1.15))
def rd(p): a=cv2.imread(p,-1).astype('f4')/255; a=np.dstack([a[...,2],a[...,1],a[...,0],a[...,3]]); a[...,:3]*=a[...,3:]; return a
def fit(a,crop,w,h):
    if crop: x,y,cw,ch=crop; a=a[y:y+ch,x:x+cw]
    return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
def un(p): q=p.copy(); q[...,:3]=np.where(p[...,3:]>.004,p[...,:3]/np.maximum(p[...,3:],1e-4),0); return np.clip(q,0,1)
def sv(p,a,q,aq): Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).save(p,quality=q,alpha_quality=aq,method=6)
try: M=json.loads(re.search(r'= (\{.*\});',open(J).read(),re.S)[1])
except Exception: M={}
for T in sys.argv[1:]:
    n,co,w,h,crop,br,sa=CF[T]; D=A+T+'/'; os.makedirs(D,exist_ok=True); fr=[i for i in range(n) if os.path.exists(L+f'{T}/{i:03d}_m.png')]; near=lambda i:min(fr,key=lambda k:abs(k-i)); ro=-(-n//co); S=np.zeros((ro*h,co*w,4),'f4'); K=np.zeros((ro*h//2,co*w//2,3),'f4')
    for i in range(n):
        f=L+f'{T}/{near(i):03d}_'; b=rd(f+'b.png'); m=rd(f+'m.png'); ma=m[...,3:]; m=m[...,:3]
        # รูในลายผ้าบนหลังสูท: ก้อนมืดเล็ก ๆ กลางผ้าเจ้าบ่าว
        u=un(b); lum=u[...,:3].mean(2); cl=(m[...,1]>.5)&(m[...,2]>.5); med=cv2.medianBlur((lum*255).astype('u1'),21)/255.; dot=((med-lum>.16)&cv2.erode(cl.astype('u1'),np.ones((9,9),'u1')).astype(bool)).astype('u1'); k,l,st,_=cv2.connectedComponentsWithStats(dot); X=np.zeros_like(dot)
        for q in range(1,k):
            if 3<=st[q,4]<=90 and max(st[q,2:4])<14: X[l==q]=1
        if X.any():
            z=cv2.inpaint((u[...,:3]*255).astype('u1'),cv2.dilate(X,np.ones((5,5),'u1')),4,cv2.INPAINT_TELEA)/255.; b[...,:3]=z*b[...,3:]
        u=un(b); g=u[...,:3].mean(2,keepdims=True); c=np.clip((g+(u[...,:3]-g)*sa)*br,0,1)
        # ดิ้นทองในผ้าคงสีทองไว้: ยิ่งสีจัดยิ่งย้อมน้อย
        sat=np.ptp(u[...,:3],axis=2)/np.maximum(u[...,:3].max(2),.05); gm=m[...,1]*(1-np.clip((sat-.16)/.22,0,1)*(T=='lotus')*(m[...,0]<.2)); # สามช่องสี: แดง=ผิวเจ้าสาว แดง+เขียว=ผิวเจ้าบ่าว เขียว=ผ้าเจ้าบ่าว น้ำเงิน=ผ้าเจ้าสาว รอยต่อจึงไม่ดึงสีผ้าของอีกคนมาปน
        r=m[...,0]; both=(r>.05)&(gm>.05); gm=np.where(both&(r>=gm),0,gm); r=np.where(both&(r<np.where(gm>0,gm,9)),0,r); r=np.where(both&(gm==0),1,r); W=m[...,2]>.5*np.maximum(ma[...,0],.01); m=np.dstack([r,np.where(W,np.maximum(gm,r),0),np.where(W,0,gm)])
        # ผ้ากลางเป็นเทาล้วน ย้อมแล้วจึงตรงสี
        gg=c.mean(2,keepdims=True); c=c*(1-gm[...,None]*.8)+gg*gm[...,None]*.8
        p=fit(np.dstack([c*b[...,3:],b[...,3]]),crop,w,h); q=fit(np.dstack([m,ma]),crop,w//2,h//2)
        # ขอบตัวต้องระบายสีเต็ม ไม่งั้นเหลือขอบผ้าสีกลางเป็นเส้นขาว: ยืดค่าจากด้านในออกไปนอกขอบ
        bl=cv2.GaussianBlur(q*np.where(q[...,3:]>.97,1,.02),(0,0),1.6); out=bl[...,:3]/np.maximum(bl[...,3:],1e-4)*(bl[...,3:]>1e-3); mm=np.where(q[...,3:]>.97,q[...,:3],out); y,x=i//co*h,i%co*w; S[y:y+h,x:x+w]=un(p); K[y//2:y//2+h//2,x//2:x//2+w//2]=mm
    sv(D+'b.webp',S,80,80); Image.fromarray(((np.clip(K,0,1)*7).round()*36.4).astype('u1')).save(D+'m.webp',lossless=True,method=6); M[T]={}
    for s,v in[(a,str(k)) for a in 'gf' for k in range(4)]+([('j','')] if os.path.exists(L+f'{T}/000_j.png') else []):
        if 1:
            H=[]; B=[]
            for i in range(n):
                p=fit(rd(L+f'{T}/{near(i):03d}_{s}{v}.png'),crop,w,h); ys,xs=np.where(p[...,3]>.02); B.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1) if len(xs) else (0,0,1,1)); H.append(p)
            cw=max(b[2]-b[0] for b in B)+2; ch=max(b[3]-b[1] for b in B)+2; R=np.zeros((ro*ch,co*cw,4),'f4'); O=[]
            for i,(p,b) in enumerate(zip(H,B)):
                x0,y0=max(0,b[0]-1),max(0,b[1]-1); q=p[y0:y0+ch,x0:x0+cw]; q=np.pad(q,((0,ch-q.shape[0]),(0,cw-q.shape[1]),(0,0))); R[i//co*ch:(i//co+1)*ch,i%co*cw:(i%co+1)*cw]=q; O+=[int(x0),int(y0)]
            R=un(R)
            if s=='j': sv(D+'j.webp',R,80,80); M[T]['j']=[int(cw),int(ch),O]; continue
            l=R[...,:3]@np.array([.3,.55,.15]); al=R[...,3]>.6; lo,hi=np.percentile(l[al],[2,97]); l=np.clip((l-lo*.6)/(hi-lo*.6),0,1); sv(D+f'{s}{v}.webp',np.dstack([l,l,l,R[...,3]]),74,80); M[T][s+v]=[int(cw),int(ch),O]
    print(T,len(fr),{f[len(D):]:os.path.getsize(f)//1024 for f in sorted(glob.glob(D+'*'))})
open(J,'w').write('/* สร้างโดย tools/render3d/dollpack.py: ขนาดช่องผม [กว้าง, สูง, [x, y ต่อเฟรม]] */\nconst DOLL_MAP = '+json.dumps(M,separators=(',',':'))+';\n')
