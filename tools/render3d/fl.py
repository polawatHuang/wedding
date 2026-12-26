# รวมดอกบัว 24 เฟรม และให้เงาจางหายก่อนถึงขอบ
import numpy as np; from PIL import Image, ImageEnhance
D='./out/f/lo/'; W,H=560,490; S=Image.new('RGBA',(W*6,H*4)); Y,X=np.mgrid[:H,:W]; r=lambda d,n:np.clip(d/n,0,1); m=r(X,45)*r(W-1-X,45)*r(H-1-Y,60); m=m*m*(3-2*m)
for i in range(24):
    im=Image.open(D+f'fl{i:02d}.png').convert('RGBA').resize((W,H),Image.LANCZOS); a=np.asarray(im.getchannel('A'),'f4'); L=np.asarray(im.convert('RGB'),'f4').max(2); k=np.where(a>235,1,np.where(L<45,m*.5,m)) # ตัวดอกและใบทึบ ไม่ต้องจาง
    c=ImageEnhance.Color(im.convert('RGB')).enhance(1.15); c.putalpha(Image.fromarray((a*k).astype('u1'))); S.paste(c,(i%6*W,i//6*H))
S.save('../../frontend/public/studio/assets/lotus/flower.webp',quality=76,alpha_quality=75,method=6)
