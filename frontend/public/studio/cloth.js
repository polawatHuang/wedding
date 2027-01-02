/* เครื่องมือร่วมของธีมผ้า โบว์ ลูกไม้ (worlds9.js worlds10.js) หน้าตาร่วมอยู่ใน cloth.css */
{
  const K = Theme.kit, { bits, spr, lin, clamp, ease, back, TAU, face, drift, run, loop, fitCv, behind } = K, D = document;
  /** ของตกแต่งในแต่ละส่วน: ธีมละชุด ซ่อนจากโปรแกรมอ่านหน้าจอ และกดทะลุได้ */
  K.deco = (id, map) => { for (const [s, h] of Object.entries(map)) for (const q of s.split(',')) { const t = bits(h); t.forEach(e => { e.classList.add('dc'); e.dataset.only = id; e.setAttribute('aria-hidden', 'true'); }); D.querySelector(q.trim()).prepend(...t); } };
  /** รูปในหน้าแรกและในส่วนต่างๆ ชื่อไฟล์อยู่ในโฟลเดอร์ของธีม */
  K.pc = (n, cls = '', css = '') => `<img class="${cls}" data-src="assets/${n}.webp" alt=""${css && ` style="${css}"`}/>`;
  K.em = (n, cls = '', css = '') => `<img class="${cls}" src="assets/${n}.webp" alt=""${css && ` style="${css}"`}>`;
  K.GOLD = (c, x0, y0, x1, y1) => lin(c, x0, y0, x1, y1, '#8f6420', '#e9c778', '#b98a36', '#fbe7ae', '#9a6d25');
  K.nm = k => $(`[data-t="${k}"]`).textContent; K.pair = () => `${K.nm('name1')} & ${K.nm('name2')}`;
  K.say = L => { const f = () => { for (const [s, th, en] of L) for (const e of D.querySelectorAll(s)) e.textContent = lang === 'th' ? th : en; }; f(); addEventListener('DOMContentLoaded', () => { f(); onLang.push(f); }); };
  /** วางดอกไม้ตามมุม ไม่ให้ล้นขอบผ้าใบ */
  K.cor = (c, im, w, h, x, y, z, k = 1, a = 0) => { const m = z * .52, C = (v, t) => Math.max(m, Math.min(t - m, v)); spr(c, im, C(x * w, w), C(y * h, h), z * k, a, 1, .3); };
  /** ป้ายซุ้มไหล่โค้งของธีมผ้ากำมะหยี่ x y = จุดกลาง */
  K.slab = (c, x, y, w, h) => { const a = w / 2, b = h / 2, s = w * .13, t = h * .19; c.beginPath(); c.moveTo(x - a, y + b); c.lineTo(x - a, y - b + t + s); c.quadraticCurveTo(x - a, y - b + t, x - a + s, y - b + t); c.bezierCurveTo(x - a + s * 1.4, y - b + t * .25, x - w * .16, y - b, x, y - b); c.bezierCurveTo(x + w * .16, y - b, x + a - s * 1.4, y - b + t * .25, x + a - s, y - b + t); c.quadraticCurveTo(x + a, y - b + t, x + a, y - b + t + s); c.lineTo(x + a, y + b); c.closePath(); };
  /** เปลวเทียนหนึ่งดวง k = ติดแค่ไหน */
  K.flame = (c, x, y, z, k, t) => { if (k <= 0) return; const s = z * k * (1 + (calm ? 0 : Math.sin(t / 90 + x) * .05)), l = calm ? 0 : Math.sin(t / 240 + x * 2) * z * .10; K.glow(c, x, y - s * .5, z * 3.4, '255,190,110', .42 * k); c.fillStyle = lin(c, x, y, x, y - s * 1.5, '#ff9a2ecc', '#ffd879', '#fff8df', '#ffe9ad00'); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - s * .42, y - s * .25, x - s * .26, y - s * .8, x + l, y - s * 1.45); c.bezierCurveTo(x + s * .26, y - s * .8, x + s * .42, y - s * .25, x, y); c.fill(); };
  /** เทียนแท่งเรียว ฐานอยู่ที่ y */
  K.taper = (c, x, y, w, h) => { c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, '#b9a58c', '#fffaf0', '#f0e2cb', '#a8927a'); c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, [w * .3, w * .3, 0, 0]); c.fill(); c.strokeStyle = '#3a2a20'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - w * .5); c.stroke(); };
  /** ริบบิ้นผ้าต่วนวาดตามเส้นทาง P=[[x,y]...] ถึงสัดส่วน k */
  K.ribbon = (c, P, w, k, [d, m, l]) => { const n = Math.max(2, Math.round(P.length * k)); if (k <= 0) return; c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; c.shadowColor = '#0004'; c.shadowBlur = w * .5; c.shadowOffsetY = w * .25; const go = (W, s, dx = 0, dy = 0) => { c.strokeStyle = s; c.lineWidth = W; c.beginPath(); for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](P[i][0] + dx, P[i][1] + dy); c.stroke(); }; go(w, d); c.shadowColor = '#0000'; go(w * .86, m); go(w * .30, l, -w * .10, -w * .12); go(w * .10, '#fff6', -w * .16, -w * .20); c.restore(); };
  /** ม่านสองบานรูดเก็บข้างจอ ไม่ใช่การฉีก: ผ้าย่นเข้าหาขอบแล้วจาง */
  K.part = (l, r, ms = 1700, delay = 0) => Promise.all([[l, '0%', -1], [r, '100%', 1]].map(([e, o, s]) => { e.style.transformOrigin = `${o} 30%`; return run(e, [{ transform: 'none', filter: 'brightness(1)' }, { transform: `scaleX(.94) skewY(${s * -.6}deg)`, filter: 'brightness(1.06)', offset: .18 }, { transform: `translateX(${s * 30}%) scaleX(.16)`, filter: 'brightness(.72)' }], { duration: ms, delay, easing: 'cubic-bezier(.5,0,.25,1)' }); }));
  /** ตัวหนังสือหน้าแรกเริ่มขึ้นก่อนฉากเปิดจบ จะได้ไม่มีช่วงจอว่าง */
  K.go = ms => setTimeout(() => card.classList.add('go'), ms);
  K.fade = (L, ms = 700, delay = 0) => L.map(e => run(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: ms, delay }));
  /** โปรยกลีบระหว่างฉากเปิด at = วินาทีที่โปรย */
  K.shower = async (cv, sec, at, n = 40, x = .5, y = .5, notes = [69, 74, 78, 81], more) => { const [c, w, h] = fitCv(cv), fl = drift(petal); let a = 0; await loop(sec, (s, q) => { c.clearRect(0, 0, w, h); if (s > at && !a) { a = 1; Music.ping(notes); fl.add(w * x, h * y, n, 400, -130, 27); } more?.(c, w, h, s, q); fl.draw(c, q, h, 48); }); };
  const PI = Math.PI;
  const fall = (e, h, o = {}) => run(e, [{ transform: 'none' }, { transform: 'scale(.9)', offset: .2 }, { transform: 'scale(1.14) rotate(-7deg)', offset: .42 }, { transform: `translateY(${h}px) rotate(34deg)` }], { duration: 950, ...o });
  /** ป้ายซุ้มเส้นทองคู่ ใช้ทั้งหน้าแรกและฉากเปิด */
  const SLAB = 'M6 414V108Q6 84 28 82 40 80 46 68 76 6 150 6T254 68Q260 80 272 82 294 84 294 108V414Z', plate = (cls, top = '') => `<i class="slb ${cls}"><svg viewBox="0 0 300 420" preserveAspectRatio="none"><path d="${SLAB}"/><path d="${SLAB}"/></svg>${top}</i>`;
  const FLEUR = '<svg class="flr" viewBox="0 0 120 44"><path d="M60 2c5 9 6 18 0 30-6-12-5-21 0-30zM56 33C46 30 41 22 42 12c8 3 13 10 14 21zM64 33c10-3 15-11 14-21-8 3-13 10-14 21zM53 36c-12 2-22-2-27-11 11-1 20 3 27 11zM67 36c12 2 22-2 27-11-11-1-20 3-27 11zM6 39.600h108v1H6z"/></svg>';

  { const f = K.m3 = () => D.querySelectorAll('.m3').forEach(e => { if (e.textContent !== K.pair()) e.textContent = K.pair(); }); addEventListener('DOMContentLoaded', () => { f(); onLang.push(f); new MutationObserver(f).observe(D.querySelector('.hero h1'), { childList: true, subtree: true, characterData: true }); }); }
  const openEnv = (id, more = '', after = '') => `<i class="bgd"></i><div class="ev">${K.em(id + '/env-in', 'ei')}${K.em(id + '/env-lin', 'en')}<i class="crd"><b class="m3"></b></i>${K.em(id + '/env-front', 'ef')}${K.em(id + '/env-flap', 'el')}${more}${K.em(id + '/wax', 'ew')}</div>${after}<canvas></canvas>`;
  /** เปิดซองจริง: ครั่งหลุด ฝาพับขึ้น การ์ดเลื่อนออกมาแล้วขยายเต็มจอ */
  const unseal = async (g, { notes = [69, 74, 78, 81], gone = [], h0 = 1 } = {}) => {
    const q = s => $(s, g), ev = q('.ev'), cd = q('.crd'), [c, w, h] = fitCv(q('canvas')), fl = drift(petal), E = ev.getBoundingClientRect(), C = cd.getBoundingClientRect(), G0 = g.getBoundingClientRect(); K.m3(); Music.ping([57, 64]); fall(q('.ew'), h * .7);
    q('.en').style.visibility = 'visible'; run(q('.el'), [{ transform: 'perspective(900px) rotateX(0)' }, { transform: 'perspective(900px) rotateX(90deg)', filter: 'brightness(.8)' }], { duration: 430, delay: 620, easing: 'cubic-bezier(.5,0,1,.6)' }); run(q('.en'), [{ transform: 'scaleY(-1) perspective(900px) rotateX(-90deg)', filter: 'brightness(.75)' }, { transform: 'scaleY(-1) perspective(900px) rotateX(0)', filter: 'brightness(1)' }], { duration: 520, delay: 1050, easing: 'cubic-bezier(0,.5,.4,1)' });
    const sx = G0.width / C.width, sy = G0.height / C.height, ty = (G0.top + G0.height / 2) - (C.top + C.height / 2); run(cd, [{ transform: 'none', zIndex: 2 }, { transform: `translateY(${-E.height * .74}px)`, zIndex: 2, offset: .48, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: `translateY(${-E.height * .74}px)`, zIndex: 9, offset: .481, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: `translateY(${ty}px) scale(${sx * 1.02},${sy * 1.02})`, zIndex: 9 }], { duration: 2000, delay: 1350 });
    run(cd.firstChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 2180 });
    for (const [e, x, y] of gone) run(q(e), [{ transform: 'none', opacity: 1 }, { transform: `translate(${x}%,${y}%)`, opacity: 0 }], { duration: 900, delay: 1500 }); setTimeout(behind, 2400); K.go(2960); run(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 2960 });
    let a = 0; await loop(3.3, (s, d) => { c.clearRect(0, 0, w, h); if (s > 1.5 && !a) { a = 1; Music.ping(notes); fl.add(w / 2, h * .46, 46, 420, -180, 27); } fl.draw(c, d, h, 50); });
  };
  /** ผ้าผืนเดียวเลิกหรือเลื่อนออก ชายผ้าพลิ้วเป็นคลื่น ทำทีละแถบแคบ tex = ผ้าที่วาดไว้แล้ว k = เลิกไปแค่ไหน dir = 1 ขึ้น -1 ลง */
  K.sweep = (c, tex, w, h, k, t, dir = 1) => { if (k <= 0) { c.drawImage(tex, 0, 0, w, h * 1.06); return; } const z = 4, N = Math.ceil(w / z), sw = tex.width * z / w; for (let i = 0; i < N; i++) { const u = i / N, d = .16 * Math.abs(u - .5) * 2 + .04 * Math.sin(u * 9 + 1), e = ease(clamp(k * 1.2 - d)), y = -dir * e * h * 1.28 + Math.sin(u * 15 + t * 3) * h * .014 * Math.sin(Math.PI * Math.min(1, k * 1.1)), g = 1 - e * .12; c.drawImage(tex, i * sw, 0, sw, tex.height, i * z, y, z, h * (1.06 * g)); } };
  Object.assign(K, { plate, FLEUR, openEnv, unseal, fall });
}
