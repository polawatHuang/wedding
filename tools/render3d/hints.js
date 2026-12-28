// จดว่าซองและหน้าแรกของแต่ละธีมใช้รูปไหน (รวมพื้นหลังใน CSS) ลง frontend/lib/hints.json เพื่อให้หน้าเว็บสั่งโหลดล่วงหน้า
// เพิ่มหรือแก้ธีมแล้วรันซ้ำ: URL=http://localhost:3000 node hints.js [ธีม,ธีม]
const { chromium } = require('playwright'), fs = require('fs'), F = __dirname + '/../../frontend/lib/hints.json';
const ALL = [...fs.readFileSync(__dirname + '/../../frontend/lib/themes.js', 'utf8').matchAll(/\bid: '([a-z]+)'/g)].map(m => m[1]).concat('lavender', 'blue', 'sage');
const look = () => { // รูปของทุกชิ้นที่อยู่ในจอแรก ไล่ตามลำดับในหน้า
  const out = [], put = u => { const p = u && (x => x.pathname + x.search)(new URL(u, location.href)); if (p?.startsWith('/studio/assets/') && !/photo-\d|qr-sample|open-\d/.test(p)) out.push(p.slice(8)); };
  for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect(); if (!e.getClientRects().length || b.top > innerHeight || b.bottom < 0) continue;
    if (e.tagName === 'IMG') put(e.currentSrc || e.src);
    for (const s of [null, '::before', '::after']) { const c = getComputedStyle(e, s); if (s && (c.content === 'none' || c.content === 'normal')) continue; for (const k of ['backgroundImage', 'maskImage', 'borderImageSource']) for (const m of (c[k] || '').matchAll(/url\("([^"]+)"\)/g)) put(m[1]); } }
  return out;
};
(async () => { const b = await chromium.launch(), T = process.argv[2] ? process.argv[2].split(',') : [...new Set(ALL)], out = JSON.parse(fs.readFileSync(F)), Q = [...T];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let t; (t = Q.shift());) {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await p.goto(`${process.env.URL || 'http://localhost:3000'}/demo/${t}`); await p.evaluate(() => isReady);
    const gate = await p.evaluate(look), film = await p.evaluate(() => th().print || posed() ? [] : [new URL(couple.im.src).pathname.slice(8)]); await p.evaluate(() => skip()); await p.waitForTimeout(700); out[t] = [...new Set([...gate, ...film, ...await p.evaluate(look)])]; await p.context().close(); } }));
  fs.writeFileSync(F, '{\n' + Object.keys(out).map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k])}`).join(',\n') + '\n}\n'); console.log(Object.keys(out).length, 'ธีม'); await b.close(); })();
