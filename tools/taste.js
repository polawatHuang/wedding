// วางต้นแบบ (วิดีโอหรือภาพ) ไว้บน ธีมของเราไว้ล่าง เพื่อเทียบว่าเรายังแพ้ตรงไหน เปิดเว็บที่ localhost:3000 ก่อน
// ใช้: node tools/taste.js <ไฟล์ต้นแบบ> <ธีม> [ไฟล์ผลลัพธ์]
const { chromium } = require('playwright'), { execFileSync: run } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [ref, theme, out = path.join(os.tmpdir(), `taste-${theme}.jpg`)] = process.argv.slice(2);
if (!ref || !theme) { console.error('ใช้: node tools/taste.js <ไฟล์ต้นแบบ> <ธีม> [ไฟล์ผลลัพธ์]'); process.exit(1); }
(async () => {
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'taste-')), f = n => path.join(D, n), N = 10;
  if (/\.(mp4|mov|webm)$/i.test(ref)) { const s = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ref]).toString().trim(); run('ffmpeg', ['-v', 'error', '-y', '-i', ref, '-vf', `fps=${N}/${s},scale=240:-2,tile=${N}x1`, '-frames:v', '1', f('ref.jpg')]); } else run('convert', [ref, '-resize', '2400x900>', f('ref.jpg')]);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), S = []; const shot = async () => { const n = f(`o${S.length}.jpg`); await p.screenshot({ path: n, type: 'jpeg', quality: 88 }); S.push(n); };
  await p.goto(`http://localhost:3000/demo/${theme}`); await p.evaluate(() => isReady); await shot(); await p.evaluate(() => skip()); await p.waitForTimeout(2500); await shot();
  for (const q of ['.gallery', '.count', '.place', '#plan', '.dress', '.menu', '#rsvp', '.coda']) { if (!await p.evaluate(q => { const e = document.querySelector(q); e?.scrollIntoView({ block: 'start', behavior: 'instant' }); return Boolean(e?.offsetHeight); }, q)) continue; await p.waitForTimeout(1800); await shot(); }
  await b.close(); run('convert', [f('ref.jpg'), '(', ...S, '-resize', '240x', '+append', ')', '-background', 'white', '-append', '-quality', '88', out]); fs.rmSync(D, { recursive: true }); console.log(out);
})();
