/* ชุดเครื่องมือกลางของธีมรูปถ่ายรุ่นใหม่ (html[data-neo]) หน้าตาร่วมอยู่ใน neo.css
   ธีมชุดละหลายใบอยู่ใน worlds5.js เป็นต้นไป แต่ละไฟล์มี data-pack บอกธีมที่อยู่ข้างใน หน้าแขกจึงโหลดเฉพาะไฟล์ของธีมตัวเอง (lib/page.js) */
{
  const K = Theme.kit, { stage, once, img, clamp, ease, TAU, make, fin, greet, pic, glow, write, hearts, heartAt, box_, back, out, face, drift, W3, days, base, flat, wears } = K, R = Math.random, D = document, q1 = s => D.querySelector(s);
  /** ลงทะเบียนธีม: ข้อความ ปุ่มของเล่นสองชิ้น ของตกแต่งหน้าแรก และรายการที่ใช้ร่วมกับธีมอื่น */
  K.neo = (id, { a, b, hero = '', use = [], own = [], pics = [], th, en, ...def }) => {
    THEMES[id] = { ...flat, neo: true, own: [...base, 'coda', ...own], parts: [a, b], pics, ...def };
    for (const [l, o] of [['th', th], ['en', en]]) { WORDS[l][a] = o.a; WORDS[l][b] = o.b; WORDS[l].tap[id] = o.tap; WORDS[l].left[id] = n => n > 0 ? (l === 'th' ? `อีก ${n} วัน ${o.a}` : `${n} days to go. ${o.a}`) : (l === 'th' ? `วันนี้แล้ว ${o.a}` : `Today. ${o.a}`); WORDS[l].eyebrow[id] = o.eye; }
    { const t = D.createElement('template'); t.innerHTML = hero; for (const e of [...t.content.children]) { e.dataset.only = id; e.setAttribute('aria-hidden', 'true'); } q1('.hero .hero-text').before(t.content); }
    q1('.count .clock').insertAdjacentHTML('beforebegin', `<button class="play ${id}-1 rv" id="${a}" data-only="${id}"><canvas></canvas></button>`); q1('.rsvp h2').insertAdjacentHTML('beforebegin', `<button class="play ${id}-2 rv" id="${b}" data-only="${id}"><canvas></canvas></button>`);
    for (const s of ['#gate', '.lead', '.cal', '.coda', ...use]) q1(s).dataset.only += ' ' + id;
  };
  // รูปที่สองและสามบนหน้าแรก กับปุ่มลัดสามปุ่ม ใช้ร่วมกันทุกธีมรุ่นใหม่
  q1('.hero .hero-text').insertAdjacentHTML('beforebegin', '<figure class="ph1 rise" data-only=""><img id="ph1" alt=""></figure><figure class="ph2 rise" data-only=""><img id="ph2" alt=""></figure><nav class="keys rise" data-only=""></nav><button class="player rise" data-only="" aria-pressed="false"><b class="sg"></b><small></small><i></i><span><svg viewBox="0 0 24 24"><path d="M17 6v12l-9-6zM7 6v12" /></svg><svg class="pp" viewBox="0 0 24 24"><path class="a" d="M9 6.500v11l9-5.500z"/><path class="b" d="M9 7v10M15 7v10"/></svg><svg viewBox="0 0 24 24"><path d="M7 6v12l9-6zM17 6v12"/></svg></span></button><div class="week rise" data-only=""></div>');
  // แผงเพลงบนหน้าแรก คุมเสียงจริงผ่านปุ่มเสียงของการ์ด
  addEventListener('DOMContentLoaded', () => { const p = q1('.player'), s = q1('#sound'), sync = () => p.setAttribute('aria-pressed', s.getAttribute('aria-pressed') === 'true'), tx = () => { p.firstChild.textContent = D.documentElement.lang === 'th' ? 'เพลงของเรา' : 'Our song'; }; p.onclick = () => s.click(); new MutationObserver(sync).observe(s, { attributes: true, attributeFilter: ['aria-pressed'] }); sync(); tx(); onLang.push(tx); });
  addEventListener('DOMContentLoaded', () => { const f = () => K.shut(q1('.keys'), ['rsvp', 'gift', 'gallery']); f(); onLang.push(f); });

  // ชื่อบนตราครั่งและฝาซองเห็นตั้งแต่ก่อนแตะ จึงต้องตามชื่อที่ลูกค้าพิมพ์เสมอ
  /** ป้ายชื่อบนซองและหน้าแรก: ชื่อเต็ม ย่อให้พอดีป้าย ตราครั่งเล็กใช้หัวใจ เพราะชื่อเต็มลงไม่พอ */
  const WAX = '.ovl,.jmo,.gop .mgr,.awx .mga,#gate .wx .mga,.vwx,[data-theme=vellum] #gate .wx', fit = e => { e.style.fontSize = ''; const p = e.parentNode, W = p.clientWidth * (p.matches('.rj') ? .5 : p.matches('.ov,.mgr') ? .76 : .74); if (!W) return; const r = D.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; if (w > W) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * W / w + 'px'; };
  const names = () => { const id = D.documentElement.dataset.theme, t = k => D.querySelector(`[data-t="${k}"]`)?.textContent || '', v = `${t('name1')} & ${t('name2')}`, put = (e, x) => { if (e.textContent !== x) e.textContent = x; };
    for (const e of D.querySelectorAll('.player small')) put(e, v);
    for (const e of D.querySelectorAll('#gate .mg,#gate .wm,.sea .wm')) { const wax = e.matches('.wm') && id !== 'meadow'; put(e, wax ? '♥' : v); if (!wax) fit(e); }
    for (const [k, n] of [['.m1', 'name1'], ['.m2', 'name2']]) for (const e of D.querySelectorAll(k)) { const wax = e.closest(WAX); put(e, wax ? (n === 'name1' ? '♥' : '') : mono(n)); if (!wax) fit(e); } };
  // แถบวันรอบวันงาน: ห้าวันมีซุ้มกลาง (glass) หรือทั้งสัปดาห์มีหัวใจ (letter)
  const week = d => { const w = q1('.week'), l = D.documentElement.lang === 'th' ? 'th-TH' : 'en-GB', f = (t, o) => new Intl.DateTimeFormat(l, { ...o, timeZone: 'Asia/Bangkok', numberingSystem: 'latn' }).format(t), full = D.documentElement.dataset.theme === 'letter', at = full ? (new Date(+d + 7 * 36e5).getUTCDay() + 6) % 7 : 2, r = D.createElement('div'), h = Object.assign(D.createElement('b'), { className: 'my', textContent: f(d, { month: 'long', year: 'numeric' }) }); for (let i = 0; i < (full ? 7 : 5); i++) { const t = +d + (i - at) * 864e5, e = D.createElement('span'); e.className = i === at ? 'on' : ''; e.append(Object.assign(D.createElement('i'), { textContent: f(t, { weekday: 'short' }) }), Object.assign(D.createElement('b'), { textContent: f(t, { day: 'numeric' }) })); r.append(e); } w.replaceChildren(h, r); };
  // วันที่แบบตัวเลขล้วน 01·05·2570 ธีมไหนใช้ก็วาง <b class="d8"> ไว้ในหน้าแรก
  { const f = globalThis.onCal; globalThis.onCal = (d, x) => { f?.(d, x); const g = o => new Intl.DateTimeFormat(document.documentElement.lang === 'th' ? 'th-TH' : 'en-GB', { ...o, timeZone: 'Asia/Bangkok', numberingSystem: 'latn' }).formatToParts(d).find(k => k.type === Object.keys(o)[0]).value, v = [g({ day: '2-digit' }), g({ month: '2-digit' }), g({ year: 'numeric' })].map(e => e.padStart(2, '0')); names(); week(d); for (const e of D.querySelectorAll('.d8')) e.replaceChildren(...v.map(t => Object.assign(D.createElement('span'), { textContent: t }))); }; }
  const PINK = ['#e79a9a', '#f6cfc6'];
  const seeded = n => () => (n = n * 16807 % 2147483647) / 2147483647;
  const heartPath = (c, x, y, s, n = 120, to = 1) => { c.beginPath(); for (let i = 0; i <= n * to; i++) { const v = heartAt(Math.PI + i / n * TAU); c.lineTo(x + v[0] * s, y + v[1] * s); } };
  const beads = n => { const Q = [[0, ...heartAt(Math.PI)]]; for (let i = 1; i <= 900; i++) { const p = heartAt(Math.PI + i / 900 * TAU), o = Q[i - 1]; Q.push([o[0] + Math.hypot(p[0] - o[1], p[1] - o[2]), ...p]); } const L = Q[900][0]; let k = 0; return Array.from({ length: n }, (_, i) => { while (Q[k][0] < i / n * L) k++; const a = Q[Math.max(0, k - 4)], b = Q[Math.min(900, k + 4)]; return { x: Q[k][1], y: Q[k][2], a: Math.atan2(b[2] - a[2], b[1] - a[1]) }; }); };
  const off = (w, h) => Object.assign(D.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  const fitCv = cv => { const d = Math.min(devicePixelRatio || 1, 1.75), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); return [c, w, h, d]; };
  const loop = (sec, draw) => new Promise(done => { const t0 = performance.now(); let last = t0; const f = t => { const s = Math.max(0, t - t0) / 1000, q = Math.max(0, Math.min(.04, (t - last) / 1000)); last = t; draw(s, q); s < sec ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  /** ชิ้นส่วนฉากเปิด เขียนเป็น HTML แล้วได้ element กลับมา */
  const bits = h => { const t = D.createElement('template'); t.innerHTML = h; return [...t.content.children]; };
  const spr = (c, im, x, y, w, a = 0, al = 1, sh = 0) => { if (!im.naturalWidth || al <= 0 || w <= 0) return; const h = w * im.naturalHeight / im.naturalWidth; c.save(); c.globalAlpha = al; c.translate(x, y); if (a) c.rotate(a); if (sh) { c.shadowColor = `rgba(0,0,0,${sh})`; c.shadowBlur = w * .05; c.shadowOffsetY = w * .03; } c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); };
  const lin = (c, x0, y0, x1, y1, ...S) => { const g = c.createLinearGradient(x0, y0, x1, y1); S.forEach((s, i) => Array.isArray(s) ? g.addColorStop(...s) : g.addColorStop(i / (S.length - 1), s)); return g; };
  /** จำนวนวันกับหน่วย */
  const num = () => { const n = days(); return n > 0 ? [String(n), W3('days_')] : ['♥', W3('today')]; };
  /** ของเล่นหนึ่งชิ้น: เล่นเองครั้งแรกที่เลื่อนถึง แตะเล่นซ้ำได้ จบแล้วหยุดวาด */
  const toy = (id, o) => make[id] = once(id, () => {
    const box = box_(id), cv = $('canvas', box), T = { t0: -99, rung: true, fl: drift(petal), hs: hearts(PINK), im: {}, cv, box, ...o.state?.() }; for (const [k, s] of Object.entries(o.imgs || {})) (T.im[k] = img(s)).onload = () => { T.key = ''; T.st.go(); };
    T.st = stage(cv, (c, w, h, q, t) => { const s = calm ? 99 : t / 1000 - T.t0; T.w = w; T.h = h; o.draw(c, w, h, s, q, t, T); if (!T.rung && s > o.dur) { T.rung = true; Music.ping(o.end); o.done?.(T, w, h); } T.fl.draw(c, q, h); T.hs.draw(c, q); c.globalAlpha = 1; return o.live || s < o.dur + .8 || T.fl.P.length > 0 || !!T.busy; });
    T.go = () => { if (calm) return T.st.go(); if (!T.rung) return; T.rung = false; T.t0 = performance.now() / 1000; Music.ping(o.start); o.begin?.(T); T.st.go(); };
    box.onclick = e => o.tap ? (o.tap(T, e.detail ? K.at(cv, e) : null), T.st.go()) : T.go(); greet(box, T.go, 250); onLang.push(() => { T.key = ''; T.st.go(); }); D.fonts?.ready.then(() => { T.key = ''; T.st.go(); });
  });
  /** ฉากขอบคุณ: ป้ายชื่อแขกทรงประจำธีม ดอกไม้ประจำธีมล้อม แล้วโปรยกลีบ */
  const SHAPE = {
    oval: (c, w) => { c.beginPath(); c.ellipse(0, 0, w / 2, w * .27, 0, 0, TAU); }, card: (c, w) => { c.beginPath(); c.roundRect(-w / 2, -w * .27, w, w * .54, w * .02); }, heart: (c, w) => { heartPath(c, 0, w * .02, w * .50); c.closePath(); }, round: (c, w) => { c.beginPath(); c.arc(0, 0, w * .40, 0, TAU); },
    pill: (c, w) => { c.beginPath(); c.roundRect(-w / 2, -w * .24, w, w * .48, w * .24); }, arch: (c, w) => { c.beginPath(); c.roundRect(-w * .36, -w * .46, w * .72, w * .84, [w * .36, w * .36, w * .02, w * .02]); },
    plaque: (c, w) => { const a = w / 2, b = w * .27, r = w * .07; c.beginPath(); c.moveTo(-a + r, -b); c.lineTo(a - r, -b); c.arc(a, -b, r, Math.PI, Math.PI / 2, true); c.lineTo(a, b - r); c.arc(a, b, r, -Math.PI / 2, Math.PI, true); c.lineTo(-a + r, b); c.arc(-a, b, r, 0, -Math.PI / 2, true); c.lineTo(-a, -b + r); c.arc(-a, -b, r, Math.PI / 2, 0, true); }
  };
  const finale = (id, { shape = 'oval', fill, line, ink, at = [], ping = [64, 69, 73, 76, 81], under, over, size = .8 }) => fin[id] = () => { const I = {}, im = n => I[n] ??= img(n), fl = drift(petal), hs = hearts(PINK); at.forEach(a => im(a[0])); let shot = false; return (c, w, h, s, t, q, e) => {
    const W = Math.min(e.WD * size, w * .84), X = w / 2, Y = Math.min(h * .62, h - W * .5 - 130), k = back(clamp((s - .35) / .8)); under?.(c, X, Y, W, s, q, w, h, im);
    for (const [n, x, y, z, a = 0, d = .5, top] of at) if (!top) spr(c, im(n), X + x * W, Y + y * W, W * z * back(clamp((s - d) / .8)), a + Math.sin(s * .8 + x * 9) * .015, 1, .35);
    if (k > 0) { c.save(); c.translate(X, Y); c.scale(k, k); c.shadowColor = '#0008'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = fill; SHAPE[shape](c, W); c.fill(); c.shadowColor = '#0000'; c.strokeStyle = line; c.lineWidth = 1.4; c.save(); c.scale(.93, .90); SHAPE[shape](c, W); c.stroke(); c.restore(); c.globalAlpha = clamp((s - 1) / .6); write(c, e.label, 0, shape === 'heart' ? -W * .06 : shape === 'arch' ? -W * .02 : 0, W * .15, W * (shape === 'arch' ? .58 : shape === 'round' ? .66 : .72), ink); c.restore(); }
    for (const [n, x, y, z, a = 0, d = .5, top] of at) if (top) spr(c, im(n), X + x * W, Y + y * W, W * z * back(clamp((s - d) / .8)), a + Math.sin(s * .8 + x * 9) * .015, 1, .35);
    over?.(c, X, Y, W, s, q, w, h, im); if (s > 1.7 && !shot) { shot = true; fl.add(X, Y, 46, 430, -200, e.WD * .062); hs.add(X, Y - W * .3, 8, e.WD * .05); Music.ping(ping); } if (R() < q * 5) fl.rain(w, 26); fl.draw(c, q, h, 55); hs.draw(c, q); c.globalAlpha = 1;
  }; };
  /** ชุดตัวอย่างสี่ตัว ย้อมตามสีที่คู่บ่าวสาวเลือก กดแล้วเลือกสีนั้น */
  const looks = (L = 'SGHS') => ({ GOWN, SUIT }) => [Object.assign(D.createElement('div'), { className: 'looks', innerHTML: [...L].map((k, i) => { const d = k === 'S' ? SUIT[0] : GOWN['GHJ'.indexOf(k)]; return `<span><svg viewBox="12 2 76 154"><path class="cloth" style="fill:var(--c${i % 3 + 1})" d="${d}"/>${k === 'S' ? '<path d="M42 11l8 34 8-34z" fill="#fffdf8"/><path d="M50 16l-7-4v8zM50 16l7-4v8z" fill="#1c1a1a"/><path d="M42 11L33 26l17 24 17-24-9-15-8 34z" fill="#0003"/><path d="M50 50v48M29 47l-2 36M71 47l2 36" stroke="#0004" fill="none"/>' : '<path d="M40 62Q34 100 30 138M50 60v84M60 62Q66 100 70 138" stroke="#0002" fill="none"/><path d="M38 58q12 5 24 0" stroke="#fff6" fill="none" stroke-width="1.6"/>'}</svg></span>`; }).join('') })].map(e => { [...e.children].forEach((s, i) => s.onclick = () => $$('#swatch button')[i % 3].click()); return e; });
  Object.assign(K, { seeded, heartPath, beads, off, fitCv, loop, bits, spr, lin, num, toy, finale, looks, SHAPE });
}
