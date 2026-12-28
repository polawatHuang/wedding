/* ลูกเล่นของสามธีมรูปถ่ายชุดที่สอง: สวนซุ้มโค้ง (ivy) มุกกุหลาบ (pearl) ใบไม้ร่วง (autumn) หน้าตาอยู่ใน print2.css
   ใช้เครื่องมือร่วมจาก worlds3.js ภาพนิ่งหน้าซอง (envelope.webp) ถ่ายจากฉากเปิดเฟรมแรกจริง ต่อกันจึงไม่กระตุก */
{
  const { stage, once, img, clamp, ease, TAU, make, fin, gates, greet, at, pic, glow, write, hearts, heartAt, box_, back, out, face, drift, run, gate, im_, div, behind, W3, days, base, flat, wears } = Theme.kit, R = Math.random;
  Object.assign(THEMES, {
    ivy: { ...flat, line: true, own: [...base, 'coda', 'corner', 'walk', 'duo'], parts: ['sew', 'harp'], pics: [['duo1', 1, 'walk'], ['duo2', 2, 'duo']] },
    pearl: { ...flat, names: [.165, .10], line: .185, lineMin: .125, v: 2, own: [...base, 'coda', 'corner'], parts: ['string', 'shell'] },
    autumn: { ...flat, names: [.165, .10], line: .185, lineMin: .125, v: 2, own: [...base, 'coda', 'corner', 'walk'], parts: ['leafnum', 'carve'], pics: [['walk', 1, 'walk']] }
  });
  const say = { th: {
    sew: 'แตะเพื่อปักด้ายใหม่', harp: 'ลากนิ้วดีดสายพิณ', string: 'แตะเพื่อร้อยมุก', shell: 'แตะเพื่อเปิดหอยมุก', leafnum: 'แตะเพื่อให้ลมพัดใบไม้', carve: 'แตะเพื่อสลักชื่อบนไม้',
    tap: { ivy: 'แตะหัวใจเพื่อเปิด', pearl: 'แตะสร้อยมุกเพื่อเปิด', autumn: 'แตะเพื่อให้ลมพัดใบไม้' },
    left: { ivy: n => n > 0 ? `อีก ${n} วัน แตะเพื่อปักด้ายใหม่` : 'วันนี้แล้ว แตะเพื่อปักด้ายใหม่', pearl: n => n > 0 ? `อีก ${n} วัน แตะเพื่อร้อยมุกใหม่` : 'วันนี้แล้ว แตะเพื่อร้อยมุกใหม่', autumn: n => n > 0 ? `อีก ${n} วัน แตะเพื่อให้ลมพัด` : 'วันนี้แล้ว แตะเพื่อให้ลมพัด' },
    eyebrow: { ivy: 'วันแต่งงานของ', autumn: 'เรากำลังจะแต่งงาน' }, circle: 'วงวันนี้ไว้ในปฏิทินของคุณ'
  }, en: {
    sew: 'Tap to stitch it again', harp: 'Drag across the strings', string: 'Tap to string the pearls', shell: 'Tap to open the shell', leafnum: 'Tap for a gust of wind', carve: 'Tap to carve our initials',
    tap: { ivy: 'Tap the heart to open', pearl: 'Tap the pearls to open', autumn: 'Tap for a gust of wind' },
    left: { ivy: n => n > 0 ? `${n} days to go. Tap to stitch it again` : 'Today. Tap to stitch it again', pearl: n => n > 0 ? `${n} days to go. Tap to string the pearls again` : 'Today. Tap to string the pearls', autumn: n => n > 0 ? `${n} days to go. Tap for a gust of wind` : 'Today. Tap for a gust of wind' },
    eyebrow: { ivy: 'The wedding day of', autumn: 'We are getting married' }, circle: 'Circle this day in your calendar'
  } };
  for (const l of ['th', 'en']) { const { left, tap, ...rest } = say[l]; Object.assign(WORDS[l], rest); Object.assign(WORDS[l].left, left); Object.assign(WORDS[l].tap, tap); }
  // สุ่มแบบกำหนดเมล็ด ตำแหน่งใบไม้ตรงกับภาพนิ่งหน้าซองทุกครั้ง
  const seeded = n => () => (n = n * 16807 % 2147483647) / 2147483647, svgNS = 'http://www.w3.org/2000/svg', theme = () => document.documentElement.dataset.theme;
  const heartPath = (c, x, y, s, from = 0, to = 1, n = 120) => { c.beginPath(); for (let i = 0; i <= n; i++) { const v = heartAt((from + (to - from) * i / n) * TAU); c.lineTo(x + v[0] * s, y + v[1] * s); } };
  /** จุดบนเส้นหัวใจ ห่างเท่ากันทุกจุด เริ่มจากปลายล่าง */
  const beads = n => { const Q = [[0, ...heartAt(Math.PI)]]; for (let i = 1; i <= 900; i++) { const p = heartAt(Math.PI + i / 900 * TAU), o = Q[i - 1]; Q.push([o[0] + Math.hypot(p[0] - o[1], p[1] - o[2]), ...p]); } const L = Q[900][0]; return Array.from({ length: n }, (_, i) => { const q = Q.find(v => v[0] >= i / n * L), k = Q.indexOf(q), a = Q[Math.max(0, k - 4)], b = Q[Math.min(900, k + 4)]; return { x: q[1], y: q[2], a: Math.atan2(b[2] - a[2], b[1] - a[1]) }; }); };
  const leaf = (c, x, y, a, s, fill) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = fill; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .32, -s * .5, 0, -s); c.quadraticCurveTo(-s * .32, -s * .5, 0, 0); c.fill(); c.restore(); };
  const off = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const fitCv = cv => { const d = Math.min(devicePixelRatio || 1, 1.75), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); return [c, w, h, d]; };
  const loop = (sec, draw) => new Promise(done => { const t0 = performance.now(); let last = t0; const f = t => { const s = Math.max(0, t - t0) / 1000, q = Math.max(0, Math.min(.04, (t - last) / 1000)); last = t; draw(s, q); s < sec ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });

  /* ================= ฉากเปิด: สวนซุ้มโค้ง กระดาษตัดสามชั้นเจาะหัวใจ ================= */
  const HX = 450, HY = 985; // จุดกลางหัวใจบนภาพ 900x1950 ต้องตรงกับ tools/render3d/p6art.js
  gate('ivy', () => {
    const h = im_('ivy/heart'), s = document.createElementNS(svgNS, 'svg'), H = beads(200).map(p => `${(HX + p.x * 214).toFixed(1)} ${(HY - 4 + p.y * 214).toFixed(1)}`).join('L'); h.className = 'cut0'; s.setAttribute('viewBox', '0 0 900 1950'); s.setAttribute('class', 'stitch');
    s.innerHTML = `<defs><mask id="unsew" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="1950"><path d="M${H}Z" pathLength="1000" stroke="#fff" stroke-width="30" fill="none" stroke-dasharray="1000 1000"/></mask></defs><g mask="url(#unsew)"><path d="M${H}Z" stroke="#0004" stroke-width="7" stroke-dasharray="20 13" transform="translate(1 4)"/><path d="M${H}Z" stroke="#1f5a3c" stroke-width="6" stroke-dasharray="20 13"/><path d="M${H}Z" stroke="#7fae8a" stroke-width="1.6" stroke-dasharray="20 13" transform="translate(-1 -1)"/></g><path class="tail" d="M450 1195C436 1232 470 1262 446 1300C424 1336 470 1352 452 1392" pathLength="100" stroke-dasharray="100 100" stroke="#e9f0dc" stroke-width="5"/>`;
    const wrap = div('sewn'); wrap.append(h, s); return [wrap, im_('ivy/cut3', 'full'), im_('ivy/cut2', 'full'), im_('ivy/cut1', 'full'), Object.assign(document.createElement('canvas'), { className: 'full' })];
  }, async g => {
    const [sewn, c3, c2, c1, cv] = g.children, mask = $('mask path', sewn), tail = $('.tail', sewn), fl = drift(petal), [c, w, h] = fitCv(cv); behind(); Music.ping([62, 69, 74]);
    // ด้ายถูกดึงออกทีละฝีเข็ม พอหลุดรอบแล้วหัวใจกระดาษจึงร่วง
    run(tail, [{ transform: 'none' }, { transform: 'translate(40px,420px)' }], { duration: 950, easing: 'cubic-bezier(.5,0,.8,.6)' });
    await run(mask, [{ strokeDashoffset: 0 }, { strokeDashoffset: -1000 }], { duration: 950, easing: 'cubic-bezier(.45,0,.6,1)' }); Music.ping([78, 81, 86]);
    run(sewn, [{ transform: 'none' }, { transform: 'rotate(-5deg) translateY(1.5%)', offset: .2, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(62%) rotate(26deg) scale(.9)' }], { duration: 900 });
    // รูปคู่เริ่มต่ำลงมาให้ใบหน้าอยู่กลางช่องหัวใจ แล้วเลื่อนกลับที่เดิมระหว่างเดินผ่านซุ้ม
    run($('#lead'), [{ transform: `translateY(${h * .27}px) scale(1.12)` }, { transform: `translateY(${h * .25}px) scale(1.12)`, offset: .4, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'none' }], { duration: 2900 });
    // สามชั้นขยายออกไม่พร้อมกัน จึงเห็นความลึกเหมือนเดินทะลุซุ้มใบไม้เข้าไป
    for (const [e, d, k] of [[c1, 330, 7.4], [c2, 460, 8.2], [c3, 590, 9]]) run(e, [{ transform: 'scale(1)', opacity: 1 }, { transform: `scale(${k * .52})`, opacity: 1, offset: .8 }, { transform: `scale(${k})`, opacity: 0 }], { duration: 1750, delay: d, easing: 'cubic-bezier(.62,0,.55,1)' });
    let shot = false; await loop(2.45, (s, q) => { if (s > .5 && !shot) { shot = true; fl.add(w / 2, h * .5, 26, 330, -40, 26); } c.clearRect(0, 0, w, h); fl.draw(c, q, h, 40); });
  });

  /* ================= ฉากเปิด: มุกกุหลาบ ม่านลูกไม้กับสายมุก ================= */
  /* ซุ้มมุก: ลูกไม้หยัก มุกเม็ดจริงเรียงตามโค้ง ร้อยขึ้นจากฐานสองข้างไปเจอกันที่ยอด แล้วมีแสงวิ่งรอบซุ้ม ใช้ทั้งหน้าแรกและรูปปิดท้าย */
  {
    const along = (r, y0, y1, gap) => { const L = Math.PI * r / 2, H = y1 - y0, n = Math.round((L + H) / gap), O = []; for (let i = 0; i <= n; i++) { const d = (L + H) * i / n, a = Math.min(d / r, Math.PI / 2), x = r * Math.sin(a), y = d < L ? y0 - r * Math.cos(a) : y0 + d - L; O.push([195 - x, y, n - i]); if (i) O.push([195 + x, y, n - i]); } return O; };
    const f = n => +n.toFixed(1), dots = (L, r, fill, cls = '') => L.map(([x, y, i]) => `<circle${cls ? ` class="${cls}" style="--i:${i}"` : ''} cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"/>`).join('');
    // สายมุกห้อยเป็นระย้าสองข้าง ปลายซ่อนนอกขอบบน
    const swag = (x0, y0, cx, cy, x1, y1, gap) => { const O = []; let px = x0, py = y0, go = gap; for (let k = 0; k <= 200; k++) { const v = k / 200, x = x0 * (1 - v) ** 2 + 2 * cx * v * (1 - v) + x1 * v * v, y = y0 * (1 - v) ** 2 + 2 * cy * v * (1 - v) + y1 * v * v; go += Math.hypot(x - px, y - py); px = x; py = y; if (go >= gap) { go = 0; O.push([x, y, O.length]); } } return O; };
    const defs = k => `<defs><radialGradient id="pg${k}" cx=".36" cy=".30" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#fffaf4"/><stop offset=".62" stop-color="#f0dad0"/><stop offset=".9" stop-color="#c79c94"/><stop offset="1" stop-color="#e2c1b6"/></radialGradient><radialGradient id="pl${k}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff8"/><stop offset="1" stop-color="#fff0"/></radialGradient></defs>`;
    const body = (k, top) => { const O = along(151, 190, 446, 13.3), lace = along(163, 190, 446, 17), U = `url(#pg${k})`, S = top ? [swag(-6, 34, 60, 150, 172, 34, 8.4), swag(396, 34, 330, 150, 218, 34, 8.4), swag(-6, 96, 34, 176, 62, 92, 7.6), swag(396, 96, 356, 176, 328, 92, 7.6)] : [];
      return `${defs(k)}${S.map(s => `<g transform="translate(1.500 5)" opacity=".26">${dots(s, 3.9, '#4a262a')}</g>${dots(s, 4.1, U, 'bd')}`).join('')}<g>${dots(lace, 11, '#fff6ec')}${dots(lace, 6.6, '#e6c5bb')}${dots(lace, 5, '#fff6ec')}</g><path d="M37 448V190a158 158 0 01316 0V448Z" fill="#fff6ec"/><path d="M60 448V190a135 135 0 01270 0V448Z" fill="none" stroke="#c9995e" stroke-width="1.6"/><g transform="translate(1.500 4)" opacity=".34">${dots(O, 6.7, '#6b3b3a')}</g>${dots(O, 6.7, U, 'bd')}${matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : `<circle r="17" fill="url(#pl${k})"><animateMotion dur="7s" repeatCount="indefinite" calcMode="linear" path="M44 446V190a151 151 0 01302 0V446"/></circle>`}`; };
    const arc = document.querySelector('.hero .nacre'), end = document.querySelector('#coda').parentNode; arc.innerHTML = body('a', true);
    end.insertAdjacentHTML('afterbegin', `<svg class="nacre" data-only="pearl" viewBox="0 0 390 460" aria-hidden="true">${body('b', false)}</svg>`);
  }
  gate('pearl', () => { const cv = Object.assign(document.createElement('canvas'), { className: 'full' }), a = im_('pearl/curtain'), b = im_('pearl/ball'), w = im_('pearl/wax'); for (const e of [a, b, w]) e.hidden = true; return [cv, a, b, w]; }, async g => {
    const [cv, cur, ball, wax] = g.children, [c, w, h, d] = fitCv(cv), fl = drift(petal), P = [], S = w * .215, wx = w / 2, wy = h * .548;
    // สายมุกสามเส้นหย่อนไม่เท่ากัน พาดจากขอบซ้ายไปขอบขวา
    for (const [y0, sag, r] of [[.455, .075, .021], [.462, .105, .016], [.440, .052, .013]]) { let x = -r * w; while (x < w * (1 + r)) { const u = x / w, y = h * (y0 + sag * 4 * u * (1 - u)); P.push({ x, y, r: r * w, vx: 0, vy: 0, b: 0 }); const sl = h * sag * 4 * (1 - 2 * u) / w; x += r * w * 2.02 / Math.hypot(1, sl); } }
    const half = [off(w * d / 2, h * d), off(w * d / 2, h * d)]; half.forEach((v, i) => v.getContext('2d').drawImage(cur, i ? cur.naturalWidth / 2 : 0, 0, cur.naturalWidth / 2, cur.naturalHeight, 0, 0, v.width, v.height));
    const pearls = a => { for (const p of P) { if (p.y > h + 60) continue; c.globalAlpha = a; c.shadowColor = '#4a262a88'; c.shadowBlur = p.r * .7; c.shadowOffsetY = p.r * .45; c.drawImage(ball, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } c.shadowColor = '#0000'; c.globalAlpha = 1; }, W = { y: 0, v: 0, a: 0 };
    const seal = () => { c.save(); c.translate(wx, wy + W.y); c.rotate(W.a); c.shadowColor = '#3c1d2088'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.drawImage(wax, -S / 2, -S / 2, S, S * wax.naturalHeight / wax.naturalWidth); c.shadowColor = '#0000'; for (const [dy, f] of [[1.2, '#f0c0a0'], [-1, '#5e2e1c'], [0, '#7c4026']]) { heartPath(c, 0, -S * .02 + dy, S * .145); c.fillStyle = f; c.fill(); } c.restore(); };
    const curtain = s => { for (const [i, v] of half.entries()) for (let y = 0; y < h; y += 7) { const u = y / h, k = ease(clamp((s - .10 * Math.abs(u - .5) - .05) / 1.25)), m = w / 2 * (1 - k * (1.02 - .0 * u)); if (m < .5) continue; c.drawImage(v, 0, y * d, v.width, Math.min(8 * d, v.height - y * d), i ? w - m : 0, y, m, 8); }
      // รอยจีบเข้มขึ้นเมื่อผ้าถูกรวบเข้าข้าง
      const k = ease(clamp(s / 1.25)); if (k > .01 && k < 1) for (const i of [0, 1]) { const m = w / 2 * (1 - k); if (m < 1) continue; const n = c.createLinearGradient(i ? w : 0, 0, i ? w - m : m, 0); for (let j = 0; j <= 12; j++) n.addColorStop(j / 12, j % 2 ? `rgba(74,34,40,${.42 * k})` : `rgba(255,240,232,${.22 * k})`); c.fillStyle = n; c.fillRect(i ? w - m : 0, 0, m, h); } };
    curtain(0); pearls(1); seal(); if (g.dataset.still) return; behind(); Music.ping([64, 71]); let snap = false, last = 0;
    await loop(3.0, (s, q) => { c.clearRect(0, 0, w, h);
      if (s > .42 && !snap) { snap = true; Music.ping([76, 83, 88, 92]); fl.add(wx, wy, 20, 300, -90, 24); for (const p of P) { const n = (p.x - wx) / w; p.vx = n * 360 + (R() - .5) * 230; p.vy = -240 * (1 - Math.abs(n) * 1.5) - R() * 210; } W.v = -190; }
      if (snap) { for (const p of P) { p.vy += 1750 * q; p.x += p.vx * q; p.y += p.vy * q; const fy = h * (.93 + .05 * ((p.r * 37 + p.vx) % 1)); if (p.y > fy - p.r && p.vy > 0 && p.b < 3) { p.y = fy - p.r; p.vy *= -.5 - R() * .12; p.vx *= .8; p.b++; if (s - last > .09) { last = s; Music.ping([88 + Math.floor(R() * 4) * 2]); } } } W.v += 1500 * q; W.y += W.v * q; W.a += q * 1.6; }
      else { const k = Math.sin(clamp(s / .42) * Math.PI) * h * .008; W.y = k; }
      curtain(Math.max(0, s - .72)); pearls(1 - clamp((s - 2.5) / .45)); if (W.y < h) seal(); fl.draw(c, q, h, 60); });
  });

  /* ================= ฉากเปิด: ใบไม้ร่วง ลมพัดใบไม้ แล้วกระดาษม้วนขึ้น ================= */
  /** ใบไม้หกแบบพร้อมเงาในตัว เตรียมครั้งเดียว ไม่ต้องคำนวณเงาทุกเฟรม */
  const sprites = (im, s = 120) => { const u = im.naturalHeight; return Array.from({ length: 6 }, (_, i) => { const v = off(s * 1.2, s * 1.2), k = v.getContext('2d'); k.shadowColor = '#3a1a0c77'; k.shadowBlur = s * .05; k.shadowOffsetY = s * .045; k.drawImage(im, i * u, 0, u, u, s * .1, s * .1, s, s); return v; }); };
  gate('autumn', () => { const cv = Object.assign(document.createElement('canvas'), { className: 'full' }), L = ['autumn/paper', 'autumn/leaves', 'autumn/corner'].map(n => im_(n)); for (const e of L) e.hidden = true; return [cv, ...L]; }, async g => {
    const [cv, pap, lv, cor] = g.children, [c, w, h, d] = fitCv(cv), S = sprites(lv, 150), rnd = seeded(4711), sheet = off(w * d, h * d), k = sheet.getContext('2d'), L = [];
    k.scale(d, d); k.drawImage(pap, 0, 0, pap.naturalWidth, pap.naturalWidth * h / w, 0, 0, w, h); k.shadowColor = '#3a1a0c55'; k.shadowBlur = 12 * d; k.shadowOffsetY = 6 * d; for (const [x, y, z, a, f] of [[.20, .12, .86, 0, -1], [.80, .885, .86, Math.PI, -1]]) { const W = w * z, H = W * cor.naturalHeight / cor.naturalWidth; k.save(); k.translate(x * w, y * h); k.rotate(a); k.scale(f, 1); k.drawImage(cor, -W / 2, -H / 2, W, H); k.restore(); }
    // ใบไม้กองรอบขอบ เว้นวงรีตรงกลางให้ข้อความ
    for (let i = 0; L.length < 118 && i < 900; i++) { const x = rnd() * 1.1 - .05, y = rnd() * 1.06 - .03, e = Math.hypot((x - .5) / .40, (y - .475) / .235); if (e < 1.02 + rnd() * .12) continue; L.push({ x: x * w, y: y * h, a: rnd() * TAU, s: w * (.13 + rnd() * .13), k: Math.floor(rnd() * 6), vx: 0, vy: 0, w: rnd() }); }
    const leaves = () => { for (const p of L) { if (p.x > w * 1.3 || p.y < -h * .2) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, p.f ?? 1); c.drawImage(S[p.k], -p.s * .6, -p.s * .6, p.s * 1.2, p.s * 1.2); c.restore(); } };
    c.drawImage(sheet, 0, 0, w, h); leaves(); if (g.dataset.still) return; behind(); Music.ping([57, 64, 69]); const D = w * .15; let rang = false;
    await loop(3.0, (s, q) => { c.clearRect(0, 0, w, h);
      // กระดาษม้วนจากล่างขึ้นบน ส่วนที่ยังไม่ม้วนอยู่นิ่ง การ์ดจริงรออยู่ข้างใต้
      const r = ease(clamp((s - 1.05) / 1.55)), y = h * 1.02 - r * (h * 1.02 + D * 1.4), z = D * (.5 + .5 * clamp(r * 3)); if (s > 1.05 && !rang) { rang = true; Music.ping([73, 76, 81, 85]); }
      if (y > 0) c.drawImage(sheet, 0, 0, sheet.width, y * d, 0, 0, w, y);
      if (r > 0 && r < 1) { const n = c.createLinearGradient(0, y + z, 0, y + z + w * .16); n.addColorStop(0, '#2a120a66'); n.addColorStop(1, '#2a120a00'); c.fillStyle = n; c.fillRect(0, y + z, w, w * .16); const m = c.createLinearGradient(0, y - z * .1, 0, y + z); m.addColorStop(0, '#b99a7c'); m.addColorStop(.18, '#efe0cd'); m.addColorStop(.42, '#fffaf0'); m.addColorStop(.75, '#e2cdb4'); m.addColorStop(1, '#9d7b5c'); c.fillStyle = m; c.fillRect(0, y - z * .1, w, z * 1.1); const o = c.createLinearGradient(0, y - z * .55, 0, y - z * .1); o.addColorStop(0, '#2a120a00'); o.addColorStop(1, '#2a120a44'); c.fillStyle = o; c.fillRect(0, y - z * .55, w, z * .45); }
      // ลมพัดเป็นวงจากซ้ายล่าง ใบที่อยู่ซ้ายออกตัวก่อน
      for (const p of L) { const st = .10 + p.x / w * .34 + p.w * .22; if (s < st) { p.a += Math.sin(s * 34 + p.w * 9) * .012; continue; } const u = s - st; p.vx += (680 + p.w * 520) * q; p.vy += (-820 - p.w * 380 + Math.sin(u * 6 + p.w * 6) * 900) * q; p.x += p.vx * q; p.y += p.vy * q; p.a += (4 + p.w * 6) * q; p.f = .35 + .65 * Math.abs(Math.cos(u * 5 + p.w * 3)); } leaves(); });
  });

  /* ================= ปฏิทินทั้งเดือน ห้าวันรอบวันงาน และบรรทัดนำ ================= */
  const line = document.querySelector('.thread'), sew = () => {
    // ด้ายเริ่มจากหัวใจบนวันงาน ลอดผ่านกำหนดการสลับซ้ายขวา จบที่หัวใจท้ายสุด
    if (theme() !== 'ivy') return; const sec = line.parentElement, b = sec.getBoundingClientRect(), on = $('.strip .on', sec); if (!on || !b.width) return; const m = e => { const r = e.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top, r.height]; };
    const [x0, y0, h0] = m(on), P = [[x0, y0 + h0 * .86]], h2 = $('h2', sec).getBoundingClientRect(); P.push([b.width * .93, h2.top - b.top - 4]); $$('#plan li', sec).forEach((e, i) => { const r = e.getBoundingClientRect(); P.push([b.width * (i % 2 ? .40 : .60), r.top - b.top + r.height * .34]); }); const end = b.height - 74; P.push([b.width * .5, end]);
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 1; i < P.length; i++) { const [a, c] = P[i - 1], [x, y] = P[i], g = (y - c) * .5; d += `C${a.toFixed(1)} ${(c + g).toFixed(1)} ${x.toFixed(1)} ${(y - g).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; if (i > 1 && i < P.length - 1) d += `c0 16 ${i % 2 ? 15 : -15} 18 ${i % 2 ? 15 : -15} 4c0 -13 ${i % 2 ? -15 : 15} -12 ${i % 2 ? -15 : 15} 10`; }
    line.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); const [p, q] = line.children; p.setAttribute('d', d); p.setAttribute('pathLength', 1); let s = `M${b.width / 2} ${end + 40}`; for (let i = 0; i <= 40; i++) { const v = heartAt(Math.PI + i / 40 * TAU); s += `L${(b.width / 2 + v[0] * 22).toFixed(1)} ${(end + 18 + v[1] * 22).toFixed(1)}`; } q.setAttribute('d', s + 'Z');
  };
  const pull = () => { if (theme() !== 'ivy') return; const b = line.parentElement.getBoundingClientRect(), k = calm ? 1 : clamp((innerHeight * .82 - b.top) / b.height); line.style.setProperty('--k', (1 - k).toFixed(4)); line.classList.toggle('end', k > .985); };
  globalThis.onCal = (d, f) => {
    const year = +new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', year: 'numeric' }).format(d), mon = +new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', month: 'numeric' }).format(d) - 1, day = +new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', day: 'numeric' }).format(d), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
    const loc = lang === 'th' ? 'th-TH-u-nu-latn' : 'en-GB', U = o => new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...o }), wk = U({ weekday: lang === 'th' ? 'narrow' : 'short' }), heart_ = () => { const s = document.createElementNS(svgNS, 'svg'), p = document.createElementNS(svgNS, 'path'); s.setAttribute('viewBox', '0 0 100 92'); p.setAttribute('d', 'M50 90C16 64 2 46 2 27A24 24 0 0150 17a24 24 0 0148 10c0 19-14 37-48 63z'); s.append(p); return s; };
    { const first = new Date(Date.UTC(year, mon, 1)).getUTCDay(), n = new Date(Date.UTC(year, mon + 1, 0)).getUTCDate(), g = el('div', 'grid'), h = el('p', 'head'); h.append(el('b', '', U({ month: 'long' }).format(Date.UTC(year, mon, 1))), el('span', '', f({ year: 'numeric' }).formatToParts(d).find(p => p.type === 'year')?.value)); for (let i = 0; i < 7; i++) g.append(el('i', '', wk.format(Date.UTC(2023, 0, 1 + i)))); for (let i = 0; i < first; i++) g.append(el('span')); for (let i = 1; i <= n; i++) { const e = el('span', i === day ? 'on' : '', i === day ? null : i); if (i === day) e.append(heart_(), el('b', '', i)); g.append(e); } $('.month').replaceChildren(h, g, el('p', 'cue', W3('circle'))); }
    { const r = el('div', 'days'); for (let i = -2; i <= 2; i++) { const t = Date.UTC(year, mon, day + i), e = el('span', i ? '' : 'on'); e.append(el('i', '', wk.format(t))); if (!i) e.append(heart_()); e.append(el('b', '', new Date(t).getUTCDate())); r.append(e); } $('.strip').replaceChildren(el('h3', '', U({ month: 'long' }).format(Date.UTC(year, mon, day))), r); }
    const t = theme(); $('.eyebrow').textContent = W3('eyebrow')[t] || ''; requestAnimationFrame(sew);
  };
  addEventListener('DOMContentLoaded', () => { cal(); new MutationObserver(() => { cal(); sew(); pull(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] }); new ResizeObserver(() => { sew(); pull(); }).observe($('.plan')); addEventListener('scroll', pull, { passive: true }); pull(); });

  /* ---------- การแต่งกาย: การ์ดสีโผล่จากซองมุก และเงาชุดของธีมใบไม้ร่วง ---------- */
  wears.pearl = () => { const e = div('pack'), k = div('chip'); e.append(im_('pearl/gift-back', 'b'), k, im_('pearl/gift-front', 'f'), im_('pearl/wax', 'w')); for (const i of [1, 2, 3]) { const b = document.createElement('i'); b.style.background = `var(--c${i})`; k.append(b); b.onclick = () => $$('#swatch button')[i - 1].click(); } return [e]; };
  wears.autumn = ({ GOWN, SUIT }) => [[SUIT[0], '<path d="M42 11l8 34 8-34z" fill="#fffaf0"/><path d="M50 16l-7 -4v8zM50 16l7 -4v8z" fill="#2a120a"/><path d="M42 11L33 26l17 24 17-24-9-15-8 34z" fill="#0003"/><path d="M50 50v48M29 47l-2 36M71 47l2 36" stroke="#fff3" fill="none"/>'], [GOWN[0], '<path d="M36 55q14 6 28 0M40 62Q32 100 27 138M50 62v78M60 62Q68 100 73 138" stroke="#fff3" fill="none"/>']].map(([d, more], i) => { const s = document.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', '14 0 72 156'); s.innerHTML = `<path class="cloth" d="${d}"/>${more}`; return s; });

  /* ================= สวนซุ้มโค้ง: สะดึงปักหัวใจนับวัน ================= */
  make.sew = once('sew', () => {
    const box = box_('sew'), cv = $('canvas', box), B = beads(104), fl = drift(petal), hs = hearts(); let t0 = -99, cloth = null, num = null, key = '', rung = true;
    const linen = (w, r) => { const v = off(w * 2, w * 2), k = v.getContext('2d'); k.scale(2, 2); k.beginPath(); k.arc(w / 2, w / 2, r, 0, TAU); k.clip(); k.fillStyle = '#fbf7e8'; k.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 2.2) { k.fillStyle = `rgba(120,130,96,${.05 + R() * .07})`; k.fillRect(i, 0, 1, w); k.fillRect(0, i, w, 1); } const g = k.createRadialGradient(w * .42, w * .38, r * .2, w / 2, w / 2, r); g.addColorStop(0, '#fff6'); g.addColorStop(.75, '#0000'); g.addColorStop(1, '#3b4a3055'); k.fillStyle = g; k.fillRect(0, 0, w, w); return v; };
    // ตัวเลขปักแบบซาติน: ระบายตัวเลขก่อน แล้วขีดเส้นด้ายเฉียงถี่ ๆ ทับเฉพาะในตัวเลข
    const satin = (text, sub, w) => { const v = off(w * 2, w * 2), k = v.getContext('2d'); k.scale(2, 2); face(k, w * .235, text, w / 2, w * .455, '#1f5a3c', { w: 600, max: w * .42 }); face(k, w * .082, sub, w / 2, w * .60, '#1f5a3c', { w: 600, max: w * .4 }); k.globalCompositeOperation = 'source-atop'; for (let i = -w; i < w * 2; i += 2.6) { k.strokeStyle = i % 5.2 < 2.6 ? '#8fc09a66' : '#0d3a2355'; k.lineWidth = 1.1; k.beginPath(); k.moveTo(i, 0); k.lineTo(i + w * .4, w); k.stroke(); } return v; };
    const st = stage(cv, (c, w, h, q, t) => {
      const s = t / 1000 - t0, x = w / 2, y = h / 2 + h * .01, r = w * .455, n = days(), tx = n > 0 ? String(n) : '♥', sb = n > 0 ? W3('days_') : W3('today'), id = tx + sb + w; if (!cloth || cloth.w !== w) cloth = { w, v: linen(w, r) }; if (key !== id) { key = id; num = satin(tx, sb, w); }
      // ห่วงไม้สองชั้นกับน็อตด้านบน
      c.save(); c.shadowColor = '#0007'; c.shadowBlur = 22; c.shadowOffsetY = 12; c.beginPath(); c.arc(x, y, r * 1.045, 0, TAU); c.fillStyle = '#8a5f35'; c.fill(); c.restore(); c.drawImage(cloth.v, 0, y - w / 2, w, w);
      for (const [a, b, z] of [[1.045, '#6d4622', 11], [1.045, '#c99a62', 7], [1.055, '#efd0a0', 1.6], [1.012, '#5a381a88', 1.4]]) { c.beginPath(); c.arc(x, y, r * a, 0, TAU); c.strokeStyle = b; c.lineWidth = z; c.stroke(); } c.fillStyle = '#c9a35a'; c.beginPath(); c.roundRect(x - 12, y - r * 1.045 - 12, 24, 12, 3); c.fill(); c.fillStyle = '#f3dfa4'; c.fillRect(x - 9, y - r * 1.045 - 9, 18, 2.5);
      const S = r * .72, Y = y - r * .02, k = clamp(s / 3), N = Math.floor(k * B.length), P = p => [x + p.x * S, Y + p.y * S];
      for (let i = 0; i < N; i++) { const p = B[i], [X, Z] = P(p), a = p.a + .5, l = r * .040; for (const [o, col, z] of [[1.4, '#0d2a1a55', 3.4], [0, '#256a47', 3], [-.8, '#8cc29a', .9]]) { c.strokeStyle = col; c.lineWidth = z; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - Math.cos(a) * l, Z - Math.sin(a) * l + o); c.lineTo(X + Math.cos(a) * l, Z + Math.sin(a) * l + o); c.stroke(); } }
      // ใบไม้กับดอกขาวปักตามหลังเส้น
      for (let i = 4; i < N; i += 4) { const p = B[i], [X, Z] = P(p), g = back(clamp((N - i) / 9)), sgn = i % 8 ? 1 : -1; leaf(c, X, Z, p.a + Math.PI / 2 + (sgn > 0 ? Math.PI - .5 : .5) + Math.PI * (p.a * 0), r * .125 * g, i % 8 ? '#3f8a5c' : '#74a97f'); }
      for (const i of [0, 21, 40, 64, 83]) if (N > i + 5) { const [X, Z] = P(B[i]), g = back(clamp((N - i - 5) / 7)) * r * .072; for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i; c.fillStyle = '#e4e7d2'; c.beginPath(); c.arc(X + Math.cos(a) * g * .8, Z + Math.sin(a) * g * .8 + 1, g * .62, 0, TAU); c.fill(); c.fillStyle = '#fffef4'; c.beginPath(); c.arc(X + Math.cos(a) * g * .8, Z + Math.sin(a) * g * .8, g * .56, 0, TAU); c.fill(); } c.fillStyle = '#d9b04c'; c.beginPath(); c.arc(X, Z, g * .42, 0, TAU); c.fill(); }
      const m = clamp((s - 2.1) / 1.2); if (m > 0) { c.save(); c.beginPath(); c.rect(w * .18, 0, w * .64 * m, h); c.clip(); c.shadowColor = '#0d2a1a66'; c.shadowOffsetY = 1.5; c.shadowBlur = 1; c.drawImage(num, 0, y - w / 2 - r * .02, w, w); c.restore(); }
      if (k < 1) { const p = B[Math.min(N, B.length - 1)], [X, Z] = P(p), u = Math.sin(t / 55) * r * .035; c.strokeStyle = '#256a47'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X, Z); c.quadraticCurveTo(X + r * .30, Z + r * .28, X + r * .34, Z - r * .12 + u); c.stroke(); c.save(); c.translate(X, Z + u); c.rotate(.62); const g = c.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, '#8d949c'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#6d747c'); c.fillStyle = g; c.shadowColor = '#0006'; c.shadowBlur = 5; c.shadowOffsetY = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(3, -r * .12); c.lineTo(2.6, -r * .46); c.arc(0, -r * .46, 2.6, 0, Math.PI, true); c.lineTo(-3, -r * .12); c.fill(); c.restore(); }
      else if (!rung) { rung = true; Music.ping([69, 74, 78, 81]); fl.add(x, y, 22, 280, -90, w * .07); hs.add(x, y - r * .3, 6, w * .05); }
      fl.draw(c, q, h); hs.draw(c, q); return s < 3.6 || fl.P.length > 0;
    });
    const go = () => { if (calm) { t0 = -99; st.go(); return; } if (!rung) return; rung = false; t0 = performance.now() / 1000; Music.ping([62, 66]); st.go(); }; box.onclick = go; greet(box, go, 250); onLang.push(() => st.go()); document.fonts?.ready.then(() => { key = ''; st.go(); });
  });

  /* ---------- พิณรูปหัวใจ ---------- */
  make.harp = once('harp', () => {
    const box = box_('harp'), cv = $('canvas', box), rose = img('ivy/posy'), N = 11, NOTE = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86], A = Array.from({ length: N }, () => 0), F = [], VINE = beads(46), hs = hearts(); let prev = null, auto = [], next = 0;
    const geo = (w, h) => ({ x: w / 2, y: h * .455, s: Math.min(w * .43, h * .43) }), X = (i, g) => g.x + (i - (N - 1) / 2) * g.s * .148;
    // หาขอบบนและล่างของหัวใจที่ตำแหน่งสาย
    const ends = (() => { const Q = beads(400); return i => { const u = (i - (N - 1) / 2) * .148; let a = 9, b = -9; for (const p of Q) if (Math.abs(p.x - u) < .012) { a = Math.min(a, p.y); b = Math.max(b, p.y); } return [a, b]; }; })(), E = A.map((_, i) => ends(i));
    const pluck = i => { if (i < 0 || i >= N) return; A[i] = 1; Music.ping([NOTE[i]]); const w = cv.clientWidth, g = geo(w, cv.clientHeight); F.push({ x: X(i, g), y: g.y + (E[i][0] + (E[i][1] - E[i][0]) * (.25 + R() * .4)) * g.s, t: 0, p: R() * 6 }); if (F.length > 36) F.shift(); st.go(); };
    const st = stage(cv, (c, w, h, q, t) => {
      const g = geo(w, h); if (auto.length && t > next) { pluck(auto.shift()); next = t + 120; } const e = Math.max(...A); glow(c, g.x, g.y, g.s * 1.25, '214,226,190', .20 + .28 * e);
      A.forEach((a, i) => { A[i] = a * Math.exp(-q * 2.6); const x = X(i, g), y0 = g.y + E[i][0] * g.s, y1 = g.y + E[i][1] * g.s, d = a * g.s * .05 * Math.sin(t / 14 + i); for (const [o, col, z] of [[1.2, '#1f4a3733', 1.6], [0, a > .12 ? '#c79a3e' : '#b79a5c', 1.5]]) { c.strokeStyle = col; c.lineWidth = z; c.beginPath(); c.moveTo(x + o, y0); c.quadraticCurveTo(x + d * 2 + o, (y0 + y1) / 2, x + o, y1); c.stroke(); } if (a > .2) { c.globalAlpha = a * .35; c.strokeStyle = '#d9b764'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x - d * 2, (y0 + y1) / 2, x, y1); c.stroke(); c.globalAlpha = 1; } });
      c.lineJoin = c.lineCap = 'round'; c.save(); c.shadowColor = '#12301f55'; c.shadowBlur = 10; c.shadowOffsetY = 5; heartPath(c, g.x, g.y, g.s); c.closePath(); c.strokeStyle = '#7a5630'; c.lineWidth = g.s * .066; c.stroke(); c.restore(); c.strokeStyle = '#b98a54'; c.lineWidth = g.s * .040; heartPath(c, g.x, g.y - 1, g.s); c.closePath(); c.stroke(); c.strokeStyle = '#ecca94'; c.lineWidth = g.s * .010; heartPath(c, g.x - 1, g.y - 3, g.s); c.closePath(); c.stroke();
      VINE.forEach((p, i) => { if (i > 6 && i < 40 && i % 3 === 0 && i > 14 && i < 32) return; const s = i % 2 ? 1 : -1, z = g.s * (.15 + .05 * (i % 3)), sw = Math.sin(t / 900 + i) * .05; leaf(c, g.x + p.x * g.s, g.y + p.y * g.s, p.a + Math.PI / 2 + s * .75 + sw, z, i % 3 ? '#2f6a49' : '#6f9c74'); });
      const Z = g.s * 1.02; c.save(); c.shadowColor = '#12301f66'; c.shadowBlur = 10; c.shadowOffsetY = 6; pic(c, rose, g.x - Z / 2, g.y + g.s * .98 - Z * .62, Z, Z); c.restore();
      for (let i = F.length; i--;) { const f = F[i]; f.t += q; if (f.t > 1.9) { F.splice(i, 1); continue; } const s = g.s * .10 * (.7 + .3 * Math.sin(f.p)), x = f.x + Math.sin(f.t * 3 + f.p) * 12, y = f.y - f.t * h * .20; c.globalAlpha = Math.min(1, (1.9 - f.t) * 1.3); c.fillStyle = c.strokeStyle = f.p > 3 ? '#1f5a3c' : '#b98a3a'; c.lineWidth = s * .16; c.beginPath(); c.ellipse(x, y, s * .42, s * .30, -.35, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + s * .36, y - s * .1); c.lineTo(x + s * .36, y - s * 1.35); c.stroke(); c.globalAlpha = 1; }
      hs.draw(c, q);
    });
    const hit = (a, b) => { const g = geo(cv.clientWidth, cv.clientHeight); for (let i = 0; i < N; i++) { const x = X(i, g); if (a === b ? Math.abs(a - x) < g.s * .074 : (a - x) * (b - x) <= 0) pluck(i); } };
    box.onpointerdown = e => { auto = []; const p = at(cv, e); prev = p[0]; hit(prev, prev); }; box.onpointermove = e => { if (prev === null) return; const p = at(cv, e); if (Math.abs(p[0] - prev) > 2) { hit(prev + Math.sign(p[0] - prev) * .5, p[0]); prev = p[0]; } }; box.onpointerup = box.onpointercancel = box.onpointerleave = () => { prev = null; };
    const intro = () => { auto = [0, 2, 4, 5, 7, 8, 9, 10, 8, 7, 5]; next = 0; const w = cv.clientWidth; hs.add(w / 2, cv.clientHeight * .4, 5, w * .045); st.go(); }; box.onclick = e => { if (!e.detail) intro(); }; greet(box, intro, 400); rose.onload = () => st.go();
  });

  /* ================= มุกกุหลาบ: ร้อยมุกเป็นหัวใจ ================= */
  make.string = once('string', () => {
    const box = box_('string'), cv = $('canvas', box), ball = img('pearl/ball'), N = 40, B = beads(N).map((b, i) => ({ ...b, px: 0, py: -9, vx: 0, vy: 0, i })), fl = drift(petal), hs = hearts(); let t0 = -99, rung = true;
    const st = stage(cv, (c, w, h, q, t) => {
      const s = t / 1000 - t0, x = w / 2, y = h * .47, S = w * .40, r = w * .036, Z = 62, D = 11; let far = 0; const n = days(), a = clamp((s - 1.7) / .7);
      c.globalAlpha = a; face(c, w * .24, n > 0 ? String(n) : '♥', x, y + S * .05, '#6f4346', { w: 600, max: w * .42 }); face(c, w * .075, n > 0 ? W3('days_') : W3('today'), x, y + S * .37, '#8a5a5c', { w: 600, max: w * .4 }); c.globalAlpha = 1;
      // เส้นด้ายจาง ๆ บอกแนวที่มุกจะมาเรียง
      heartPath(c, x, y, S); c.closePath(); c.strokeStyle = '#c99d94'; c.lineWidth = 1.2; c.stroke();
      for (const b of B) { const T = b.i * .034, X = b.x * S, Y = b.y * S; if (calm) { b.px = X; b.py = Y; } else if (s > T) { b.vx += ((X - b.px) * Z - b.vx * D) * q; b.vy += ((Y - b.py) * Z - b.vy * D) * q; b.px += b.vx * q; b.py += b.vy * q; } far = Math.max(far, Math.abs(X - b.px) + Math.abs(Y - b.py)); const k = b.i ? 1 : 1.5; c.save(); c.shadowColor = '#5c2f3366'; c.shadowBlur = r * .6; c.shadowOffsetY = r * .45; pic(c, ball, x + b.px - r * k, y + b.py - r * k, r * 2 * k, r * 2 * k); c.restore(); }
      const g = Math.floor(t / 260) % N, b = B[g], f = Math.sin(t % 260 / 260 * Math.PI); if (far < 4) glow(c, x + b.px - r * .3, y + b.py - r * .3, r * 1.3, '255,250,240', .9 * f);
      if (s > 1.9 && far < 6 && !rung) { rung = true; Music.ping([76, 81, 85, 88]); hs.add(x, y - S * .2, 7, w * .05); fl.add(x, y, 18, 260, -80, w * .07); } fl.draw(c, q, h); hs.draw(c, q);
    });
    const go = () => { if (calm || !rung) return; rung = false; t0 = performance.now() / 1000; const w = cv.clientWidth, h = cv.clientHeight; for (const b of B) { b.px = (R() - .5) * w * .9; b.py = -h * (.62 + R() * .5); b.vx = b.vy = 0; } for (let i = 0; i < 9; i++) setTimeout(() => Music.ping([76 + [0, 4, 7, 12][i % 4]]), 120 + i * 150); st.go(); };
    if (!calm) for (const b of B) b.py = -9999; box.onclick = go; greet(box, go, 200); onLang.push(() => st.go()); ball.onload = () => st.go();
  });

  /* ---------- หอยมุกเปิดฝา ---------- */
  make.shell = once('shell', () => {
    const box = box_('shell'), cv = $('canvas', box), ball = img('pearl/ball'), inn = img('pearl/shell-in'), ext = img('pearl/shell-out'), fl = drift(petal), hs = hearts(), BB = []; let k = 0, goal = 0, v = 0, sung = false;
    const st = stage(cv, (c, w, h, q, t) => {
      if (!inn.naturalWidth || !ext.naturalWidth) return; v += ((goal - k) * 34 - v * 7.5) * q; k = calm ? 1 : k + v * q; const W = w * .84, H = W * inn.naturalHeight / inn.naturalWidth, x = w / 2, base_ = h * .70, o = clamp(k), ang = Math.cos(k * 2.0);
      const g = c.createRadialGradient(x, base_, 0, x, base_, W * .5); g.addColorStop(0, '#5c2f3355'); g.addColorStop(1, '#5c2f3300'); c.save(); c.translate(0, base_ * .84 + H * .26 * o); c.scale(1, .16); c.fillStyle = g; c.fillRect(0, base_ - W, w, W * 2); c.restore();
      glow(c, x, base_ - H * .45, W * .72, '255,244,232', .75 * o);
      // ฝาหลังตั้งอยู่ ฝาหน้าพับลงมาหาคนดูรอบขั้วด้านล่าง
      c.drawImage(inn, x - W / 2, base_ - H, W, H);
      const pr = W * .165, py = base_ - H * .22 + (1 - o) * H * .02, pearl = () => { c.save(); c.shadowColor = '#6b3b3a88'; c.shadowBlur = 16; c.shadowOffsetY = 9; pic(c, ball, x - pr, py - pr, pr * 2, pr * 2); c.restore(); glow(c, x - pr * .25, py - pr * .3, pr * 1.9, '255,250,242', (.35 + .15 * Math.sin(t / 700)) * o); c.globalAlpha = clamp((k - .6) / .3); face(c, pr * .62, `${mono('name1')} ♥ ${mono('name2')}`, x, py + pr * .06, '#7c4a48', { w: 600, max: pr * 1.6 }); c.globalAlpha = 1; };
      if (ang >= 0) pearl();
      c.save(); c.translate(x, base_ - H * .03); c.shadowColor = '#5c2f3355'; c.shadowBlur = 14; c.shadowOffsetY = 8; if (ang >= 0) { c.scale(1, Math.max(.02, ang)); c.drawImage(ext, -W / 2, -H * .97, W, H); } else { c.scale(1, -Math.min(.46, -ang * 1.1)); c.drawImage(inn, -W / 2, -H * .97, W, H); } c.restore();
      // เปิดเลยแนวตั้งแล้ว มุกวางอยู่บนฝาหน้า ต้องวาดทีหลัง
      if (ang < 0) pearl();
      if (o > .5 && R() < q * 9) BB.push({ x: x + (R() - .5) * W * .7, y: base_ - H * .3, r: 2 + R() * 5, t: 0 }); for (let i = BB.length; i--;) { const b = BB[i]; b.t += q; if (b.t > 2.2) { BB.splice(i, 1); continue; } c.globalAlpha = .8 * Math.min(1, (2.2 - b.t)); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.arc(b.x + Math.sin(b.t * 4 + b.r) * 5, b.y - b.t * h * .24, b.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      if (k > .8 && goal && !sung) { sung = true; Music.ping([69, 76, 81, 88]); fl.add(x, py, 24, 300, -120, w * .075); hs.add(x, py - pr, 7, w * .05); } fl.draw(c, q, h); hs.draw(c, q); return goal > 0 || Math.abs(v) > .01 || k > .01 || fl.P.length > 0;
    });
    const flip = g => { if (calm) return; goal = g; if (!g) sung = false; Music.ping([g ? 64 : 57]); st.go(); }; box.onclick = () => flip(goal ? 0 : 1); greet(box, () => flip(1), 500); for (const i of [inn, ext, ball]) i.onload = () => st.go(); onLang.push(() => st.go());
  });

  /* ================= ใบไม้ร่วง: ใบไม้เรียงเป็นจำนวนวัน ================= */
  make.leafnum = once('leafnum', () => {
    const box = box_('leafnum'), cv = $('canvas', box), im = img('autumn/leaves'); let L = [], S = null, key = '', gust = -99, seen = false;
    const plan = (w, h) => { // อ่านรูปตัวเลขเป็นจุด แล้วให้ใบไม้หนึ่งใบต่อหนึ่งจุด
      const n = days(), text = n > 0 ? String(n) : '♥', v = off(240, 130), k = v.getContext('2d', { willReadFrequently: true }); face(k, 150, text, 120, 70, '#000', { w: 600, max: 226 }); const D = k.getImageData(0, 0, 240, 130).data, P = [], g = text.length > 2 ? 7.4 : 8.6, rnd = seeded(91); for (let y = 3; y < 130; y += g) for (let x = 3 + (Math.round(y / g) & 1 ? g / 2 : 0); x < 240; x += g) if (D[(Math.round(y) * 240 + Math.round(x)) * 4 + 3] > 120) P.push([(x - 120) / 240, (y - 66) / 240]);
      L = P.map(([x, y], i) => { const o = L[i]; return { hx: x, hy: y, a: rnd() * TAU, r: rnd(), k: [0, 0, 1, 2, 5, 5, 2, 0][Math.floor(rnd() * 8)], s: .058 + rnd() * .022, x: o?.x ?? (R() - .5) * 1.6, y: o?.y ?? -1 - R(), vx: 0, vy: 0, t: 0 }; }); };
    const st = stage(cv, (c, w, h, q, t) => {
      if (!im.naturalWidth) return; S ??= sprites(im, 72); const id = days() + '|' + w; if (key !== id) { key = id; plan(w, h); if (calm) for (const p of L) p.x = p.hx, p.y = p.hy; } const s = t / 1000 - gust, X = w / 2, Y = h * .43; let mv = 0;
      face(c, w * .082, days() > 0 ? W3('days_') : W3('today'), X, h * .87, '#7c3a22', { w: 600 });
      for (const p of L) { if (!calm && seen) { const u = s - p.r * .5 - (p.hx + .5) * .35; if (u > 0 && u < 1.0) { p.vx += (2.6 + p.r * 2.4) * q; p.vy += (-2.2 * p.r - .8 + Math.sin(u * 7 + p.r * 9) * 4.5) * q; p.t += (5 + p.r * 5) * q; } else if (s > 1.0) { if (p.x > .9) { p.x = -.75 - R() * .3; p.y = -.5 + R() * .5; p.vx = 1; p.vy = 0; } p.vx += ((p.hx - p.x) * 26 - p.vx * 6.4) * q; p.vy += ((p.hy - p.y) * 26 - p.vy * 6.4) * q; p.t *= Math.exp(-q * 2.2); } p.x += p.vx * q; p.y += p.vy * q; } mv = Math.max(mv, Math.abs(p.vx) + Math.abs(p.vy)); const z = p.s * w * 1.2, wob = Math.sin(t / 900 + p.r * 20) * .07; c.save(); c.translate(X + p.x * w, Y + p.y * w); c.rotate(p.a + p.t + wob); c.scale(1, .45 + .55 * Math.abs(Math.cos(p.t * .8))); c.drawImage(S[p.k], -z / 2, -z / 2, z, z); c.restore(); }
    });
    const go = () => { if (calm || performance.now() / 1000 - gust < 2.4) return; if (!seen) { seen = true; gust = -50; setTimeout(() => Music.ping([69, 73, 76, 81]), 900); } else { gust = performance.now() / 1000; Music.ping([57, 64, 69]); setTimeout(() => Music.ping([73, 76, 81]), 1900); } st.go(); }; box.onclick = go; greet(box, go, 200); im.onload = () => st.go(); onLang.push(() => st.go());
  });

  /* ---------- สลักชื่อบนแว่นไม้ ---------- */
  make.carve = once('carve', () => {
    const box = box_('carve'), cv = $('canvas', box), fl = drift(petal), B = beads(160), CH = []; let t0 = -99, wood = null, rung = true;
    const slab = w => { const v = off(w * 2, w * 2), k = v.getContext('2d'), rnd = seeded(77), r = w * .45, N = Array.from({ length: 9 }, () => [rnd() * 6.3, rnd()]), wob = (a, z) => N.reduce((s, [p, m], i) => s + m * Math.sin(a * (i + 2) + p) / (i + 2), 0) * z; k.scale(2, 2); k.translate(w / 2, w / 2);
      const ringPath = (R_, z) => { k.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, q = R_ + wob(a, z); k.lineTo(Math.cos(a) * q, Math.sin(a) * q * .97); } k.closePath(); };
      k.save(); k.shadowColor = '#2a120a88'; k.shadowBlur = 40; k.shadowOffsetY = 22; ringPath(r, r * .035); k.fillStyle = '#4a2a17'; k.fill(); k.restore(); for (let i = 0; i < 260; i++) { const a = rnd() * TAU, q = r * (.955 + rnd() * .05) + wob(a, r * .035); k.fillStyle = ['#2e180c', '#6b4327', '#8a5c38', '#3b2010'][i % 4]; k.beginPath(); k.ellipse(Math.cos(a) * q, Math.sin(a) * q * .97, 2 + rnd() * 5, 1.4 + rnd() * 2.4, a + 1.57, 0, TAU); k.fill(); }
      ringPath(r * .925, r * .034); const g = k.createRadialGradient(-r * .1, -r * .12, 0, 0, 0, r); g.addColorStop(0, '#e9c08c'); g.addColorStop(.55, '#dcab72'); g.addColorStop(.92, '#c48e55'); g.addColorStop(1, '#efd3a6'); k.fillStyle = g; k.fill(); k.save(); k.clip(); for (let i = 1; i < 46; i++) { const u = (i / 46) ** .86; ringPath(r * .92 * u, r * .034 * u + 1.4); k.strokeStyle = `rgba(120,70,32,${.10 + rnd() * .26})`; k.lineWidth = .6 + rnd() * 1.5; k.stroke(); } for (const [a, l] of [[.5, .82], [2.5, .5], [4.1, .66]]) { k.strokeStyle = '#6b3d1c99'; k.lineWidth = 1.6; k.beginPath(); k.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); k.quadraticCurveTo(Math.cos(a + .06) * r * .6, Math.sin(a + .06) * r * .6, Math.cos(a) * r * (1 - l * .6), Math.sin(a) * r * (1 - l * .6)); k.stroke(); } for (let i = 0; i < 900; i++) { const a = rnd() * TAU, q = r * .9 * Math.sqrt(rnd()); k.fillStyle = `rgba(90,50,20,${rnd() * .18})`; k.fillRect(Math.cos(a) * q, Math.sin(a) * q, 1 + rnd() * 2, .8); } k.restore(); return v; };
    // ร่องสลัก: ขอบล่างรับแสง ขอบบนมืด ตัวร่องไหม้เข้ม
    const groove = (c, f) => { c.save(); c.translate(0, 1.8); f('#fbe3bd'); c.restore(); c.save(); c.translate(0, -1.2); f('#2a1207'); c.restore(); f('#5c2d14'); };
    const st = stage(cv, (c, w, h, q, t) => {
      if (!wood || wood.w !== w) wood = { w, v: slab(w) }; const s = calm ? 99 : t / 1000 - t0, x = w / 2, y = h / 2; c.drawImage(wood.v, 0, y - w / 2, w, w); const S = w * .27, Y = y - w * .005, k = clamp(s / 2.3), n = Math.floor(k * 160), m = clamp((s - 2.2) / 1.5); let tip = null;
      if (n > 1) { groove(c, col => { c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.lineWidth = w * .017; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(x + B[i].x * S, Y + B[i].y * S); if (k === 1) c.closePath(); c.stroke(); }); if (k < 1) tip = [x + B[n].x * S, Y + B[n].y * S]; }
      if (m > 0) { const a = `${mono('name1')} & ${mono('name2')}`, W = w * .36; c.save(); c.beginPath(); c.rect(x - W / 2 - 4, Y - S, (W + 8) * m, S * 2); c.clip(); groove(c, col => face(c, w * .125, a, x, Y - S * .06, col, { w: 600, max: W })); c.restore(); const yr = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Bangkok', year: 'numeric' }).formatToParts(new Date(CONFIG.date)).find(p => p.type === 'year')?.value || ''; c.globalAlpha = clamp((s - 3.4) / .4); groove(c, col => face(c, w * .06, yr, x, y + w * .335, col, { w: 600 })); c.globalAlpha = 1; if (m < 1) tip = [x - W / 2 + W * m, Y - S * .06 + Math.sin(t / 45) * w * .035]; }
      if (tip) { if (R() < q * 40) CH.push({ x: tip[0], y: tip[1], vx: (R() - .3) * 130, vy: -60 - R() * 120, t: 0, a: R() * 6, s: w * (.012 + R() * .018) }); c.save(); c.translate(...tip); c.rotate(.7 + Math.sin(t / 60) * .05); c.shadowColor = '#2a120a77'; c.shadowBlur = 8; c.shadowOffsetY = 6; const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#8b9198'); g.addColorStop(.5, '#f5f7f9'); g.addColorStop(1, '#757b82'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * .016, -w * .05); c.lineTo(w * .014, -w * .13); c.lineTo(-w * .014, -w * .13); c.lineTo(-w * .016, -w * .05); c.fill(); const b = c.createLinearGradient(-w * .03, 0, w * .03, 0); b.addColorStop(0, '#5a2412'); b.addColorStop(.4, '#c8683c'); b.addColorStop(1, '#4a1c0d'); c.fillStyle = b; c.beginPath(); c.roundRect(-w * .026, -w * .33, w * .052, w * .21, w * .022); c.fill(); c.fillStyle = '#d9b06a'; c.fillRect(-w * .022, -w * .145, w * .044, w * .02); c.restore(); }
      for (let i = CH.length; i--;) { const p = CH[i]; p.t += q; if (p.t > 1.1) { CH.splice(i, 1); continue; } p.vy += 460 * q; p.x += p.vx * q; p.y += p.vy * q; p.a += q * 7; c.save(); c.globalAlpha = Math.min(1, (1.1 - p.t) * 3); c.translate(p.x, p.y); c.rotate(p.a); c.strokeStyle = '#f0cf9c'; c.lineWidth = p.s * .5; c.beginPath(); c.arc(0, 0, p.s, .3, 4.4); c.stroke(); c.restore(); }
      if (s > 3.8 && !rung) { rung = true; Music.ping([69, 73, 76, 81]); fl.add(x, y, 26, 320, -120, w * .09); } fl.draw(c, q, h); return s < 4.2 || fl.P.length > 0 || CH.length > 0;
    });
    const go = () => { if (calm || !rung) return; rung = false; t0 = performance.now() / 1000; Music.ping([57, 61]); st.go(); }; box.onclick = go; greet(box, go, 250); onLang.push(() => st.go()); document.fonts?.ready.then(() => st.go());
  });

  /* ================= ฉากขอบคุณ ================= */
  // หัวใจกระดาษตัดซ้อนชั้น ชื่อแขกอยู่บนหัวใจสีงาช้าง ด้ายเย็บรอบ
  fin.ivy = () => { const fl = drift(petal), hs = hearts(), rose = img('ivy/posy'), B = beads(90); let shot = false; return (c, w, h, s, t, q, { label, WD }) => {
    const Z = Math.min(WD * .46, w * .47, h * .23), X = w / 2, Y = Math.min(h * .62, h - Z * 1.05 - 120); for (const [i, k, col] of [[0, 1.42, '#1d4a33'], [1, 1.27, '#3f7656'], [2, 1.13, '#9dba99'], [3, 1, '#fffdf2']]) { const e = back(clamp((s - i * .16) / .8)); if (e <= 0) continue; c.save(); c.shadowColor = '#0009'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.fillStyle = col; heartPath(c, X, Y + (k - 1) * Z * -.06, Z * k * e); c.fill(); c.shadowColor = '#0000'; if (i < 3) for (let j = 0; j < 90; j += 3) { const p = B[j]; leaf(c, X + p.x * Z * k * e, Y + p.y * Z * k * e, p.a + Math.PI / 2 + (j % 2 ? .6 : -.6) + Math.sin(s + j) * .04, Z * .17 * e, col); } c.restore(); }
    const n = Math.floor(clamp((s - .9) / 1.4) * 90); c.strokeStyle = '#256a47'; c.lineWidth = 2.6; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = B[i]; c.beginPath(); c.moveTo(X + p.x * Z * .87, Y + p.y * Z * .87); c.lineTo(X + p.x * Z * .87 + Math.cos(p.a) * Z * .032, Y + p.y * Z * .87 + Math.sin(p.a) * Z * .032); c.stroke(); }
    c.globalAlpha = clamp((s - 1.1) / .7); write(c, label, X, Y - Z * .10, Z * .30, Z * 1.42, '#1f4a37'); c.globalAlpha = 1; const r = back(clamp((s - 1.5) / .7)) * Z * .95; if (r > 0) { c.save(); c.shadowColor = '#0007'; c.shadowBlur = 12; pic(c, rose, X - r / 2, Y + Z * .98 - r * .55, r, r); c.restore(); }
    if (s > 1.5 && !shot) { shot = true; fl.add(X, Y, 46, 430, -200, WD * .06); hs.add(X, Y - Z, 9, WD * .05); Music.ping([62, 69, 74, 78, 81]); } if (R() < q * 6) fl.rain(w, 24); fl.draw(c, q, h, 60); hs.draw(c, q); c.globalAlpha = 1;
  }; };
  // โน้ตชื่อแขก มุกวิ่งมาล้อมกรอบทีละเม็ด แล้วมุกโปรย
  fin.pearl = () => { const ball = img('pearl/ball'), co = img('pearl/corner'), fl = drift(petal), hs = hearts(), D = []; let shot = false; return (c, w, h, s, t, q, { label, WD }) => {
    const W = Math.min(WD * .80, w * .84), H = W * .50, X = w / 2, Y = Math.min(h * .63, h - H / 2 - 175), k = back(clamp(s / .8)), r = W * .026, n = 2 * Math.round((W + H * .57) / (r * 2.05) * 1), N = Math.max(40, Math.round((Math.PI * (W / 2 + H / 2) * 1.02) / (r * 2.02)));
    for (const g of [-1, 1]) { const e = out(clamp((s - .5) / .9)); if (e && co.naturalWidth) { c.save(); c.globalAlpha = e; c.translate(X + g * W * .43, Y - g * H * .42); c.rotate(g < 0 ? Math.PI / 2 : -Math.PI / 2); c.shadowColor = '#0006'; c.shadowBlur = 12; const z = W * .52 * (.8 + .2 * e); c.drawImage(co, -z / 2, -z / 2, z, z * co.naturalHeight / co.naturalWidth); c.restore(); } }
    c.save(); c.translate(X, Y); c.scale(k, k); c.shadowColor = '#3c1d2088'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#fdf6ea'; c.beginPath(); c.ellipse(0, 0, W / 2, H / 2, 0, 0, TAU); c.fill(); c.shadowColor = '#0000'; c.strokeStyle = '#d9b3a6'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, W * .455, H * .42, 0, 0, TAU); c.stroke(); c.globalAlpha = clamp((s - .7) / .6); write(c, label, 0, 0, H * .30, W * .74, '#6f4346'); c.restore();
    for (let i = 0; i < N; i++) { const u = clamp((s - .7 - i / N * 1.3) / .55); if (!u) continue; const a = i / N * TAU - Math.PI / 2, e = back(u), px = X + Math.cos(a) * W / 2 * (1 + (1 - e) * .9), py = Y + Math.sin(a) * H / 2 * (1 + (1 - e) * .9) - (1 - e) * 120; c.globalAlpha = Math.min(1, u * 3); pic(c, ball, px - r, py - r, r * 2, r * 2); } c.globalAlpha = 1;
    if (s > 2.1 && !shot) { shot = true; fl.add(X, Y, 44, 420, -200, WD * .06); hs.add(X, Y - H * .5, 9, WD * .05); Music.ping([64, 71, 76, 80, 83]); } if (s > 1.6 && R() < q * 5 && D.length < 26) D.push({ x: R() * w, y: -20, v: 40, r: 4 + R() * 7 }); for (let i = D.length; i--;) { const p = D[i]; p.v += 420 * q; p.y += p.v * q; if (p.y > h - 14 - p.r && p.v > 0) { p.y = h - 14 - p.r; p.v *= -.5; if (Math.abs(p.v) < 60) { D.splice(i, 1); continue; } } pic(c, ball, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } if (R() < q * 4) fl.rain(w, 24); fl.draw(c, q, h, 60); hs.draw(c, q); c.globalAlpha = 1;
  }; };
  // ใบไม้ปลิวเข้ามาล้อมเป็นพวงรอบชื่อแขก
  fin.autumn = () => { const im = img('autumn/leaves'), fl = drift(petal), rnd = seeded(33), L = Array.from({ length: 84 }, (_, i) => ({ a: i / 84 * TAU + rnd() * .1, d: 1 + (rnd() - .5) * .22, r: rnd(), k: Math.floor(rnd() * 6), t: rnd() * TAU, s: .17 + rnd() * .10, fx: rnd() * 2 - .5, fy: rnd() < .5 ? -.2 : 1.2 })); let S = null, shot = false; return (c, w, h, s, t, q, { label, WD }) => {
    if (im.naturalWidth) S ??= sprites(im, 96); const Q = Math.min(WD * .37, w * .37, h * .205), X = w / 2, Y = Math.min(h * .62, h - Q * 1.25 - 120), k = back(clamp((s - .2) / .8)); c.save(); c.shadowColor = '#0008'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#f7ede0'; c.beginPath(); c.arc(X, Y, Math.max(0, Q * k), 0, TAU); c.fill(); c.restore(); c.globalAlpha = clamp((s - 1) / .7); write(c, label, X, Y, Q * .40, Q * 1.55, '#6b2c17'); c.globalAlpha = 1;
    if (S) for (const p of L) { const u = ease(clamp((s - .2 - p.r * .9) / 1.2)), a = p.a + (1 - u) * 3.2 + Math.sin(s * .7 + p.r * 9) * .012, d = Q * p.d * 1.04, x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d, X0 = p.fx * w, Y0 = p.fy * h, z = p.s * Q * 2 * 1.1; if (!u) continue; c.save(); c.translate(X0 + (x - X0) * u, Y0 + (y - Y0) * u); c.rotate(p.t + (1 - u) * 9 + Math.sin(s * 1.4 + p.r * 20) * .06); c.drawImage(S[p.k], -z / 2, -z / 2, z, z); c.restore(); }
    if (s > 2.1 && !shot) { shot = true; fl.add(X, Y, 50, 440, -200, WD * .075); Music.ping([57, 64, 69, 73, 76]); } if (R() < q * 7) fl.rain(w, 32); fl.draw(c, q, h, 45); c.globalAlpha = 1;
  }; };
}
