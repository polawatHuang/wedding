/* ลูกเล่นของอีกหกธีม: ไร่องุ่นสีทอง (vine) ชายฝั่งสีคราม (coast) สวนในม่านหมอก (forest) คืนงานวัด (fair) ทะยานสู่ดวงจันทร์ (space) สวนสัตว์ในฝัน (zoo)
   ใช้เครื่องมือวาดชุดเดียวกับ worlds.js แต่ละธีมมีของเล่นสองชิ้นและฉากขอบคุณหนึ่งฉาก ไม่ซ้ำธีมอื่น */
{
  const { stage, near, once, img, clamp, ease, TAU, make, fin, box_, greet, at, pic, glow, heartAt, write, flakes, hearts, show, own } = Theme.kit, R = Math.random;
  Object.assign(THEMES, {
    vine: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 7, loop: true }, own, parts: ['hourglass', 'olive'] },
    coast: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 9, loop: true }, own, parts: ['sailing', 'bottle'] },
    forest: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 6, loop: true }, own, parts: ['flutter', 'chimes'] },
    fair: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 8, loop: true }, own, parts: ['wheel', 'darts'] },
    space: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 7, loop: true }, own, parts: ['voyage', 'moonflag'] },
    zoo: { film: 8, fps: 15, couple: { n: 12, cols: 6, fps: 8, loop: true }, own, parts: ['parade', 'feeding'] }
  });
  const say = { th: {
    hourglass: 'แตะเพื่อพลิกนาฬิกาทราย', olive: 'แตะต้นมะกอก', sailing: 'แตะทะเลเรียกโลมา', bottle: 'แตะขวดเพื่อส่งข้อความ', flutter: 'แตะผีเสื้อ', chimes: 'ลากนิ้วผ่านกระดิ่งลม', wheel: 'ปัดเพื่อหมุนชิงช้าสวรรค์', darts: 'แตะลูกโป่งให้แตก', voyage: 'แตะเพื่อเร่งเครื่องจรวด', moonflag: 'แตะดวงจันทร์เพื่อปักธง', parade: 'แตะให้ขบวนสัตว์ออกเดิน', feeding: 'แตะผลไม้เพื่อป้อนลูกช้าง',
    tap: { vine: 'แตะตราทองเพื่อเปิด', coast: 'แตะป้ายเพื่อเปิด', forest: 'แตะป้ายเพื่อเปิด', fair: 'แตะสวิตช์เปิดไฟ', space: 'กดปุ่มปล่อยจรวด', zoo: 'แตะอุ้งเท้าเพื่อเปิดประตู' },
    left: { vine: n => n > 0 ? `อีก ${n} วัน ทรายทองจะไหลลงจนหมด` : 'วันนี้ทรายทองไหลลงครบแล้ว', coast: n => n > 0 ? `อีก ${n} วัน เรือจะถึงฝั่ง` : 'วันนี้เรือถึงฝั่งแล้ว', forest: n => n > 0 ? `ผีเสื้อบินมาบอกว่าอีก ${n} วัน` : 'วันนี้ผีเสื้อมารวมเป็นหัวใจ', fair: n => n > 0 ? `อีก ${n} วัน ไฟชิงช้าจะติดครบทุกดวง` : 'คืนนี้ไฟติดครบทุกดวง', space: n => n > 0 ? `อีก ${n} วัน จรวดจะถึงดวงจันทร์` : 'วันนี้จรวดถึงดวงจันทร์แล้ว', zoo: n => n > 0 ? `อีก ${n} วัน ขบวนสัตว์จะเดินถึงงาน` : 'วันนี้ขบวนสัตว์มาถึงงานแล้ว' }
  }, en: {
    hourglass: 'Tap to turn the hourglass', olive: 'Touch the olive tree', sailing: 'Tap the sea for dolphins', bottle: 'Tap to send the bottle', flutter: 'Touch the butterflies', chimes: 'Sweep across the chimes', wheel: 'Swipe to spin the wheel', darts: 'Pop the balloons', voyage: 'Tap to fire the engines', moonflag: 'Tap the moon to plant a flag', parade: 'Tap to start the parade', feeding: 'Tap a fruit to feed the elephant',
    tap: { vine: 'Tap the seal to open', coast: 'Tap the plaque to open', forest: 'Tap the card to open', fair: 'Flip the switch', space: 'Press to launch', zoo: 'Tap the paw to open' },
    left: { vine: n => n > 0 ? `${n} days until the last grain of gold` : 'The last grain has fallen', coast: n => n > 0 ? `${n} days until the boat comes home` : 'The boat is home today', forest: n => n > 0 ? `The butterflies say ${n} more days` : 'The butterflies form a heart today', fair: n => n > 0 ? `${n} days until every bulb is lit` : 'Every bulb is lit tonight', space: n => n > 0 ? `${n} days until we reach the moon` : 'We are on the moon today', zoo: n => n > 0 ? `${n} days until the parade arrives` : 'The parade is here today' }
  } };
  for (const l of ['th', 'en']) { const { left, tap, ...rest } = say[l]; Object.assign(WORDS[l], rest); Object.assign(WORDS[l].left, left); Object.assign(WORDS[l].tap, tap); }
  const days = () => due <= Date.now() ? 0 : Math.max(1, Math.floor((due - Date.now()) / 864e5));
  const heart = (c, x, y, s) => { c.beginPath(); for (let i = 0; i <= 36; i++) { const v = heartAt(i / 36 * TAU); c.lineTo(x + v[0] * s, y + v[1] * s); } c.closePath(); };
  /** จุดเรียงเป็นตัวหนังสือหรือรูปหัวใจ คืนตำแหน่ง 0..1 ของกรอบกว้าง 1 */
  function dots(text, n, ratio, max = .9) {
    const v = document.createElement('canvas'), W = v.width = 420, H = v.height = Math.round(420 * ratio), c = v.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#000';
    if (text) write(c, text, W / 2, H * .53, H * .92, W * max, '#000'); else { heart(c, W / 2, H * .48, H * .44); c.fill(); }
    const d = c.getImageData(0, 0, W, H).data, A = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 128) A.push([x / W, y / W]);
    // กระจายให้ห่างเท่า ๆ กัน: สุ่มหลายจุดแล้วเลือกจุดที่ไกลจากเพื่อนที่สุด
    const P = []; while (P.length < n && A.length) { let best = null, bd = -1; for (let k = 0; k < 14; k++) { const a = A[Math.floor(R() * A.length)]; let m = 9; for (const p of P) m = Math.min(m, (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2); if (m > bd) { bd = m; best = a; } } P.push(best); } return P;
  }

  /* ---------- ไร่องุ่น: นาฬิกาทรายสีทอง ---------- */
  // ความกว้างด้านในแก้วตามความสูง มาจากโมเดล 3D ตัวเดียวกับภาพ (หน่วยของฉาก ภาพสูง 3.533 หน่วย)
  const GLASS = [[0, .055], [.05, .075], [.18, .26], [.32, .415], [.55, .585], [.75, .695], [.95, .735], [1.15, .735], [1.28, .69], [1.36, .62]], bore = z => { z = Math.abs(z); for (let i = 1; i < GLASS.length; i++) if (z <= GLASS[i][0]) { const [a, p] = GLASS[i - 1], [b, q] = GLASS[i]; return p + (q - p) * (z - a) / (b - a); } return .62; };
  make.hourglass = once('hourglass', () => {
    const box = box_('hourglass'), cv = $('canvas', box), im = img('vine/glass'), P = []; let turn = 0, spin = 0, fill = 0, full = 0, tex = null;
    const sand = () => { const v = document.createElement('canvas'); v.width = v.height = 128; const k = v.getContext('2d'); k.fillStyle = '#e6b04e'; k.fillRect(0, 0, 128, 128); for (let i = 0; i < 2600; i++) { k.fillStyle = ['#fff0bd', '#b87c22', '#f5cd74', '#8f5a14'][i & 3]; k.globalAlpha = .25 + R() * .5; k.fillRect(R() * 128, R() * 128, 1.3, 1.3); } return v; };
    const st = stage(cv, (c, w, h, q, t) => {
      const want = t < full ? 1 : .12 + .88 * near(); fill += (want - fill) * (calm ? 1 : 1 - Math.exp(-q * 1.1)); if (spin > 0) { spin = Math.max(0, spin - q / 1.1); if (!spin) { turn = 0; fill = 0; } }
      const a = spin > 0 ? ease(1 - spin) * Math.PI : 0, H = h * .94, S = H / 3.533, W = H * 560 / 860, mid = h * .485; glow(c, w / 2, mid, w * .62, '255,214,140', .55);
      c.save(); c.translate(w / 2, mid); c.rotate(a); pic(c, im, -W / 2, -H / 2, W, H); tex ??= c.createPattern(sand(), 'repeat');
      // ทรายสองก้อน: บนยุบเป็นแอ่ง ล่างพูนเป็นกอง
      const z1 = -1.34 + 1.02 * Math.pow(fill, .72), z0 = .10 + 1.02 * Math.pow(1 - fill, .72), lump = (zs, sg) => { c.beginPath(); const up = sg > 0, n = 22, e0 = up ? .02 : -1.36; for (let i = 0; i <= n; i++) { const z = e0 + (zs - e0) * i / n; c.lineTo(-bore(z) * .97 * S, -z * S); } const r = bore(zs) * .97, d = up ? .16 * Math.min(1, r) : -.20 * Math.min(1, r * 1.3) * Math.min(1, fill * 5); for (let i = 1; i < 16; i++) { const u = i / 16 * 2 - 1; c.lineTo(u * r * S, -(zs - d * (1 - Math.abs(u) ** 1.5)) * S); } for (let i = n; i >= 0; i--) { const z = e0 + (zs - e0) * i / n; c.lineTo(bore(z) * .97 * S, -z * S); } c.closePath(); c.fillStyle = tex; c.fill(); const g = c.createLinearGradient(-.75 * S, 0, .75 * S, 0); g.addColorStop(0, '#7a4a10aa'); g.addColorStop(.3, '#fff2c855'); g.addColorStop(.5, '#ffffff00'); g.addColorStop(1, '#6a3d0ab0'); c.fillStyle = g; c.fill(); };
      if (fill < .985) lump(z0, 1); if (fill > .01) lump(z1, -1);
      const run = !spin && fill < .985; if (run) { const y1 = -z1 * S - .16 * S; c.fillStyle = '#e9b658'; c.fillRect(-.018 * S, 0, .036 * S, Math.max(0, y1)); c.fillStyle = '#fff2c0'; for (let i = 0; i < 12; i++) { const k = (t / 620 + i / 12) % 1; c.fillRect((Math.sin(i * 9 + t / 60) * .016 - .008) * S, k * y1, 1.6, 3.2); } if (!calm && R() < q * 50) P.push({ x: 0, y: y1, vx: (R() - .5) * 60, vy: -30 - R() * 30, t: 0 }); }
      for (let i = P.length; i--;) { const p = P[i]; p.t += q; p.vy += 190 * q; p.x += p.vx * q; p.y += p.vy * q; if (p.t > .45) { P.splice(i, 1); continue; } c.fillStyle = '#ffe6a0'; c.globalAlpha = 1 - p.t / .45; c.fillRect(p.x, p.y, 1.7, 1.7); } c.globalAlpha = 1;
      // เงาสะท้อนแก้วทับทราย ทรายจึงดูอยู่ข้างใน
      c.globalCompositeOperation = 'lighter'; for (const sg of [-1, 1]) { const g = c.createLinearGradient(-.62 * S, 0, -.36 * S, 0); g.addColorStop(0, '#ffffff00'); g.addColorStop(.5, '#ffffff66'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.beginPath(); c.ellipse(-.50 * S, sg * .88 * S, .055 * S, .34 * S, -sg * .10, 0, TAU); c.fill(); } c.restore();
      for (let i = 0; i < 16; i++) { const k = (t / 5200 + i * .618) % 1, x = w * (.12 + .76 * ((i * .377) % 1)) + Math.sin(t / 900 + i) * 6; glow(c, x, h * (.96 - k * .9), 5 + i % 3 * 2, '255,214,120', .8 * Math.sin(k * Math.PI)); } c.globalCompositeOperation = 'source-over';
    });
    const flip = () => { if (calm || spin > 0) return; spin = 1; full = performance.now() + 5600; Music.ping([67, 71, 74, 79]); st.go(); };
    box.onclick = flip; greet(box, () => { fill = 0; full = performance.now() + 3200; st.go(); }, 100);
  });

  /* ---------- ไร่องุ่น: ต้นมะกอกพุ่มหัวใจ ---------- */
  make.olive = once('olive', () => {
    const box = box_('olive'), cv = $('canvas', box), F = flakes(), H = hearts(); let k = 0, to = 1, puff = 0;
    const B = [[0, .30, -.06, .02], [.02, .40, -.24, -.12], [-.02, .42, .22, -.14], [0, .44, -.10, -.20], [.01, .42, .12, -.22], [-.10, .24, -.34, -.02], [.10, .22, .34, -.04]], L = dots('', 210, .92).map(([x, y]) => { const X = (x - .5) * 1.02, Y = (y - .44) * 1.02; return { x: X, y: Y, d: Math.hypot(X, Y - .30) * .9, a: Math.atan2(Y - .05, X) + (R() - .5) * 1.5, s: .10 + R() * .06, p: R() * 6, c: R(), o: R() < .16 }; }).sort((a, b) => a.c - b.c);
    const leaf = (c, z, g) => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(z * .45, -z * .17, z, 0); c.quadraticCurveTo(z * .45, z * .17, 0, 0); c.fillStyle = g; c.fill(); c.strokeStyle = '#eef2cf66'; c.lineWidth = .8; c.beginPath(); c.moveTo(z * .06, 0); c.lineTo(z * .92, 0); c.stroke(); };
    const st = stage(cv, (c, w, h, q, t) => {
      k += (to - k) * (calm ? 1 : 1 - Math.exp(-q * .95)); puff *= Math.exp(-q * 1.8); const cx = w / 2, cy = h * .40, S = Math.min(w, h) * .92, base = h * .93; glow(c, cx, cy, S * .66, '255,205,130', .62);
      c.save(); c.translate(cx, base); c.scale(1, .16); glow(c, 0, 0, S * .36, '96,64,40', .5); c.restore();
      // ลำต้นบิดเกลียว โตจากพื้นขึ้นไปแตกกิ่ง
      const T = clamp(k * 2.2), top = cy + S * .26; c.lineCap = 'round'; for (const [x, wd, col] of [[0, .062, '#5b4431'], [-.012, .030, '#8a6b4e'], [.014, .014, '#b3906a']]) { c.strokeStyle = col; c.lineWidth = S * wd; c.beginPath(); c.moveTo(cx + x * S, base); c.bezierCurveTo(cx + (x + .055) * S, base - (base - top) * .4 * T, cx + (x - .05) * S, base - (base - top) * .75 * T, cx + x * S * .5, base - (base - top) * T); c.stroke(); }
      const G = clamp(k * 1.8 - .35); if (G > 0) for (const [bx, , ex, ey] of B) { const X = ex * S, Y = ey * S; for (const [wd, col] of [[.022, '#5b4431'], [.009, '#94755a']]) { c.strokeStyle = col; c.lineWidth = S * wd * (.5 + .5 * G); c.beginPath(); c.moveTo(cx + bx * S * .3, top + 2); c.quadraticCurveTo(cx + X * .25, top - S * .14 * G, cx + X * G, top + (cy + Y - top) * G); c.stroke(); } }
      for (const o of L) { const g = ease(clamp((k * 1.5 - .32 - o.d) * 3.2)); if (g <= 0) continue; const sw = calm ? 0 : Math.sin(t / 900 + o.p + o.x * 5) * (.06 + puff * .5); c.save(); c.translate(cx + o.x * S + sw * 5, cy + o.y * S); c.rotate(o.a + sw); const z = o.s * S * g; for (const [d, m] of [[0, 1], [.7, .8], [-.7, .8]]) { c.save(); c.rotate(d); leaf(c, z * m, o.c < .35 ? '#5f6d3e' : o.c < .7 ? '#8a9a5c' : '#b4bf86'); c.restore(); } if (o.o) { c.fillStyle = o.c > .5 ? '#4a2c46' : '#6f7f35'; c.beginPath(); c.ellipse(z * .1, z * .22, z * .15, z * .20, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff90'; c.beginPath(); c.arc(z * .05, z * .15, z * .045, 0, TAU); c.fill(); } c.restore(); }
      if (R() < q * (1 + puff * 16)) F.add(cx + (R() - .5) * S * .8, cy - S * .1); F.draw(c, q, h); H.draw(c, q);
    });
    const shake = () => { puff = 1; H.add(cv.clientWidth / 2, cv.clientHeight * .34, 14, cv.clientWidth * .05); Music.ping([72, 76, 79, 83]); st.go(); };
    box.onclick = shake; greet(box, () => { k = 0; st.go(); }, 0);
  });
  fin.vine = () => {
    const N = 64, P = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU - TAU / 4, s: R(), d: (i % 2 ? 1 : -1) })), D = Array.from({ length: 70 }, () => [R(), R(), R() * 6, .4 + R()]);
    return (c, w, h, s, t, q, { label, WD }) => {
      const cx = w / 2, cy = h * .752, r = Math.min(WD * .28, h * .118), sweep = (s * .32) % 2.4 - .6, foil = x => { const k = Math.exp(-(((x - cx) / (r * 1.4) * .5 + .5 - sweep) ** 2) * 26); return k; };
      c.globalCompositeOperation = 'lighter'; for (const [x, y, p, z] of D) glow(c, x * w + Math.sin(s * .6 + p) * 14, (1 - ((y + s * .025 * z) % 1)) * h, 3 + z * 4, '255,206,120', .35 + .35 * Math.sin(s * 1.6 + p)); c.globalCompositeOperation = 'source-over';
      // ช่อมะกอกฟอยล์ทองเลื้อยสองข้างมาบรรจบกัน
      const g = ease(clamp(s / 3.2)); c.strokeStyle = '#d8a552'; c.lineWidth = 1.6; for (const sg of [-1, 1]) { c.beginPath(); c.arc(cx, cy, r, TAU / 4, TAU / 4 + sg * g * TAU * .47, sg < 0); c.stroke(); }
      for (let i = 0; i < N; i++) { const o = P[i], sg = i < N / 2 ? 1 : -1, j = (i % (N / 2)) / (N / 2), k = ease(clamp((g * 1.15 - j) * 7)); if (k <= 0) continue; const a = TAU / 4 + sg * j * TAU * .47, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, z = r * (.22 + .07 * o.s) * k * (1 - .35 * j), f = foil(x); c.save(); c.translate(x, y); c.rotate(a + sg * (TAU / 4 - .1) + o.d * .75); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(z * .4, -z * .22, z, 0); c.quadraticCurveTo(z * .4, z * .22, 0, 0); const G = c.createLinearGradient(0, -z * .2, 0, z * .2); G.addColorStop(0, f > .4 ? '#fffbe6' : '#f7d58c'); G.addColorStop(.5, '#d79f45'); G.addColorStop(1, '#9a6420'); c.fillStyle = G; c.fill(); if (f > .15) { c.globalAlpha = f * .8; c.fillStyle = '#fff6d8'; c.fill(); } c.restore(); if (i % 5 === 2) { c.globalAlpha = k; c.fillStyle = '#e9bd6c'; c.beginPath(); c.arc(x + Math.cos(a) * z * .3, y + Math.sin(a) * z * .3, z * .13, 0, TAU); c.fill(); c.globalAlpha = 1; } }
      const a = clamp((s - 1.8) / 1.2); if (a > 0) { c.globalAlpha = a; c.shadowColor = '#ffcf7a'; c.shadowBlur = 14; write(c, label, cx, cy, WD * .058, r * 1.62, '#ffe7b4'); c.shadowBlur = 0; c.globalAlpha = 1; }
    };
  };

  /* ---------- ชายฝั่ง: เรือแล่นกลับฝั่ง ---------- */
  const boat = once('boat', () => img('coast/boat')), dolph = once('dolph', () => img('coast/dolph'));
  const wave = (c, w, h, y, amp, len, ph, fill) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 6; x += 6) c.lineTo(x, y + Math.sin(x / len + ph) * amp + Math.sin(x / len * 2.3 - ph * 1.4) * amp * .35); c.lineTo(w, h); c.closePath(); c.fillStyle = fill; c.fill(); };
  /** โลมากระโดดเป็นวงโค้ง p = 0..1 */
  const leap = (c, x0, y0, span, up, p, z, flip) => { const im = dolph(); if (!im.naturalWidth || p <= 0 || p >= 1) return; const x = x0 + (flip ? -1 : 1) * span * (p - .5), y = y0 - Math.sin(p * Math.PI) * up; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.rotate((p - .5) * 1.5); c.drawImage(im, -z / 2, -z * .40, z, z * im.naturalHeight / im.naturalWidth); c.restore(); };
  function drops() { const P = []; return { add(x, y, n, k = 1) { for (let i = 0; i < n; i++) P.push({ x: x + (R() - .5) * 20 * k, y, vx: (R() - .5) * 110 * k, vy: (-70 - R() * 130) * k, t: 0, s: (1 + R() * 2.2) * k }); }, draw(c, q) { c.fillStyle = '#ffffff'; for (let i = P.length; i--;) { const p = P[i]; p.t += q; p.vy += 330 * q; p.x += p.vx * q; p.y += p.vy * q; if (p.t > .95) { P.splice(i, 1); continue; } c.globalAlpha = .9 * (1 - p.t / .95); c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); } c.globalAlpha = 1; } }; }
  make.sailing = once('sailing', () => {
    const box = box_('sailing'), cv = $('canvas', box), D = drops(), J = []; boat(); dolph(); let x = -.2, run = 0; const cl = Array.from({ length: 5 }, (_, i) => [i * .23 + R() * .1, .10 + R() * .22, .10 + R() * .10]), gulls = Array.from({ length: 4 }, () => [R(), .14 + R() * .2, R() * 6]);
    const st = stage(cv, (c, w, h, q, t) => {
      const line = h * .56, want = t < run ? 1 : near(); x += (want - x) * (calm ? 1 : 1 - Math.exp(-q * .7));
      const s = c.createLinearGradient(0, 0, 0, line); s.addColorStop(0, '#5aa0dc'); s.addColorStop(.6, '#b4daf3'); s.addColorStop(1, '#fdeed6'); c.fillStyle = s; c.fillRect(0, 0, w, line + 2); glow(c, w * .22, h * .26, w * .42, '255,247,214', .85); glow(c, w * .22, h * .26, w * .10, '255,255,246', 1);
      for (const [a, y, r] of cl) { const X = ((a + t * 4e-6) % 1.3 - .15) * w; for (let i = 0; i < 4; i++) glow(c, X + (i - 1.5) * r * w * .5, h * y + (i % 2) * 5, r * w * (.55 + .2 * (i % 2)), '255,255,255', .55); }
      c.strokeStyle = '#4c6480'; c.lineWidth = 1.3; for (const g of gulls) { const X = ((g[0] + t * 1.1e-5) % 1.1) * w, Y = h * g[1] + Math.sin(t / 900 + g[2]) * 5, f = Math.sin(t / 170 + g[2]) * 3; c.beginPath(); c.moveTo(X - 8, Y - f); c.quadraticCurveTo(X - 3, Y - 4, X, Y); c.quadraticCurveTo(X + 3, Y - 4, X + 8, Y - f); c.stroke(); }
      // เกาะ: บ้านขาวโดมครามไล่ขึ้นเนิน ประภาคารเปิดไฟรอ
      const u = w * .01; c.fillStyle = '#9db7cd'; c.beginPath(); c.moveTo(w * .34, line); c.quadraticCurveTo(w * .47, line - u * 9, w * .60, line); c.fill(); c.fillStyle = '#b6a288'; c.beginPath(); c.moveTo(w * .66, line + 2); c.bezierCurveTo(w * .74, line - u * 7, w * .80, line - u * 20, w * .93, line - u * 19); c.lineTo(w, line - u * 16); c.lineTo(w, line + 2); c.fill();
      for (const [bx, by, bw, bh, dome] of [[73, 2, 6, 6, 0], [79, 6, 7, 7, 1], [87, 5, 8, 6, 0], [84, 13, 7, 7, 1], [92, 13, 8, 8, 0], [90, 20, 6, 5, 1]]) { const X = bx * u, Y = line - by * u, g = c.createLinearGradient(X, 0, X + bw * u, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d3dfec'); c.fillStyle = g; c.fillRect(X, Y - bh * u, bw * u, bh * u + 1); c.fillStyle = '#2f63b2'; if (dome) { c.beginPath(); c.arc(X + bw * u / 2, Y - bh * u, bw * u * .40, Math.PI, TAU); c.fill(); c.fillRect(X + bw * u / 2 - .3 * u, Y - bh * u - bw * u * .52, .6 * u, u); } c.fillRect(X + bw * u * .2, Y - bh * u * .65, 1.1 * u, 1.7 * u); c.fillRect(X + bw * u * .6, Y - bh * u * .65, 1.1 * u, 1.7 * u); }
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(68.4 * u, line); c.lineTo(69 * u, line - 15 * u); c.lineTo(71 * u, line - 15 * u); c.lineTo(71.6 * u, line); c.fill(); c.fillStyle = '#2f63b2'; c.fillRect(68.75 * u, line - 6 * u, 2.5 * u, 2.4 * u); c.fillRect(68.9 * u, line - 11.4 * u, 2.2 * u, 2.2 * u); c.fillRect(68.7 * u, line - 17.6 * u, 2.6 * u, .8 * u); c.fillStyle = '#ffd97a'; c.fillRect(69.1 * u, line - 16.9 * u, 1.8 * u, 1.9 * u); glow(c, 70 * u, line - 16 * u, 11 * u * (1 + .2 * Math.sin(t / 500)), '255,217,122', .75);
      const sea = c.createLinearGradient(0, line, 0, h); sea.addColorStop(0, '#79b9dc'); sea.addColorStop(1, '#2d78b6'); wave(c, w, h, line + 3, 1.4, 26, t / 900, sea); c.fillStyle = '#fff8dc'; for (let i = 0; i < 26; i++) { const k = (i * .618) % 1, y = line + 5 + (h - line) * .5 * k, X = w * .22 + (R() * 0 + Math.sin(i * 7.3)) * w * (.05 + .16 * k); c.globalAlpha = .25 + .45 * Math.abs(Math.sin(t / 500 + i * 1.7)); c.fillRect(X, y, w * (.02 + .03 * k), 1.5); } c.globalAlpha = 1;
      for (let i = J.length; i--;) { const j = J[i], p = (t - j.t) / 1500; if (p > 1) { D.add(j.x + (j.f ? -1 : 1) * w * .17, j.y, 14); J.splice(i, 1); continue; } if (p > 0) { if (!j.s) { j.s = 1; D.add(j.x - (j.f ? -1 : 1) * w * .17, j.y, 12); Music.ping([79 + i * 4]); } leap(c, j.x, j.y, w * .34, h * .26, p, w * .27, j.f); } }
      const bx = w * (.13 + .50 * x), bz = w * (.30 - .06 * x), by = h * (.80 - .10 * x), rk = Math.sin(t / 800) * .045, B = boat(); c.save(); c.translate(bx, by + Math.sin(t / 620) * 3); c.save(); c.scale(1, -.30); c.globalAlpha = .28; if (B.naturalWidth) c.drawImage(B, -bz / 2, -bz * 1.10, bz, bz * B.naturalHeight / B.naturalWidth); c.restore(); c.rotate(rk); if (B.naturalWidth) c.drawImage(B, -bz / 2, -bz * 1.12, bz, bz * B.naturalHeight / B.naturalWidth); c.restore();
      c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const k = (t / 1700 + i / 3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(bx - bz * .36, by + 2); c.quadraticCurveTo(bx - bz * (.6 + k * .5), by + 4 + k * 8, bx - bz * (.8 + k * .9), by + 6 + k * 14); c.stroke(); } c.globalAlpha = 1; D.draw(c, q);
      wave(c, w, h, h * .84, 3.2, 34, t / 760, 'rgba(38,104,168,.72)'); wave(c, w, h, h * .92, 4, 42, -t / 640 + 2, 'rgba(24,82,146,.80)');
    });
    const jump = () => { const t = performance.now(), w = cv.clientWidth, h = cv.clientHeight; if (J.length > 3) return; J.push({ x: w * .36, y: h * .80, t: t + 40, f: false }, { x: w * .64, y: h * .84, t: t + 260, f: true }); st.go(); };
    box.onclick = jump; greet(box, () => { run = performance.now() + 2600; jump(); }, 300);
  });

  /* ---------- ชายฝั่ง: จดหมายในขวดแก้ว ---------- */
  make.bottle = once('bottle', () => {
    const box = box_('bottle'), cv = $('canvas', box), im = img('coast/bottle'), D = drops(), H = hearts(); let go = -1, hit = false;
    const st = stage(cv, (c, w, h, q, t) => {
      const line = h * .60; glow(c, w / 2, h * .44, w * .55, '255,244,206', .95); const far = c.createLinearGradient(0, h * .44, 0, h); far.addColorStop(0, '#bfe2f400'); far.addColorStop(.22, '#8cc7e6'); far.addColorStop(1, '#2d78b6'); wave(c, w, h, h * .50, 2, 30, t / 900, far);
      let k = 0, x = w / 2, y = line, a = -.42 + Math.sin(t / 900) * .10, z = h * .74, show_ = true;
      if (go > 0) { k = (t - go) / 1000; if (k < 1.7) { const u = k / 1.7; x += w * .34 * ease(u); y = line - Math.sin(u * Math.PI * .93) * h * .52 - u * h * .06; a += u * TAU * 1.5; z *= 1 - .80 * ease(u); } else if (k < 2.4) { if (!hit) { hit = true; D.add(w * .84, h * .53, 16, .6); H.add(w * .84, h * .48, 12, w * .045); Music.ping([84, 88, 91]); } show_ = k < 2.0; x = w * .84; y = h * .545; z *= .20; a = -.3; } else if (k < 3.6) { const u = ease((k - 2.4) / 1.2); x = w * (-.2 + .7 * u); a -= (1 - u) * .5; } else go = -1; }
      if (show_ && im.naturalWidth) { const W = z * im.naturalWidth / im.naturalHeight; c.save(); c.translate(x, y + Math.sin(t / 700) * h * .014); c.rotate(a); c.drawImage(im, -W / 2, -z * .60, W, z); c.restore(); }
      D.draw(c, q); H.draw(c, q); const nr = c.createLinearGradient(0, h * .62, 0, h); nr.addColorStop(0, 'rgba(96,170,212,.60)'); nr.addColorStop(1, 'rgba(30,96,158,.92)'); wave(c, w, h, line + h * .055, 4, 40, t / 700, nr); c.strokeStyle = '#ffffffb8'; c.lineWidth = 1.5; for (let j = 0; j < 3; j++) { c.beginPath(); for (let X = 0; X <= w; X += 8) c.lineTo(X, h * (.72 + j * .085) + Math.sin(X / 34 + t / 700 + j * 2) * 3); c.globalAlpha = .5 - j * .13; c.stroke(); } c.globalAlpha = 1;
    });
    const send = () => { if (go > 0 || calm) return; go = performance.now(); hit = false; D.add(cv.clientWidth / 2, cv.clientHeight * .62, 20); Music.ping([67, 71, 74, 79]); st.go(); };
    box.onclick = send; greet(box, send, 3200);
  });
  fin.coast = () => {
    const D = drops(); dolph(); let next = 1.2, J = [], n = 0; const G = Array.from({ length: 240 }, () => [R(), R(), R()]);
    return (c, w, h, s, t, q, { label, WD }) => {
      const sh = h * .71, tide = Math.sin(s * .62 - 1.2) * .5 + .5, edge = sh + h * (.012 + .06 * tide);
      // หาดทรายเปียก ชื่อแขกเขียนไว้ใต้แนวคลื่น คลื่นซัดมาใกล้แต่ไม่ลบ
      const S = c.createLinearGradient(0, sh, 0, h); S.addColorStop(0, '#c9a57c'); S.addColorStop(.3, '#e6c99d'); S.addColorStop(1, '#f3dfbd'); c.fillStyle = S; c.fillRect(0, sh, w, h - sh); for (const [x, y, k] of G) { c.fillStyle = k < .5 ? '#a57f5255' : '#fff6e288'; c.fillRect(x * w, sh + y * (h - sh), 1.5, 1.5); }
      const a = clamp((s - .8) / 2); if (a > 0) { c.save(); c.beginPath(); c.rect(0, sh, w * .06 + w * .9 * a, h); c.clip(); write(c, label, w / 2 + 1.2, h * .842 + 1.6, WD * .070, w * .84, '#fff6dd'); write(c, label, w / 2, h * .842, WD * .070, w * .84, '#8f683e'); c.restore(); }
      const sea = c.createLinearGradient(0, h * .56, 0, edge); sea.addColorStop(0, '#4f9fd000'); sea.addColorStop(.25, '#4b9ccc'); sea.addColorStop(.8, '#7cc6dd'); sea.addColorStop(1, '#c4eae6cc'); c.fillStyle = sea; c.beginPath(); c.moveTo(0, h * .56); c.lineTo(w, h * .56); for (let x = w; x >= -8; x -= 8) c.lineTo(x, edge + Math.sin(x / (WD * .12) + s * .5) * 7 + Math.sin(x / (WD * .05) - s) * 3); c.fill();
      for (const [o, l, al] of [[0, 5, .95], [-9, 2.4, .6], [-20, 1.6, .4]]) { c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = l; c.beginPath(); for (let x = -8; x <= w + 8; x += 8) c.lineTo(x, edge + o + Math.sin(x / (WD * .12) + s * .5) * 7 + Math.sin(x / (WD * .05) - s + o) * 3); c.stroke(); }
      if (s > next) { next = s + 3.4; J.push({ x: w / 2 - WD * .15, s, f: false }, { x: w / 2 + WD * .15, s: s + .05, f: true }); }
      for (let i = J.length; i--;) { const j = J[i], p = (s - j.s) / 1.7; if (!j.in && p > .02) { j.in = 1; D.add(j.x - (j.f ? -1 : 1) * WD * .17, h * .655, 12); } if (p > 1) { D.add(j.x + (j.f ? -1 : 1) * WD * .17, h * .655, 14); J.splice(i, 1); if (++n % 2 === 0) Music.ping([79, 84]); continue; } leap(c, j.x, h * .655, WD * .34, h * .11, p, WD * .24, j.f); }
      D.draw(c, q);
    };
  };

  /* ---------- สวนหมอก: ผีเสื้อเรียงเป็นจำนวนวัน ---------- */
  const wing = once('wing', () => [img('forest/wing'), img('forest/wing2')]);
  function moth(c, x, y, z, a, f, i) { const im = wing()[i & 1]; if (!im.naturalWidth) return; const W = z * im.naturalWidth / im.naturalHeight; c.save(); c.translate(x, y); c.rotate(a); for (const sg of [-1, 1]) { c.save(); c.scale(sg * (.22 + .78 * Math.abs(f)), 1); c.drawImage(im, 0, -z * .62, W, z); c.restore(); } c.fillStyle = '#2b3d3a'; c.beginPath(); c.ellipse(0, -z * .02, z * .035, z * .20, 0, 0, TAU); c.fill(); c.restore(); }
  make.flutter = once('flutter', () => {
    const box = box_('flutter'), cv = $('canvas', box), N = 96; wing(); let M = [], key = '', away = 0, px = .5, py = .4;
    const fit = ratio => { const n = days(), k = n + '/' + ratio.toFixed(2); if (k === key) return; key = k; const text = n > 0 ? String(n) : '', P = dots(text, N, .52, .80); if (!M.length) M = P.map((p, i) => ({ x: R() * 1.4 - .2, y: 1.1 + R() * .4, vx: 0, vy: 0, p: R() * 6, i, s: .056 + R() * .022 })); M.forEach((m, i) => { const p = P[i % P.length]; m.hx = p[0]; m.hy = (ratio - .52) * .46 + p[1]; }); };
    const st = stage(cv, (c, w, h, q, t) => {
      const ratio = h / w; fit(ratio); glow(c, w / 2, h * .46, w * .56, '255,255,238', .95); glow(c, w / 2, h * .46, w * .30, '236,250,226', .8);
      for (const m of M) { const free = t < away; let ax, ay; if (free) { const dx = m.x - px, dy = m.y - py, d = Math.hypot(dx, dy) || .01; ax = dx / d * Math.max(0, .5 - d) * 5 + Math.sin(t / 340 + m.p) * 1.1; ay = dy / d * Math.max(0, .5 - d) * 5 + Math.cos(t / 420 + m.p * 2) * 1.1 - .2; } else { ax = (m.hx - m.x) * 7; ay = (m.hy - m.y) * 7; } m.vx += (ax - m.vx * (free ? 1.4 : 4.2)) * q; m.vy += (ay - m.vy * (free ? 1.4 : 4.2)) * q; m.x += m.vx * q; m.y += m.vy * q; if (calm) { m.x = m.hx; m.y = m.hy; }
        const v = Math.hypot(m.vx, m.vy), f = calm ? 1 : v > .06 ? Math.sin(t / 48 + m.p) : .62 + .38 * Math.sin(t / 620 + m.p); moth(c, m.x * w, (m.y + Math.sin(t / 700 + m.p) * .004) * w, m.s * w * 1.25, v > .06 ? Math.atan2(m.vy, m.vx) + TAU / 4 : Math.sin(m.p) * .5, f, m.i); }
      for (let i = 0; i < 14; i++) { const k = (t / 7000 + i * .618) % 1; glow(c, w * ((i * .377 + .02 * Math.sin(t / 900 + i)) % 1), h * (1 - k), 6, '255,246,190', .7 * Math.sin(k * Math.PI)); }
    });
    box.onclick = e => { const w = cv.clientWidth, [x, y] = e.clientX ? at(cv, e) : [w / 2, cv.clientHeight / 2]; px = x / w; py = y / w; away = performance.now() + 1700; Music.ping([76, 81, 85, 88]); st.go(); }; greet(box, () => { away = performance.now() + 900; px = .5; py = .9; st.go(); }, 200);
  });

  /* ---------- สวนหมอก: กระดิ่งลม ---------- */
  make.chimes = once('chimes', () => {
    const box = box_('chimes'), cv = $('canvas', box), im = img('forest/bell'), top = img('forest/wisteria'), F = flakes(); const B = [[.14, .20, .20, 88], [.32, .34, .235, 84], [.51, .24, .26, 81], [.69, .37, .225, 86], [.86, .22, .19, 91]].map(([x, y, s, n]) => ({ x, y, s, n, a: 0, v: 0, r: 0 })); let last = null;
    const ring = (b, v) => { if (Math.abs(b.v) < 1.2) { Music.ping([b.n, b.n + 12]); b.r = 1; } b.v += v; };
    const st = stage(cv, (c, w, h, q, t) => {
      glow(c, w / 2, h * .5, w * .55, '252,255,236', .95);
      for (const b of B) { b.v += (-b.a * 26 - b.v * .9 + (calm ? 0 : Math.sin(t / 1300 + b.x * 9) * .22)) * q; b.a += b.v * q; b.r *= Math.exp(-q * 1.5); const X = b.x * w, z = b.s * w * 2.0, L = b.y * h; c.save(); c.translate(X, h * .10); c.rotate(b.a); c.strokeStyle = '#a98d55'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, L + 2); c.stroke(); if (b.r > .03) for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(0, L + z * .28, z * (.22 + (1 - b.r) * (.5 + i * .25)), 0, TAU); c.strokeStyle = `rgba(214,178,98,${b.r * .6})`; c.lineWidth = 1.4; c.stroke(); } if (im.naturalWidth) { const W = z * im.naturalWidth / im.naturalHeight; c.drawImage(im, -W / 2, L - z * .025, W, z); } c.restore(); }
      if (top.naturalWidth) c.drawImage(top, 0, 0, top.naturalWidth, top.naturalHeight * .5, -w * .06, -h * .06, w * 1.12, w * 1.12 * top.naturalHeight * .5 / top.naturalWidth); if (R() < q * .8) F.add(R() * w, h * .12, .9); F.draw(c, q, h);
    });
    const gust = () => { B.forEach((b, i) => setTimeout(() => { ring(b, 2.6 - i * .2); st.go(); }, i * 130)); for (let i = 0; i < 9; i++) F.add(cv.clientWidth * R(), cv.clientHeight * .12); };
    let mv = 0; const hit = e => { const [x] = at(cv, e), w = cv.clientWidth; if (last !== null) for (const b of B) { const X = b.x * w; if ((last - X) * (x - X) <= 0 && last !== x) ring(b, clamp((x - last) / 14, -3.4, 3.4)); } last = x; st.go(); };
    box.onpointerdown = e => { mv = 0; last = at(cv, e)[0]; const w = cv.clientWidth; for (const b of B) if (Math.abs(b.x * w - last) < b.s * w * .45) ring(b, 2.4); st.go(); }; box.onpointermove = e => { if (last === null && e.pointerType !== 'mouse') return; mv += Math.abs(e.movementX); hit(e); }; box.onpointerup = box.onpointercancel = box.onpointerleave = () => { last = null; };
    box.onclick = e => { if (!e.clientX) gust(); }; greet(box, gust, 500);
  });
  fin.forest = () => {
    let P = null, key = ''; wing(); const M = Array.from({ length: 9 }, () => ({ x: R(), y: .36 + R() * .26, p: R() * 6, s: .05 + R() * .035, v: .03 + R() * .03 }));
    return (c, w, h, s, t, q, { label, WD }) => {
      if (key !== label) { key = label; P = dots(label, 420, .20, .94).map(([x, y]) => ({ hx: x, hy: y, x: R(), y: -.9 * R() - .1, p: R() * 6, d: R() * 1.6, z: .7 + R() * .6 })); }
      const W = Math.min(w * .92, WD * .92), x0 = (w - W) / 2, y0 = Math.min(h * .78, h * .875 - W * .19); c.fillStyle = '#0c1f1a55'; const G = c.createRadialGradient(w / 2, h * .85, 0, w / 2, h * .85, W * .62); G.addColorStop(0, '#0a1c17b0'); G.addColorStop(1, '#0a1c1700'); c.fillStyle = G; c.fillRect(0, h * .55, w, h * .45);
      // หิ่งห้อยบินลงมาจากพุ่มไม้ แล้วเกาะเป็นชื่อแขก
      c.globalCompositeOperation = 'lighter'; for (const o of P) { const k = ease(clamp((s - .5 - o.d) / 2.6)), X = x0 + (o.x + (o.hx - o.x) * k + Math.sin(s * .9 + o.p) * .05 * (1 - k)) * W, Y = y0 + (o.y + (o.hy - o.y) * k + Math.cos(s * 1.1 + o.p) * .05 * (1 - k)) * W, b = .62 + .38 * Math.sin(s * 2.6 + o.p); glow(c, X, Y, WD * .013 * o.z, '196,240,120', .50 * b); c.globalAlpha = .55 + .45 * b; c.fillStyle = '#fbffd8'; c.beginPath(); c.arc(X, Y, WD * .0030 * o.z + .3, 0, TAU); c.fill(); c.globalAlpha = 1; } c.globalCompositeOperation = 'source-over';
      const a = clamp((s - 3.6) / 1.5) * .55; if (a > 0) { c.globalAlpha = a; write(c, label, w / 2, y0 + W * .106, W * .184, W * .94, '#e9ffc0'); c.globalAlpha = 1; }
      M.forEach((m, i) => { const x = ((m.x + s * m.v) % 1.2 - .1) * w, y = (m.y + .05 * Math.sin(s * 1.3 + m.p)) * h; c.globalAlpha = .85; moth(c, x, y, m.s * WD, .9 + Math.sin(s + m.p) * .4, Math.sin(s * 11 + m.p), i); c.globalAlpha = 1; });
    };
  };

  /* ---------- งานวัด: ชิงช้าสวรรค์ ---------- */
  const gond = once('gond', () => [0, 1, 2, 3].map(i => img('fair/gond' + i))), balls = once('balls', () => [0, 1, 2, 3, 4].map(i => img('fair/ball' + i)));
  const lampArt = once('lampArt', () => { const v = document.createElement('canvas'); v.width = v.height = 64; const c = v.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fffdf0'); g.addColorStop(.16, '#fff0bd'); g.addColorStop(.26, '#ffc45eb0'); g.addColorStop(1, '#ff9a3000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return v; });
  const bulb = (c, x, y, r, on) => { if (on < 1) { c.fillStyle = '#6b5a86'; c.beginPath(); c.arc(x, y, r * .30, 0, TAU); c.fill(); } if (on > .02) { c.globalAlpha = on; c.drawImage(lampArt(), x - r * 1.5, y - r * 1.5, r * 3, r * 3); c.globalAlpha = 1; } };
  make.wheel = once('wheel', () => {
    const box = box_('wheel'), cv = $('canvas', box), Gd = gond(), N = 12, K = 60; let a = 0, v = .22, all = 0, wave_ = 0, drag = null, lit = 0; const stars = Array.from({ length: 70 }, () => [R(), R() * .8, R() * 6, .5 + R()]);
    const st = stage(cv, (c, w, h, q, t) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f0e34'); g.addColorStop(.6, '#3b2a74'); g.addColorStop(1, '#a4557e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (const [x, y, p, s] of stars) { c.globalAlpha = .35 + .4 * Math.sin(t / 700 + p); c.fillRect(x * w, y * h, s * 1.4, s * 1.4); } c.globalAlpha = 1;
      if (!drag) v += ((v < 0 ? -.22 : .22) - v) * (1 - Math.exp(-q * .7)); a += v * q; const on = t < all ? 1 : .18 + .82 * near(); lit += (on - lit) * (calm ? 1 : 1 - Math.exp(-q * 2.4));
      const cx = w / 2, cy = h * .455, r = w * .365; glow(c, cx, cy, w * .60, '255,176,96', .12 + .34 * lit); c.lineCap = 'round';
      for (const sg of [-1, 1]) { c.strokeStyle = '#d9d2ea'; c.lineWidth = w * .018; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + sg * w * .24, h * .94); c.stroke(); for (let i = 1; i < 12; i++) { const k = i / 12; bulb(c, cx + sg * w * .24 * k, cy + (h * .94 - cy) * k, w * .017, i / 12 < lit ? 1 : 0); } }
      c.fillStyle = '#2a1c4c'; c.fillRect(0, h * .94, w, h * .06);
      c.lineWidth = w * .006; c.strokeStyle = '#efe9fb'; for (let i = 0; i < N; i++) { const p = a + i / N * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(p) * r, cy + Math.sin(p) * r); c.stroke(); for (let j = 2; j < 9; j++) { const u = j / 9, k = (t / 900 - u) % 1; bulb(c, cx + Math.cos(p) * r * u, cy + Math.sin(p) * r * u, w * .013, ((i + .5) / N < lit ? 1 : 0) * (.45 + .55 * Math.max(0, Math.cos(k * TAU)))); } }
      for (const [k, l] of [[1, .013], [.86, .008], [.42, .007]]) { c.lineWidth = w * l; c.beginPath(); c.arc(cx, cy, r * k, 0, TAU); c.stroke(); }
      for (let i = 0; i < K; i++) { const p = a + i / K * TAU, m = ((i + Math.floor(t / 130)) % 4 === 0) ? 1 : .72; bulb(c, cx + Math.cos(p) * r, cy + Math.sin(p) * r, w * .021, i / K < lit ? m : 0); }
      c.fillStyle = '#d8473f'; c.beginPath(); c.arc(cx, cy, r * .13, 0, TAU); c.fill(); c.fillStyle = '#ffe3a4'; heart(c, cx, cy, r * .075); c.fill();
      for (let i = 0; i < N; i++) { const p = a + (i + .5) / N * TAU, im = Gd[i % 4], z = w * .135, x = cx + Math.cos(p) * r, y = cy + Math.sin(p) * r; if (!im.naturalWidth) continue; const W = z * im.naturalWidth / im.naturalHeight; c.save(); c.translate(x, y); c.rotate(clamp(-v * .10, -.5, .5) + Math.sin(t / 700 + i) * .04); c.drawImage(im, -W / 2, -z * .04, W, z); c.restore(); }
    });
    const spin = () => { v = 3.4; all = performance.now() + 5200; Music.ping([72, 76, 79, 84, 88]); st.go(); }, ang = e => { const [x, y] = at(cv, e); return Math.atan2(y - cv.clientHeight * .455, x - cv.clientWidth / 2); }; let mv = 0;
    box.onpointerdown = e => { drag = { a: ang(e), t: performance.now() }; mv = 0; }; box.onpointermove = e => { if (!drag) return; const n = ang(e), now = performance.now(); let d = n - drag.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; mv += Math.abs(e.movementX) + Math.abs(e.movementY); if (mv > 6) try { box.setPointerCapture(e.pointerId); } catch { } a += d; v = clamp(d / Math.max(.008, (now - drag.t) / 1000), -6, 6); drag = { a: n, t: now }; if (mv > 40) all = now + 3000; st.go(); }; box.onpointerup = box.onpointercancel = () => { drag = null; };
    box.onclick = () => { if (mv < 8) spin(); }; greet(box, spin, 300);
  });

  /* ---------- งานวัด: ปาลูกโป่ง ---------- */
  make.darts = once('darts', () => {
    const box = box_('darts'), cv = $('canvas', box), I = balls(), COLS = 5, ROWS = 4, P = [], C = ['#e0463f', '#fff1dc', '#f4ad33', '#2fa39c', '#f28f8a'], E = Array.from({ length: COLS * ROWS }, (_, i) => ({ c: i % COLS, r: Math.floor(i / COLS), i: (i * 3 + Math.floor(i / COLS)) % 5, up: 1, at: 0, p: R() * 6 })); let won = 0;
    const burst = (x, y, col, n) => { for (let i = 0; i < n; i++) { const a = R() * TAU, v = 60 + R() * 220; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, l: .9 + R() * .8, c: R() < .6 ? col : C[Math.floor(R() * 5)], s: 3 + R() * 5, a: R() * 6, w: (R() - .5) * 14 }); } };
    const geo = (w, h) => ({ x0: w * .10, y0: h * .245, cw: w * .80 / COLS, ch: h * .66 / ROWS });
    const st = stage(cv, (c, w, h, q, t) => {
      const g = geo(w, h), r = w * .04; c.save(); c.shadowColor = '#1b0f3a88'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = '#c98a35'; c.beginPath(); c.roundRect(w * .035, h * .10, w * .93, h * .87, r); c.fill(); c.restore(); c.fillStyle = '#2b2768'; c.beginPath(); c.roundRect(w * .06, h * .12, w * .88, h * .83, r * .7); c.fill(); glow(c, w / 2, h * .55, w * .5, '150,110,230', .35);
      // รางวัลหลังลูกโป่ง: หัวใจที่ค่อย ๆ เห็นชัดขึ้น
      const left = E.filter(e => e.up > .5).length, k = 1 - left / E.length; c.globalAlpha = .18 + .82 * k; c.fillStyle = '#ff8f84'; heart(c, w / 2, h * .57, w * .20 * (1 + .04 * Math.sin(t / 260) * k)); c.fill(); c.globalAlpha = 1; if (k > .3) glow(c, w / 2, h * .57, w * .34, '255,170,140', .5 * k);
      for (const e of E) { if (!e.up && t > e.at) e.up = .01; if (e.up > 0 && e.up < 1) e.up = Math.min(1, e.up + q * 2.6); if (e.up <= 0) continue; const im = I[e.i], z = g.cw * 1.02 * (1 + .10 * Math.sin(e.up * Math.PI)) * ease(e.up), x = g.x0 + (e.c + .5) * g.cw + Math.sin(t / 800 + e.p) * 1.6, y = g.y0 + (e.r + .5) * g.ch; if (im.naturalWidth) c.drawImage(im, x - z / 2, y - z * .60, z, z * im.naturalHeight / im.naturalWidth); }
      // ชายผ้าใบริ้วกับหลอดไฟด้านบน
      const n = 9; for (let i = 0; i < n; i++) { const x = w * .01 + i * w * .98 / n, W = w * .98 / n; c.fillStyle = i % 2 ? '#fff0d8' : '#d8473f'; c.beginPath(); c.moveTo(x, h * .01); c.lineTo(x + W, h * .01); c.lineTo(x + W, h * .13); c.arc(x + W / 2, h * .13, W / 2, 0, Math.PI); c.closePath(); c.fill(); } const sh = c.createLinearGradient(0, 0, 0, h * .19); sh.addColorStop(0, '#ffffff40'); sh.addColorStop(.5, '#ffffff00'); sh.addColorStop(1, '#3a102055'); c.fillStyle = sh; c.fillRect(w * .01, h * .01, w * .98, h * .12); for (let i = 0; i <= n; i++) bulb(c, w * .01 + i * w * .98 / n, h * .135, w * .030, (i + Math.floor(t / 420)) % 2 ? 1 : .55);
      for (let i = P.length; i--;) { const p = P[i]; p.t += q; if (p.t > p.l) { P.splice(i, 1); continue; } p.vy += 420 * q; p.vx *= Math.exp(-q * 1.6); p.x += p.vx * q; p.y += p.vy * q; c.save(); c.translate(p.x, p.y); c.rotate(p.a + p.w * p.t); c.globalAlpha = Math.min(1, (p.l - p.t) * 3); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s * .3, p.s, p.s * .6); c.restore(); }
    });
    const pop = e => { const w = cv.clientWidth, h = cv.clientHeight, g = geo(w, h), x = g.x0 + (e.c + .5) * g.cw, y = g.y0 + (e.r + .5) * g.ch; e.up = 0; e.at = performance.now() + 9000; burst(x, y, C[e.i], 16); Music.ping([74 + (won++ % 6) * 2]); if (E.every(o => o.up <= 0)) { burst(w / 2, h * .5, '#ff8f84', 90); Music.ping([72, 76, 79, 84, 88]); E.forEach((o, i) => { o.at = performance.now() + 2200 + i * 60; }); } st.go(); };
    const some = () => { E.filter(e => e.up > .9).sort(() => R() - .5).slice(0, 4).forEach((e, i) => setTimeout(() => e.up > .5 && pop(e), i * 170)); };
    box.onclick = e => { if (!e.clientX) return some(); const w = cv.clientWidth, h = cv.clientHeight, g = geo(w, h), [x, y] = at(cv, e), c = Math.floor((x - g.x0) / g.cw), r = Math.floor((y - g.y0) / g.ch), o = E.find(o => o.c === c && o.r === r && o.up > .4); if (o) pop(o); }; greet(box, some, 700);
  });
  fin.fair = () => {
    const S = show(), B = balls(); let next = .3, i = 0; const F = Array.from({ length: 16 }, (_, k) => ({ x: k % 2 ? .02 + R() * .13 : .85 + R() * .13, d: R() * 6, i: k % 5, s: .06 + R() * .05, v: .10 + R() * .06 }));
    return (c, w, h, s, t, q, { label, WD }) => {
      const line = h * 2; if (s > next && s < 60) { next = s + (i < 3 ? .5 : 1.2); S.fire(w / 2 + (R() - .5) * Math.min(w * .85, WD), h * .72, h * (.30 + R() * .16), WD * (.14 + R() * .10), i++ % 3 === 0); } S.draw(c, q, line);
      for (const b of F) { const k = (s * b.v + b.d / 6) % 1.25, im = B[b.i], z = b.s * WD * 1.3; if (im.naturalWidth) { c.globalAlpha = .92; c.drawImage(im, b.x * w - z / 2 + Math.sin(s + b.d) * 8, h * (1.05 - k), z, z * 1.25); c.globalAlpha = 1; } }
      // ป้ายไฟงานวัด หลอดวิ่งรอบกรอบ
      const u = ease(clamp(s / 1.4)), W = Math.min(w * .90, WD * .86), H = W * .25, x = w / 2 - W / 2, y = Math.min(h * .79, h * .885 - H) + (1 - u) * h * .3, r = H * .32; c.save(); c.shadowColor = '#140a30cc'; c.shadowBlur = 22; c.shadowOffsetY = 8; const g = c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, '#e4544a'); g.addColorStop(1, '#a92f34'); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, W, H, r); c.fill(); c.restore(); c.fillStyle = '#23184e'; c.beginPath(); c.roundRect(x + H * .16, y + H * .16, W - H * .32, H * .68, r * .6); c.fill();
      const n = 44, L = 2 * (W + H) - 8 * r + TAU * r, pt = d => { const e = H * .08, X = x + e, Y = y + e, Q = W - 2 * e, Z = H - 2 * e, p = d * 2 * (Q + Z); return p < Q ? [X + p, Y] : p < Q + Z ? [X + Q, Y + p - Q] : p < 2 * Q + Z ? [X + Q - (p - Q - Z), Y + Z] : [X, Y + Z - (p - 2 * Q - Z)]; }; for (let k = 0; k < n; k++) { const [X, Y] = pt(k / n); bulb(c, X, Y, H * .085, s * 26 > k ? ((k + Math.floor(s * 7)) % 3 ? 1 : .35) : 0); }
      const on = s < 1.6 ? 0 : s < 2.3 ? (Math.sin(s * 60) > .2 ? .9 : .25) : 1; c.shadowColor = '#ffb347'; c.shadowBlur = 18 * on; write(c, label, w / 2, y + H * .52, H * .40, W - H * .55, on > .5 ? '#fff0c4' : '#6a5a96'); c.shadowBlur = 0;
    };
  };

  /* ---------- ทะยานสู่ดวงจันทร์: จรวดเดินทางตามวันที่เหลือ ---------- */
  const ship = once('ship', () => img('space/rocket')), stars_ = n => Array.from({ length: n }, () => [R(), R(), R() * 6, .5 + R() * 1.1]);
  const night_ = (c, w, h, t, S, g3) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1038'); g.addColorStop(.6, '#33297a'); g.addColorStop(1, g3); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (const [x, y, p, s] of S) { c.globalAlpha = .35 + .4 * Math.sin(t / 800 + p); c.beginPath(); c.arc(x * w, y * h, s, 0, TAU); c.fill(); } c.globalAlpha = 1; };
  /** จรวดหันหัวไปทางมุม a (0 = ขวา) สูง z มีไฟท้ายแรง f */
  const fly = (c, x, y, a, z, f, t) => {
    const im = ship(), W = z * im.naturalWidth / (im.naturalHeight || 1); if (!im.naturalWidth) return; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2);
    if (f > 0) { c.globalCompositeOperation = 'lighter'; glow(c, 0, z * .56, z * .34 * (1 + f * .5), '255,150,80', .5 * f); for (const [k, l, col] of [[1, 1, '#ff7a3399'], [.66, .74, '#ffb14fcc'], [.34, .46, '#fff3d0']]) { const L = z * (.30 + .42 * f) * l * (.93 + .07 * Math.sin(t / 28 + k * 9)), b = z * .070 * k; c.fillStyle = col; c.beginPath(); c.moveTo(-b, z * .44); c.quadraticCurveTo(-b * 1.9, z * .44 + L * .38, 0, z * .44 + L); c.quadraticCurveTo(b * 1.9, z * .44 + L * .38, b, z * .44); c.fill(); } c.globalCompositeOperation = 'source-over'; }
    c.drawImage(im, -W / 2, -z / 2, W, z); c.restore();
  };
  make.voyage = once('voyage', () => {
    const box = box_('voyage'), cv = $('canvas', box), moon = img('space/moon'), earth = img('space/earth'), S = stars_(90), H = hearts(), D = []; let go = 0, shown = 0;
    // เส้นทางโค้งจากโลกถึงดวงจันทร์ k = 0..1
    const way = (k, w, h) => { const a = [w * .22, h * .80], b = [w * .92, h * .80], d = [w * .17, h * .40], e = [w * .70, h * .285], m = 1 - k; return [0, 1].map(i => m ** 3 * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * d[i] + k ** 3 * e[i]); };
    const st = stage(cv, (c, w, h, q, t) => {
      night_(c, w, h, t, S, '#8a5a9c'); const home = .16 + .80 * near(), mx = w * .74, my = h * .20, mr = w * .165, er = w * .27; shown += (home - shown) * (calm ? 1 : 1 - Math.exp(-q * 1.6));
      glow(c, mx, my, mr * 2.3, '255,232,205', .42); c.save(); c.translate(mx, my); c.rotate(t / 46000); pic(c, moon, -mr, -mr, mr * 2, mr * 2); c.restore(); glow(c, w * .13, h * .93, er * 1.6, '96,160,255', .40); pic(c, earth, w * .13 - er, h * .93 - er, er * 2, er * 2);
      const s = go ? (t - go) / 1000 : 9, on = s < 5.4; if (go && !on) { go = 0; shown = home; }
      // เร่งเครื่อง: ไปถึงดวงจันทร์ วนหนึ่งรอบ แล้วเที่ยวใหม่ออกจากโลก
      const orbit = a => [mx + Math.cos(a) * mr * 1.42, my + Math.sin(a) * mr * 1.42]; const k = !on ? shown : s < 1.5 ? shown + (1 - shown) * ease(s / 1.5) : s < 3.5 ? 1 : home * ease((s - 3.5) / 1.9), far = on && s < 3.5 ? 1 : k;
      for (let i = 1; i < 44; i++) { const u = i / 44, [x, y] = way(u, w, h), lit = u < far; c.fillStyle = lit ? '#ffd58a' : '#ffffff66'; c.beginPath(); c.arc(x, y, lit ? 2.5 : 1.7, 0, TAU); c.fill(); }
      const bob = on ? 0 : Math.sin(t / 700) * 2.2; let p, a, z = w * .235, f = on ? 1 : .32;
      if (on && s >= 1.5 && s < 3.5) { const v = (s - 1.5) / 2, a0 = Math.atan2(h * .285 - my, w * .70 - mx), e = a0 + v * TAU; p = orbit(e); const n = orbit(e + .02); a = Math.atan2(n[1] - p[1], n[0] - p[0]); z *= .72; if (v > .1 && R() < q * 10) H.add(p[0], p[1], 1, w * .035); }
      else { p = way(k, w, h); const n = way(Math.min(1, k + .012), w, h), o = way(Math.max(0, k - .012), w, h); a = Math.atan2(n[1] - o[1], n[0] - o[0]); z *= 1 - .28 * k; if (on && s >= 3.5) c.globalAlpha = clamp((s - 3.5) * 4); }
      if (!calm && R() < q * (on ? 46 : 9)) D.push({ x: p[0] - Math.cos(a) * z * .6, y: p[1] - Math.sin(a) * z * .6, t: 0, s: 1 + R() * 1.8 }); for (let i = D.length; i--;) { const d = D[i]; d.t += q; if (d.t > 1.3) { D.splice(i, 1); continue; } c.fillStyle = '#ffd9a0'; const g = c.globalAlpha; c.globalAlpha = g * (1 - d.t / 1.3); c.beginPath(); c.arc(d.x, d.y, d.s, 0, TAU); c.fill(); c.globalAlpha = g; }
      fly(c, p[0], p[1] + bob, a, z, f, t); c.globalAlpha = 1; H.draw(c, q);
    });
    const boost = () => { if (calm || go) return; go = performance.now(); Music.ping([60, 64, 67, 72, 76, 79]); st.go(); }; box.onclick = boost; greet(box, boost, 900);
  });

  /* ---------- ทะยานสู่ดวงจันทร์: ดวงจันทร์หมุนได้ แขกแตะเพื่อปักธง ---------- */
  make.moonflag = once('moonflag', () => {
    const box = box_('moonflag'), cv = $('canvas', box), map = img('space/moonmap'), flag = img('space/flag'), rose = img('space/bloom'), earth = img('space/earth'), S = stars_(80), H = hearts(), F = [], N = 300, W = 1024, HH = 512, TILT = .32; let yaw = 0, v = .16, drag = null, mv = 0, tex = null, count = 0;
    // จุดบนจอ → พิกัดบนดวงจันทร์ คำนวณครั้งเดียว ตอนหมุนแค่เลื่อนลองจิจูดจึงลื่นบนมือถือ
    const lens = document.createElement('canvas'); lens.width = lens.height = N; const k2 = lens.getContext('2d'), out = k2.createImageData(N, N), I = [], ct = Math.cos(TILT), sn = Math.sin(TILT);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x + .5) / N * 2 - 1, Y = (y + .5) / N * 2 - 1, r = X * X + Y * Y; if (r > 1) continue; const Z = Math.sqrt(1 - r), y2 = Y * ct + Z * sn, z2 = -Y * sn + Z * ct; I.push([(y * N + x) * 4, Math.min(HH - 1, Math.floor((Math.asin(clamp(y2, -1, 1)) / Math.PI + .5) * HH)) * W, (Math.atan2(X, z2) / TAU + 1) * W, .50 + .66 * clamp(-.42 * X - .48 * Y + .72 * Z), Math.min(1, (1 - Math.sqrt(r)) * N / 3)]); }
    const paint = () => { if (!tex) { if (!map.naturalWidth) return; const m = document.createElement('canvas'); m.width = W; m.height = HH; const c = m.getContext('2d', { willReadFrequently: true }); c.drawImage(map, 0, 0, W, HH); tex = c.getImageData(0, 0, W, HH).data; } const d = out.data, sh = ((yaw / TAU) % 1 + 1) * W; for (const [p, row, lon, l, a] of I) { const q = (row + (Math.floor(lon + sh) & (W - 1))) * 4; d[p] = tex[q] * l; d[p + 1] = tex[q + 1] * l; d[p + 2] = tex[q + 2] * l; d[p + 3] = a * 255; } k2.putImageData(out, 0, 0); };
    const geo = (w, h) => [w / 2, h * .565, w * .315], pos = f => { const a = f.lon - yaw, X = Math.sin(a) * Math.cos(f.lat), z = Math.cos(a) * Math.cos(f.lat), y = Math.sin(f.lat); return [X, y * ct - z * sn, y * sn + z * ct]; };
    const st = stage(cv, (c, w, h, q, t) => {
      night_(c, w, h, t, S, '#7a4f97'); if (!drag) { v += ((v < 0 ? -.16 : .16) - v) * (1 - Math.exp(-q * 1.2)); yaw += v * q; } paint(); const [x, y, r] = geo(w, h); pic(c, earth, w * .06, h * .05, w * .15, w * .15); glow(c, x, y, r * 1.75, '255,226,200', .38);
      const put = f => { const [X, Y, Z] = f.p, u = clamp((t - f.t) / 520), pop = calm ? 1 : u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 9) : 1, im = f.k ? rose : flag, L = r * (f.k ? .36 : .62) * pop, W_ = L * (im.naturalWidth || 1) / (im.naturalHeight || 1); if (!im.naturalWidth) return; c.save(); c.translate(x + X * r, y + Y * r); c.rotate(clamp(X, -1, 1) * .75 + Math.sin(t / 600 + f.lon) * .015); if (f.k) c.drawImage(im, -W_ / 2, -L * .60, W_, L); else { c.fillStyle = '#2a245a55'; c.beginPath(); c.ellipse(0, 0, L * .09, L * .035, 0, 0, TAU); c.fill(); c.drawImage(im, -W_ * .115, -L * .97, W_, L); } c.restore(); };
      for (const f of F) f.p = pos(f); F.sort((a, b) => a.p[2] - b.p[2]); for (const f of F) if (f.p[2] < -.05 && Math.hypot(f.p[0], f.p[1]) > .8) put(f); if (tex) c.drawImage(lens, x - r, y - r, r * 2, r * 2); for (const f of F) if (f.p[2] >= -.05) put(f); H.draw(c, q);
    });
    const plant = (X, Y) => { const Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), y = Y * ct + Z * sn, z = -Y * sn + Z * ct; F.push({ lat: Math.asin(clamp(y, -1, 1)), lon: Math.atan2(X, z) + yaw, t: performance.now(), k: count % 3 === 2 }); if (F.length > 14) F.splice(F.indexOf(F.reduce((a, b) => a.t < b.t ? a : b)), 1); count++; const w = cv.clientWidth, h = cv.clientHeight, [x, y0, r] = geo(w, h); H.add(x + X * r, y0 + Y * r - 14, 4, w * .036); Music.ping([67 + (count * 5) % 12, 74 + (count * 5) % 12]); st.go(); };
    const some = () => [[-.42, -.30], [.38, -.05], [-.05, .34]].forEach(([a, b], i) => setTimeout(() => plant(a + R() * .1, b + R() * .1), i * 420));
    box.onpointerdown = e => { drag = { x: e.clientX, t: performance.now() }; mv = 0; }; box.onpointermove = e => { if (!drag) return; const d = e.clientX - drag.x, now = performance.now(); mv += Math.abs(d); if (mv > 6) try { box.setPointerCapture(e.pointerId); } catch { } const a = -d / (cv.clientWidth * .315); yaw += a; v = clamp(a / Math.max(.008, (now - drag.t) / 1000), -5, 5); drag = { x: e.clientX, t: now }; st.go(); }; box.onpointerup = box.onpointercancel = () => { drag = null; };
    box.onclick = e => { if (mv >= 8) { mv = 0; return; } if (!e.clientX) return some(); const [px, py] = at(cv, e), [x, y, r] = geo(cv.clientWidth, cv.clientHeight), X = (px - x) / r, Y = (py - y) / r, d = Math.hypot(X, Y), k = d > .93 ? .93 / d : 1; plant(X * k, Y * k); }; greet(box, some, 500);
  });

  /* จรวดลากป้ายชื่อแขกบินผ่านดวงจันทร์ */
  fin.space = () => {
    const S = stars_(90), H = hearts(), M = Array.from({ length: 9 }, (_, i) => ({ t: 1 + i * 1.5 + R(), x: .1 + R() * .7, y: .05 + R() * .28 })); let tag = null;
    return (c, w, h, s, t, q, { label, WD }) => {
      c.fillStyle = '#fff'; for (const [x, y, p, r] of S) { c.globalAlpha = .4 + .4 * Math.sin(s * 1.7 + p); c.beginPath(); c.arc(x * w, y * h * .6, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
      for (const m of M) { const k = ((s - m.t) % 13.5) / .8; if (k < 0 || k > 1) continue; const x = (m.x + k * .22) * w, y = (m.y + k * .10) * h, g = c.createLinearGradient(x, y, x - 90, y - 60); g.addColorStop(0, `rgba(255,246,220,${Math.sin(k * Math.PI)})`); g.addColorStop(1, 'rgba(255,246,220,0)'); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 90, y - 60); c.stroke(); }
      const W = Math.min(w * .66, WD * .66), B = W * .27, z = W * .42, all = W + z * 1.12, k = ease(clamp(s / 2.8)), x0 = w / 2 - all / 2 - (1 - k) * (w / 2 + all), y = Math.min(h * .80, h * .875 - B * .6) + (1 - k) * h * .10 + Math.sin(s * 1.3) * 4;
      if (!tag) { const v = document.createElement('canvas'), r = 3; v.width = W * r; v.height = B * r; const g = v.getContext('2d'); g.scale(r, r); const e = g.createLinearGradient(0, 0, 0, B); e.addColorStop(0, '#fffaf2'); e.addColorStop(1, '#ffe3d2'); g.fillStyle = e; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, B); g.lineTo(0, B); g.lineTo(B * .30, B / 2); g.closePath(); g.fill(); g.fillStyle = '#ff6f4e'; g.fillRect(0, 0, W, B * .07); g.fillRect(0, B * .93, W, B * .07); write(g, label, W / 2 + B * .12, B * .52, B * .46, W - B * .85, '#262c63'); tag = v; }
      // ป้ายผ้าพลิ้วเป็นคลื่น วาดทีละแถบ
      const n = 46, wv = u => Math.sin(u * 7 - s * 4.2) * B * .09 * (1 - u * .75); c.save(); c.shadowColor = '#120d3a88'; c.shadowBlur = 0; for (let i = 0; i < n; i++) { const u = i / n, x = x0 + u * W, d = wv(u); c.drawImage(tag, u * tag.width, 0, tag.width / n, tag.height, x, y - B / 2 + d, W / n + .7, B); c.fillStyle = `rgba(38,28,90,${.10 + .10 * Math.sin(u * 7 - s * 4.2 + 1.4)})`; if (u > .10) c.fillRect(x, y - B / 2 + d, W / n + .7, B); } c.restore();
      const X = x0 + W + z * .62; c.strokeStyle = '#ffe0a6'; c.lineWidth = 1.6; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(x0 + W, y + g * B * .44 + wv(1)); c.lineTo(X - z * .44, y + g * z * .05); c.stroke(); }
      fly(c, X, y, Math.sin(s * 1.1) * .05, z, k < 1 ? .9 : .30, t); if (s > 2.6 && R() < q * 1.6) H.add(X + (R() - .5) * z, y - z * .2, 1, WD * .035); H.draw(c, q);
    };
  };

  /* ---------- สวนสัตว์ในฝัน: ขบวนสัตว์เดินไปที่ซุ้มดอกไม้ ---------- */
  // [แถวในแผ่นภาพ, ความกว้างช่องภาพ (เมตร), จุดเท้าในช่องภาพ, ระยะห่างจากตัวหน้า (เมตร), ระยะต่อหนึ่งรอบก้าว (เมตร)] ตรงกับ zoot.py walk
  const TROUPE = [[4, 1.36, .945, 0, .5], [4, 1.36, .945, .75, .5], [0, 3.15, .890, 2.42, 1.25], [3, 2.1, .940, 4.42, .95], [1, 4.2, .960, 6.32, 1.7], [2, 2.6, .925, 8.62, 1.2]];
  make.parade = once('parade', () => {
    const box = box_('parade'), cv = $('canvas', box), bg = img('zoo/park'), im = img('zoo/walk'), F = flakes(), H = hearts(); let go = 0, home = null, trail = 0;
    const st = stage(cv, (c, w, h, q, t) => {
      c.fillStyle = '#bfe0b0'; c.fillRect(0, 0, w, h); pic(c, bg, 0, 0, w, h);
      const m = w * .135, want = .40 + .30 * near(), s = go ? (t - go) / 1000 : 9, full = 10.5 * m; home ??= want; home += (want - home) * (calm ? 1 : 1 - Math.exp(-q)); // หัวขบวนเข้าใกล้ซุ้มขึ้นทุกวัน
      // ออกเดินลอดซุ้มจนสุดขบวน แล้วเดินเข้ามาใหม่จากซ้าย
      const A = 5.8, B = 2.6, out = w * (1.15 - home) + full; let x = home * w, run = 0;
      if (s < A) { const k = s / A; run = out * k * k * (1.6 - .6 * k); x += run; } else if (s < A + B) { const k = 1 - (1 - (s - A) / B) ** 2, L = home * w + w * .12; run = L * k; x = -w * .12 + run; } else if (go) go = 0;
      const on = s < A + B, foot = h * .935;
      if (im.naturalWidth) for (let i = TROUPE.length; i--;) {
        const [row, S, f, gap, step] = TROUPE[i], X = x - gap * m, z = S * m; if (X + z < 0 || X - z > w) continue; const cw = im.naturalWidth / 8, ch = im.naturalHeight / 5, u = on ? run / m / step + i * .37 : i * .37, k = Math.floor((u % 1) * 8) % 8, hop = on ? 0 : calm ? 0 : Math.max(0, Math.sin(t / 420 + i * 1.7)) * (row === 4 ? 3 : 1.1);
        const y = foot - (row === 1 || row === 2 ? h * .018 : i === 1 ? h * .012 : 0); c.fillStyle = '#4a5a2c38'; c.beginPath(); c.ellipse(X, y, z * .30, z * .045, 0, 0, TAU); c.fill(); c.drawImage(im, (on ? k : Math.floor((i * .37 % 1) * 8)) * cw, row * ch, cw, ch, X - z / 2, y - z * f - hop, z, z);
      }
      if (on && s < A && t > trail) { trail = t + 110; F.add(w * (.55 + R() * .4), h * (.42 + R() * .12)); if (R() < .35) H.add(w * .80, h * .45, 1, w * .035); }
      F.draw(c, q, h); H.draw(c, q);
    });
    const march = () => { if (calm || go) return; go = performance.now(); Music.ping([60, 64, 67, 72, 67, 72, 76]); st.go(); }; box.onclick = march; greet(box, march, 900);
  });

  /* ---------- สวนสัตว์ในฝัน: ป้อนผลไม้ลูกช้าง ---------- */
  const TIP = [[.761, .889], [.811, .872], [.892, .793], [.930, .691], [.935, .653], [.888, .755], [.715, .827], [.612, .671], [.618, .588], [.620, .582], [.864, .783], [.827, .290]]; // ตำแหน่งปลายงวงต่อเฟรม จาก zoot.py feed
  make.feeding = once('feeding', () => {
    const box = box_('feeding'), cv = $('canvas', box), bg = img('zoo/park'), im = img('zoo/feed'), fr = img('zoo/fruit'), F = flakes(), H = hearts(); let bite = null, n = 0, joy = false; const eaten = [0, 0, 0, 0];
    const slot = (i, w, h) => [w * (.20 + .20 * i), h * .885], KEY = [[0, 0], [.45, 3], [.80, 4], [1.55, 8], [2.05, 9], [2.45, 11], [3.6, 11]], frame = s => { for (let i = 1; i < KEY.length; i++) if (s < KEY[i][0]) { const [a, p] = KEY[i - 1], [b, r] = KEY[i]; return Math.min(r, Math.floor(p + (r - p) * (s - a) / (b - a) + .001)); } return 0; };
    const st = stage(cv, (c, w, h, q, t) => {
      c.fillStyle = '#bfe0b0'; c.fillRect(0, 0, w, h); if (bg.naturalWidth) { const W = bg.naturalWidth, G = W * .74; c.drawImage(bg, 0, bg.naturalHeight * .13, G, G * h / w, 0, 0, w, h); }
      const s = bite ? (t - bite.t) / 1000 : 9, k = bite ? frame(s) : 0, z = w * .94, X = w * .03, Y = h * .80 - z * .925, by = calm || bite ? 0 : Math.sin(t / 700) * 1.5, tip = i => [X + TIP[i][0] * z, Y + TIP[i][1] * z];
      c.fillStyle = '#4a5a2c40'; c.beginPath(); c.ellipse(X + z * .42, h * .795, z * .33, z * .040, 0, 0, TAU); c.fill();
      const cell = i => { if (!im.naturalWidth) return; const cw = im.naturalWidth / 6, ch = im.naturalHeight / 2; c.drawImage(im, i % 6 * cw, Math.floor(i / 6) * ch, cw, ch, X, Y + by, z, z); };
      if (bite && s > 3.35 && s < 3.6) { const a = (s - 3.35) / .25; c.globalAlpha = 1 - a; cell(11); c.globalAlpha = a; cell(0); c.globalAlpha = 1; } else cell(k);
      // ถาดไม้
      const tw = w * .84, th = h * .165, tx = (w - tw) / 2, ty = h * .802; c.save(); c.shadowColor = '#2f401f66'; c.shadowBlur = 14; c.shadowOffsetY = 5; const g = c.createLinearGradient(0, ty, 0, ty + th); g.addColorStop(0, '#e2b07c'); g.addColorStop(1, '#b37a46'); c.fillStyle = g; c.beginPath(); c.roundRect(tx, ty, tw, th, th * .32); c.fill(); c.restore(); c.fillStyle = '#fff5df'; c.beginPath(); c.roundRect(tx + th * .10, ty + th * .10, tw - th * .20, th * .80, th * .25); c.fill();
      const fruit = (i, x, y, r, a = 0) => { if (!fr.naturalWidth) return; const cw = fr.naturalWidth / 4; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(fr, i * cw, 0, cw, fr.naturalHeight, -r, -r, r * 2, r * 2); c.restore(); }, r = w * .092;
      for (let i = 0; i < 4; i++) { const [x, y] = slot(i, w, h), gone = bite && bite.i === i && s < 3.2; if (!gone) { eaten[i] = Math.min(1, eaten[i] + q * 3); fruit(i, x, y + (calm ? 0 : Math.sin(t / 500 + i * 1.6) * 1.6), r * ease(eaten[i]), 0); } else eaten[i] = 0; }
      if (bite) {
        const [x0, y0] = slot(bite.i, w, h);
        if (s < .62) { const u = ease(clamp(s / .55)), [x1, y1] = tip(3); fruit(bite.i, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * h * .10, r * (1 - .22 * u), u * .7); } else if (s < 1.62) { const [x1, y1] = tip(k); fruit(bite.i, x1, y1, r * .78 * (1 - clamp((s - 1.35) / .27)), .7 + (s - .62) * .8); }
        if (s > 2.2 && !joy) { joy = true; const [x1, y1] = tip(11); H.add(x1 - w * .03, y1, 9, w * .045); for (let i = 0; i < 16; i++) F.add(x1 - w * .25 + R() * w * .4, y1 - R() * h * .12); Music.ping([72, 76, 79, 84]); } if (s > 3.6) bite = null;
      }
      F.draw(c, q, h * .80); H.draw(c, q);
    });
    const feed = i => { if (bite) return; n++; bite = { i, t: performance.now() }; joy = false; Music.ping([64 + i * 3]); if (calm) { bite.t -= 2300; setTimeout(() => { bite = null; st.go(); }, 1400); } st.go(); };
    box.onclick = e => { if (!e.clientX) return feed(n % 4); const [x] = at(cv, e); feed(clamp(Math.round((x / cv.clientWidth - .20) / .20), 0, 3)); }; greet(box, () => feed(n % 4), 700);
  });

  /* ยีราฟสองตัวก้มคาบป้ายไม้ชื่อแขกลงมาให้ */
  const MOUTH = [.661, .578]; // ปากยีราฟในภาพ nod จาก zoot.py nod
  fin.zoo = () => {
    const im = img('zoo/nod'), F = flakes(), H = hearts(); let done = false;
    // ลบขอบตัดของภาพให้จางหาย จอกว้างหรือสูงแค่ไหนก็ไม่เห็นลำตัวขาดเป็นเส้นตรง
    let soft = null; const giraffe = () => { if (soft || !im.naturalWidth) return soft; const v = document.createElement('canvas'), c = v.getContext('2d'), w = v.width = im.naturalWidth, h = v.height = im.naturalHeight; c.drawImage(im, 0, 0); c.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[w * .24, 0], [0, h * .22]]) { const g = x ? c.createLinearGradient(0, 0, x, 0) : c.createLinearGradient(0, h, 0, h - y); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, w, h); } return soft = v; };
    return (c, w, h, s, t, q, { label, WD }) => {
      const k = ease(clamp(s / 1.9)), sw = Math.sin(s * 1.5) * (.05 * Math.exp(-Math.max(0, s - 1.9) * .5) + .012), W = Math.min(w * .74, WD * .72), B = W * .27, top = Math.min(h * .79, h - B - 122), G = W * 1.36, Z = G * 620 / 520, my = top - B * .42, dx = W * .40;
      const nod = Math.sin(s * 1.5) * 3; for (const g of [-1, 1]) { const j = giraffe(); if (!j) break; c.save(); c.translate(w / 2 + g * (dx + (1 - k) * w * .75), my + nod + (1 - k) * h * .06); c.scale(-g, 1); c.drawImage(j, -MOUTH[0] * G, -MOUTH[1] * Z, G, Z); c.restore(); }
      const y = my + nod; c.save(); c.globalAlpha = clamp((s - .9) / .6); c.translate(w / 2, y); c.rotate(sw);
      c.strokeStyle = '#e9cfa0'; c.lineWidth = 2.4; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(g * dx, 0); c.lineTo(g * dx, B * .46); c.stroke(); }
      c.shadowColor = '#12281a99'; c.shadowBlur = 18; c.shadowOffsetY = 6; const wd = c.createLinearGradient(0, B * .42, 0, B * 1.42); wd.addColorStop(0, '#d9a872'); wd.addColorStop(1, '#a8733f'); c.fillStyle = wd; c.beginPath(); c.roundRect(-W / 2, B * .42, W, B, B * .20); c.fill(); c.shadowColor = '#0000'; c.fillStyle = '#fff6e2'; c.beginPath(); c.roundRect(-W / 2 + B * .09, B * .51, W - B * .18, B * .82, B * .14); c.fill(); write(c, label, 0, B * .94, B * .46, W - B * .5, '#3a5a2e'); c.restore();
      if (s > 2 && !done) { done = true; H.add(w / 2, my - B * .3, 12, WD * .05); } if (R() < q * 5) F.add(R() * w, -12, 1); F.draw(c, q, h); H.draw(c, q);
    };
  };
}
