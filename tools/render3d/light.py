# ย่อแผ่นฟิล์มเปิดซอง (เขียนทับเฉพาะไฟล์ที่เล็กลงจริง) และสร้างรูปย่อหน้าเลือกธีม (-hero-s.webp): python light.py film | thumb | small (แผ่นฟิล์มเล็กสำหรับเน็ตช้า open-N-s.webp)
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
import glob, io, os, sys

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../frontend/public'))


def film(f):
    a = os.path.getsize(f); b = io.BytesIO(); Image.open(f).convert('RGB').save(b, 'WEBP', quality=45, method=6); n = len(b.getvalue())
    if n < a * .9:
        with open(f, 'wb') as o: o.write(b.getvalue())
        return a, n
    return a, a


def small(f):
    im = Image.open(f).convert('RGB'); o = f.replace('.webp', '-s.webp'); im.resize((1440, round(1440 * im.height / im.width / 2) * 2), Image.LANCZOS).save(o, 'WEBP', quality=45, method=6)
    return os.path.getsize(f), os.path.getsize(o)


def thumb(f):
    im = Image.open(f).convert('RGB'); o = f.replace('-hero.webp', '-hero-s.webp')
    im.resize((440, round(440 * im.height / im.width)), Image.LANCZOS).save(o, 'WEBP', quality=72, method=6); return os.path.getsize(f), os.path.getsize(o)


if __name__ == '__main__':
    sheets = [f for f in glob.glob('studio/assets/open-*.webp') + glob.glob('studio/assets/*/open-*.webp') if not f.endswith('-s.webp')]
    job, files = {'film': (film, sheets), 'small': (small, sheets), 'thumb': (thumb, glob.glob('shots/*-hero.webp'))}[sys.argv[1]]
    with ProcessPoolExecutor() as p: r = list(p.map(job, files))
    print(sys.argv[1], len(r), 'files', sum(a for a, _ in r) // 1024, 'KB ->', sum(b for _, b in r) // 1024, 'KB')
