# สร้างรูปย่อหน้าเลือกธีม (-hero-s.webp): python light.py thumb
# แผ่นฟิล์มเปิดซองห้ามบีบหรือย่อ เคยทำแล้วภาพเบลอจนลูกค้าเห็น
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
import glob, os

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../frontend/public'))


def thumb(f):
    im = Image.open(f).convert('RGB'); o = f.replace('-hero.webp', '-hero-s.webp')
    im.resize((440, round(440 * im.height / im.width)), Image.LANCZOS).save(o, 'WEBP', quality=72, method=6); return os.path.getsize(f), os.path.getsize(o)


if __name__ == '__main__':
    files = glob.glob('shots/*-hero.webp')
    with ProcessPoolExecutor() as p: r = list(p.map(thumb, files))
    print('thumb', len(r), 'files', sum(a for a, _ in r) // 1024, 'KB ->', sum(b for _, b in r) // 1024, 'KB')
