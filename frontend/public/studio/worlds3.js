/* ลูกเล่นของสามธีมกระดาษ: ตราครั่งสีฟ้า (seal) คืนแกตส์บี้ (gatsby) ไวน์กำมะหยี่ (velvet) หน้าตาอยู่ใน print.css
   ฉากเปิดเป็นชั้นภาพกับผ้าใบ ไม่มีแผ่นฟิล์ม แขกจึงโหลดน้อยกว่าธีมอื่นหลายเท่า */
{
  const base = ['envelope', 'petals', 'palms', 'gift-back', 'gift-front', 'table', 'barn', 'lead'], none = { n: 1, cols: 1, fps: 1 }, flat = { film: 0, fps: 0, print: true, couple: none };
  Object.assign(THEMES, {
    seal: { ...flat, own: [...base, 'posy', 'wax'], parts: ['wax', 'paint'] },
    gatsby: { ...flat, own: [...base, 'coda', 'feather'], parts: ['tower', 'piano'] },
    velvet: { ...flat, own: [...base, 'coda'], parts: ['tearoff', 'toss'] }
  });
  const say_ = { th: {
    wax: 'แตะเพื่อประทับตรา', paint: 'ใช้นิ้วระบายสีน้ำ', tower: 'แตะเพื่อรินแชมเปญ', piano: 'แตะคีย์เปียโน', tearoff: 'แตะเพื่อฉีกปฏิทิน', toss: 'แตะเพื่อโยนช่อดอกไม้',
    tap: { seal: 'แตะตราครั่งเพื่อเปิด', gatsby: 'แตะประตูเพื่อเข้างาน', velvet: 'แตะโบว์เพื่อเปิด' },
    left: { seal: n => n > 0 ? `อีก ${n} วัน แตะเพื่อประทับตราอีกครั้ง` : 'วันนี้แล้ว แตะเพื่อประทับตรา', gatsby: n => n > 0 ? `อีก ${n} วัน แชมเปญจะเต็มทุกแก้ว แตะเพื่อริน` : 'คืนนี้แชมเปญเต็มทุกแก้ว', velvet: n => n > 0 ? `อีก ${n} วัน แตะเพื่อฉีกปฏิทิน` : 'วันนี้แล้ว แตะเพื่อฉีกปฏิทิน' },
    days_: 'วัน', today: 'วันนี้', love: 'รักกัน', go: { place: 'สถานที่', rsvp: 'ตอบรับ', plan: 'กำหนดการ', gift: 'ของขวัญ', top: 'หน้าแรก', gallery: 'รูปของเรา' }, menu_: 'ไปยังส่วนต่าง ๆ'
  }, en: {
    wax: 'Tap to press the seal', paint: 'Paint with your finger', tower: 'Tap to pour the champagne', piano: 'Play the piano', tearoff: 'Tap to tear a page', toss: 'Tap to toss the bouquet',
    tap: { seal: 'Tap the wax seal to open', gatsby: 'Tap the doors to enter', velvet: 'Tap the bow to open' },
    left: { seal: n => n > 0 ? `${n} days to go. Tap to press the seal again` : 'Today. Tap to press the seal', gatsby: n => n > 0 ? `${n} days until every glass is full. Tap to pour` : 'Every glass is full tonight', velvet: n => n > 0 ? `${n} days to go. Tap to tear a page` : 'Today. Tap to tear a page' },
    days_: 'days', today: 'Today', love: 'In love', go: { place: 'Venue', rsvp: 'RSVP', plan: 'Timeline', gift: 'Gift', top: 'Home', gallery: 'Our story' }, menu_: 'Jump to a section'
  } };
  for (const l of ['th', 'en']) { const { left, tap, ...rest } = say_[l]; Object.assign(WORDS[l], rest); Object.assign(WORDS[l].left, left); Object.assign(WORDS[l].tap, tap); }

  const { stage, near, once, img, clamp, ease, TAU, make, fin, gates, box_, greet, at, pic, glow, write, hearts } = Theme.kit, R = Math.random, W3 = k => WORDS[lang][k], days = () => Math.max(0, Math.ceil((due - Date.now()) / 864e5));
  const back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, out = k => 1 - (1 - k) ** 3;
  const face = (c, size, text, x, y, fill, { w = 600, max = 1e9, script = false } = {}) => { let z = size; const num = Theme.type(); const f = () => { c.font = script ? `${lang === 'th' ? 700 : 400} ${z}px ${lang === 'th' ? "'Charmonman','Pinyon Script'" : "'Pinyon Script','Charmonman'"},cursive` : `${w} ${z}px ${num}`; }; f(); const m = c.measureText(text).width; if (m > max) { z *= max / m; f(); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(text, x, y); c.textBaseline = 'alphabetic'; };
  /** กลีบหรือกระดาษทองปลิว ใช้แผ่น petals ของธีมนั้นเอง */
  const drift = im => { const P = []; return { P, add(x, y, n, v = 160, up = -120, s = 22) { for (let i = 0; i < n; i++) { const a = R() * TAU, k = v * (.35 + R() * .65); P.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k + up, a: R() * 6, r: R() * 6, va: 1 + R() * 3, s: s * (.5 + R() * .8), k: Math.floor(R() * 6), t: 0, l: 2.4 + R() * 2.4 }); } if (P.length > 160) P.splice(0, P.length - 160); }, rain(w, s = 24) { P.push({ x: R() * w, y: -s, vx: (R() - .5) * 26, vy: 60 + R() * 60, a: R() * 6, r: R() * 6, va: 1 + R() * 2, s: s * (.5 + R() * .8), k: Math.floor(R() * 6), t: 0, l: 14 }); }, draw(c, q, h, g = 90) { const u = im.naturalHeight; for (let i = P.length; i--;) { const p = P[i]; p.t += q; if (p.t > p.l || p.y > h + 40) { P.splice(i, 1); continue; } const e = Math.exp(-1.5 * q); p.vx *= e; p.vy = p.vy * e + g * q * 1.4; p.x += p.vx * q + Math.sin(p.t * 2 + p.a) * 16 * q; p.y += p.vy * q; p.r += p.va * q; if (!u) continue; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, .4 + .6 * Math.abs(Math.cos(p.t * p.va + p.a))); c.globalAlpha = Math.min(1, (p.l - p.t) * 2); c.drawImage(im, p.k * u, 0, u, u, -p.s / 2, -p.s / 2, p.s, p.s); c.restore(); } } }; };
  const paper = (c, x, y, w, h, fill, sh = 16) => { c.save(); c.shadowColor = '#0005'; c.shadowBlur = sh; c.shadowOffsetY = sh * .4; c.fillStyle = fill; c.fillRect(x, y, w, h); c.restore(); };

  /* ================= ฉากเปิด ================= */
  const run = (el, k, o) => el.animate(k, { fill: 'both', easing: 'cubic-bezier(.4,0,.2,1)', ...o }).finished;
  const gate = (id, build, play) => { gates[id] = {
    set() { env.classList.remove('swing'); card.classList.remove('hush'); const g = $('#gate', env); g.getAnimations({ subtree: true }).forEach(a => a.cancel()); g.replaceChildren(...build()); },
    async run() { if (calm) return; const g = $('#gate', env); await Promise.all($$('img', g).map(im => im.decode().catch(() => {}))); env.classList.add('swing'); await play(g).catch(() => {}); card.classList.remove('hush'); } }; };
  const im_ = (src, cls) => { const e = new Image(); e.src = `assets/${src}.webp`; e.alt = ''; e.className = cls || ''; return e; };
  const div = cls => { const e = document.createElement('div'); e.className = cls; return e; };
  // หน้าการ์ดขึ้นไปรอหลังฉาก ช่องที่เปิดออกจึงเห็นการ์ดจริง ไม่ใช่ภาพจำลอง
  // ชื่อรอให้ฉากเปิดจนสุดก่อนค่อยขึ้น ไม่ให้เห็นตัวหนังสือขาดครึ่งตามขอบประตู
  const behind = () => card.classList.add('hush', 'go');

  gate('seal', () => {
    const c = div('card'), m = document.createElement('b'); m.className = 'mono'; m.append(mono('name1'), document.createElement('i'), mono('name2')); c.append(m);
    const a = im_('seal/posy', 'posy'), b = im_('seal/posy', 'posy'); a.style.cssText = 'left:45%;top:41.3%;rotate:28deg'; b.style.cssText = 'left:18.3%;top:42.7%;width:34%;rotate:-28deg;scale:-1 1';
    return [im_('seal/inner', 'in'), c, im_('seal/pocket', 'full'), im_('seal/flap', 'flap'), a, b, im_('seal/wax', 'wax')];
  }, async g => {
    const [inn, cd, pocket, flap, p1, p2, wax] = g.children; flap.style.zIndex = 4; for (const e of [p1, p2]) e.style.zIndex = 5; wax.style.zIndex = 6; Music.ping([62, 69]);
    // ครั่งถูกกดก่อนแล้วจึงดีดออก ดอกไม้แยกไปคนละข้าง
    run(p1, [{ transform: 'none', opacity: 1 }, { transform: 'translate(90%,60%) rotate(70deg)', opacity: 0 }], { duration: 1100, delay: 380 }); run(p2, [{ transform: 'none', opacity: 1 }, { transform: 'translate(90%,60%) rotate(70deg)', opacity: 0 }], { duration: 1100, delay: 380 });
    await run(wax, [{ transform: 'none' }, { transform: 'scale(.9)', offset: .25 }, { transform: 'scale(1.16) rotate(-8deg)', offset: .5 }, { transform: 'translateY(60vh) rotate(38deg) scale(1.1)' }], { duration: 1050 });
    // ฝาพับขึ้น พ้นครึ่งทางแล้วต้องไปอยู่หลังการ์ด
    const f = run(flap, [{ transform: 'rotateX(0)', filter: 'brightness(1)' }, { transform: 'rotateX(90deg)', filter: 'brightness(.72)', offset: .5 }, { transform: 'rotateX(180deg)', filter: 'brightness(.9)' }], { duration: 1150, easing: 'cubic-bezier(.5,0,.3,1)' }); setTimeout(() => { flap.style.zIndex = 0; Music.ping([74, 78, 81]); }, 575); await f;
    await run(cd, [{ transform: 'none' }, { transform: 'translateY(-48%)' }], { duration: 950 }); cd.style.zIndex = 7; behind();
    run(pocket, [{ transform: 'none' }, { transform: 'translateY(70%)' }], { duration: 1000 });
    await run(cd, [{ transform: 'translateY(-48%)' }, { transform: 'translateY(-3%) scale(1.62)' }], { duration: 1000 });
  });

  gate('gatsby', () => { const cv = k => Object.assign(document.createElement('canvas'), { className: k }); return [cv('lamp'), ...['l', 'r'].map(k => { const e = div('half ' + k); e.append(im_('gatsby/envelope'), document.createElement('i')); return e; }), cv('gold')]; }, async g => {
    const [lamp, l, r, cv] = g.children, w = g.clientWidth, h = g.clientHeight, d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'), z = lamp.getContext('2d'), fly = drift(petal), lead = $('.lead img'); cv.width = w * d; cv.height = h * d; c.scale(d, d); lamp.width = w / 2; lamp.height = h / 2; z.scale(.5, .5); behind(); Music.ping([57, 64, 69, 73, 76]);
    // กลอนคลายก่อนนิดหนึ่ง แล้วสองบานเปิดเข้าไปในห้อง กล้องเดินตามเข้าไปจนขอบประตูพ้นจอ
    const T = 2500, ez = 'cubic-bezier(.6,0,.2,1)', swing = q => [{ transform: 'rotateY(0)', filter: 'brightness(1)' }, { transform: `rotateY(${q * 3}deg)`, filter: 'brightness(1)', offset: .14 }, { transform: `rotateY(${q * 84}deg)`, filter: 'brightness(.42)' }];
    run(l, swing(1), { duration: T, easing: ez }); run(r, swing(-1), { duration: T, easing: ez }); for (const e of [l, r]) run(e.lastChild, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: .7, offset: .6 }, { opacity: 0 }], { duration: T });
    for (const e of [l, r]) e.parentNode && run(e, [{ scale: 1 }, { scale: 1.5 }], { duration: 1500, delay: 1350, easing: 'cubic-bezier(.5,0,.6,1)' });
    run(l, [{ translate: '0' }, { translate: '-30% 0' }], { duration: 1500, delay: 1350, easing: 'cubic-bezier(.5,0,.6,1)' }); run(r, [{ translate: '0' }, { translate: '30% 0' }], { duration: 1500, delay: 1350, easing: 'cubic-bezier(.5,0,.6,1)' });
    lead.animate([{ scale: .94, filter: 'brightness(1.25) saturate(.9)' }, { scale: 1, filter: 'none' }], { duration: 3000, easing: 'cubic-bezier(.3,0,.2,1)' });
    const t0 = performance.now(); let last = t0, shot = false;
    await new Promise(done => { const f = t => { const s = (t - t0) / 1000, q = Math.min(.05, (t - last) / 1000), k = clamp(s / .35) * (1 - ease(clamp((s - .9) / 1.7))); last = t; z.clearRect(0, 0, w, h);
      // แสงอยู่หลังบานประตู จึงเห็นเฉพาะในช่องที่เปิด สว่างกลางห้องแล้วนุ่มลง ไม่ใช่แถบสีทาบทั้งจอ
      if (k > .01) { const a = z.createRadialGradient(w / 2, h * .46, 0, w / 2, h * .46, h * .62); a.addColorStop(0, `rgba(255,246,218,${.95 * k})`); a.addColorStop(.28, `rgba(255,222,150,${.72 * k})`); a.addColorStop(.7, `rgba(226,166,72,${.3 * k})`); a.addColorStop(1, 'rgba(160,110,40,0)'); z.fillStyle = a; z.fillRect(0, 0, w, h); }
      if (s > .7 && !shot) { shot = true; for (let i = 0; i < 4; i++) fly.add(w / 2, h * (.24 + i * .16), 7, 300, -70, 20); } c.clearRect(0, 0, w, h); fly.draw(c, q, h, 50); s < 3.1 ? requestAnimationFrame(f) : done(); if (s > 2.5) card.classList.remove('hush'); }; requestAnimationFrame(f); });
  });

  // รอยฉีกหยักเส้นเดียวกันทั้งสองซีก จึงประกบกันสนิทก่อนฉีก
  gate('velvet', () => { const s = im_('velvet/sheet'), a = im_('velvet/strap'), b = im_('velvet/ribbon'); s.hidden = true; a.style.cssText = 'left:0;top:58.1%;width:100%;z-index:2'; b.style.cssText = 'left:18.9%;top:49.2%;width:62.2%;z-index:3;filter:drop-shadow(0 8px 8px #25060f66)'; return [Object.assign(document.createElement('canvas'), { className: 'full' }), a, b, s]; }, async g => {
    const [cv, strap, bow, sheet] = g.children, c = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight, H = Math.ceil(h / 6), fly = drift(petal); cv.width = w * d; cv.height = h * d;
    const X = Array.from({ length: H + 1 }, (_, i) => w * (.5 + .05 * Math.sin(i * .043) + .022 * Math.sin(i * .19 + 1) + .008 * Math.sin(i * .83 + 2)) + (R() - .5) * w * .010), F = X.map(() => 2 + R() * w * .012);
    const half = left => { const v = document.createElement('canvas'), k = v.getContext('2d'); v.width = w * d; v.height = h * d; k.scale(d, d); const line = s => { k.beginPath(); k.moveTo(left ? 0 : w, 0); X.forEach((x, i) => k.lineTo(x + s * F[i], i * 6)); k.lineTo(left ? 0 : w, h); k.closePath(); }; line(left ? 1 : -1); k.fillStyle = '#fffdf8'; k.fill(); k.save(); line(left ? -.4 : .4); k.clip(); k.drawImage(sheet, 0, 0, w, h); k.restore(); return v; };
    const whole = document.createElement('canvas'); whole.width = w * d; whole.height = h * d; whole.getContext('2d').drawImage(sheet, 0, 0, w * d, h * d); const A = half(true), B = half(false); c.scale(d, d); c.drawImage(sheet, 0, 0, w, h); behind(); Music.ping([66, 73]);
    // แก้โบว์ก่อน ริบบิ้นเลื่อนหลุดไปทางซ้าย แล้วกระดาษจึงเริ่มขาด
    run(bow, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.08,.9)', opacity: 1, offset: .25 }, { transform: 'translateY(70vh) rotate(24deg)', opacity: 1 }], { duration: 1200, easing: 'cubic-bezier(.5,0,.8,.5)' }); await run(strap, [{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'translateX(-104%)' }], { duration: 950 });
    const t0 = performance.now(); let last = t0; Music.ping([78, 81, 85]);
    await new Promise(done => { const f = t => { const s = (t - t0) / 1000, q = Math.min(.05, (t - last) / 1000), k = clamp(s / 1.25), tip = ease(k) * h * 1.05, fall = Math.max(0, s - 1.1); last = t; c.clearRect(0, 0, w, h);
      for (const [im, g_] of [[A, -1], [B, 1]]) { c.save(); c.translate(w / 2 + g_ * w / 2, h); c.rotate(g_ * (fall ** 2 * .9)); c.translate(-(w / 2 + g_ * w / 2) + g_ * fall ** 2 * w * .7, -h + fall ** 2 * h * .30); 
        // ต่ำกว่าจุดที่ฉีกถึง กระดาษยังเป็นแผ่นเดียว จึงวาดแผ่นเต็ม ไม่ให้เห็นรอยขาดล่วงหน้า
        for (let y = 0; y < h; y += 6) { if (y > tip) { if (g_ < 0) { c.drawImage(whole, 0, y * d, whole.width, (h - y) * d, 0, y, w, h - y); } break; } const u = Math.max(0, tip - y) / h, dx = g_ * (u ** 1.6 * w * .34 + (u > 0 ? 1 : 0)); c.drawImage(im, 0, y * d, im.width, 9 * d, dx, y - u * u * h * .02, w, 9); } c.restore(); }
      if (tip < h && R() < q * 26) fly.add(X[Math.min(H, Math.floor(tip / 6))], tip, 1, 120, -60, 26); fly.draw(c, q, h, 90); s < 2.3 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  });

  Object.assign(Theme.kit, { back, out, face, drift, paper, run, gate, im_, div, behind, W3, days, base, flat, wears: {} }); // ให้ worlds4.js ใช้ต่อ

  /* ================= ทางลัดและแถบเมนูของธีมตราครั่ง ================= */
  const ICON = { place: 'M12 21c-4.500-5-6.500-8-6.500-11a6.500 6.500 0 0113 0c0 3-2 6-6.500 11zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z', rsvp: 'M10 12a4 4 0 100-8 4 4 0 000 8zM3 20c0-4 3-6 7-6 1.200 0 2.200.2 3.200.6M15 18.500l2 2 4-4.500', plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2', gift: 'M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C8 7.500 6.500 3.500 9 3.500s3 4 3 4 .5-4 3-4 1 4-3 4z', top: 'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z', gallery: 'M12 20C5 15 3 11.500 3 8.500a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3-2 6.500-9 11.500z' };
  const shut = (box, keys) => { box.setAttribute('aria-label', W3('menu_')); box.replaceChildren(...keys.map(k => { const b = document.createElement('button'), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.type = 'button'; b.dataset.to = k; v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[k]); v.append(p); b.append(v, W3('go')[k]); b.onclick = () => { if (document.querySelector('.editing:not(.preview)')) return; const y = k === 'top' ? 0 : $('.content section.' + k).getBoundingClientRect().top + scrollY - 8; scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' }); }; return b; })); };
  Theme.kit.shut = shut; const nav = () => { shut($('.jump nav'), ['place', 'rsvp', 'plan', 'gift']); const t = $('#tabs'); let d = t.firstElementChild; if (!d) t.append(d = div('')); shut(d, ['top', 'gallery', 'plan', 'rsvp', 'gift']); };
  addEventListener('DOMContentLoaded', () => { nav(); onLang.push(nav); const up = () => $('#tabs').classList.toggle('up', card.classList.contains('go') && scrollY > innerHeight * .7); addEventListener('scroll', up, { passive: true }); up();
    // แผนที่ลายเส้นกับหน้ากาก วาดจากโค้ด ไม่ต้องโหลดรูป
    const L = []; for (let i = -2; i < 9; i++) L.push(`<path d="M${i * 46} -10L${i * 46 + 90} 190"/>`, `<path d="M-10 ${i * 30 - 6}L330 ${i * 30 - 70 + 40}"/>`);
    $('.plot svg').innerHTML = `<rect width="320" height="170" fill="#f3f1ea"/><path d="M-10 128C60 96 120 150 200 118S300 92 330 104V190H-10z" fill="#cfe0ec"/><path d="M196 14l62 -8 22 48 -66 12z" fill="#d5e3cf"/><g stroke="#fff" stroke-width="7" fill="none">${L.join('')}</g><g stroke="#e3dccf" stroke-width="1" fill="none">${L.join('')}</g><path d="M-10 84L140 66 176 92 330 58" stroke="#f4cf8a" stroke-width="8" fill="none"/><path d="M160 40c-13 0-22 9-22 21 0 15 22 36 22 36s22-21 22-36c0-12-9-21-22-21z" fill="#a01c39"/><circle cx="160" cy="61" r="8" fill="#fff"/>`;
    $('.plot').onclick = () => { if (!document.querySelector('.editing:not(.preview)')) $('#map').click(); };
    const pl = (x, y, a, n = 9, z = 1) => { let s = `<path d="M${x} ${y}q${a * 6 * z} ${-34 * z} ${a * 26 * z} ${-62 * z}"/>`; for (let i = 1; i <= n; i++) { const u = i / n, X = x + a * 26 * z * u * u + a * 5 * z * u, Y = y - 62 * z * u, r = 17 * z * Math.sin(Math.PI * Math.min(.96, u * .8 + .14)); s += `<path d="M${X.toFixed(1)} ${Y.toFixed(1)}q${(-r).toFixed(1)} ${(-r * .2).toFixed(1)} ${(-r * .9).toFixed(1)} ${(r * .8).toFixed(1)}M${X.toFixed(1)} ${Y.toFixed(1)}q${r.toFixed(1)} ${(-r * .3).toFixed(1)} ${(r * 1.05).toFixed(1)} ${(r * .7).toFixed(1)}"/>`; } return s; };
    $('.masque').innerHTML = pl(100, 84, -1.3) + pl(100, 84, 1.3) + pl(100, 84, .12, 11, 1.18) + '<path fill="#fffaf0" stroke="none" fill-rule="evenodd" d="M24 84c26 10 50 4 76 4s50 6 76-4c8 34-8 72-38 74-20 1-26-18-38-18s-18 19-38 18c-30-2-46-40-38-74zM46 116c8-14 32-12 40 4-10 12-32 12-40-4zM154 116c-8-14-32-12-40 4 10 12 32 12 40-4z"/><g fill="#0a3327" stroke="none"><circle cx="34" cy="98" r="2"/><circle cx="46" cy="101" r="2"/><circle cx="58" cy="102" r="2"/><circle cx="70" cy="101" r="2"/><circle cx="82" cy="100" r="2"/><circle cx="118" cy="100" r="2"/><circle cx="130" cy="101" r="2"/><circle cx="142" cy="102" r="2"/><circle cx="154" cy="101" r="2"/><circle cx="166" cy="98" r="2"/></g>';
    const box = $('.wear'), e = document.createElement('i'); wear(box); new MutationObserver(() => wear(box)).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  });
  /* ชุดตัวอย่างหกช่องของธีมไวน์: ผ้าซาตินจริงตัดตามเส้นชุด ย้อมด้วยสีที่คู่บ่าวสาวเลือก */
  const cut = (d, more) => { const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 150'><path d='${d}'/></svg>`; return [`url("data:image/svg+xml,${encodeURIComponent(s)}")`, more]; };
  const GOWN = ['M38 8c1 9 1 14-3 21 6 6 24 6 30 0-4-7-4-12-3-21l4 0c1 12 4 18 4 26 0 10-6 15-7 21 6 22 17 52 20 86-22 9-44 9-66 0 3-34 14-64 20-86-1-6-7-11-7-21 0-8 3-14 4-26z', 'M42 12c8 7 16 5 20-2l5 16c2 10-3 20-4 28 4 26 8 58 10 90-15 5-31 5-46 0 3-34 8-64 12-90-2-8-6-18-4-28z', 'M22 26c8-8 18-9 28-5 10-4 20-3 28 5l3 16c-6 1-10 0-13-2-1 6-4 11-5 16 5 22 14 44 17 74-20 12-40 12-60 0 3-30 12-52 17-74-1-5-4-10-5-16-3 2-7 3-13 2z'],
    SUIT = ['M34 12c6-5 26-5 32 0l16 8c4 20 6 40 6 58l-10 2-6-34 2 40v58H54l-4-46-4 46H26V86l2-40-6 34-10-2c0-18 2-38 6-58z'];
  function wear(box) { let t = document.documentElement.dataset.theme; if (!THEMES[t].print) t = 'autumn'; if (Theme.kit.wears[t]) box.replaceChildren(...Theme.kit.wears[t]({ GOWN, SUIT, cut })); else if (t === 'velvet') { const g = div(''); for (const [i, d] of [...GOWN, SUIT[0], SUIT[0], SUIT[0]].entries()) { const s = document.createElement('span'), e = document.createElement('i'), [m] = cut(d); e.style.cssText = `background-color:var(--c${i % 3 + 1});-webkit-mask:${m} center/contain no-repeat;mask:${m} center/contain no-repeat;background-position:${20 + i * 14}% ${30 + i * 9}%`; s.append(e); if (i > 2) { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 100 150'); v.innerHTML = '<path d="M42 11l8 34 8-34z" fill="#fffdf8"/><path d="M50 15l-3 4 2 18 1 6 1-6 2-18z" fill="#3a1a22"/><path d="M42 11L33 26l17 24 17-24-9-15-8 34z" fill="#0003"/><g fill="#0006"><circle cx="50" cy="58" r="1.3"/><circle cx="50" cy="67" r="1.3"/></g><path d="M29 47l-2 36M71 47l2 36M50 52v46" stroke="#0004" fill="none"/>'; e.append(v); v.style.cssText = 'width:100%;height:100%'; } s.onclick = () => $$('#swatch button')[i % 3].click(); g.append(s); } box.replaceChildren(g); } else box.replaceChildren(document.createElement('i')); }

  /* ================= ตราครั่งสีฟ้า: ประทับตรานับวัน ================= */
  make.wax = once('wax', () => {
    const box = box_('wax'), cv = $('canvas', box), wax = img('seal/wax'), fl = drift(petal), hs = hearts(); let t0 = -9, done = true, n = days();
    const st = stage(cv, (c, w, h, q, t) => {
      const s = t / 1000 - t0, S = w * .70, x = w / 2, y = h * .55, hit = s > .5, k = clamp((s - .5) / .35), sq = hit ? 1 + .10 * Math.exp(-(s - .5) * 5) * Math.cos((s - .5) * 16) : 0;
      // ครั่งเหลวก่อนกด แล้วแผ่เป็นตราเมื่อหัวตราลงถึง
      c.save(); c.translate(x, y); if (!hit) { const z = S * .30 * clamp(s / .4 + .35); const g = c.createRadialGradient(-z * .3, -z * .3, z * .1, 0, 0, z); g.addColorStop(0, '#8fb0d6'); g.addColorStop(.35, '#4f73a0'); g.addColorStop(1, '#3d5c86'); c.shadowColor = '#22344b66'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, z * 1.05, z * .95, .3, 0, TAU); c.fill(); }
      else { c.scale(sq, sq); c.shadowColor = '#22344b66'; c.shadowBlur = 16; c.shadowOffsetY = 8; pic(c, wax, -S / 2, -S / 2, S, S * (wax.naturalHeight / wax.naturalWidth || 1)); c.shadowColor = '#0000'; const v = n > 0 ? String(n) : '♥', a = clamp((s - .7) / .5); c.globalAlpha = a; for (const [dy, col] of [[-1.5, '#1d3552'], [1.5, '#a9c6e6'], [0, '#eaf2fb']]) { face(c, S * .24, v, 0, -S * .035 + dy, col, { w: 600, max: S * .44 }); face(c, S * .082, n > 0 ? W3('days_') : W3('today'), 0, S * .105 + dy * .7, col, { w: 600 }); } }
      c.restore();
      // หัวตราทองเหลือง ด้ามไม้
      const down = s < .5 ? ease(clamp(s / .5)) : 1 - ease(clamp((s - .85) / .7)), Y = y - S * .10 - (1 - down) * h * .95; if (Y > -h * .5) { c.save(); c.translate(x, Y); const r = S * .27, b = c.createLinearGradient(-r, 0, r, 0); b.addColorStop(0, '#8a6a2c'); b.addColorStop(.3, '#f3d998'); b.addColorStop(.55, '#c39a48'); b.addColorStop(1, '#74551d'); const wd = c.createLinearGradient(-r * .4, 0, r * .4, 0); wd.addColorStop(0, '#24405f'); wd.addColorStop(.35, '#6e93bd'); wd.addColorStop(1, '#1b314b'); c.shadowColor = '#22344b55'; c.shadowBlur = 14; c.shadowOffsetY = 10; c.fillStyle = b; c.beginPath(); c.roundRect(-r, -r * .32, r * 2, r * .5, r * .12); c.fill(); c.shadowColor = '#0000'; c.beginPath(); c.moveTo(-r * .8, -r * .32); c.quadraticCurveTo(-r * .3, -r * .5, -r * .26, -r * .95); c.lineTo(r * .26, -r * .95); c.quadraticCurveTo(r * .3, -r * .5, r * .8, -r * .32); c.fill(); c.fillStyle = wd; c.beginPath(); c.moveTo(-r * .26, -r * .95); c.bezierCurveTo(-r * .55, -r * 1.6, -r * .5, -r * 2.3, 0, -r * 2.35); c.bezierCurveTo(r * .5, -r * 2.3, r * .55, -r * 1.6, r * .26, -r * .95); c.fill(); c.restore(); }
      if (hit && !done) { done = true; Music.ping([62, 69, 74, 78]); fl.add(x, y, 26, 300, -90, w * .075); hs.add(x, y - S * .3, 6, w * .05); }
      fl.draw(c, q, h); hs.draw(c, q); return s < 6 || fl.P.length > 0 || calm;
    });
    const press = () => { n = days(); if (calm) { t0 = performance.now() / 1000 - 5; st.go(); return; } if (!done) return; done = false; t0 = performance.now() / 1000; st.go(); }; t0 = calm ? performance.now() / 1000 - 5 : t0; for (const im of [wax]) im.onload = () => st.go(); box.onclick = press; greet(box, press, 200); onLang.push(() => st.go());
  });

  /* ---------- ระบายสีน้ำ: นิ้วลากตรงไหน ดอกไม้บานตรงนั้น ---------- */
  make.paint = once('paint', () => {
    const box = box_('paint'), cv = $('canvas', box), im = img('seal/bouquet'), m = document.createElement('canvas'), k = m.getContext('2d'), v = document.createElement('canvas'), z = v.getContext('2d'), line = document.createElement('canvas'), B = [], fl = drift(petal); let drag = null, full = 0, cover = 0, auto = 0, mw = 0, tick = 0;
    // หยดสีและภาพที่ลงสีแล้วเตรียมไว้ครั้งเดียว ไม่คำนวณใหม่ทุกเฟรม มือถือรุ่นเล็กจึงยังกดปุ่มตอบรับได้ลื่น
    const dab = document.createElement('canvas'), dc = dab.getContext('2d'), wet = document.createElement('canvas'); dab.width = dab.height = 96; { const g = dc.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, '#000'); g.addColorStop(.72, '#000c'); g.addColorStop(1, '#0000'); dc.fillStyle = g; dc.fillRect(0, 0, 96, 96); }
    const grid = new Uint8Array(100); const lay = (w, h) => { const H = h * .94, W = H * (im.naturalWidth / im.naturalHeight || .75); return [w / 2 - W / 2, h * .03, W, H]; };
    // เส้นดินสอจาง ๆ บอกว่ามีภาพซ่อนอยู่
    const sketch = () => { const w = line.width = 300, h = line.height = Math.round(300 * im.naturalHeight / im.naturalWidth), c = line.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, w, h); const D = c.getImageData(0, 0, w, h), a = D.data, g = i => a[i + 3] ? (a[i] * 3 + a[i + 1] * 6 + a[i + 2]) / 10 : 255, o = new Uint8ClampedArray(a.length); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4, e = Math.abs(g(i - 4) - g(i + 4)) + Math.abs(g(i - w * 4) - g(i + w * 4)); o[i] = 83; o[i + 1] = 105; o[i + 2] = 135; o[i + 3] = Math.min(120, Math.max(0, e - 14) * 1.5); } c.putImageData(new ImageData(o, w, h), 0, 0); };
    const st = stage(cv, (c, w, h, q, t) => {
      if (!im.naturalWidth) return; if (!line.dataset.ok) { sketch(); line.dataset.ok = 1; } if (mw !== w) { mw = w; m.width = v.width = Math.round(w); m.height = v.height = Math.round(h); grid.fill(0); wet.width = m.width; wet.height = m.height; const o = wet.getContext('2d'), s = o.createLinearGradient(0, 0, w, h), [x, y, W, H] = lay(w, h); s.addColorStop(0, '#a9c3e2'); s.addColorStop(.5, '#dbe6f3'); s.addColorStop(1, '#8fb0d6'); o.globalAlpha = .55; o.fillStyle = s; o.fillRect(0, 0, w, h); o.globalAlpha = 1; o.drawImage(im, x, y, W, H); }
      if (auto > 0) { auto -= q; const u = 1 - auto / 3; if (t - tick > 70) tick = t, add(w * (.5 + .36 * Math.sin(u * 13)), h * (.12 + u * .62), .8); }
      for (let i = B.length; i--;) { const b = B[i]; b.t += q; const e = out(clamp(b.t / 1.3)); k.globalAlpha = .3; const z_ = b.r * (.3 + .7 * e); for (const [dx, dy] of b.o) k.drawImage(dab, b.x + dx * b.r * e - z_, b.y + dy * b.r * e - z_, z_ * 2, z_ * 2); if (b.t > 1.3) B.splice(i, 1); }
      const [x, y, W, H] = lay(w, h); c.globalAlpha = .9; c.drawImage(line, x, y, W, H); c.globalAlpha = 1;
      // สีซึมนอกเส้นเล็กน้อยเหมือนสีน้ำจริง
      z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, w, h); z.drawImage(wet, 0, 0); z.globalCompositeOperation = 'destination-in'; z.drawImage(m, 0, 0); c.drawImage(v, 0, 0, w, h);
      if (cover > .5 && !full) { full = t; Music.ping([69, 73, 76, 81]); for (let i = 0; i < 25; i++) add(w * (i % 5 + .5) / 5, h * (Math.floor(i / 5) + .5) / 5, 1.5); fl.add(w / 2, h * .4, 30, 320, -100, w * .07); }
      fl.draw(c, q, h); return B.length > 0 || auto > 0 || fl.P.length > 0;
    });
    const add = (x, y, s = 1) => { const w = cv.clientWidth, h = cv.clientHeight; if (B.length > 26) B.shift(); B.push({ x, y, r: w * .15 * s * (.8 + R() * .5), t: 0, o: Array.from({ length: 3 }, () => [(R() - .5) * .5, (R() - .5) * .5]) }); const i = Math.floor(clamp(x / w, 0, .99) * 10) + 10 * Math.floor(clamp(y / h, 0, .99) * 10); if (!grid[i]) { grid[i] = 1; cover = grid.reduce((a, b) => a + b, 0) / 100 * 1.7; } st.go(); };
    im.onload = () => { if (calm) { k.fillRect(0, 0, 9999, 9999); } st.go(); }; box.onpointerdown = e => { drag = at(cv, e); add(...drag); }; box.onpointermove = e => { if (!drag) return; const p = at(cv, e); if (Math.hypot(p[0] - drag[0], p[1] - drag[1]) > 10) { drag = p; add(...p); } }; box.onpointerup = box.onpointercancel = box.onpointerleave = () => { drag = null; };
    box.onclick = e => { if (!e.detail) { auto = 3; st.go(); } else if (full && performance.now() - full > 2500) { full = 0; cover = 0; mw = 0; auto = 1.2; st.go(); } }; greet(box, () => { auto = 1.5; st.go(); }, 300);
  });

  /* ================= คืนแกตส์บี้: หอแก้วแชมเปญ ================= */
  make.tower = once('tower', () => {
    const box = box_('tower'), cv = $('canvas', box), ROW = [1, 2, 3, 4], fl = drift(petal), BB = []; let lev = 0, pour = 0, extra = 0;
    const st = stage(cv, (c, w, h, q, t) => {
      const u = w * .185, gy = u * .92, Y0 = h * .26, line = '#fffaf0', goal = clamp(.18 + near() * .82 + extra); lev += (goal - lev) * (1 - Math.exp(-q * (calm ? 99 : .9))); pour = Math.max(0, pour - q); c.lineCap = c.lineJoin = 'round'; const L = []; ROW.forEach((n, r) => { for (let i = 0; i < n; i++) L.push([w * .5 + (i - (n - 1) / 2) * u * 1.02, Y0 + r * gy, r]); });
      const glass = (x, y, f) => { const a = u * .47, b = u * .10, d = u * .30; // ปากแก้ว ชาม ก้าน ฐาน
        if (f > 0) { const fy = y + d * (1 - f) * .75, fa = a * (1 - (1 - f) * .42), g = c.createLinearGradient(0, y, 0, y + d); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, '#d99a2b'); c.fillStyle = g; c.beginPath(); c.ellipse(x, fy, fa, b * .8, 0, 0, Math.PI); c.quadraticCurveTo(x - fa * .9, y + d, x, y + d); c.quadraticCurveTo(x + fa * .9, y + d, x + fa, fy); c.fill(); c.fillStyle = '#fff3c9'; c.beginPath(); c.ellipse(x, fy, fa, b * .8, 0, 0, TAU); c.fill(); }
        c.strokeStyle = line; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.moveTo(x - a, y); c.quadraticCurveTo(x - a * .92, y + d * 1.05, x, y + d); c.quadraticCurveTo(x + a * .92, y + d * 1.05, x + a, y); c.moveTo(x, y + d); c.lineTo(x, y + gy * .86); c.stroke(); c.beginPath(); c.ellipse(x, y + gy * .88, a * .55, b * .55, 0, 0, TAU); c.stroke(); };
      const N = L.length, full = lev * N; for (let i = N; i--;) glass(L[i][0], L[i][1], clamp(full - i)); const on = pour > 0;
      // น้ำล้นลงชั้นถัดไป
      if (on) { c.strokeStyle = '#ffdc8c'; for (const [x, y, r] of L) { const i = L.findIndex(p => p[0] === x && p[1] === y); if (r === 3 || full < i + 1) continue; c.globalAlpha = .7; c.lineWidth = 1.6; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(x + g * u * .46, y + 1); c.quadraticCurveTo(x + g * u * .53, y + gy * .3, x + g * u * .51, y + gy * .96); c.stroke(); } } c.globalAlpha = 1; }
      // ขวดเอียงรินจากมุมขวา
      const tilt = calm ? 0 : clamp(on ? 1 : 0), k = box.k = (box.k ?? 0) + (tilt - (box.k ?? 0)) * (1 - Math.exp(-q * 5)); c.save(); c.translate(w * .5 + u * .10, Y0 - u * .74); c.rotate(-.42 + (1 - k) * .42); c.strokeStyle = line; c.lineWidth = 1.7; c.fillStyle = '#0f4a38'; c.beginPath(); c.moveTo(0, -u * .09); c.lineTo(u * .62, -u * .12); c.bezierCurveTo(u * .95, -u * .14, u * .95, -u * .32, u * 1.3, -u * .33); c.lineTo(u * 2.6, -u * .33); c.lineTo(u * 2.6, u * .33); c.lineTo(u * 1.3, u * .33); c.bezierCurveTo(u * .95, u * .32, u * .95, u * .14, u * .62, u * .12); c.lineTo(0, u * .09); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e2b04a'; c.fillRect(0, -u * .10, u * .5, u * .20); c.fillStyle = '#fbf4e2'; c.fillRect(u * 1.45, -u * .24, u * .8, u * .48); face(c, u * .26, `${mono('name1')} ${mono('name2')}`, u * 1.85, u * .02, '#0a3327', { w: 600 }); c.restore();
      if (on && k > .7) { const g = c.createLinearGradient(0, Y0 - u * .7, 0, Y0); g.addColorStop(0, '#fff0bd'); g.addColorStop(1, '#eeb63f'); c.strokeStyle = g; c.lineWidth = u * .07; c.beginPath(); c.moveTo(w * .5 + u * .10, Y0 - u * .70); c.quadraticCurveTo(w * .5 - u * .02, Y0 - u * .5, w * .5, Y0 + u * .1); c.stroke(); }
      if (!calm && R() < q * (on ? 40 : 9)) { const i = Math.floor(R() * Math.min(N, full + .5)), p = L[i]; if (p) BB.push([p[0] + (R() - .5) * u * .6, p[1] + u * .12, .8 + R() * 1.8, 0]); }
      c.fillStyle = '#ffe9b0'; for (let i = BB.length; i--;) { const b = BB[i]; b[3] += q; b[1] -= q * 34; if (b[3] > 1.4) { BB.splice(i, 1); continue; } c.globalAlpha = .9 * (1 - b[3] / 1.4); c.beginPath(); c.arc(b[0] + Math.sin(b[3] * 7 + i) * 2, b[1], b[2], 0, TAU); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 2; i++) { const p = L[Math.floor(t / 900 + i * 4) % N], a = Math.sin(t / 900 % 1 * Math.PI); glow(c, p[0] - u * .3, p[1], u * .22, '255,244,206', .8 * a); }
      fl.draw(c, q, h);
    });
    const go = () => { pour = 3.4; extra = 1; Music.ping([69, 73, 76, 81, 85]); const w = cv.clientWidth; setTimeout(() => fl.add(w / 2, cv.clientHeight * .3, 26, 300, -120, w * .06), 1500); clearTimeout(box.off); box.off = setTimeout(() => { extra = 0; }, 5200); st.go(); }; box.onclick = go; greet(box, go);
  });

  /* ---------- เปียโนอาร์ตเดโค ---------- */
  make.piano = once('piano', () => {
    const box = box_('piano'), cv = $('canvas', box), N = [60, 62, 64, 65, 67, 69, 71, 72], BK = [[0, 61], [1, 63], [3, 66], [4, 68], [5, 70]], P = N.map(() => 0), Q = BK.map(() => 0), F = []; let held = null, q_ = 0, tune = [];
    const key = (x, y) => { const w = cv.clientWidth, h = cv.clientHeight, m = w * .045, y0 = h * .52, kw = (w - m * 2) / 8; if (y < y0 - h * .1) return null; if (y < y0 + h * .27) for (const [i, [k]] of BK.entries()) if (Math.abs(x - (m + (k + 1) * kw)) < kw * .32) return ['b', i]; const i = Math.floor((x - m) / kw); return i >= 0 && i < 8 ? ['w', i] : null; };
    const play = k => { if (!k) return; const [c, i] = k, w = cv.clientWidth, kw = w * .91 / 8; (c === 'w' ? P : Q)[i] = 1; const n = c === 'w' ? N[i] : BK[i][1]; Music.ping([n + 12]); const x = w * .045 + (c === 'w' ? i + .5 : BK[i][0] + 1) * kw; F.push({ x, y: cv.clientHeight * .50, t: 0, c: c === 'w' ? '#ffe19a' : '#fffaf0', p: R() * 6, k: Math.floor(R() * 2) }); if (F.length > 40) F.shift(); st.go(); };
    const st = stage(cv, (c, w, h, q, t) => {
      if (tune.length && t > q_) { play(['w', tune.shift()]); q_ = t + 300; } const m = w * .045, y0 = h * .52, kw = (w - m * 2) / 8, H = h * .43;
      // พัดรัศมีทองหลังเปียโน สว่างตามคีย์ที่กด
      const e = Math.max(...P, ...Q); for (let i = 0; i < 17; i++) { const a = Math.PI + (i + .5) / 17 * Math.PI, r = h * (i % 2 ? .40 : .49), z = .055; c.fillStyle = i % 2 ? `rgba(200,166,92,${.35 + .4 * e})` : `rgba(232,201,131,${.6 + .4 * e})`; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * h * .10, y0 - h * .04 + Math.sin(a) * h * .10); c.lineTo(w / 2 + Math.cos(a - z) * r, y0 - h * .04 + Math.sin(a - z) * r); c.lineTo(w / 2 + Math.cos(a) * r * 1.05, y0 - h * .04 + Math.sin(a) * r * 1.05); c.lineTo(w / 2 + Math.cos(a + z) * r, y0 - h * .04 + Math.sin(a + z) * r); c.fill(); } glow(c, w / 2, y0 - h * .1, h * .42, '255,214,130', .16 + .3 * e);
      const g = c.createLinearGradient(0, y0 - h * .1, 0, y0); g.addColorStop(0, '#1a5a45'); g.addColorStop(1, '#04160f'); c.fillStyle = g; c.beginPath(); c.roundRect(0, y0 - h * .09, w, h - y0 + h * .09, 10); c.fill(); c.strokeStyle = '#e2b04a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e2b04a'; c.fillRect(m, y0 - h * .018, w - m * 2, 3); face(c, h * .05, `${mono('name1')} & ${mono('name2')}`, w / 2, y0 - h * .05, '#f3d998', { w: 600 });
      N.forEach((_, i) => { P[i] *= Math.exp(-q * 5); const d = P[i] * 6, x = m + i * kw, k = c.createLinearGradient(0, y0, 0, y0 + H); k.addColorStop(0, '#d9d2c2'); k.addColorStop(.12, '#fffdf6'); k.addColorStop(1, P[i] > .1 ? '#ffe3a0' : '#f6f0e2'); c.fillStyle = k; c.beginPath(); c.roundRect(x + 1.2, y0, kw - 2.4, H - 8 + d, [0, 0, 6, 6]); c.fill(); c.fillStyle = '#b9ae97'; c.beginPath(); c.roundRect(x + 1.2, y0 + H - 13 + d, kw - 2.4, 5, [0, 0, 6, 6]); c.fill(); });
      BK.forEach(([k], i) => { Q[i] *= Math.exp(-q * 5); const x = m + (k + 1) * kw - kw * .29, H2 = H * .60 + Q[i] * 4, b = c.createLinearGradient(x, 0, x + kw * .58, 0); b.addColorStop(0, '#0a0f0d'); b.addColorStop(.3, Q[i] > .1 ? '#8a6a2c' : '#3b4a43'); b.addColorStop(1, '#050807'); c.fillStyle = b; c.beginPath(); c.roundRect(x, y0, kw * .58, H2, [0, 0, 5, 5]); c.fill(); });
      for (let i = F.length; i--;) { const f = F[i]; f.t += q; if (f.t > 2.2) { F.splice(i, 1); continue; } const s = w * .045, x = f.x + Math.sin(f.t * 3 + f.p) * w * .03, y = f.y - f.t * h * .22; c.save(); c.globalAlpha = Math.min(1, (2.2 - f.t) * 1.2); c.translate(x, y); c.rotate(Math.sin(f.t * 2 + f.p) * .25); c.fillStyle = c.strokeStyle = f.c; c.lineWidth = s * .14; c.beginPath(); c.ellipse(0, 0, s * .42, s * .30, -.35, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * .36, -s * .1); c.lineTo(s * .36, -s * 1.3); if (f.k) c.quadraticCurveTo(s * .9, -s * 1.0, s * .7, -s * .5); c.stroke(); c.restore(); }
      return tune.length > 0 || F.length > 0 || e > .01;
    });
    box.onpointerdown = e => { tune = []; held = key(...at(cv, e)); play(held); if (held) try { box.setPointerCapture(e.pointerId); } catch { } }; box.onpointermove = e => { if (!held) return; const k = key(...at(cv, e)); if (k && String(k) !== String(held)) { held = k; play(k); } }; box.onpointerup = box.onpointercancel = () => { held = null; };
    // ท่อนเปิดของเพลงแต่งงาน (Mendelssohn สาธารณสมบัติ) เล่นนำให้หนึ่งรอบ
    const intro = () => { tune = [0, 2, 4, 7, 6, 4, 5, 4]; q_ = 0; st.go(); }; box.onclick = e => { if (!e.detail) intro(); }; greet(box, intro); onLang.push(() => st.go());
  });

  /* ================= ไวน์กำมะหยี่: ปฏิทินฉีก ================= */
  make.tearoff = once('tearoff', () => {
    const box = box_('tearoff'), cv = $('canvas', box), OFF = [], fl = drift(petal); let page = 0;
    const bw = () => box.clientWidth, bh = () => box.clientHeight; // ผืนผ้าใบใหญ่กว่ากรอบ กระดาษที่ฉีกจึงปลิวพ้นไปได้ไม่โดนตัดขอบ
    const jag = Array.from({ length: 41 }, () => R()), D = () => new Date(CONFIG.date), F = o => new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Bangkok', ...o });
    const pages = () => { const n = days(); return [[n > 0 ? String(n) : W3('today'), n > 0 ? W3('days_') : ''], [F({ day: 'numeric' }).format(D()), F({ month: 'long' }).format(D())], ['♥', `${T('name1')} & ${T('name2')}`]]; };
    const leaf = (c, w, h, i) => { const [a, b] = pages()[i % 3]; c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1730'; c.fillRect(0, 0, w, h * .17); face(c, h * .068, i % 3 ? F({ weekday: 'long' }).format(D()) : T('countdown'), w / 2, h * .088, '#fff3ea', { w: 600, max: w * .9 }); face(c, h * (a.length > 3 ? .26 : .46), a, w / 2, h * .50, i % 3 === 2 ? '#a01c39' : '#3f0f1c', { max: w * .84 }); face(c, h * .10, b, w / 2, h * .82, '#a01c39', { w: 600, max: w * .86 }); c.strokeStyle = '#dcc3b4'; c.lineWidth = 1; c.strokeRect(w * .04, h * .21, w * .92, h * .75); };
    const snap = i => { const v = document.createElement('canvas'), w = bw() * .80, h = bh() * .74, d = 2, c = v.getContext('2d'); v.width = w * d; v.height = h * d; c.scale(d, d); c.beginPath(); c.moveTo(0, h); c.lineTo(0, 9 * jag[0]); jag.forEach((r, k) => c.lineTo(k / 40 * w, r * 10)); c.lineTo(w, h); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.translate(0, 0); leaf(c, w, h, i); c.restore(); return v; };
    const st = stage(cv, (c, cw, ch, q) => {
      const w = bw(), h = bh(); if (!w) return; c.save(); c.translate((cw - w) / 2, 0);
      const pw = w * .80, ph = h * .74, x = w * .10, y = h * .15; for (let i = 4; i--;) paper(c, x + i * 1.5, y + i * 3, pw, ph, i ? '#efe2d4' : '#fffdf8', i === 3 ? 22 : 2); c.save(); c.translate(x, y); leaf(c, pw, ph, page); c.restore();
      const g = c.createLinearGradient(0, y - h * .075, 0, y + h * .02); g.addColorStop(0, '#8f2340'); g.addColorStop(1, '#4a0c1d'); c.fillStyle = g; c.beginPath(); c.roundRect(x - 6, y - h * .07, pw + 12, h * .085, 6); c.fill(); for (const u of [.22, .78]) { c.strokeStyle = '#d9b074'; c.lineWidth = 5; c.beginPath(); c.arc(x + pw * u, y - h * .065, h * .035, Math.PI * .9, Math.PI * 2.1); c.stroke(); c.strokeStyle = '#f7e3b4'; c.lineWidth = 1.4; c.stroke(); }
      for (let i = OFF.length; i--;) { const o = OFF[i]; o.t += q; const s = o.t, k = clamp(s / .35), f = Math.max(0, s - .25); if (s > 2) { OFF.splice(i, 1); continue; } c.save(); c.globalAlpha = clamp((2 - s) * 2); c.translate(x + pw * .06, y + ph * .02); c.rotate(-.13 * ease(k) * o.g + f * f * .5 * o.g); c.translate(-pw * .06 + f * w * .32 * o.g, -ph * .02 + f * f * h * .75 - f * h * .1); c.scale(1, 1 - .12 * Math.sin(f * 6) ** 2); c.shadowColor = '#25060f66'; c.shadowBlur = 16; c.shadowOffsetY = 8; c.drawImage(o.v, 0, 0, pw, ph); c.restore(); }
      fl.draw(c, q, ch); c.restore(); return OFF.length > 0 || fl.P.length > 0;
    });
    const tear = () => { if (OFF.length > 3) return; if (!calm) OFF.push({ v: snap(page), t: 0, g: page % 2 ? 1 : -1 }); page = (page + 1) % 3; Music.ping([page === 2 ? 81 : 74, 78]); if (page === 2 && !calm) setTimeout(() => { fl.add(bw() / 2, bh() * .5, 30, 320, -110, bw() * .08); st.go(); }, 350); st.go(); }; box.onclick = tear; onLang.push(() => st.go()); document.fonts?.ready.then(() => st.go());
    greet(box, () => { page = 2; tear(); }, 900);
  });

  /* ---------- โยนช่อดอกไม้ ---------- */
  make.toss = once('toss', () => {
    const box = box_('toss'), cv = $('canvas', box), im = img('velvet/bouquet'), fl = drift(petal), hs = hearts(); let t0 = -9, dir = 1, from = null, big = 1;
    const st = stage(cv, (c, cw, ch, q, t) => {
      const w = box.clientWidth, h = box.clientHeight; if (!w) return; c.save(); c.translate((cw - w) / 2, ch - h);
      const s = t / 1000 - t0, air = 1.9, u = clamp(s / air), H = h * .80, W = H * (im.naturalWidth / im.naturalHeight || .75), up = 4 * u * (1 - u) * h * .62 * big, sp = u > 0 && u < 1 ? ease(u) * TAU * dir : 0, x = w / 2 + Math.sin(u * Math.PI) * w * .16 * dir, y = h * .53 - up + (u < 1 ? 0 : Math.exp(-(s - air) * 5) * Math.sin((s - air) * 16) * h * .03), z = 1 - .34 * Math.sin(u * Math.PI), rest = u >= 1 ? Math.sin(t / 1300) * .025 : 0;
      const g = c.createRadialGradient(w / 2, h * .95, 0, w / 2, h * .95, w * .3 * z); g.addColorStop(0, `rgba(63,15,28,${.30 * z})`); g.addColorStop(1, 'rgba(63,15,28,0)'); c.save(); c.translate(0, h * .95); c.scale(1, .16); c.translate(0, -h * .95); c.fillStyle = g; c.fillRect(0, h * .95 - w, w, w * 2); c.restore();
      c.save(); c.translate(x, y); c.rotate(sp + rest); c.scale(z, z); pic(c, im, -W / 2, -H * .5, W, H); c.restore(); if (u > 0 && u < 1 && R() < q * 32) fl.add(x, y, 1, 90, 10, w * .07);
      if (s > air && !box.ok) { box.ok = 1; fl.add(w / 2, h * .34, 26, 300, -120, w * .08); hs.add(w / 2, h * .25, 8, w * .055); Music.ping([74, 78, 81, 86]); } fl.draw(c, q, h); hs.draw(c, q); c.restore();
    });
    const go = (d = R() < .5 ? -1 : 1, b = 1) => { if (calm || performance.now() / 1000 - t0 < 1.9) return; t0 = performance.now() / 1000; dir = d; big = b; box.ok = 0; Music.ping([69, 76]); st.go(); };
    box.onpointerdown = e => { from = [e.clientX, e.clientY]; }; box.onpointerup = e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; go(Math.abs(dx) > 8 ? Math.sign(dx) : undefined, clamp(1 - dy / 500, .9, 1.25)); }; box.onpointercancel = () => { from = null; }; box.onclick = e => { if (!e.detail) go(); }; greet(box, () => go(1));
  });

  /* ================= ฉากขอบคุณ ================= */
  // เขียนชื่อแขกลงจดหมาย จดหมายลงซอง แล้วประทับตรา
  fin.seal = () => { const wax = img('seal/wax'), posy = img('seal/posy'), fl = drift(petal); let hit = false; return (c, w, h, s, t, q, { label, WD }) => {
    const W = Math.min(WD * .80, w * .82), H = W * .64, x = w / 2 - W / 2, y = Math.min(h * .56, h - H - 170), k = ease(clamp((s - 1.5) / 1)), f = ease(clamp((s - 2.5) / .7)), z = clamp((s - 3.3) / .35), a = clamp(s / .6); c.globalAlpha = a; paper(c, x, y, W, H, '#4c6c97', 26);
    const cy = y - H * .60 + k * H * .68; c.save(); if (k > .02) { c.beginPath(); c.rect(0, 0, w, y + H * 1); c.clip(); } if (f < .5) { paper(c, x + W * .05, cy, W * .90, H * .86, '#fffdf8', 10); c.strokeStyle = '#8ea6c1'; c.lineWidth = 1; c.strokeRect(x + W * .08, cy + H * .06, W * .84, H * .74); write(c, label.slice(0, Math.ceil(label.length * clamp((s - .4) / .8))), w / 2, cy + H * .30, W * .105, W * .76, '#23405f'); } c.restore();
    // กระเป๋าซองสามชิ้น
    c.fillStyle = '#6f8fb5'; c.beginPath(); c.moveTo(x, y); c.lineTo(w / 2, y + H * .56); c.lineTo(x, y + H); c.fill(); c.beginPath(); c.moveTo(x + W, y); c.lineTo(w / 2, y + H * .56); c.lineTo(x + W, y + H); c.fill(); c.fillStyle = '#7f9ec3'; c.beginPath(); c.moveTo(x, y + H); c.lineTo(w / 2, y + H * .46); c.lineTo(x + W, y + H); c.fill();
    const fy = H * .60 * Math.cos(Math.PI * (1 - f)); c.fillStyle = f < .5 ? '#56779f' : '#8aa9cd'; if (f < .5 && k < 1) c.globalCompositeOperation = 'destination-over'; c.beginPath(); c.moveTo(x, y); c.lineTo(w / 2, y + fy); c.lineTo(x + W, y); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over';
    if (z > 0) { const S = W * .27 * (1.9 - .9 * out(z)), X = w / 2, Y = y + H * .56; c.globalAlpha = z; c.save(); c.shadowColor = '#1c2f4888'; c.shadowBlur = 12; for (const g of [-1, 1]) { c.save(); c.translate(X + g * S * .62, Y + S * .12); c.scale(g, 1); c.rotate(-.4); pic(c, posy, -S * .6, -S * .6, S * 1.2, S * 1.2); c.restore(); } pic(c, wax, X - S / 2, Y - S / 2, S, S); c.restore(); face(c, S * .24, `${mono('name1')}|${mono('name2')}`, X, Y - S * .03, '#eaf2fb', { max: S * .5 }); if (z === 1 && !hit) { hit = true; fl.add(X, Y, 50, 420, -160, WD * .06); Music.ping([62, 69, 74, 81]); } }
    if (R() < q * 5) fl.rain(w); c.globalAlpha = 1; fl.draw(c, q, h, 60); c.globalAlpha = 1;
  }; };
  // ป้ายไฟโรงละครขึ้นชื่อแขก ใต้สปอตไลต์กับกระดาษทอง
  fin.gatsby = () => { const fl = drift(petal), fe = img('gatsby/feather'); let shot = false; return (c, w, h, s, t, q, { label, WD }) => {
    c.globalCompositeOperation = 'lighter'; for (const g of [-1, 1]) { const a = g * (.34 + .16 * Math.sin(s * .8 + g)), X = w / 2 + g * w * .42, l = h * 1.1; c.save(); c.translate(X, h * 1.02); c.rotate(-a); const n = c.createLinearGradient(0, 0, 0, -l); n.addColorStop(0, `rgba(255,226,150,${.30 * clamp(s)})`); n.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = n; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-w * .14, -l); c.lineTo(w * .14, -l); c.lineTo(8, 0); c.fill(); c.restore(); } c.globalCompositeOperation = 'source-over';
    const W = Math.min(WD * .84, w * .88), H = W * .36, X = w / 2, Y = Math.min(h * .68, h - H / 2 - 170), k = back(clamp(s / .9)); c.save(); c.translate(X, Y); c.scale(k, k); for (let i = 0; i < 13; i++) { const a = Math.PI + (i + .5) / 13 * Math.PI, r = W * (i % 2 ? .36 : .46), e = clamp(s * 1.6 - Math.abs(i - 6) * .12); c.fillStyle = i % 2 ? '#a97b2c' : '#e2b04a'; c.beginPath(); c.moveTo(0, -H * .3); c.lineTo(Math.cos(a - .06) * r * e, -H * .3 + Math.sin(a - .06) * r * e); c.lineTo(Math.cos(a + .06) * r * e, -H * .3 + Math.sin(a + .06) * r * e); c.fill(); }
    for (const g of [-1, 1]) if (fe.naturalWidth) { c.save(); c.scale(g, 1); c.translate(W * .30, H * .1); c.rotate(-.55 + Math.sin(s * 1.3) * .05); c.drawImage(fe, 0, -W * .26, W * .46, W * .46 * .62); c.restore(); }
    c.shadowColor = '#0009'; c.shadowBlur = 22; c.shadowOffsetY = 10; const b = c.createLinearGradient(0, -H / 2, 0, H / 2); b.addColorStop(0, '#f7dd9b'); b.addColorStop(.5, '#b98a36'); b.addColorStop(1, '#f0cf83'); c.fillStyle = b; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, 14); c.fill(); c.shadowColor = '#0000'; c.fillStyle = '#07271d'; c.beginPath(); c.roundRect(-W / 2 + 18, -H / 2 + 18, W - 36, H - 36, 6); c.fill();
    const n = Math.round(W / 22), m = Math.round(H / 22); for (let i = 0; i < 2 * (n + m); i++) { const u = i % (n + m), top = i < n + m, [px, py] = u < n ? [-W / 2 + 9 + u * (W - 18) / n, top ? -H / 2 + 9 : H / 2 - 9] : [top ? W / 2 - 9 : -W / 2 + 9, (top ? -1 : 1) * (H / 2 - 9 - (u - n) * (H - 18) / m)], on = (i + Math.floor(s * 7)) % 3 !== 0; if (on) glow(c, px, py, 13, '255,232,160', .7); c.fillStyle = on ? '#fffbe6' : '#a5782b'; c.beginPath(); c.arc(px, py, 3.6, 0, TAU); c.fill(); }
    write(c, label, 0, 2, H * .34, W - 76, '#ffe9b0'); c.restore(); if (s > .5 && !shot) { shot = true; for (const g of [-1, 1]) fl.add(X + g * W * .5, Y, 40, 520, -330, WD * .055); Music.ping([69, 73, 76, 81, 85]); } if (R() < q * 9) fl.rain(w, 22); fl.draw(c, q, h, 70); c.globalAlpha = 1;
  }; };
  // ป้ายกระดาษฉีกมีชื่อแขก ช่อกุหลาบโอบ กลีบแดงโปรย
  fin.velvet = () => { const fl = drift(petal), band = img('velvet/band'), J = Array.from({ length: 61 }, () => [R(), R()]), hs = hearts(); let shot = false; return (c, w, h, s, t, q, { label, WD }) => {
    const W = Math.min(WD * .88, w * .92), H = W * .36, X = w / 2, Y = Math.min(h * .66, h - H / 2 - 190), e = ease(clamp(s / 1.1)), hw = W / 2 * e; c.save(); c.translate(X, Y); c.rotate(-.02 + Math.sin(s * .9) * .006); const edge = g => { c.beginPath(); J.forEach(([a], i) => c.lineTo(-hw + i / 60 * hw * 2, -H / 2 + a * 9 - g)); [...J].reverse().forEach(([, b], i) => c.lineTo(hw - i / 60 * hw * 2, H / 2 - b * 9 + g)); c.closePath(); }; c.shadowColor = '#0008'; c.shadowBlur = 22; c.shadowOffsetY = 10; edge(3); c.fillStyle = '#fff'; c.fill(); c.shadowColor = '#0000'; edge(0); c.fillStyle = '#f6eadc'; c.fill(); c.globalAlpha = clamp((s - .8) / .7); write(c, label, 0, -H * .04, H * .34, W * .82, '#7a1730'); c.globalAlpha = 1; c.restore();
    const b = clamp((s - .7) / .9), bh = W * 1.06 * .371; if (b && band.naturalWidth) { c.save(); c.globalAlpha = b; c.translate(X, Y + H * .52 + (1 - out(b)) * 40); c.shadowColor = '#0007'; c.shadowBlur = 14; c.drawImage(band, -W * .53, -bh * .34, W * 1.06, bh); c.restore(); }
    if (s > 1.3 && !shot) { shot = true; fl.add(X, Y, 60, 460, -220, WD * .06); hs.add(X, Y - H, 10, WD * .05); Music.ping([66, 73, 78, 85]); } if (R() < q * 9) fl.rain(w, 26); fl.draw(c, q, h, 60); hs.draw(c, q); c.globalAlpha = 1;
  }; };
}
