// ภาพรูปคู่ในกรอบประจำธีม พื้นใส (assets/<ธีม>/pose.webp) ใช้บนหน้าขายและภาพแชร์ ต้องเปิดเว็บไว้ก่อน ตั้ง URL ได้
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), os = require('os'), O = '../../frontend/public/studio/assets/';
(async () => { const b = await chromium.launch(), T = (process.argv[2] || 'rose,lotus,night,sky,villa,palace,vine,coast,forest,fair,space,zoo').split(',');
  for (let i = 0; i < T.length; i += 4) await Promise.all(T.slice(i, i + 4).map(async t => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }); await p.goto(`${process.env.URL || 'http://localhost:3000'}/demo/${t}`); await p.evaluate(() => isReady); await p.evaluate(() => skip()); await p.waitForTimeout(2500);
    await p.evaluate(() => { const f = document.querySelector('#pose'); document.body.replaceChildren(f); document.documentElement.classList.remove('go'); f.style.cssText = 'position:absolute!important;display:block!important;left:50%!important;top:200px!important;bottom:auto!important;animation:none!important;--p:200px!important'; });
    await p.addStyleTag({ content: 'html,body,body::before,body::after{background:none!important}' }); await p.waitForTimeout(400); const f = `${os.tmpdir()}/pose-${t}.png`; await p.screenshot({ path: f, omitBackground: true });
    execFileSync('convert', [f, '-trim', '+repage', '-resize', '620x', '-quality', '86', '-define', 'webp:alpha-quality=90', `${O}${t === 'rose' ? '' : t + '/'}pose.webp`]); await p.close();
  })); await b.close(); })();
