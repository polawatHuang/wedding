"""ปกแผ่นเดียวไม่มีรอยขาดของ relief และ gilt (page.webp 900x1950) ทำจากแผ่นเดิมที่เคยเป็นสองซีก: python3 p14whole.py"""
import os
import numpy as np
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../frontend/public/studio/assets/')
W, H = 900, 1950

# ลายโบตั๋น: ใช้เฉพาะช่วงที่ยังไม่ถึงขอบหยัก แล้วสะท้อนซ้ายขวา ดอกจึงประกบกันเป็นดอกเต็มกลางแผ่น
d = Image.open(A + 'relief/door.webp').convert('RGBA').crop((6, 0, 456, 1500))
half = d.resize((585, 1950), Image.LANCZOS).crop((0, 0, 450, H))
page = Image.new('RGB', (W, H)); page.paste(half.convert('RGB'), (450, 0)); page.paste(half.convert('RGB').transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
page.save(A + 'relief/page.webp', quality=80, method=6)

# หินเสจ: เอาเนื้อหินข้าง ๆ มาทับแนวร้าวแล้วเกลี่ยขอบ
r = Image.open(A + 'gilt/slab-r.webp').convert('RGBA'); l = Image.open(A + 'gilt/slab-l.webp').convert('RGBA')
a = np.asarray(Image.alpha_composite(r, l).convert('RGB')).astype(float); lm = np.asarray(l)[..., 3] > 128
h, w = lm.shape; X = np.arange(w)[None, :]; edge = lm.sum(1)[:, None]
m = np.clip(1.6 - np.abs(X - edge) / 70, 0, 1); m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(14))) / 255.
fill = a[:, np.abs(np.arange(w) - int(w * .33))]  # สะท้อนที่ขอบ ไม่ให้เกิดรอยต่อ
out = a * (1 - m[..., None]) + fill * m[..., None]
Image.fromarray(out.astype('uint8')).resize((W, H), Image.LANCZOS).save(A + 'gilt/page.webp', quality=80, method=6)
