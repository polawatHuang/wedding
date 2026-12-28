/* ลูกเล่นของสามธีม: ประตูสู่ฟ้า (sky) วิลล่าหลังม่าน (villa) วังทองยามเย็น (palace)
   แต่ละธีมมีของนับถอยหลังหนึ่งชิ้น ของตอบรับหนึ่งชิ้น และฉากขอบคุณหนึ่งฉาก ไม่ซ้ำกัน */
{
  const own = ['envelope', 'petals', 'palms', 'frame-top', 'frame-bottom', 'wisteria', 'gift-back', 'gift-front', 'spray', 'table', 'barn', 'couple'];
  Object.assign(THEMES, {
    sky: { film: 8, fps: 15, couple: { n: 51, cols: 8, fps: 10.5 }, own, parts: ['clouds', 'dove'] },
    villa: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 8, loop: true }, own, parts: ['raceme', 'swans'] },
    palace: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 7, loop: true }, own, parts: ['chandelier', 'fireworks'] }
  });
  const say = { th: {
    clouds: 'ใช้นิ้วปัดเมฆ', dove: 'แตะนกพิราบ', raceme: 'แตะช่อวิสทีเรีย', swans: 'แตะหงส์', chandelier: 'ลากนิ้วจุดเทียน', fireworks: 'แตะท้องฟ้าเพื่อจุดพลุ',
    tap: { sky: 'แตะโบว์เพื่อเปิด', villa: 'แตะป้ายเพื่อเปิด', palace: 'แตะตราครั่งเพื่อเปิด' },
    left: { sky: n => n > 0 ? `อีก ${n} วัน ฟ้าจะเปิดเต็มที่ ลองปัดเมฆดู` : 'วันนี้ฟ้าเปิดเต็มที่', villa: n => n > 0 ? `อีก ${n} วัน วิสทีเรียจะบานทั้งช่อ` : 'วันนี้วิสทีเรียบานทั้งช่อ', palace: n => n > 0 ? `อีก ${n} วัน เทียนจะสว่างครบทุกเล่ม` : 'คืนนี้เทียนสว่างครบทุกเล่ม' }
  }, en: {
    clouds: 'Sweep the clouds away', dove: 'Touch the dove', raceme: 'Touch the wisteria', swans: 'Touch the swans', chandelier: 'Drag to light the candles', fireworks: 'Tap the sky for fireworks',
    tap: { sky: 'Tap the bow to open', villa: 'Tap the label to open', palace: 'Tap the seal to open' },
    left: { sky: n => n > 0 ? `${n} days until clear skies. Try sweeping the clouds` : 'Clear skies today', villa: n => n > 0 ? `${n} days until the wisteria is in full bloom` : 'The wisteria is in full bloom', palace: n => n > 0 ? `${n} days until every candle is lit` : 'Every candle is lit tonight' }
  } };
  for (const l of ['th', 'en']) { const { left, tap, ...rest } = say[l]; Object.assign(WORDS[l], rest); Object.assign(WORDS[l].left, left); Object.assign(WORDS[l].tap, tap); }

  const { stage, near, once, img, clamp, ease, TAU, make, fin } = Theme.kit, R = Math.random, box_ = id => $('#' + id);
  /** เล่นเองครั้งแรกที่เลื่อนมาถึง แขกจะได้รู้ว่าแตะได้ */
  const greet = (box, f, ms = 600) => { let did = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !did) { did = true; if (!calm) setTimeout(f, ms); } else if (!e.isIntersecting) did = false; }, { threshold: .5 }).observe(box); };
  const at = (cv, e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  // ภาพยังมาไม่ครบก็ข้ามไปก่อน ห้ามวาดภาพที่ยังไม่พร้อม
  const pic = (c, im, x, y, w, h) => { if (im.naturalWidth) c.drawImage(im, x, y, w, h); };
  const glow = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  /** ลำแสงขอบฟุ้ง วาดครั้งเดียวแล้วใช้ซ้ำทุกเส้น */
  const beam = once('beam', () => { const v = document.createElement('canvas'), W = v.width = 256, H = v.height = 88, k = v.getContext('2d'), d = k.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, q = (y / H * 2 - 1) / (.16 + .80 * u), i = (y * W + x) * 4; d.data[i] = 255; d.data[i + 1] = 240; d.data[i + 2] = 196; d.data[i + 3] = 255 * Math.exp(-q * q * 3.2) * (1 - u) ** 1.3 * (1 - Math.abs(y / H * 2 - 1) ** 4); } k.putImageData(d, 0, 0); return v; });
  const heartAt = a => [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17];
  const write = (c, text, x, y, size, max, fill, line) => { let fs = size; const f = () => { c.font = `600 ${fs}px ${Theme.type()}`; }; f(); const w = c.measureText(text).width; if (w > max) { fs *= max / w; f(); } c.textAlign = 'center'; c.textBaseline = 'middle'; if (line) { c.lineWidth = fs * .22; c.lineJoin = 'round'; c.strokeStyle = line; c.strokeText(text, x, y); } c.fillStyle = fill; c.fillText(text, x, y); c.textBaseline = 'alphabetic'; };
  /** กลีบหรือขนนกโปรย ใช้แผ่นภาพเดียวกับหน้าแรก */
  function flakes(n, spread = 1) {
    const P = []; return { P, add(x, y, k = 1) { P.push({ x, y, t: 0, l: 4 + R() * 3, vx: (R() - .5) * 40 * spread, vy: 26 + R() * 34, i: Math.floor(R() * 6), s: (11 + R() * 13) * k, a: R() * 6, va: R() * 2 - 1, p: R() * 6 }); },
      draw(c, q, h) { const u = petal.naturalHeight; for (let i = P.length; i--;) { const p = P[i]; p.t += q; p.y += p.vy * q; p.x += (p.vx + Math.sin(p.t * 1.7 + p.p) * 26) * q; p.a += p.va * q; if (p.t > p.l || p.y > h + 20) { P.splice(i, 1); continue; } if (!u) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .4 + .6 * Math.abs(Math.cos(p.t * 1.5 + p.p))); c.globalAlpha = Math.min(1, (p.l - p.t) * 1.4); c.drawImage(petal, p.i * u, 0, u, u, -p.s / 2, -p.s / 2, p.s, p.s); c.restore(); } } };
  }

  /* ---------- ประตูสู่ฟ้า: ปัดเมฆหาดวงอาทิตย์ ---------- */
  const bird = once('bird', () => img('sky/dove'));
  function fly(c, x, y, s, t, { flip = false, tilt = 0, a = 1, slow = 1 } = {}) {
    const im = bird(), w = im.naturalWidth / 8; if (!w) return; const f = calm ? 1 : Math.floor(t / (62 * slow)) % 8; c.save(); c.translate(x, y); c.rotate(tilt); if (flip) c.scale(-1, 1); c.globalAlpha = a; c.drawImage(im, f * w, 0, w, im.naturalHeight, -s / 2, -s / 2, s, s); c.restore();
  }
  make.clouds = once('clouds', () => {
    const box = box_('clouds'), cv = $('canvas', box), S = [0, 1, 2, 3].map(i => img('sky/cloud' + i)); bird(); const ray = beam(); let sun = 0, ptr = null, away = 0, flock = -9;
    // เมฆวางเป็นชั้นรอบดวงอาทิตย์ ยิ่งใกล้วันงานบ้านของเมฆยิ่งขยับออกห่าง
    const C = Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / 17); return { hx: Math.cos(a) * r * .40, hy: Math.sin(a) * r * .30, x: 0, y: 0, vx: 0, vy: 0, s: .46 + R() * .2, i: i % 4, p: R() * 6, f: R() < .5 ? -1 : 1 }; }).sort((a, b) => a.hy - b.hy);
    const st = stage(cv, (c, w, h, q, t) => {
      const open = Math.max(near() * .9, t < away ? 1 : 0), cx = w / 2, cy = h * .47; let cover = 0;
      for (const o of C) { const d = Math.hypot(o.hx + o.x, (o.hy + o.y) * 1.2); cover += Math.max(0, 1 - d / .34); } sun += (clamp(1.12 - cover / 5.2) - sun) * (calm ? 1 : 1 - Math.exp(-q * 3));
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#6ea3dd'); sky.addColorStop(.55, '#a9cdf0'); sky.addColorStop(1, '#fbe1cb'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      // รุ้งขึ้นเมื่อฟ้าเปิด
      const rb = clamp((sun - .5) * 2); if (rb > 0) { c.lineWidth = w * .016; ['255,150,150', '255,196,130', '255,236,150', '170,226,170', '150,196,250', '190,164,240'].forEach((k, i) => { c.beginPath(); c.arc(cx, h * .98, w * (.47 - i * .015), Math.PI, TAU); c.strokeStyle = `rgba(${k},${.34 * rb})`; c.stroke(); }); }
      c.save(); c.translate(cx, cy); c.rotate(t / 16000); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.globalAlpha = sun * (.34 + .16 * Math.sin(t / 900 + i * 2.3)); const L = w * (.44 + .10 * (i % 3)); c.drawImage(ray, 0, -L * .17, L, L * .34); } c.restore();
      glow(c, cx, cy, w * .46, '255,238,186', .40 + .60 * sun); glow(c, cx, cy, w * .17, '255,255,246', .9); glow(c, cx, cy, w * .11, '255,255,250', 1);
      const b = (t - flock) / 5200; if (b < 1) for (let i = 0; i < 5; i++) { const k = b * 1.3 - i * .06; if (k > 0 && k < 1.1) fly(c, w * (-.15 + 1.3 * k), h * (.62 - .42 * k + .05 * Math.sin(k * 9 + i) + (i % 2 ? .05 : -.03) * i), w * (.17 - .014 * i), t + i * 130, { tilt: -.2 }); }
      for (const o of C) {
        const L = Math.hypot(o.hx, o.hy) || .1, gx = o.hx / L * open * (.62 - L * .5), gy = o.hy / L * open * (.34 - L * .2); o.vx += ((gx - o.x) * 1.5 - o.vx * 1.6) * q; o.vy += ((gy - o.y) * 1.5 - o.vy * 1.6) * q; o.x += o.vx * q; o.y += o.vy * q; if (calm) { o.x = gx; o.y = gy; }
        const s = w * o.s, x = cx + (o.hx + o.x) * w + Math.sin(t / 2600 + o.p) * w * .012, y = cy + (o.hy + o.y) * h + Math.cos(t / 3100 + o.p) * h * .008; c.save(); c.translate(x, y); c.scale(o.f, 1); c.globalAlpha = .95; pic(c, S[o.i], -s / 2, -s / 3, s, s * .667); c.restore();
      }
    });
    const push = (x, y, dx, dy) => { const w = cv.clientWidth, h = cv.clientHeight, v = Math.min(1.6, Math.hypot(dx, dy) / 16); for (const o of C) { const ox = w / 2 + (o.hx + o.x) * w - x, oy = h * .47 + (o.hy + o.y) * h - y, d = Math.hypot(ox, oy) / (w * .26); if (d < 1) { const k = (1 - d) * v; o.vx += (dx / 16 * .9 + ox / w * 3) * k; o.vy += (dy / 16 * .6 + oy / h * 2) * k; } } st.go(); };
    const sweep = (ms = 4200) => { away = performance.now() + ms; flock = performance.now() + 500; st.go(); };
    let m = 0; box.onpointerdown = e => { ptr = at(cv, e); m = 0; }; box.onpointermove = e => { if (!ptr && e.pointerType !== 'mouse') return; const p = at(cv, e), l = ptr || [p[0] - e.movementX, p[1] - e.movementY], dx = p[0] - l[0], dy = p[1] - l[1]; m += Math.abs(dx) + Math.abs(dy); if (ptr) { if (m > 6) try { box.setPointerCapture(e.pointerId); } catch { } ptr = p; } push(...p, dx, dy); }; box.onpointerup = box.onpointercancel = () => { if (m > 60) flock = performance.now(); ptr = null; };
    box.onclick = () => { if (m < 8) { sweep(); Music.ping([74, 78, 81, 86]); } }; greet(box, () => sweep(3000), 900);
  });

  /* ---------- ประตูสู่ฟ้า: นกพิราบส่งคำตอบ ---------- */
  function letter(c, x, y, s, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = '#24406a55'; c.shadowBlur = s * .12; c.shadowOffsetY = s * .05; c.fillStyle = '#fffdf8'; c.fillRect(-s / 2, 0, s, s * .66); c.shadowColor = 'transparent'; c.strokeStyle = '#d9c9ae'; c.lineWidth = Math.max(.8, s * .014); c.strokeRect(-s / 2, 0, s, s * .66); c.beginPath(); c.moveTo(-s / 2, 0); c.lineTo(0, s * .38); c.lineTo(s / 2, 0); c.stroke(); c.fillStyle = '#7fa3da'; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = heartAt(i / 30 * TAU); c.lineTo(p[0] * s * .10, s * .36 + p[1] * s * .10); } c.fill(); c.restore(); }
  make.dove = once('dove', () => {
    const box = box_('dove'), cv = $('canvas', box); bird(); const F = flakes(); let go = -1, side = 1; const S = Array.from({ length: 4 }, (_, i) => ({ x: R(), y: .12 + .2 * i, s: .10 + R() * .05, v: .05 + R() * .03, p: R() * 900 }));
    const st = stage(cv, (c, w, h, q, t) => {
      c.save(); c.translate(w / 2, h * .46); c.scale(1, .86); const G = c.createRadialGradient(0, 0, 0, 0, 0, w * .52); G.addColorStop(0, '#8db8ec'); G.addColorStop(.45, '#a9cbf2'); G.addColorStop(.75, '#cfe2f8b0'); G.addColorStop(1, '#e6f0fc00'); c.fillStyle = G; c.fillRect(-w, -w, w * 2, w * 2); c.restore();
      for (const o of S) { o.x += o.v * q; if (o.x > 1.15) { o.x = -.15; o.y = .08 + R() * .7; } fly(c, o.x * w, (o.y + .02 * Math.sin(t / 700 + o.p)) * h, o.s * w, t + o.p, { tilt: -.12, a: .75 * clamp(Math.min(o.x + .15, 1.15 - o.x) * 6) }); }
      let x = w / 2, y = h * .40, k = 0, z = w * .58, tilt = -.08;
      if (go > 0) { k = (t - go) / 1000; if (k < 1.5) { const u = ease(clamp(k / 1.5)); x += side * u * w * .85; y -= u * h * .62; tilt = -.08 - .4 * Math.sin(u * 3.1); z *= 1 - .25 * u; if (R() < q * 14) F.add(x - side * w * .1, y + h * .1); } else if (k < 3.4) { const u = ease(clamp((k - 1.7) / 1.7)); x -= side * (1 - u) * w * .85; y -= (1 - u) * h * .22; z *= .75 + .25 * u; } else { go = -1; } }
      y += Math.sin(t / 620) * h * .018; const fl = side < 0, dir = fl ? -1 : 1, bx = x + dir * z * .30, by = y - z * .01;
      // ริบบิ้นห้อยจดหมายจากปาก แกว่งตามจังหวะบิน
      const sw = Math.sin(t / 520) * .10 - (go > 0 ? dir * .22 : 0), L = h * .26, lx = bx + Math.sin(sw) * L, ly = by + Math.cos(sw) * L; c.strokeStyle = '#9dbbe6'; c.lineWidth = Math.max(1.6, w * .007); c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.sin(sw) * L * .3 - 6, by + L * .5, lx, ly); c.stroke(); letter(c, lx, ly, w * .30, sw * .8);
      fly(c, x, y, z, t, { flip: fl, tilt: tilt * dir, slow: go > 0 ? .8 : 1.35 }); F.draw(c, q, h);
    });
    const send = () => { if (go > 0) return; side = -side; go = performance.now(); Music.ping([79, 83, 86, 91]); for (let i = 0; i < 9; i++) F.add(cv.clientWidth * (.35 + R() * .3), cv.clientHeight * (.3 + R() * .15)); st.go(); };
    box.onclick = send; greet(box, send, 1600);
  });
  fin.sky = () => {
    bird(); const F = flakes(), B = Array.from({ length: 9 }, (_, i) => ({ x: R() * 1.2 - .1, d: R() * 5, y: .25 + R() * .55, s: .10 + R() * .09, v: .10 + R() * .05, f: i % 3 === 0 }));
    return (c, w, h, s, t, q, { label, WD }) => {
      for (const b of B) { const k = ((s * b.v + b.d / 5) % 1.4) - .2, x = b.f ? 1 - k : k; fly(c, x * w, (b.y - k * .22 + .015 * Math.sin(s * 2 + b.d)) * h, b.s * WD, t + b.d * 300, { flip: b.f, tilt: b.f ? .2 : -.2, a: .85 }); }
      if (R() < q * 7) F.add(R() * w, -12, 1.3); F.draw(c, q, h);
      // นกคู่คาบผ้าจารึกชื่อแขก บินขึ้นมาหยุดกลางฟ้า
      const u = ease(clamp(s / 3.4)), y = h * (1.05 - u * .43) + Math.sin(s * 1.5) * 6, half = WD * .33, wave = i => Math.sin(i * 5 + s * 3) * WD * .012;
      c.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40; c.lineTo(w / 2 - half + 2 * half * k, y + WD * .10 * Math.sin(Math.PI * k) + wave(k) - WD * .045); } for (let i = 40; i >= 0; i--) { const k = i / 40; c.lineTo(w / 2 - half + 2 * half * k, y + WD * .10 * Math.sin(Math.PI * k) + wave(k) + WD * .045); } c.closePath(); const g = c.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0); g.addColorStop(0, '#d9e5f7'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.7, '#f6f9ff'); g.addColorStop(1, '#cfdef4'); c.shadowColor = '#1b3a6a66'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = g; c.fill(); c.shadowColor = 'transparent'; c.shadowOffsetY = 0;
      write(c, label, w / 2, y + WD * .092 + wave(.5), WD * .056, half * 1.6, '#2f4f82'); fly(c, w / 2 - half - WD * .02, y - WD * .06, WD * .27, t, { flip: true, tilt: .1 }); fly(c, w / 2 + half + WD * .02, y - WD * .06, WD * .27, t + 200, { tilt: -.1 });
    };
  };

  /* ---------- วิลล่า: ช่อวิสทีเรียบานตามวัน ---------- */
  make.raceme = once('raceme', () => {
    const box = box_('raceme'), cv = $('canvas', box), im = img('villa/floret'), top = img('villa/wisteria'), F = flakes(0, 1.6); let leaf = null, k = .2, held = 0, puff = 0;
    // ดอกเรียงเป็นเกลียวมุมทอง โคนช่อบานก่อน ปลายช่อเป็นดอกตูม เหมือนของจริง
    const B = [[.5, .20, .74, .125, 150], [.27, .19, .52, .105, 100], [.73, .19, .55, .105, 104], [.09, .18, .36, .085, 62], [.91, .18, .34, .085, 60]].map(([x, y, L, r, n], j) => ({ x, y, L, p: j * 1.7, D: Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, a = i * 2.39996; return { t, dx: Math.cos(a) * r * (1 - t) ** .62 * (.8 + R() * .35), z: Math.sin(a), s: (.095 * (1 - t) ** .4 + .028) * (.85 + R() * .3), i: i * 7 % 6, r: a + R(), d: t + R() * .16 }; }).sort((a, b) => a.z - b.z) })), order = [3, 4, 1, 2, 0];
    const st = stage(cv, (c, w, h, q, t) => {
      const want = t < held ? 1.2 : .34 + .86 * near(); k += (want - k) * (calm ? 1 : 1 - Math.exp(-q * 1.5)); puff *= Math.exp(-q * 2.2); const u = im.naturalHeight; if (!u) return;
      for (const j of order) { const b = B[j], sw = calm ? 0 : Math.sin(t / 1500 + b.p) * .030 + puff * .07 * Math.sin(t / 190 + b.p); c.strokeStyle = '#7d8a5e'; c.lineWidth = Math.max(1, w * .005); c.beginPath(); c.moveTo(b.x * w, b.y * h * .4); c.quadraticCurveTo(b.x * w, (b.y + b.L * .5) * h, (b.x + sw * 1.4) * w, (b.y + b.L * .96) * h); c.stroke();
        for (const o of b.D) { const g = clamp((k - o.d) * 5), z = o.s * w * (.34 + .66 * ease(g)), x = (b.x + o.dx * (.55 + .45 * g) + sw * 1.4 * o.t * o.t) * w, y = (b.y - .10 + (b.L + .10) * o.t - .035 * (1 - Math.min(1, Math.abs(o.dx) * 7)) * (1 - o.t)) * h; c.save(); c.translate(x, y); c.rotate(o.r * .5 + sw * 3); c.globalAlpha = g > .05 ? 1 : .92; c.drawImage(im, o.i * u, 0, u, u, -z / 2, -z / 2, z, z); c.restore(); } }
      // พุ่มใบและกุหลาบบนกิ่ง ใช้ภาพเดียวกับซุ้มเหนือลานเต้นรำ
      if (top.naturalWidth) { if (!leaf) { const W = top.naturalWidth, H = top.naturalHeight, v = leaf = document.createElement('canvas'), k = v.getContext('2d'); v.width = W * .96; v.height = H * .36; k.drawImage(top, -W * .02, -H * .02); k.globalCompositeOperation = 'destination-in'; const G = k.createLinearGradient(0, 0, 0, v.height); G.addColorStop(.62, '#000'); G.addColorStop(1, '#0000'); k.fillStyle = G; k.fillRect(0, 0, v.width, v.height); } c.drawImage(leaf, -w * .04, -h * .01, w * 1.08, w * 1.08 * leaf.height / leaf.width); }
      if (t < held && R() < q * 12) F.add(R() * w, h * (.2 + R() * .3)); F.draw(c, q, h);
    });
    const bloom = ms => { held = performance.now() + ms; puff = 1; for (let i = 0; i < 16; i++) F.add(cv.clientWidth * R(), cv.clientHeight * (.15 + R() * .4)); st.go(); };
    box.onclick = () => { bloom(4600); Music.ping([72, 76, 79, 84]); }; greet(box, () => bloom(3400));
  });

  /* ---------- วิลล่า: หงส์คู่ต่อเป็นหัวใจ ---------- */
  const swanArt = once('swan', () => img('villa/swan')), TIP = [.985, .235]; // ปลายปากหงส์ในภาพ
  function pair(c, w, h, y, z, gap, t, dark = false) {
    const im = swanArt(); if (!im.naturalWidth) return; const H = z * im.naturalHeight / im.naturalWidth, bob = i => Math.sin(t / 800 + i * 1.3) * z * .010;
    for (const sg of [-1, 1]) { const b = y + bob(sg); c.save(); c.translate(w / 2 + sg * gap, b); c.scale(-sg, 1); c.save(); c.scale(1, -.42); c.globalAlpha = dark ? .34 : .28; c.drawImage(im, -z * TIP[0], -H * .10, z, H); c.restore(); c.globalAlpha = 1; c.drawImage(im, -z * TIP[0], -H * .955, z, H); c.restore(); }
    for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (t / 2600 + i / 3) % 1; c.beginPath(); c.ellipse(w / 2 + sg * (gap + z * .52), y, z * (.36 + k * .26), z * (.035 + k * .035), 0, 0, TAU); c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 1.4; c.stroke(); }
  }
  const hearts = (tone = ['#e79a9a', '#c7a9e8']) => { const P = []; return { add(x, y, n, s) { for (let i = 0; i < n; i++) P.push({ x: x + (R() - .5) * s * 3, y, t: -R() * .7, l: 2 + R() * 1.4, s: s * (.35 + R() * .7), p: R() * 6 }); }, draw(c, q) { for (let i = P.length; i--;) { const p = P[i]; p.t += q; if (p.t < 0) continue; if (p.t > p.l) { P.splice(i, 1); continue; } const k = p.t / p.l, x = p.x + Math.sin(p.t * 2 + p.p) * p.s, y = p.y - p.t * 46; c.globalAlpha = Math.min(1, (1 - k) * 2); c.fillStyle = tone[p.p > 3 ? 0 : 1]; c.beginPath(); for (let j = 0; j <= 24; j++) { const v = heartAt(j / 24 * TAU); c.lineTo(x + v[0] * p.s * .5, y + v[1] * p.s * .5); } c.fill(); } c.globalAlpha = 1; } }; };
  make.swans = once('swans', () => {
    const box = box_('swans'), cv = $('canvas', box); swanArt(); const H = hearts(), F = flakes(); let g = 1, to = 1, met = false, back = 0;
    const st = stage(cv, (c, w, h, q, t) => {
      if (back && t > back) { back = 0; to = 0; } g += (to - g) * (calm ? 1 : 1 - Math.exp(-q * 1.6)); if (calm) g = 0; const y = h * .80, z = w * .47, gap = g * w * .30;
      const P = c.createRadialGradient(w / 2, 0, 0, w / 2, 0, w * .52); P.addColorStop(0, '#c4dcec'); P.addColorStop(.6, '#cfe1ee'); P.addColorStop(1, '#cfe1ee00'); c.save(); c.translate(0, y + h * .015); c.scale(1, .24); c.translate(0, 0); c.fillStyle = P; c.fillRect(0, -w * .6, w, w * 1.2); c.restore();
      if (g < .3) { glow(c, w / 2, y - z * .52, z * .75, '255,226,214', .75 * (1 - g / .3)); } pair(c, w, h, y, z, gap, t); if (g < .05 && !met) { met = true; H.add(w / 2, y - z * .74, 16, w * .055); Music.ping([76, 79, 83]); }
      if (R() < q * 1.2) F.add(R() * w, -10); F.draw(c, q, y + h * .05); H.draw(c, q);
    });
    const again = () => { if (calm) return; if (g < .2) { to = 1; back = performance.now() + 1300; } else to = 0; met = false; st.go(); };
    box.onclick = again; greet(box, () => { g = 1; to = 0; met = false; st.go(); }, 300);
  });
  fin.villa = () => {
    swanArt(); const F = flakes(0, 1.4), H = hearts(); let met = false;
    return (c, w, h, s, t, q, { label, WD }) => {
      const y = h * .77, g = 1 - ease(clamp(s / 4.2)); const W = c.createLinearGradient(0, h * .62, 0, h); W.addColorStop(0, 'rgba(120,100,170,0)'); W.addColorStop(.35, 'rgba(120,104,176,.55)'); W.addColorStop(1, 'rgba(60,48,104,.92)'); c.fillStyle = W; c.fillRect(0, h * .62, w, h * .38);
      for (let i = 0; i < 26; i++) { const yy = h * (.72 + .28 * ((i * .618) % 1)), x = (i * .377 + s * .006 * (1 + i % 3)) % 1 * w, l = WD * (.05 + .06 * (i % 3)); c.fillStyle = `rgba(255,236,226,${.10 + .10 * Math.sin(s * 1.4 + i)})`; c.fillRect(x - l / 2, yy, l, 1.4); }
      pair(c, w, h, y, WD * .40, g * w * .5, t, true); if (g < .02 && !met) { met = true; H.add(w / 2, y - WD * .34, 22, WD * .055); } H.draw(c, q);
      const a = clamp((s - 2.6) / 1.4); if (a > 0) { c.globalAlpha = a; write(c, label, w / 2, h * .85, WD * .062, w * .86, '#fff3e6', 'rgba(56,40,96,.6)'); c.globalAlpha = 1; }
      if (R() < q * 9) F.add(R() * w, -12, 1.2); F.draw(c, q, h);
    };
  };

  /* ---------- วังทอง: จุดเทียนบนโคมระย้า ---------- */
  const WICKS = [[0.8948,0.5656],[0.8438,0.5669],[0.7317,0.5679],[0.5815,0.5684],[0.4185,0.5684],[0.2683,0.5679],[0.1562,0.5669],[0.1052,0.5656],[0.1315,0.5641],[0.2374,0.5629],[0.4047,0.5622],[0.5953,0.5622],[0.7626,0.5629],[0.8685,0.5641],[0.7606,0.3788],[0.7045,0.3856],[0.5767,0.3896],[0.4233,0.3896],[0.2955,0.3856],[0.2394,0.3788],[0.2824,0.3716],[0.4152,0.3669],[0.5848,0.3669],[0.7176,0.3716],[0.6407,0.2153],[0.5858,0.2238],[0.4695,0.2258],[0.3747,0.2201],[0.3716,0.2104],[0.4678,0.2042],[0.5898,0.2064]]; // ตำแหน่งไส้เทียนจากฉาก 3D (palace/p/chan.json)
  make.chandelier = once('chandelier', () => {
    const box = box_('chandelier'), cv = $('canvas', box), off = img('palace/chan0'), on = img('palace/chan1'), m = document.createElement('canvas'), mc = m.getContext('2d'), soft = document.createElement('canvas'), N = WICKS.length, L = new Float32Array(N), hand = new Float64Array(N); let held = 0, wave = 0, drag = false, n = 0;
    { soft.width = soft.height = 128; const s = soft.getContext('2d'), g = s.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#ffffffb0'); g.addColorStop(1, '#fff0'); s.fillStyle = g; s.fillRect(0, 0, 128, 128); }
    const order = WICKS.map((_, i) => i).sort((a, b) => WICKS[b][1] - WICKS[a][1] || Math.abs(WICKS[a][0] - .5) - Math.abs(WICKS[b][0] - .5)), rank = []; order.forEach((i, r) => rank[i] = r / N);
    const st = stage(cv, (c, w, h, q, t) => {
      const base = .22 + .78 * near(), all = t < held; let sum = 0; for (let i = 0; i < N; i++) { const lit = all ? (t - wave) / 1500 > rank[i] : rank[i] < base || t < hand[i]; L[i] += ((lit ? 1 : 0) - L[i]) * (calm ? 1 : 1 - Math.exp(-q * (lit ? 9 : 2.4))); sum += L[i]; } sum /= N;
      const sw = calm ? 0 : Math.sin(t / 1900) * .012; c.save(); c.translate(w / 2, 0); c.rotate(sw); c.translate(-w / 2, 0); glow(c, w / 2, h * .5, w * .62, '255,190,110', .10 + .30 * sum); pic(c, off, 0, 0, w, h);
      if (on.naturalWidth) { // ภาพสว่างโผล่เฉพาะรอบเล่มที่ติดแล้ว ทองจึงรับแสงตามเทียนจริง
        if (m.width !== cv.width) { m.width = cv.width; m.height = cv.height; } const W = m.width, H = m.height; mc.globalCompositeOperation = 'source-over'; mc.clearRect(0, 0, W, H); for (let i = 0; i < N; i++) if (L[i] > .02) { const r = W * .19; mc.globalAlpha = L[i]; mc.drawImage(soft, WICKS[i][0] * W - r, WICKS[i][1] * H - r * .85, r * 2, r * 2.1); } mc.globalAlpha = 1; mc.globalCompositeOperation = 'source-in'; mc.drawImage(on, 0, 0, W, H); c.drawImage(m, 0, 0, w, h);
      }
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < N; i++) if (L[i] > .05) glow(c, WICKS[i][0] * w, WICKS[i][1] * h, w * .062, '255,190,96', L[i] * (.55 + .18 * Math.sin(t / 83 + i * 2.1) * Math.sin(t / 131 + i))); c.globalCompositeOperation = 'source-over'; c.restore();
    });
    const light = e => { const [x, y] = at(cv, e), w = cv.clientWidth, h = cv.clientHeight, now = performance.now(); WICKS.forEach((p, i) => { if (Math.hypot(p[0] * w - x, p[1] * h - y) < w * .10) { if (L[i] < .1 && now > hand[i]) { Music.ping([76 + n++ % 5 * 3]); } hand[i] = now + 9000; } }); st.go(); };
    const every = ms => { wave = performance.now(); held = wave + ms; st.go(); }; let mv = 0;
    box.onpointerdown = e => { drag = true; mv = 0; light(e); }; box.onpointermove = e => { if (!drag && e.pointerType !== 'mouse') return; mv += Math.abs(e.movementX) + Math.abs(e.movementY); if (drag && mv > 6) try { box.setPointerCapture(e.pointerId); } catch { } light(e); }; box.onpointerup = box.onpointercancel = () => { drag = false; };
    box.onclick = () => { if (mv < 8) { every(6500); Music.ping([69, 73, 76, 81, 85]); } }; greet(box, () => every(4600), 400);
  });

  /* ---------- วังทอง: พลุหัวใจเหนือทะเลสาบ ---------- */
  function show() {
    const P = [], Q = [], GOLD = [['#ffe3a0', '#ffb84d', '#fff6dc'], ['#ffc3a8', '#ff8f6b', '#fff0e2'], ['#ffd9f0', '#ffb0c8', '#fff']];
    const burst = (x, y, r, heart) => { const C = GOLD[Math.floor(R() * 3)], n = heart ? 90 : 110; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = heart ? heartAt(a).map(k => k * r * 1.9) : [Math.cos(a * 7) * r * 1.8 * Math.sqrt(R()), Math.sin(a * 7) * r * 1.8 * Math.sqrt(R())]; P.push({ x, y, vx: v[0], vy: v[1], t: 0, l: 1.7 + R() * .9, c: C[i % 3], s: 1 + R() * 1.1, g: heart ? 12 : 34 }); } P.push({ x, y, vx: 0, vy: 0, t: 0, l: .5, f: r * 1.5 }); };
    return { P, fire(x, y0, y1, r, heart) { Q.push({ x, y0, y1, t: 0, r, heart }); },
      draw(c, q, line) { // line = ผิวน้ำ พลุทุกดอกมีเงาสะท้อน
        c.globalCompositeOperation = 'lighter'; const dot = (x, y, s, a, col) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); if (y < line) { c.globalAlpha = a * .26; c.fillRect(x - s * 1.6, line + (line - y) * .42, s * 3.2, s * .9); } };
        for (let i = Q.length; i--;) { const o = Q[i]; o.t += q / .75; const k = 1 - (1 - o.t) ** 2, y = o.y0 + (o.y1 - o.y0) * k; if (o.t >= 1) { burst(o.x, o.y1, o.r, o.heart); Q.splice(i, 1); continue; } for (let j = 0; j < 7; j++) dot(o.x + Math.sin(j + o.t * 20) * .7, y + j * 5, 1.7 - j * .2, .8 - j * .1, '#ffe2a8'); }
        for (let i = P.length; i--;) { const p = P[i]; p.t += q; if (p.t > p.l) { P.splice(i, 1); continue; } if (p.f) { c.globalAlpha = 1; glow(c, p.x, p.y, p.f, '255,214,150', .55 * (1 - p.t / p.l)); continue; } const d = Math.exp(-1.9 * q); p.vx *= d; p.vy = p.vy * d + p.g * q; p.x += p.vx * q; p.y += p.vy * q; const k = p.t / p.l; dot(p.x, p.y, p.s, (1 - k ** 2) * (k > .55 ? .4 + .6 * R() : 1), p.c); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  }
  /** ฟ้าค่ำ เงาวัง และผิวน้ำ */
  function lake(c, w, h, line, t, k = 1) {
    const g = c.createLinearGradient(0, 0, 0, line); g.addColorStop(0, '#2a1840'); g.addColorStop(.45, '#7a3a58'); g.addColorStop(.8, '#dd7f5e'); g.addColorStop(1, '#ffc583'); c.fillStyle = g; c.fillRect(0, 0, w, line + 1); const a = c.createLinearGradient(0, line, 0, h); a.addColorStop(0, '#e79a6e'); a.addColorStop(.35, '#8a4660'); a.addColorStop(1, '#2a1840'); c.fillStyle = a; c.fillRect(0, line, w, h - line);
    const D = [[.10, .030, .055], [.20, .050, .085], [.31, .034, .050], [.70, .030, .045], [.80, .046, .075], [.90, .028, .050]]; for (const up of [1, -.45]) { c.save(); c.translate(0, line); c.scale(1, -up); c.globalAlpha = up > 0 ? 1 : .4; c.fillStyle = '#4b2347'; c.beginPath(); for (const [x, r, b] of D) { const X = x * w, s = r * w * k, y = b * w * k; c.rect(X - s * .92, 0, s * 1.84, y); c.moveTo(X + s, y); c.bezierCurveTo(X + s * 1.25, y + s * .9, X + s * .4, y + s * 1.25, X, y + s * 1.95); c.bezierCurveTo(X - s * .4, y + s * 1.25, X - s * 1.25, y + s * .9, X - s, y); } c.rect(.04 * w, 0, .33 * w, .026 * w * k); c.rect(.64 * w, 0, .31 * w, .022 * w * k); c.fill(); c.restore(); }
    c.fillStyle = '#ffd79a'; for (let i = 0; i < 12; i++) { const x = (i < 7 ? .075 + i * .042 : .67 + (i - 7) * .055) * w; c.globalAlpha = .6 + .3 * Math.sin(t / 300 + i * 2); c.fillRect(x, line - w * .018 * k, w * .006, w * .010); c.globalAlpha *= .4; c.fillRect(x - w * .006, line + w * (.012 + .012 * (i % 3)), w * .018, 1.4); }
    for (let i = 0; i < 20; i++) { const y = line + (h - line) * ((i * .618) % 1), x = ((i * .377 + t * 4e-6 * (1 + i % 3)) % 1) * w, l = w * (.05 + .05 * (i % 3)); c.globalAlpha = .13 + .08 * Math.sin(t / 700 + i); c.fillRect(x - l / 2, y, l, 1.2); } c.globalAlpha = 1;
  }
  make.fireworks = once('fireworks', () => {
    const box = box_('fireworks'), cv = $('canvas', box), S = show(); let next = 0, i = 0;
    const st = stage(cv, (c, w, h, q, t) => { const line = h * .74; lake(c, w, h, line, t); if (!calm && t > next) { next = t + 1900; S.fire(w * (.25 + R() * .5), line, h * (.24 + R() * .22), w * (.12 + R() * .07), ++i % 3 === 0); } S.draw(c, q, line); });
    box.onclick = e => { const w = cv.clientWidth, h = cv.clientHeight, [x, y] = e.clientX ? at(cv, e) : [w / 2, h * .36]; S.fire(clamp(x, w * .2, w * .8), h * .74, clamp(y, h * .2, h * .5), w * .22, true); next = performance.now() + 1700; Music.ping([81, 85, 88, 93]); st.go(); };
  });
  fin.palace = () => {
    const S = show(); let next = .2, i = 0;
    return (c, w, h, s, t, q, { label, WD }) => {
      const line = h * .68; lake(c, w, h, line, t, clamp(WD / w * 1.4, .45, 1)); if (s > next && s < 46) { next = s + (i < 3 ? .55 : 1.25); S.fire(w / 2 + (R() - .5) * Math.min(w * .8, WD), line, h * (.33 + R() * .12), WD * (.15 + R() * .10), i++ % 3 === 0); } S.draw(c, q, line);
      // ชื่อแขกสว่างขึ้นบนผิวน้ำทีละตัวเหมือนแสงเทียน
      const a = clamp((s - 1) / 2); if (a > 0) { c.save(); c.beginPath(); c.rect(0, 0, w / 2 - w * .5 + w * a, h); c.clip(); c.shadowColor = '#ffb24d'; c.shadowBlur = 16 + 5 * Math.sin(s * 3); write(c, label, w / 2, h * .845, WD * .070, w * .86, '#ffe9bd'); c.restore(); }
    };
  };
  Object.assign(Theme.kit, { box_, greet, at, pic, glow, heartAt, write, flakes, hearts, show, own }); // ให้ worlds2.js ใช้ต่อ
}
