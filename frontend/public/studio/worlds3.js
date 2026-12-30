/* ลูกเล่นของสามธีมกระดาษ: ตราครั่งสีฟ้า (seal) คืนแกตส์บี้ (gatsby) ไวน์กำมะหยี่ (velvet) หน้าตาอยู่ใน print.css
   ฉากเปิดเป็นชั้นภาพกับผ้าใบ ไม่มีแผ่นฟิล์ม แขกจึงโหลดน้อยกว่าธีมอื่นหลายเท่า */
{
  const base = ['envelope', 'petals', 'palms', 'gift-back', 'gift-front', 'table', 'barn', 'lead'], none = { n: 1, cols: 1, fps: 1 }, flat = { film: 0, fps: 0, print: true, couple: none };
  Object.assign(THEMES, {
    seal: { ...flat, own: [...base, 'posy', 'wax'], parts: ['wax', 'paint'] },
    gatsby: { ...flat, own: [...base, 'coda', 'feather'], parts: ['tower', 'piano'] },
    velvet: { ...flat, v: 3, own: [...base, 'coda'], parts: ['tearoff', 'toss'] }
  });
  const say_ = { th: {
    wax: 'แตะเพื่อประทับตรา', paint: 'ใช้นิ้วระบายสีน้ำ', tower: 'แตะเพื่อรินแชมเปญ', piano: 'แตะคีย์เปียโน', tearoff: 'แตะเพื่อพลิกปฏิทิน', toss: 'แตะเพื่อโยนช่อดอกไม้',
    tap: { seal: 'แตะตราครั่งเพื่อเปิด', gatsby: 'แตะประตูเพื่อเข้างาน', velvet: 'แตะกุหลาบเพื่อเปิด' },
    left: { seal: n => n > 0 ? `อีก ${n} วัน แตะเพื่อประทับตราอีกครั้ง` : 'วันนี้แล้ว แตะเพื่อประทับตรา', gatsby: n => n > 0 ? `อีก ${n} วัน แชมเปญจะเต็มทุกแก้ว แตะเพื่อริน` : 'คืนนี้แชมเปญเต็มทุกแก้ว', velvet: n => n > 0 ? `อีก ${n} วัน แตะเพื่อพลิกปฏิทิน` : 'วันนี้แล้ว แตะเพื่อพลิกปฏิทิน' },
    days_: 'วัน', today: 'วันนี้', love: 'รักกัน', go: { place: 'สถานที่', rsvp: 'ตอบรับ', plan: 'กำหนดการ', gift: 'ของขวัญ', top: 'หน้าแรก', gallery: 'รูปของเรา' }, menu_: 'ไปยังส่วนต่าง ๆ'
  }, en: {
    wax: 'Tap to press the seal', paint: 'Paint with your finger', tower: 'Tap to pour the champagne', piano: 'Play the piano', tearoff: 'Tap to turn the page', toss: 'Tap to toss the bouquet',
    tap: { seal: 'Tap the wax seal to open', gatsby: 'Tap the doors to enter', velvet: 'Tap the rose to open' },
    left: { seal: n => n > 0 ? `${n} days to go. Tap to press the seal again` : 'Today. Tap to press the seal', gatsby: n => n > 0 ? `${n} days until every glass is full. Tap to pour` : 'Every glass is full tonight', velvet: n => n > 0 ? `${n} days to go. Tap to turn the page` : 'Today. Tap to turn the page' },
    days_: 'days', today: 'Today', love: 'In love', go: { place: 'Venue', rsvp: 'RSVP', plan: 'Timeline', gift: 'Gift', top: 'Home', gallery: 'Our story' }, menu_: 'Jump to a section'
  } };
  for (const l of ['th', 'en']) { const { left, tap, ...rest } = say_[l]; Object.assign(WORDS[l], rest); Object.assign(WORDS[l].left, left); Object.assign(WORDS[l].tap, tap); }

  const { stage, near, once, img, clamp, ease, TAU, make, fin, gates, box_, greet, at, pic, glow, write, hearts } = Theme.kit, R = Math.random, W3 = k => WORDS[lang][k], days = () => due <= Date.now() ? 0 : Math.max(1, Math.floor((due - Date.now()) / 864e5));
  const back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, out = k => 1 - (1 - k) ** 3;
  const face = (c, size, text, x, y, fill, { w = 600, max = 1e9, script = false } = {}) => { let z = size; const num = Theme.type(); const f = () => { const own = script && Type.canvas('head'); c.font = own ? `700 ${z}px ${own}` : script ? `${lang === 'th' ? 700 : 400} ${z}px ${lang === 'th' ? "'Charmonman','Pinyon Script'" : "'Pinyon Script','Charmonman'"},cursive` : `${w} ${z}px ${num}`; }; f(); const m = c.measureText(text).width; if (m > max) { z *= max / m; f(); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(text, x, y); c.textBaseline = 'alphabetic'; };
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

  /* ฉากเปิดของ velvet etch relief gilt ห้ามให้กระดาษขาดหรือแยกเป็นสองซีก คู่บ่าวสาวเห็นแล้วนึกถึงการเลิกรา ทุกแบบจบที่สองสิ่งมาเจอกัน */
  /** ผืนวาดเต็มจอที่เริ่มด้วยปกเต็มแผ่น คืน paint(เจาะ) = วาดปกแล้วเจาะช่องให้เห็นการ์ดจริงข้างหลัง */
  const whole = (cv, im, max = 1.6) => { const d = Math.min(devicePixelRatio || 1, max), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext('2d'); cv.width = w * d; cv.height = h * d; c.scale(d, d); const pre = Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }); pre.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); /* ย่อปกไว้ครั้งเดียว ไม่ต้องย่อใหม่ทุกเฟรม */ return { c, w, h, d, paint(cut) { c.clearRect(0, 0, w, h); c.drawImage(pre, 0, 0, cv.width / d, cv.height / d); if (cut) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; cut(c); c.restore(); } } }; };
  const roll = (sec, draw) => new Promise(done => { const t0 = performance.now(); let last = t0; const f = t => { const s = Math.max(0, t - t0) / 1000, q = Math.max(0, Math.min(.04, (t - last) / 1000)); last = t; draw(s, q); s < sec ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
  /** ประกายทองลอยแล้วดับ */
  const sparks = () => { const P = []; return { add(x, y, n, v = 120, up = 0) { for (let i = 0; i < n && P.length < 260; i++) { const a = R() * TAU, k = v * (.2 + R() * .8); P.push([x, y, Math.cos(a) * k, Math.sin(a) * k - up, 1, .7 + R() * .9, 1 + R() * 1.8]); } }, draw(c, q) { c.save(); c.globalCompositeOperation = 'lighter'; for (const p of P) { p[4] -= q * p[5]; p[0] += p[2] * q; p[1] += p[3] * q; p[3] += 90 * q; p[2] *= 1 - q; if (p[4] <= 0) continue; const z = p[6] * (.6 + .4 * Math.sin(p[4] * 30)); c.globalAlpha = Math.min(1, p[4] * 1.6); c.fillStyle = p[6] > 2 ? '#fff6cf' : '#f2c65c'; c.beginPath(); c.moveTo(p[0], p[1] - z * 1.9); c.lineTo(p[0] + z * .5, p[1]); c.lineTo(p[0], p[1] + z * 1.9); c.lineTo(p[0] - z * .5, p[1]); c.fill(); c.fillRect(p[0] - z * 1.4, p[1] - .5, z * 2.8, 1); } c.restore(); for (let i = P.length; i--;) if (P[i][4] <= 0) P.splice(i, 1); } }; };
  /** จุดบนหัวใจครึ่งซีก k 0 = ปลายล่าง 1 = รอยบุ๋มบน */
  const side = (k, e) => { const v = Math.PI * (1 - k); return [e * 16 * Math.sin(v) ** 3 / 17, -(13 * Math.cos(v) - 5 * Math.cos(2 * v) - 2 * Math.cos(3 * v) - Math.cos(4 * v)) / 17 - .20 * clamp((k - .72) / .28) ** 2]; }; // รอยบุ๋มตื้นกว่าหัวใจปกติ ดอกบนสุดจะได้ไม่ลงมาบังหน้า

  /* ----- กำมะหยี่สีไวน์: อุโมงค์กุหลาบ -----
     แสงทองสองสายมารวมกันในดอกกุหลาบ ดอกบานซ้อนดอกจนเต็มจอ แล้วพุ่งผ่านอุโมงค์กุหลาบไปหารูปคู่ในกรอบหัวใจ
     ดอกทุกดอกเป็นภาพถ่ายจริง วาดเป็นแผ่นในฉากสามมิติด้วย WebGL จึงคมทุกระยะและลื่นบนมือถือ */
  const QUADS = 280;
  const garden = cv => {
    const g = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' }); if (!g) return null;
    const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, 'attribute vec2 P;attribute vec3 U;attribute vec4 C;varying vec3 u;varying vec4 c;void main(){u=U;c=C;gl_Position=vec4(P,0.,1.);}'],
      // u.z = รัศมีช่องกลางดอก ดอกชั้นสุดท้ายเปิดเป็นช่องให้เห็นอุโมงค์ ขอบช่องมีแสงทอง
      [g.FRAGMENT_SHADER, 'precision mediump float;varying vec3 u;varying vec4 c;uniform sampler2D T;uniform float B;void main(){if(B>.5){gl_FragColor=vec4(c.rgb*c.a,c.a);return;}vec4 t=texture2D(T,u.xy);t.rgb*=c.rgb;if(u.z>0.){float d=distance(u.xy,vec2(.475,.425)),e=smoothstep(u.z*.72,u.z,d);t.rgb+=vec3(1.,.72,.34)*t.a*(1.-smoothstep(u.z,u.z*1.3,d))*.10;t*=e;}gl_FragColor=t*c.a;}']]) { const o = g.createShader(k); g.shaderSource(o, src); g.compileShader(o); g.attachShader(pr, o); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null; g.useProgram(pr); g.enable(g.BLEND);
    const D = new Float32Array(QUADS * 54), buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, D.byteLength, g.DYNAMIC_DRAW); for (const [n, k, o] of [['P', 2, 0], ['U', 3, 8], ['C', 4, 20]]) { const l = g.getAttribLocation(pr, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 36, o); }
    const flat = g.getUniformLocation(pr, 'B'); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const tex = im => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); return t; };
    let w = 1, h = 1, n = 0; const v = (x, y, a, b, z, C) => { D[n++] = x / w * 2 - 1; D[n++] = 1 - y / h * 2; D[n++] = a; D[n++] = b; D[n++] = z; D[n++] = C[0]; D[n++] = C[1]; D[n++] = C[2]; D[n++] = C[3]; };
    const flush = mode => { if (!n) return; g.bufferSubData(g.ARRAY_BUFFER, 0, D.subarray(0, n)); g.drawArrays(mode, 0, n / 9); n = 0; };
    return { tex, lost: () => g.isContextLost(), size(W, H, d) { w = W; h = H; cv.width = W * d; cv.height = H * d; g.viewport(0, 0, cv.width, cv.height); }, clear() { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); },
      use(t) { flush(g.TRIANGLES); g.uniform1f(flat, 0); g.bindTexture(g.TEXTURE_2D, t); },
      quad(x, y, z, a, [u0, v0, u1, v1], C, hole = 0) { if (n > D.length - 54) flush(g.TRIANGLES); const s = Math.sin(a) * z / 2, c = Math.cos(a) * z / 2, p = [[x - c + s, y - s - c, u0, v0], [x + c + s, y + s - c, u1, v0], [x + c - s, y + s + c, u1, v1], [x - c - s, y - s + c, u0, v1]]; for (const i of [0, 1, 2, 0, 2, 3]) v(...p[i], hole, C); },
      /** พื้นอุโมงค์ทึบทั้งจอ แล้วเจาะช่องซุ้มให้เห็นรูปคู่จริงข้างหลัง */
      wall(X, Y, pts, a) { flush(g.TRIANGLES); g.uniform1f(flat, 1); const r = Math.hypot(w, h), m = [.40 * a, .06 * a, .10 * a, a], e = [.055 * a, .004 * a, .014 * a, a]; m[0] /= a; m[1] /= a; m[2] /= a; e[0] /= a; e[1] /= a; e[2] /= a; v(X, Y, 0, 0, 0, m); for (let i = 0; i <= 24; i++) v(X + Math.cos(i / 24 * TAU) * r * .8, Y + Math.sin(i / 24 * TAU) * r * .8, 0, 0, 0, e); flush(g.TRIANGLE_FAN); g.blendFunc(g.ZERO, g.ONE_MINUS_SRC_ALPHA); v(X, Y, 0, 0, 0, [0, 0, 0, a]); for (const p of pts) v(...p, 0, 0, 0, [0, 0, 0, a]); flush(g.TRIANGLE_FAN); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); },
      end() { flush(g.TRIANGLES); } };
  };
  const CELL = Array.from({ length: 6 }, (_, i) => [i % 3 / 3 + .001, (i / 3 | 0) / 2 + .001, (i % 3 + 1) / 3 - .001, ((i / 3 | 0) + 1) / 2 - .001]), FULL = [0, 0, 1, 1];
  const pic3 = n => Object.assign(new Image(), { src: `assets/velvet/${n}.webp?v=3` }), RED = ['#d8323f', '#f0a3ad', '#a01c39']; // เลขรุ่นเดียวกับ v ของธีม
  // ซุ้มกุหลาบ: ลูกค้าใส่รูปตัวเอง หน้าอยู่ตรงไหนก็ได้ ช่องจึงต้องสูงเท่ารูปและดอกไม้อยู่นอกขอบล้วน (กรอบหัวใจเคยบังหน้าในหลายรูป)
  // v ไล่จากกลางล่าง อ้อมมุม ขึ้นข้าง ถึงยอดซุ้ม · e ซ้ายหรือขวา · o ดันออกนอกขอบกี่พิกเซล · U ขนาดอ้างอิงของดอก
  const arbor = (AW, AH, U) => {
    const r = AW * .12, E = Math.min(AW, AH * .9), S = [AW - r, r * Math.PI / 2, 2 * AH - r - E, Math.PI / 2 * Math.hypot(AW, E) / Math.SQRT2], all = S[0] + S[1] + S[2] + S[3];
    const at = (v, e, o = 0) => { let d = v * all, x, y; if (d < S[0]) { x = d; y = AH; } else if ((d -= S[0]) < S[1]) { const a = d / r; x = AW - r + r * Math.sin(a); y = AH - r + r * Math.cos(a); } else if ((d -= S[1]) < S[2]) { x = AW; y = AH - r - d; } else { const a = clamp((d - S[2]) / S[3]) * Math.PI / 2; x = AW * Math.cos(a); y = -AH + E - E * Math.sin(a); } return [e * x * (1 + o / AW), y * (1 + o / AH)]; };
    const n = Math.round(all / (U * .145)), C = [0, 3, 1, 0, 2, 4, 0, 3, 2, 0, 1, 3, 0, 4, 2];
    return { at, FR: [1, -1].flatMap(e => Array.from({ length: n }, (_, i) => { const k = (i + (e > 0 ? .15 : .65)) / n; return { k, e, s: (.165 + .05 * ((i * 7 + (e > 0 ? 2 : 0)) % 5) / 4 + .07 * clamp((k - .74) / .2)) * U, c: C[(i * (e > 0 ? 1 : 4) + (e > 0 ? 0 : 2)) % 15], q: (e > 0 ? 0 : 2) + i * 1.9 }; })).concat([{ k: 1, e: 1, s: .29 * U, c: 0, q: 0 }]) };
  };
  let still = 0; // หมุนเลขทุกครั้งที่ตั้งฉากใหม่ วงวาดหน้าซองของรอบก่อนจะหยุดเอง
  gate('velvet', () => {
    const cv = k => Object.assign(document.createElement('canvas'), { className: k }), V = '?v=3', im = (n, k) => { const e = im_('velvet/' + n, k); e.src = `assets/velvet/${n}.webp${n === 'satin' ? '' : V}`; return e; }, bud = div('bud'), id = ++still; bud.append(div('halo'), im('leaves'), im('rose'));
    const L = [im('satin', 'full sat'), bud, im('low', 'low'), im('top', 'top'), cv('gl'), cv('fx')], fx = L[5]; L.push(Object.assign(im('roses'), { hidden: true })); L[4].style.visibility = 'hidden';
    // หน้าซองมีชีวิต: กลีบร่วงช้า ๆ กับละอองทอง วาดครึ่งอัตราพอ ประหยัดแบต
    if (!calm && !$('#gate').dataset.still) { const fl = drift(petal), M = Array.from({ length: 26 }, () => [R(), R(), .5 + R(), R() * 6]); let last = 0, wait_ = 0, odd = 0, c, w, h; const f = t => { if (id !== still || !fx.isConnected || env.classList.contains('swing')) return; requestAnimationFrame(f); if ((odd ^= 1) || document.hidden || !env.classList.contains('ready')) return; const q = Math.min(.06, (t - last) / 1000); last = t;
      if (!c || w !== fx.clientWidth || h !== fx.clientHeight) { const d = Math.min(devicePixelRatio || 1, 2); w = fx.clientWidth; h = fx.clientHeight; fx.width = w * d; fx.height = h * d; c = fx.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); }
      c.clearRect(0, 0, w, h); if ((wait_ -= q) < 0) { wait_ = .7 + R() * .7; fl.rain(w, w * .062); } fl.draw(c, q, h, 26); c.save(); c.globalCompositeOperation = 'lighter'; for (const m of M) { m[1] -= q * .012 * m[2]; if (m[1] < .2) m[1] = .95; const a = Math.max(0, Math.sin(t / 900 * m[2] + m[3])) ** 3, z = 1 + m[2] * 1.4, x = (m[0] + .02 * Math.sin(t / 1700 + m[3])) * w, y = m[1] * h; if (a < .03) continue; c.globalAlpha = a * .9; c.fillStyle = '#ffdf9a'; c.beginPath(); c.moveTo(x, y - z * 2.4); c.lineTo(x + z * .5, y); c.lineTo(x, y + z * 2.4); c.lineTo(x - z * .5, y); c.fill(); c.fillRect(x - z * 1.6, y - .5, z * 3.2, 1); } c.restore(); }; requestAnimationFrame(f); }
    return L;
  }, async g => {
    const [sat, bud, low, top, cv, fx, atlas] = g.children, w = g.clientWidth, h = g.clientHeight, d = Math.min(devicePixelRatio || 1, 2), G_ = garden(cv), k2 = fx.getContext('2d'), fly = drift(petal), sp = sparks(), lead = $('.lead', card), rose = bud.lastChild; fx.width = w * d; fx.height = h * d; k2.setTransform(d, 0, 0, d, 0, 0); Music.ping([62, 69]);
    const b0 = bud.getBoundingClientRect(), g0 = g.getBoundingClientRect(), BX = b0.left - g0.left + b0.width * .5, BY = b0.top - g0.top + b0.height * .5, RS = rose.offsetWidth, X = w / 2, vh = Math.min(h, innerHeight), top_ = Math.max(0, -g0.top), Y = top_ + vh * .445, L0 = (lead?.getBoundingClientRect().top || 0) - g0.top, ez = 'cubic-bezier(.5,0,.75,.4)';
    // เครื่องที่ไม่มี WebGL: กุหลาบโตเข้าหาจอแล้วละลายเป็นรูปคู่
    if (!G_) { behind(); fly.add(BX, BY, 40, 380, -120, w * .06); run(g, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 1900 }); run(bud, [{ transform: 'none' }, { transform: 'scale(5) rotate(30deg)' }], { duration: 1900, easing: ez }); return roll(1.9, (s, q) => { k2.clearRect(0, 0, w, h); fly.draw(k2, q, h, 90); }); }
    G_.size(w, h, d); const tA = G_.tex(atlas), tR = G_.tex(rose);
    const A = .95, OPEN = 2.05, IN = 1.75, ARR = 3.95, HOLD = .30, END = 5.3, N = 190, DZ = 9.5, U = Math.min(w, h * .5), AW = Math.min(w * .405, vh * .72), AH = vh * .305, { at: AT, FR } = arbor(AW, AH, U), Hv = 60;
    // กุหลาบเรียงเกลียวรอบอุโมงค์ ใบไม้อยู่วงนอกอุดช่องว่าง
    const W_ = Array.from({ length: N }, (_, i) => { const leaf = i % 4 === 3; return { z: .45 + (i + R() * .5) / N * (DZ - .8), a: i * 2.39996 + R() * .2, r: w * (leaf ? .80 : .66 + R() * .16) * [1, 1, 1.4][i % 3], s: w * (leaf ? .62 : .44 + R() * .16), k: leaf ? 5 : [0, 1, 2, 3, 0, 2, 4, 3, 1, 0, 3, 2, 0, 1, 0, 2, 3][i % 17], q: R() * TAU }; }).sort((a, b) => b.z - a.z);
    // ผนังกุหลาบเต็มจอรอบกรอบหัวใจ ปลายทางจึงไม่โล่ง
    const BK = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const x = (i + (j % 2 ? .5 : 0) - 2.75 + (R() - .5) * .3) * w * .27, y = -Y + (j - .1 + (R() - .5) * .3) * h * .135; if (Math.abs(x) > AW + w * .13 || Math.abs(y) > AH + w * .13) BK.push({ x, y, s: w * (.36 + R() * .12), k: [0, 3, 2, 1, 5, 0, 2, 3, 5, 1, 3][BK.length % 11], q: R() * TAU, l: .34 + R() * .24 }); }
    const tail = [[], []]; let slow = 0, seen = performance.now(), hit = 0, inn = 0, arr = 0, flown = 0, beh = 0;
    const comet = (i, x, y, q, z = 1) => { const L = tail[i]; L.push([x, y]); if (L.length > 16) L.shift(); k2.save(); k2.globalCompositeOperation = 'lighter'; k2.lineCap = 'round'; for (let j = 1; j < L.length; j++) { const v = j / L.length; k2.strokeStyle = `rgba(255,${190 + 50 * v | 0},${90 + 110 * v | 0},${v * .8})`; k2.lineWidth = w * .012 * v * z; k2.beginPath(); k2.moveTo(...L[j - 1]); k2.lineTo(...L[j]); k2.stroke(); } glow(k2, x, y, w * .10 * z, '255,226,150', 1); glow(k2, x, y, w * .035 * z, '255,252,236', 1); k2.restore(); if (R() < q * 70) sp.add(x, y, 1, 50); };
    run(top, [{ transform: 'none' }, { transform: 'translateY(-70%) scale(1.7)' }], { duration: 1150, delay: 850, easing: ez }); run(low, [{ transform: 'none' }, { transform: 'translateY(70%) scale(1.7)' }], { duration: 1150, delay: 850, easing: ez }); run(sat, [{ transform: 'none' }, { transform: 'scale(1.9)' }], { duration: 1300, delay: 800, easing: ez });
    run(bud, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .75, easing: 'ease-out' }, { transform: 'scale(1.06)' }], { duration: A * 1000 });
    await roll(END, (s, q) => {
      k2.clearRect(0, 0, w, h); if (G_.lost()) return;
      // เครื่องช้าลดความละเอียดลงเองหนึ่งขั้น ภาพจะได้ลื่นต่อ
      const now = performance.now(); if (s > .3 && now - seen > 42 && ++slow === 7 && d > 1.2) G_.size(w, h, 1.2); seen = now;
      // แสงสองสายจากสองมุมวนเข้าหากันแล้วจบที่ใจดอก
      if (s < A) { const k = ease(clamp(s / A)); for (const i of [0, 1]) { const e = i ? 1 : -1, a = (i ? 0 : Math.PI) + 2.6 * k * Math.PI * .8, r = (1 - k) ** 1.15; comet(i, BX + Math.cos(a) * r * w * .66, BY + Math.sin(a) * r * h * .24 + (1 - k) * e * h * .05, q); } }
      if (s > A - .04 && !hit) { hit = 1; tail[0].length = tail[1].length = 0; fly.add(BX, BY, 34, 380, -120, w * .06); sp.add(BX, BY, 70, 330); Music.ping([69, 74, 78]); cv.style.visibility = ''; }
      if (s > A) { G_.clear(); const go = clamp((s - IN) / (ARR - IN)), cam = (DZ - 1) * (go < .5 ? 2 * go * go : 1 - 2 * (1 - go) ** 2), D_ = DZ - cam, wide = clamp((s - ARR - HOLD) / (END - ARR - HOLD - .08)), sc = 1 / D_, spin = .55 * (s - ARR) * (1 - wide), hs = sc * (1 + 9 * wide ** 2.3);
        if (s > OPEN - .55 && !beh) { beh = 1; behind(); sat.hidden = bud.hidden = low.hidden = top.hidden = true; }
        if (beh) { // รูปคู่ของจริงอยู่ปลายอุโมงค์ โตขึ้นตามระยะจนพอดีจอ
          // ในซุ้มเห็นรูปเต็มความกว้างตั้งแต่ขอบบน เท่ากับที่เห็นในการ์ด แล้วค่อยโตเต็มจอตอนซุ้มเปิดกว้าง
          if (lead) { const p0 = 2.05 * AW / w, e = clamp(p0 * 9 * wide ** 2.3 / (1 - p0)), /* รูปโตเท่าช่องซุ้มพอดี ขอบรูปจึงไม่โผล่ */ ps = sc * (p0 + (1 - p0) * e), y0 = -AH * 1.02 * sc, qx = X * (1 - e) + (w / 2) * e - w / 2 * ps, qy = (Y + y0 - L0) * (1 - e); /* จอเตี้ย ฉากสูงกว่าจอ รูปกับฉากจึงเริ่มคนละจุด */ lead.style.transformOrigin = '0 0'; lead.style.transform = e < 1 ? `translate(${qx}px,${qy}px) scale(${ps})` : ''; }
          const pt = (v, e, o = 0) => { const [a, b] = AT(v, e, o); return [X + a * hs, Y + b * hs]; }, P = []; for (let i = 0; i <= Hv; i++) P.push(pt(i / Hv, 1)); for (let i = Hv; i >= 0; i--) P.push(pt(i / Hv, -1)); P.push(P[0]);
          G_.wall(X, Y, P, 1); G_.use(tA); const fade = 1 - clamp((wide - .62) / .3), grow = sc * (1 + 9 * wide ** 2.3), far = .35 + .65 * clamp(go * 1.5 - .4);
          if (wide < .9) for (const b of BK) { const x = X + b.x * grow, y = Y + b.y * grow, m = b.s * grow; if (x < -m || x > w + m || y < -m || y > h + m) continue; const L = b.l * far; G_.quad(x, y, m, b.q, CELL[b.k], [L, L, L, 1]); }
          for (const b of W_) { const dz = b.z - cam; if (dz < .16 || dz > DZ) continue; const z = 1 / dz, a = b.a + spin * .5, x = X + Math.cos(a) * b.r * z, y = Y + Math.sin(a) * b.r * z * 1.36, m = b.s * z; if (x < -m || x > w + m || y < -m || y > h + m) continue; const near_ = clamp((dz - .16) / .3), L = .16 + .84 * clamp(1.15 - dz / 5.2) ** 1.3, gd = .20 * clamp((dz - 1) / 5) * (1 - clamp(dz / 9)); G_.quad(x, y, m, b.q + spin, CELL[b.k], [L + gd * 1.6, L + gd * .8, L + gd * .3, near_]); }
          const lit = .55 + .45 * clamp(go * 1.6 - .5); if (fade > 0) for (const pass of [1, 0]) for (const b of FR) { const [x, y] = pt(b.k, b.e, U * (pass ? .085 : .05)), m = b.s * sc * (1 + 9 * wide ** 2.3) ** .78 * (pass ? 1.25 : 1) * 1; if (x < -m || x > w + m || y < -m || y > h + m) continue; G_.quad(x, y, m, b.q + (pass ? 1 : 0), CELL[pass ? 5 : b.c], [lit, lit, lit, fade]); }
          // แสงสองสายนำทางไปข้างหน้า พันกันแล้วมาเจอกันที่ยอดหัวใจ
          if (go > .06 && go < 1) { const v = clamp((go - .62) / .36), u = ease(v), t = pt(1, 1); for (const i of [0, 1]) { const a = s * 4.2 + i * Math.PI, r = w * .24 * (1 - go * .35), x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r * 1.1; comet(i, x + (t[0] - x) * u, y + (t[1] - y) * u, q, .8); } }
          glow(k2, X, Y, w * (.10 + .75 * sc), '255,214,150', .55 * (1 - clamp(go * 1.25))); if (go >= 1 && !arr) { arr = 1; const t = pt(1, 1); sp.add(...t, 90, 420); for (const e of [-1, 1]) fly.add(X + e * hs * AW * .95, Y + AH * .8, 13, 260, 20, w * .06) /* ปลิวจากล่าง ไม่ทับหน้า */; Music.ping([74, 78, 81, 86]); }
          if (arr) glow(k2, ...pt(1, 1), w * .9 * clamp(wide * 3), '255,236,190', Math.max(0, .8 - wide * 2.2));
        }
        // ดอกบานซ้อนดอก ดอกใหม่โตออกมาจากใจดอกเดิมไม่รู้จบ
        if (s < OPEN + 1.1) { G_.use(tR); for (let i = 0; i < 4; i++) { const t = s - A - i * .26; if (t < 0) continue; const m = RS * (i ? .10 : 1.0) * Math.exp(t * (i ? 3.9 : 2.15) * (1 + t * .32)); if (m > h * 2.7) continue; const a = i * 1.15 + t * (.35 + i * .12), hole = clamp((m / h - .8) / 1.7) ** 1.2 * .66, cx = BX + (X - BX) * ease(clamp((s - A) / 1.1)), cy = BY + (Y - BY) * ease(clamp((s - A) / 1.1)), ox = -.025 * m, oy = -.075 * m, L = i === 0 ? 1 - .45 * clamp(t / .9) : .55 + .45 * clamp(t / .35); G_.quad(cx - (ox * Math.cos(a) - oy * Math.sin(a)), cy - (ox * Math.sin(a) + oy * Math.cos(a)), m, a, FULL, [L, L, L, 1], hole); }
          if (!bud.hidden) rose.style.visibility = 'hidden'; const gl_ = clamp((s - A) / .5) * (1 - clamp((s - OPEN) / .7)); if (gl_ > 0) { const cy = BY + (Y - BY) * ease(clamp((s - A) / 1.1)); glow(k2, X, cy, w * (.25 + .5 * gl_), '255,206,120', .26 * gl_); glow(k2, X, cy, w * .15 * gl_, '255,250,226', .9 * gl_); } if (s > OPEN - .2 && !inn) { inn = 1; fly.add(X, Y + AH * .3, 36, 620, 120, w * .075); sp.add(X, Y, 60, 460); Music.ping([66, 74, 81]); } }
        G_.end(); if (wide > .45 && !flown) { flown = 1; card.classList.remove('hush'); }
      }
      fly.draw(k2, q, h, 90); sp.draw(k2, q);
    });
    if (lead) { lead.style.transform = lead.style.transformOrigin = ''; }
  });

  Object.assign(Theme.kit, { back, out, face, drift, paper, run, gate, im_, div, behind, whole, roll, sparks, side, W3, days, base, flat, wears: {} }); // ให้ worlds4.js ใช้ต่อ

  /* ================= ทางลัดและแถบเมนูของธีมตราครั่ง ================= */
  const ICON = { place: 'M12 21c-4.500-5-6.500-8-6.500-11a6.500 6.500 0 0113 0c0 3-2 6-6.500 11zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z', rsvp: 'M10 12a4 4 0 100-8 4 4 0 000 8zM3 20c0-4 3-6 7-6 1.200 0 2.200.2 3.200.6M15 18.500l2 2 4-4.500', plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2', gift: 'M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C8 7.500 6.500 3.500 9 3.500s3 4 3 4 .5-4 3-4 1 4-3 4z', top: 'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z', gallery: 'M12 20C5 15 3 11.500 3 8.500a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 3-2 6.500-9 11.500z' };
  const shut = (box, keys) => { box.setAttribute('aria-label', W3('menu_')); box.replaceChildren(...keys.map(k => { const b = document.createElement('button'), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); b.type = 'button'; b.dataset.to = k; v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[k]); v.append(p); b.append(v, W3('go')[k]); b.onclick = () => { if (document.querySelector('.editing:not(.preview)')) return; const y = k === 'top' ? 0 : $('.content section.' + k).getBoundingClientRect().top + scrollY - 8; scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' }); }; return b; })); };
  Theme.kit.shut = shut; const nav = () => { shut($('.jump nav'), ['place', 'rsvp', 'plan', 'gift']); const t = $('#tabs'); let d = t.firstElementChild; if (!d) t.append(d = div('')); shut(d, ['top', 'gallery', 'plan', 'rsvp', 'gift']); };
  addEventListener('DOMContentLoaded', () => { nav(); onLang.push(nav); const up = () => $('#tabs').classList.toggle('up', card.classList.contains('go') && scrollY > innerHeight * .7); addEventListener('scroll', up, { passive: true }); up();
    // หน้ากากวาดจากโค้ด ไม่ต้องโหลดรูป
    const pl = (x, y, a, n = 9, z = 1) => { let s = `<path d="M${x} ${y}q${a * 6 * z} ${-34 * z} ${a * 26 * z} ${-62 * z}"/>`; for (let i = 1; i <= n; i++) { const u = i / n, X = x + a * 26 * z * u * u + a * 5 * z * u, Y = y - 62 * z * u, r = 17 * z * Math.sin(Math.PI * Math.min(.96, u * .8 + .14)); s += `<path d="M${X.toFixed(1)} ${Y.toFixed(1)}q${(-r).toFixed(1)} ${(-r * .2).toFixed(1)} ${(-r * .9).toFixed(1)} ${(r * .8).toFixed(1)}M${X.toFixed(1)} ${Y.toFixed(1)}q${r.toFixed(1)} ${(-r * .3).toFixed(1)} ${(r * 1.05).toFixed(1)} ${(r * .7).toFixed(1)}"/>`; } return s; };
    $('.masque').innerHTML = pl(100, 84, -1.3) + pl(100, 84, 1.3) + pl(100, 84, .12, 11, 1.18) + '<path fill="#fffaf0" stroke="none" fill-rule="evenodd" d="M24 84c26 10 50 4 76 4s50 6 76-4c8 34-8 72-38 74-20 1-26-18-38-18s-18 19-38 18c-30-2-46-40-38-74zM46 116c8-14 32-12 40 4-10 12-32 12-40-4zM154 116c-8-14-32-12-40 4 10 12 32 12 40-4z"/><g fill="#0a3327" stroke="none"><circle cx="34" cy="98" r="2"/><circle cx="46" cy="101" r="2"/><circle cx="58" cy="102" r="2"/><circle cx="70" cy="101" r="2"/><circle cx="82" cy="100" r="2"/><circle cx="118" cy="100" r="2"/><circle cx="130" cy="101" r="2"/><circle cx="142" cy="102" r="2"/><circle cx="154" cy="101" r="2"/><circle cx="166" cy="98" r="2"/></g>';
    const box = $('.wear'), e = document.createElement('i'); wear(box); new MutationObserver(() => wear(box)).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  });
  /* ชุดตัวอย่างหกช่องของธีมไวน์: ผ้าซาตินจริงตัดตามเส้นชุด ย้อมด้วยสีที่คู่บ่าวสาวเลือก */
  const cut = (d, more) => { const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 150'><path d='${d}'/></svg>`; return [`url("data:image/svg+xml,${encodeURIComponent(s)}")`, more]; };
  const GOWN = ['M38 8c1 9 1 14-3 21 6 6 24 6 30 0-4-7-4-12-3-21l4 0c1 12 4 18 4 26 0 10-6 15-7 21 6 22 17 52 20 86-22 9-44 9-66 0 3-34 14-64 20-86-1-6-7-11-7-21 0-8 3-14 4-26z', 'M42 12c8 7 16 5 20-2l5 16c2 10-3 20-4 28 4 26 8 58 10 90-15 5-31 5-46 0 3-34 8-64 12-90-2-8-6-18-4-28z', 'M22 26c8-8 18-9 28-5 10-4 20-3 28 5l3 16c-6 1-10 0-13-2-1 6-4 11-5 16 5 22 14 44 17 74-20 12-40 12-60 0 3-30 12-52 17-74-1-5-4-10-5-16-3 2-7 3-13 2z'],
    SUIT = ['M34 12c6-5 26-5 32 0l16 8c4 20 6 40 6 58l-10 2-6-34 2 40v58H54l-4-46-4 46H26V86l2-40-6 34-10-2c0-18 2-38 6-58z'];
  function wear(box) { let t = document.documentElement.dataset.theme; if (!THEMES[t].print) t = 'autumn'; if (Theme.kit.wears[t]) box.replaceChildren(...Theme.kit.wears[t]({ GOWN, SUIT, cut })); else if (t === 'velvet') { // ผ้าซาตินจริงสามผืนในซุ้มโค้ง ย้อมด้วยสีที่คู่บ่าวสาวเลือก ดูแพงกว่ารูปชุดวาด
    const g = div('silks'); for (const i of [0, 1, 2]) { const s = document.createElement('span'), e = document.createElement('i'); e.style.cssText = `background-color:var(--c${i + 1});background-position:${[8, 46, 84][i]}% ${[0, 30, 10][i]}%`; s.append(e, pic3('posy')); s.lastChild.alt = ''; s.onclick = () => $$('#swatch button')[i].click(); g.append(s); } box.replaceChildren(g); } else box.replaceChildren(document.createElement('i')); }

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
    const bw = () => box.clientWidth, bh = () => box.clientHeight; // ผืนผ้าใบใหญ่กว่ากรอบ หน้าที่พลิกกับกลีบกุหลาบจึงไม่โดนตัดขอบ
    const D = () => new Date(CONFIG.date), F = o => new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Bangkok', ...o });
    const pages = () => { const n = days(); return [[n > 0 ? String(n) : W3('today'), n > 0 ? W3('days_') : ''], [F({ day: 'numeric' }).format(D()), F({ month: 'long' }).format(D())], ['♥', `${T('name1')} & ${T('name2')}`]]; };
    const leaf = (c, w, h, i) => { const [a, b] = pages()[i % 3]; c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1730'; c.fillRect(0, 0, w, h * .17); face(c, h * .068, i % 3 ? F({ weekday: 'long' }).format(D()) : T('countdown'), w / 2, h * .088, '#fff3ea', { w: 600, max: w * .9 }); face(c, h * (a.length > 3 ? .26 : .46), a, w / 2, h * .50, i % 3 === 2 ? '#a01c39' : '#3f0f1c', { max: w * .84 }); face(c, h * .10, b, w / 2, h * .82, '#a01c39', { w: 600, max: w * .86 }); c.strokeStyle = '#dcc3b4'; c.lineWidth = 1; c.strokeRect(w * .04, h * .21, w * .92, h * .75); };
    const snap = i => { const v = document.createElement('canvas'), w = bw() * .80, h = bh() * .74, d = 2, c = v.getContext('2d'); v.width = w * d; v.height = h * d; c.scale(d, d); leaf(c, w, h, i); return v; };
    const st = stage(cv, (c, cw, ch, q) => {
      const w = bw(), h = bh(); if (!w) return; c.save(); c.translate((cw - w) / 2, 0);
      const pw = w * .80, ph = h * .74, x = w * .10, y = h * .15; for (let i = 4; i--;) paper(c, x + i * 1.5, y + i * 3, pw, ph, i ? '#efe2d4' : '#fffdf8', i === 3 ? 22 : 2); c.save(); c.translate(x, y); leaf(c, pw, ph, page); c.restore();
      // หน้าพลิกขึ้นข้ามห่วงเหมือนปฏิทินจริง ไม่ฉีกขาด
      for (let i = OFF.length; i--;) { const o = OFF[i]; o.t += q; const v = clamp(o.t / .85), n = Math.cos(ease(v) * Math.PI); if (v >= 1) { OFF.splice(i, 1); continue; } c.save(); c.globalAlpha = n < 0 ? clamp(1 + n / .34) : 1; c.translate(x + pw / 2, y); c.transform(1 + .05 * (1 - Math.abs(n)), 0, 0, n, 0, 0); c.shadowColor = '#25060f55'; c.shadowBlur = 18; c.shadowOffsetY = 10; if (n > 0) { c.drawImage(o.v, -pw / 2, 0, pw, ph); c.shadowColor = '#0000'; c.fillStyle = `rgba(63,15,28,${.28 * (1 - n)})`; } else c.fillStyle = '#efe2d4'; c.fillRect(-pw / 2, 0, pw, ph); c.restore(); }
      const g = c.createLinearGradient(0, y - h * .075, 0, y + h * .02); g.addColorStop(0, '#8f2340'); g.addColorStop(1, '#4a0c1d'); c.fillStyle = g; c.beginPath(); c.roundRect(x - 6, y - h * .07, pw + 12, h * .085, 6); c.fill(); for (const u of [.22, .78]) { c.strokeStyle = '#d9b074'; c.lineWidth = 5; c.beginPath(); c.arc(x + pw * u, y - h * .065, h * .035, Math.PI * .9, Math.PI * 2.1); c.stroke(); c.strokeStyle = '#f7e3b4'; c.lineWidth = 1.4; c.stroke(); }
      fl.draw(c, q, ch); c.restore(); return OFF.length > 0 || fl.P.length > 0;
    });
    const tear = () => { if (OFF.length > 3) return; if (!calm) OFF.push({ v: snap(page), t: 0, g: page % 2 ? 1 : -1 }); page = (page + 1) % 3; Music.ping([page === 2 ? 81 : 74, 78]); if (page === 2 && !calm) setTimeout(() => { fl.add(bw() / 2, bh() * .5, 30, 320, -110, bw() * .08); st.go(); }, 350); st.go(); }; box.onclick = tear; onLang.push(() => st.go()); document.fonts?.ready.then(() => st.go());
    greet(box, () => { page = 2; tear(); }, 900);
  });

  /* ---------- โยนช่อดอกไม้ ---------- */
  make.toss = once('toss', () => {
    const box = box_('toss'), cv = $('canvas', box), im = pic3('bouquet'), fl = drift(petal), hs = hearts(RED); let t0 = -9, dir = 1, from = null, big = 1;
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
    if (z > 0) { const S = W * .27 * (1.9 - .9 * out(z)), X = w / 2, Y = y + H * .56; c.globalAlpha = z; c.save(); c.shadowColor = '#1c2f4888'; c.shadowBlur = 12; for (const g of [-1, 1]) { c.save(); c.translate(X + g * S * .62, Y + S * .12); c.scale(g, 1); c.rotate(-.4); pic(c, posy, -S * .6, -S * .6, S * 1.2, S * 1.2); c.restore(); } pic(c, wax, X - S / 2, Y - S / 2, S, S); c.restore(); face(c, S * .24, '♥', X, Y - S * .03, '#eaf2fb', { max: S * .5 }); if (z === 1 && !hit) { hit = true; fl.add(X, Y, 50, 420, -160, WD * .06); Music.ping([62, 69, 74, 81]); } }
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
  fin.velvet = () => { const fl = drift(petal), at_ = pic3('roses'), hs = hearts(RED), sp = sparks(), dlg = $('#thanks'), box = q => $(q, dlg)?.getBoundingClientRect(); let shot = false, met = false; return (c, w, h, s, t, q, { WD }) => {
    // ภาพสุดท้ายที่แขกจำ: รูปคู่ในซุ้มกุหลาบ วางกลางช่องว่างระหว่างคำขอบคุณกับปุ่ม
    const top = (box('.words')?.bottom || h * .3), end = (box('.foot')?.top || h * .86), own = dlg.classList.contains('mine'), im = $('.lead img', card), ar = im?.naturalWidth ? im.naturalHeight / im.naturalWidth : 1.4, U = Math.min(WD * .8, (end - top) * .8), AH = Math.min((end - top) / 2 - U * .225, WD * .37 * ar), AW = Math.min(WD * .38, AH / Math.max(.72, Math.min(ar, 1.25))), X = w / 2, Y = (top + end) / 2 + U * .03, k = ease(clamp((s - .2) / 1.5)), z = 1 + .010 * Math.sin(s * 2.4);
    if (!own && AH > 50) { const { at: AT, FR } = arbor(AW, AH, U);
      const pt = (v, e, o = 0) => { const [a, b] = AT(v, e, o); return [X + a * z, Y + b * z]; }; glow(c, X, Y, AH * 1.9, '255,150,90', .34 * k);
      if (im?.naturalWidth && k > .5) { c.save(); c.globalAlpha = ease(clamp((k - .5) / .4)); c.beginPath(); for (const e of [1, -1]) for (let i = 0; i <= 60; i++) c.lineTo(...pt(e > 0 ? i / 60 : 1 - i / 60, e)); c.closePath(); c.clip(); const W = Math.max(AW * 2.03, AH * 2.03 / ar) * z, H = W * ar; c.drawImage(im, X - W / 2, Y - AH * z * 1.01 - (H - AH * 2.02 * z) * .16, W, H); c.restore(); }
      for (const e of [1, -1]) if (k < 1) { const [x, y] = pt(k, e); glow(c, x, y, WD * .12, '255,226,150', 1); if (R() < q * 60) sp.add(x, y, 1, 50); } else if (!met) { met = true; sp.add(...pt(1, 1), 70, 300); }
      if (at_.naturalWidth) for (const leaf of [1, 0]) for (const b of FR) { const o = back(clamp((k * 1.12 - b.k) / .12)); if (o <= 0) continue; const [x, y] = pt(b.k, b.e, U * (leaf ? .075 : .045)), m = b.s * o * (leaf ? 1.2 : 1), i = leaf ? 5 : b.c; c.save(); c.translate(x, y); c.rotate(b.q + leaf + .03 * Math.sin(s * 1.3 + b.q)); c.drawImage(at_, i % 3 * 512, (i / 3 | 0) * 512, 512, 512, -m / 2, -m / 2, m, m); c.restore(); }
    }
    if (s > 1.6 && !shot) { shot = true; fl.add(X, Y, 44, 460, -220, WD * .055); hs.add(X, Y - AH, 10, WD * .05); Music.ping([66, 73, 78, 85]); } if (R() < q * 5) fl.rain(w, 24); fl.draw(c, q, h, 60); sp.draw(c, q); hs.draw(c, q); c.globalAlpha = 1;
  }; };
}
