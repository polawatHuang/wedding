# ติดขอบลูกไม้บนฝาซองของธีม cocoa รันหลัง p16mat.py ในโฟลเดอร์งานที่มี O/ : python3 p16flap.py <โฟลเดอร์ assets>
from PIL import Image
import math, sys
A=sys.argv[1].rstrip('/')+'/'
f=Image.open('O/cocoa/env-flap.webp').convert('RGBA'); s=Image.open('O/cocoa/l-strip.webp').convert('RGBA')
a=f.split()[3]; bb=a.point(lambda v:255*(v>128)).getbbox(); print(bb)
T=(bb[0]+bb[2])/2,bb[3]; L=math.hypot(T[0]-bb[0],T[1]-bb[1]); ang=math.degrees(math.atan2(T[1]-bb[1],T[0]-bb[0]))
sc=.62; st=s.resize((int(s.width*sc),int(s.height*sc)),3); H=st.height
strip=Image.new('RGBA',(int(L)+20,H)); x=0
while x<strip.width: strip.paste(st,(x,0)); x+=st.width
lay=Image.new('RGBA',f.size)
big=Image.new('RGBA',(2000,2000)); big.paste(strip,(1000,1000-int(H*.62)))
# ขอบหยักชี้ออกด้านนอกของฝาซอง
b=big.rotate(-ang,center=(1000,1000),resample=Image.BICUBIC); l=b.crop((1000-bb[0],1000-bb[1],1000-bb[0]+f.width,1000-bb[1]+f.height))
# ซ้าย: ด้านนอกคือด้านล่างของแถบ
from PIL import ImageOps
mid=int(T[0]); l.paste((0,0,0,0),(mid,0,f.width,f.height)); r=ImageOps.mirror(l); 
lay.alpha_composite(l); lay.alpha_composite(r,(0,0))
sh=lay.split()[3].point(lambda v:int(v*.25)); d=Image.new('RGBA',f.size,(70,45,25,0)); d.putalpha(sh)
o=Image.new('RGBA',f.size); o.alpha_composite(f); o.alpha_composite(d,(0,4)); o.alpha_composite(lay); o.save('O/cocoa/env-flap-l.webp',quality=90); o.save(A+'cocoa/env-flap.webp',quality=90)
