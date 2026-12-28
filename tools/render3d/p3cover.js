// ภาพปกของสามธีมรูปถ่าย (palms.webp 900x1950 และ palms-s.webp 560) ประกอบจากชิ้นจริงของการ์ด ไม่มีตัวหนังสือ
// รัน: node tools/render3d/p3cover.js   ต้องมี playwright กับ ImageMagick
const { chromium } = require('playwright'), path = require('path'), { execFileSync } = require('child_process');
const A = path.resolve(__dirname, '../../frontend/public/studio/assets'), u = (t, n) => `file://${A}/${t}/${n}.webp`;
const css = '*{margin:0;box-sizing:border-box}body{width:900px;height:1950px;position:relative;overflow:hidden}img,i{position:absolute;display:block}';
const page = {
  seal: `<style>${css}body{background:#f8f4ef}</style><img src="${u('seal', 'lead')}" style="width:900px;height:1080px;object-fit:cover;object-position:50% 20%"><i style="left:0;top:780px;width:900px;height:300px;background:linear-gradient(#1c2f4800,#1c2f4855)"></i><img src="${u('seal', 'wash')}" style="left:0;top:1370px;width:900px;height:580px"><img src="${u('seal', 'posy')}" style="left:60px;top:890px;width:420px;transform:scaleX(-1)"><img src="${u('seal', 'posy')}" style="left:420px;top:890px;width:420px"><img src="${u('seal', 'wax')}" style="left:320px;top:950px;width:260px;filter:drop-shadow(0 12px 14px #0005)"><img src="${u('seal', 'corner')}" style="right:-120px;top:1430px;width:560px;transform:rotate(80deg)"><img src="${u('seal', 'corner')}" style="left:-130px;top:1430px;width:560px;transform:scaleX(-1) rotate(80deg)">`,
  gatsby: `<style>${css}body{background:#0a3327}</style><img src="${u('gatsby', 'lead')}" style="width:900px;height:1560px;object-fit:cover;object-position:50% 22%"><i style="inset:0;background:linear-gradient(#0a332799,#0a332700 16%,#0a332700 58%,#0a3327 80%)"></i><i style="left:70px;right:70px;top:1400px;height:470px;border:2px solid #c8a65c;outline:2px solid #c8a65c66;outline-offset:10px"></i><img src="${u('gatsby', 'pearls')}" style="left:0;top:1500px;width:900px"><img src="${u('gatsby', 'feather')}" style="left:-60px;top:1230px;width:560px;transform:rotate(4deg)"><img src="${u('gatsby', 'feather')}" style="right:-60px;top:1720px;width:560px;transform:rotate(184deg)">`,
  velvet: `<style>${css}body{background:#2c0712 url(${u('velvet', 'satin')}) center/cover}</style><div style="position:absolute;width:900px;height:1500px;-webkit-mask:linear-gradient(#000 74%,#0000)"><img src="${u('velvet', 'lead')}" style="width:900px;height:1500px;object-fit:cover;object-position:50% 22%"><i style="inset:0;background:linear-gradient(#2c071200 45%,#2c0712d9)"></i></div><img src="${u('velvet', 'band')}" style="left:-70px;top:1150px;width:1040px;filter:drop-shadow(0 14px 18px #0008)"><img src="${u('velvet', 'band')}" style="left:-150px;top:1600px;width:1200px;transform:scaleX(-1);filter:drop-shadow(0 14px 18px #0008)">`,
};
(async () => {
  const b = await chromium.launch(), fs = require('fs'), os = require('os'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'cover-'));
  await Promise.all(Object.entries(page).map(async ([t, h]) => {
    const f = `${d}/${t}.html`; fs.writeFileSync(f, h); const p = await b.newPage({ viewport: { width: 900, height: 1950 } }); await p.goto('file://' + f); await p.waitForTimeout(400); await p.screenshot({ path: `${d}/${t}.png` });
    execFileSync('convert', [`${d}/${t}.png`, '-quality', '80', `${A}/${t}/palms.webp`]); execFileSync('convert', [`${d}/${t}.png`, '-resize', '560x', '-quality', '76', `${A}/${t}/palms-s.webp`]);
  }));
  await b.close(); fs.rmSync(d, { recursive: true });
})();
