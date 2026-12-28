// ภาพจากการ์ดจริงของทุกธีม (public/shots) สำหรับหน้ารายละเอียดธีมและภาพแชร์ ต้องเปิดเว็บที่ localhost:3000 และมี ImageMagick (ใส่ hero ต่อท้ายเพื่อถ่ายเฉพาะหน้าแรก)
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), os = require('os'), O = '../../frontend/public/shots/';
(async () => { const b = await chromium.launch(), T = (process.argv[2] || 'rose,lotus,night,sky,villa,palace,vine,coast,forest,fair,space,zoo,seal,gatsby,velvet,ivy,pearl,autumn,mocha,emerald,folk,meadow,olive,navy,locket,glass,gilt,euca,letter').split(',');
  for (let i = 0; i < T.length; i += 3) await Promise.all(T.slice(i, i + 3).map(async t => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage(); await p.goto(`${process.env.URL || "http://localhost:3000"}/demo/${t}`); await p.evaluate(() => isReady); await p.evaluate(() => skip()); await p.waitForTimeout(6000); await p.evaluate(() => Acts.go(0)); await p.waitForTimeout(2600);
    const shot = async (n, clip, size) => { const f = `${os.tmpdir()}/shot-${t}-${n}.png`; await p.screenshot({ path: f, ...(clip && { clip }) }); execFileSync('convert', [f, '-resize', size, '-quality', '82', `${O}${t}-${n}.webp`]); };
    await p.addStyleTag({ content: '#sound,#lang,.sound{visibility:hidden!important}' }); await shot('hero', null, '585x1266!');
    if (process.argv[3] !== 'hero') for (const [n, s] of [['count', '#count,.count'], ['place', '#place,.place'], ['rsvp', '#rsvp']]) { await p.evaluate(s => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 18, behavior: 'instant' }); }, s); await p.waitForTimeout(3200); await shot(n, { x: 0, y: 0, width: 390, height: 548 }, '640x900!'); }
  })); await b.close(); })();
