# กรอบการ์ดโปร่งแสงจากภาพสองใบ (รูปคู่เป็นดำ กับขาว): ส่วนที่ต่างกันคือที่ที่มองทะลุถึงรูป ลูกค้าจึงใส่รูปตัวเองใต้ดอกไม้และซุ้มของธีมได้
import sys, numpy as np
from PIL import Image
D, O = sys.argv[1:3]
for t in sys.argv[3:]:
    b, w = (np.asarray(Image.open(f'{D}/{t}-{c}.png').convert('RGB'), float) for c in ('black', 'white'))
    a = np.clip(1 - (w - b).mean(2) / 255, 0, 1); a[a > .985] = 1; a[a < .012] = 0
    rgb = np.where(a[..., None] > 0, b / np.maximum(a[..., None], 1e-3), 0).clip(0, 255)
    Image.fromarray(np.dstack([rgb, a * 255]).round().astype('uint8')).resize((780, 1600), Image.LANCZOS).save(f'{O}/{t}-frame.webp', quality=84, method=6)
