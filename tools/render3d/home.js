// ภาพแชร์ของหน้าขาย (public/home.jpg): ข้อความใหญ่อ่านออกแม้เป็นภาพย่อในแชตหรือผลค้นหา และการ์ดจริงบนมือถือสามธีม
// ต้องเปิดเว็บที่ localhost:3000 และรัน shots.js ก่อน
const { chromium } = require('playwright'); (async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto('http://localhost:3000/privacy');
  await p.evaluate(() => { document.body.innerHTML = `<style>#ww-fab{display:none!important}body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:radial-gradient(75% 110% at 78% 45%,#f9dccf,#f3bfb0 70%);font-family:Anuphan;color:#5c1420}
    .v{position:absolute;inset:0 auto 0 0;width:112px;background:url(/studio/assets/frame-bottom.webp) 0 100%/760px auto;mask-image:linear-gradient(90deg,#000 40%,#0000)}
    .t{position:absolute;left:104px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:20px}.t img{height:92px;align-self:start}h1{font:700 84px/1.18 Anuphan;margin:0;letter-spacing:-.015em}p{font:600 33px/1.4 Anuphan;margin:0}b{align-self:start;font:600 31px/1 Anuphan;background:#8c2338;color:#fff;border-radius:99px;padding:19px 34px 21px}
    .f{position:absolute;width:236px;height:511px;border:8px solid #38151c;border-radius:36px;overflow:hidden;box-shadow:0 26px 50px -12px #5c142099;background:#38151c}.f img{width:100%;height:100%;display:block;object-fit:cover}
    .a{left:640px;top:88px;transform:rotate(-8deg)}.c{left:926px;top:88px;transform:rotate(8deg)}.m{left:771px;top:34px;width:260px;height:563px}</style>
    <div class="v"></div><div class="t"><img src="/brand/header-wine.svg"><h1>การ์ดแต่งงาน<br>ออนไลน์ 3D</h1><p>มีระบบตอบรับ และ 3 เกมวันงาน</p><b>ลองทำฟรี</b></div>
    <div class="f a"><img src="/shots/night-hero.webp"></div><div class="f c"><img src="/shots/palace-hero.webp"></div><div class="f m"><img src="/shots/rose-hero.webp"></div>`; });
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(800); await p.screenshot({ path: '../../frontend/public/home.jpg', type: 'jpeg', quality: 88 }); await b.close(); })();
