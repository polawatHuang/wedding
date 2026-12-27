# อัดแผ่นฉากเปิดด้วยคุณภาพที่กำหนด: po.py ธีม คุณภาพ
import sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as E
t,q=sys.argv[1],int(sys.argv[2]); A=f'../../frontend/public/studio/assets/{t}/'
def f(k):
    s=Image.new('RGB',(2560,2774))
    for i in range(8): s.paste(Image.open(f'out/f/{t}/{k*8+i:03d}.png').convert('RGB').resize((640,1387)),(i%4*640,i//4*1387))
    s.save(A+f'open-{k}.webp',quality=q,method=6)
with E(3) as e: list(e.map(f,range(8)))
