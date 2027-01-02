/* ธีมของการ์ด: แต่ละธีมมีฉากเปิด ของนับถอยหลัง และลูกเล่นตอบรับเป็นของตัวเอง
   ชุดสีเดิมทั้งสี่ใช้ธีม rose ส่วน lotus และ night เป็นธีมเต็มตัว รูปอยู่ใน assets/<ชื่อธีม>/ อีกสามธีมอยู่ใน worlds.js */
const THEMES = {
  rose: { film: 12, fps: 22, couple: { n: 51, cols: 8, fps: 10.5 }, own: ['envelope', 'petals', 'palms', 'backdrop', 'frame-top', 'frame-bottom', 'wisteria', 'gift-back', 'gift-front', 'spray', 'watch-roses', 'cheers-roses', 'table', 'dance', 'barn'], parts: ['watch', 'cheers'] },
  lotus: { film: 8, fps: 15, couple: { n: 40, cols: 8, fps: 10 }, own: ['envelope', 'petals', 'palms', 'frame-top', 'frame-bottom', 'wisteria', 'gift-back', 'gift-front', 'spray', 'table', 'barn', 'couple'], parts: ['bloom', 'conch'] },
  night: { film: 0, fps: 0, couple: { n: 12, cols: 6, fps: 7, loop: true }, own: ['envelope', 'petals', 'palms', 'frame-top', 'frame-bottom', 'wisteria', 'gift-back', 'gift-front', 'spray', 'table', 'barn', 'couple'], parts: ['moon', 'starheart'] }
};
const themeOf = skin => THEMES[skin] ? skin : 'rose';
const WORDS = {
  th: { bloom: 'แตะดอกบัว', moon: 'ลากดวงจันทร์', conch: 'แตะค้างเพื่อรินน้ำสังข์', starheart: 'แตะดาวรอบชื่อ', tap: { night: 'ลากเชื่อมดาวให้เป็นหัวใจ', lotus: 'แตะดอกบัวเพื่อเปิด' },
    left: { lotus: n => n > 0 ? `อีก ${n} วัน ดอกบัวจะบานเต็มดอก` : 'วันนี้ดอกบัวบานเต็มดอก', night: n => n > 0 ? `อีก ${n} วัน พระจันทร์จะเต็มดวง` : 'คืนนี้พระจันทร์เต็มดวง' },
    bless: ['ขอให้รักกันยืนยาว', 'ขอให้เย็นชื่นดั่งสายน้ำ', 'ขอให้ครองคู่จนแก่เฒ่า', 'ขอให้มีแต่ความสุข'] },
  en: { bloom: 'Touch the lotus', moon: 'Drag the moon', conch: 'Press and hold to pour the blessing water', starheart: 'Touch the stars', tap: { night: 'Join the stars into a heart', lotus: 'Tap the lotus to open' },
    left: { lotus: n => n > 0 ? `${n} days until the lotus is in full bloom` : 'Today the lotus is in full bloom', night: n => n > 0 ? `${n} nights until the full moon` : 'Tonight the moon is full' },
    bless: ['May your love last a lifetime', 'May your days flow gently', 'May you grow old together', 'May joy follow you both'] }
};

const Theme = (() => {
  const R = Math.random, TAU = 6.2832, W = k => WORDS[lang][k], ease = k => k * k * (3 - 2 * k), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const dpr = Math.min(devicePixelRatio || 1, 2), img = n => { const im = new Image(); im.fetchPriority = 'low'; const go = () => { im.src = `assets/${n}.webp${/\/lead$/.test(n) ? "?v=5" : /^velvet\//.test(n) ? "?v=4" : ""}`; }; /* ธีมที่มีฟิล์มเปิดซอง: ของเล่นอยู่ด้านล่าง ให้ซองมาครบก่อน */ if (THEMES[document.documentElement.dataset.theme]?.film) isReady.then(go); else go(); return im; };
  // ผ้าใบที่วาดเฉพาะตอนอยู่ในจอ เบราว์เซอร์มือถือจะได้ไม่ร้อน
  function stage(cv, draw, { always = false } = {}) {
    const c = cv.getContext('2d'); let w = 0, h = 0, on = false, run = 0, last = 0;
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); if (calm && w) draw(c, w, h, 0, performance.now()); };
    const f = t => { run = 0; if (!on || !w) return; const q = Math.min(.05, (t - last) / 1000); last = t; c.clearRect(0, 0, w, h); if (draw(c, w, h, q, t) !== false) run = requestAnimationFrame(f); };
    const go = () => { if (on && !run) { last = performance.now(); run = requestAnimationFrame(f); } };
    new ResizeObserver(() => { size(); go(); }).observe(cv); if (always) on = true; else new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }).observe(cv);
    return { go, stop() { on = false; }, start() { on = true; go(); }, get on() { return on; } };
  }
  // ปัดลงให้ตรงกับช่องวันของตัวนับถอยหลัง แขกจึงไม่เห็นเลขสองค่าในจอเดียว
  const daysLeft = () => due <= Date.now() ? 0 : Math.max(1, Math.floor((due - Date.now()) / 864e5));
  // ใกล้วันงานเท่าไร ดอกบัวยิ่งบาน พระจันทร์ยิ่งเต็ม
  const near = () => 1 - clamp(daysLeft() / 200) ** .7;
  const made = {}, once = (k, f) => () => made[k] ??= f();

  /* ---------- บัวหลวง: ดอกบัวนับถอยหลัง ---------- */
  const bloom = once('bloom', () => {
    const box = $('#bloom'), cv = $('canvas', box), im = img('lotus/flower'), N = 24, COL = 6; let at = 0, to = 0, held = 0, seen = false; const rings = []; let next = 0;
    const st = stage(cv, (c, w, h, q, t) => {
      if (t > held) to = near() * (N - 1); at += (to - at) * (calm ? 1 : 1 - Math.exp(-q * 1.7));
      const fw = im.naturalWidth / COL, fh = im.naturalHeight / (N / COL), dy = Math.sin(t / 1500) * h * .008;
      if (!calm && t > next) { rings.push(t); next = t + 1000; } while (rings[0] < t - 3600) rings.shift();
      for (const r of rings) { const k = (t - r) / 3600; c.beginPath(); c.ellipse(w / 2, h * .70, w * (.2 + k * .34), h * (.10 + k * .17), 0, 0, TAU); c.strokeStyle = `rgba(193,130,120,${.34 * (1 - k)})`; c.lineWidth = 1.2; c.stroke(); }
      if (!fw) return; const i = Math.floor(clamp(at, 0, N - 1)), k = at - i, put = (n, a) => { c.globalAlpha = a; c.drawImage(im, n % COL * fw, Math.floor(n / COL) * fh, fw, fh, 0, dy, w, h); c.globalAlpha = 1; };
      put(i, 1); if (k > .04 && i < N - 1) put(i + 1, k);
    });
    const open = ms => { held = performance.now() + ms; to = N - 1; st.go(); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; at = 0; open(3400); } else if (!e.isIntersecting) seen = false; }, { threshold: .5 }).observe(box);
    box.onclick = () => { open(4200); Music.ping([69, 73, 76, 81]); };
  });

  /* ---------- บัวหลวง: รดน้ำสังข์ ---------- */
  const conch = once('conch', () => {
    const box = $('#conch'), cv = $('canvas', box), sh = $('.shell', box), say_ = $('.bless', box), P = [], ripples = []; let tilt = 0, want = 0, until = 0, down = false, bi = 0, shown = 0, flow = 0;
    const pour = (ms = 2600) => { if (!want) { say_.textContent = W('bless')[bi++ % 4]; if (!calm) say_.animate([{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'none', offset: .3 }, { opacity: 1, offset: .8 }, { opacity: 0, transform: 'translateY(-22px)' }], { duration: 4200, delay: 500, fill: 'both', easing: 'ease-out' }); Music.ping([81, 78, 74]); } want = 1; until = performance.now() + ms; st.go(); };
    const st = stage(cv, (c, w, h, q, t) => {
      if (!down && t > until) want = 0; tilt += (want - tilt) * (1 - Math.exp(-q * 4)); const a = -14 + tilt * 40 + Math.sin(t / 1400) * 1.2 * (1 - tilt);
      sh.style.transform = `rotate(${a.toFixed(2)}deg)`;
      // ปลายสังข์อยู่ตรงไหนหลังหมุน น้ำต้องไหลออกตรงนั้นพอดี
      const b = sh.offsetWidth, ox = sh.offsetLeft + b * .42, oy = sh.offsetTop + b * .42, r = Math.PI / 180 * a, lx = b * TIP[0] - b * .42, ly = b * TIP[1] - b * .42, x0 = ox + lx * Math.cos(r) - ly * Math.sin(r) - cv.offsetLeft, y0 = oy + lx * Math.sin(r) + ly * Math.cos(r) - cv.offsetTop, y1 = h * .665;
      flow += ((tilt > .62 ? 1 : 0) - flow) * (1 - Math.exp(-q * (tilt > .62 ? 5 : 9)));
      if (flow > .03) {
        const T_ = Math.sqrt(2 * (y1 - y0) / 900), vx = 34, x = k => x0 + vx * T_ * k, y = k => y0 + (y1 - y0) * k * k, top = tilt > .62 ? 0 : 1 - flow;
        for (const [wd, col] of [[7.5, 'rgba(150,190,205,.34)'], [4.6, 'rgba(232,247,252,.72)'], [1.4, 'rgba(255,255,255,.95)']]) {
          c.beginPath(); for (let i = 0; i <= 26; i++) { const k = top + (1 - top) * i / 26, X = x(k) + Math.sin(k * 15 - t / 46) * (.5 + k * 1.1), hw = wd / 2 * (1 - k * .45) * (.55 + .45 * flow) * (1 + .16 * Math.sin(k * 26 - t / 30)); i ? c.lineTo(X - hw, y(k)) : c.moveTo(X - hw, y(k)); }
          for (let i = 26; i >= 0; i--) { const k = top + (1 - top) * i / 26, X = x(k) + Math.sin(k * 15 - t / 46) * (.5 + k * 1.1), hw = wd / 2 * (1 - k * .45) * (.55 + .45 * flow); c.lineTo(X + hw, y(k)); } c.fillStyle = col; c.fill();
        }
        if (R() < q * 60) P.push({ x: x(1), y: y1, vx: (R() - .5) * 90, vy: -60 - R() * 110, t: 0, s: .8 + R() * 1.7 });
        if (t - shown > 240) { shown = t; ripples.push({ x: x(1), t }); }
      }
      for (let i = ripples.length; i--;) { const k = (t - ripples[i].t) / 1300; if (k > 1) { ripples.splice(i, 1); continue; } c.beginPath(); c.ellipse(ripples[i].x + (w / 2 - ripples[i].x) * k * .5, y1, w * .19 * k, w * .052 * k, 0, 0, TAU); c.strokeStyle = `rgba(255,255,255,${.75 * (1 - k)})`; c.lineWidth = 1.3; c.stroke(); }
      for (let i = P.length; i--;) { const p = P[i]; p.t += q; p.vy += 520 * q; p.x += p.vx * q; p.y += p.vy * q; if (p.y > y1 + 6) { P.splice(i, 1); continue; } c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fillStyle = 'rgba(240,250,255,.9)'; c.fill(); }
    });
    const TIP = [.905, .725];
    box.onpointerdown = e => { if (!e.button) { down = true; pour(1600); } }; for (const k of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(k, () => { down = false; }); box.onclick = () => pour(2400);
    let did = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !did) { did = true; setTimeout(() => pour(2600), 600); } else if (!e.isIntersecting) did = false; }, { threshold: .6 }).observe(box);
  });

  /* ---------- คืนดาว: พระจันทร์นับถอยหลัง ---------- */
  // แสงคำนวณจากพื้นผิวจริงทีละจุด หลุมจันทร์จึงทอดเงาตามข้างขึ้นข้างแรม
  const moon = once('moon', () => {
    const box = $('#moon'), cv = $('canvas', box), g = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true }), im = img('night/moon'); let ph = 1, held = 0, base = 1, drag = null, on = false, last = 0;
    const want = () => (1 - near()) * 2.35; // 0 = เต็มดวง
    if (!g) return; const pr = g.createProgram();
    for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec2 P;varying vec2 v;void main(){v=P;gl_Position=vec4(P,0.,1.);}'], [g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D A;uniform float F,T;
      void main(){vec2 p=v*1.28;float r=length(p);vec3 L=vec3(sin(F),.10,cos(F));float full=.5+.5*cos(F);
      vec3 halo=vec3(1.,.90,.68)*(exp(-max(0.,r-1.)*5.5)*.42+exp(-max(0.,r-1.)*17.)*.35)*full*smoothstep(1.28,1.05,r);vec4 o=vec4(halo,max(halo.r,0.)*.9);
      if(r<1.){vec4 m=texture2D(A,vec2(p.x*.5+.5,.5-p.y*.5));vec3 s=vec3(p,sqrt(1.-r*r)),n=normalize(s+vec3(m.rg*2.-1.,0.)*1.05);float d=max(0.,dot(n,normalize(L)));d=pow(d,.62)*smoothstep(-.12,.16,dot(s,normalize(L)));
      vec3 c=mix(vec3(.80,.78,.80),vec3(1.,.965,.88),m.b)*mix(.55,1.10,m.b)*d+vec3(.055,.075,.15)*(1.-d)*(.5+.6*m.b);float e=smoothstep(1.,.985,r);o=mix(o,vec4(c,1.),e);}gl_FragColor=o;}`]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return; g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const loc = g.getAttribLocation(pr, 'P'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0); const F = g.getUniformLocation(pr, 'F');
    const tex = () => { g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); ok = true; go(); }; let ok = false, run = 0; im.complete && im.naturalWidth ? queueMicrotask(tex) /* รูปที่แคชไว้พร้อมก่อน go ถูกประกาศ จึงต้องรอให้ตั้งค่าครบก่อน */ : im.addEventListener('load', tex);
    const size = () => { cv.width = cv.height = Math.round(cv.clientWidth * dpr); g.viewport(0, 0, cv.width, cv.height); go(); }; new ResizeObserver(size).observe(cv);
    let to = 0; const f = t => { run = 0; if (!on || !ok) return; const q = Math.min(.05, (t - last) / 1000); last = t; if (!drag && t > held) to = want(); ph += (to - ph) * (calm ? 1 : 1 - Math.exp(-q * (drag ? 14 : 1.5))); g.uniform1f(F, ph); g.drawArrays(g.TRIANGLES, 0, 3); run = requestAnimationFrame(f); };
    const go = () => { if (on && !run) { last = performance.now(); run = requestAnimationFrame(f); } };
    let first = true; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && e.intersectionRatio > .45 && first) { first = false; ph = 3.05; to = 0; held = performance.now() + 3000; } if (!on) first = true; go(); }, { threshold: [0, .5] }).observe(box);
    box.onpointerdown = e => { if (e.button) return; drag = { x: e.clientX, f: ph, m: 0 }; }; box.onpointermove = e => { if (!drag) return; drag.m = e.clientX - drag.x; if (Math.abs(drag.m) > 6) { try { box.setPointerCapture(e.pointerId); } catch { } to = clamp(drag.f + drag.m / box.clientWidth * 3.4, -3.1, 3.1); } };
    box.onpointerup = box.onpointercancel = () => { if (!drag) return; if (Math.abs(drag.m) < 6) { to = 0; Music.ping([74, 78, 81, 86]); } held = performance.now() + 2600; drag = null; };
  });

  /* ---------- คืนดาว: ดาวล้อมชื่อเป็นหัวใจ ---------- */
  // ไม่เขียนชื่อบนโคมลอย: คนไทยนึกถึงงานไว้อาลัย
  const names = s => { const a = s.trim(); return a.length > 22 ? a.slice(0, 21) + '…' : a; };
  const spark = (c, x, y, r, a, col = '#fff6dd') => { if (a <= 0) return; c.globalAlpha = Math.min(1, a); const g = c.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); c.fillStyle = col; c.beginPath(); for (let j = 0; j < 8; j++) { const v = j * TAU / 8, d = j % 2 ? r * .24 : r; c.lineTo(x + Math.cos(v) * d, y + Math.sin(v) * d); } c.fill(); c.globalAlpha = 1; };
  // ดาวเรียงห่างเท่ากันตามเส้นหัวใจ ตำแหน่ง -1..1 แถวในเป็นดาวเล็ก
  const ring = once('ring', () => { const at = a => [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17], Q = [[0, at(Math.PI)]]; for (let i = 1; i <= 720; i++) { const p = at(Math.PI + i / 720 * TAU), o = Q[Q.length - 1]; Q.push([o[0] + Math.hypot(p[0] - o[1][0], p[1] - o[1][1]), p]); } const L = Q[720][0], pick = u => Q.find(q => q[0] >= u * L)[1]; return Array.from({ length: 78 }, (_, i) => { const m = i % 3, [x, y] = pick(i / 78), k = m ? 1 + (m === 1 ? .05 : -.05) : 1; return { x: x * k, y: y * k, s: m ? .30 + R() * .22 : .8 + R() * .45, p: R() * 6, d: Math.min(i, 78 - i) / 39, a: R() * TAU }; }); });
  const title = (c, text, x, y, size, max, a) => { let z = size; const f = () => { c.font = `600 ${z}px ${Theme.type()}`; }; f(); const w = c.measureText(text).width; if (w > max) { z *= max / w; f(); } c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#0a1238'; c.shadowBlur = z * .5; c.fillStyle = '#ffeec8'; c.fillText(text, x, y); c.restore(); };
  const starheart = once('starheart', () => {
    const box = $('#starheart'), cv = $('canvas', box), D = ring().map(d => ({ ...d, ox: 0, oy: 0, vx: 0, vy: 0 })), F = Array.from({ length: 60 }, () => [R(), R(), .5 + R(), R() * 6]), M = []; let glow = 0;
    const st = stage(cv, (c, w, h, q, t) => {
      for (const p of F) { c.globalAlpha = .3 + .3 * Math.sin(t / 700 + p[3]); c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(p[0] * w, p[1] * h, p[2], 0, TAU); c.fill(); } c.globalAlpha = 1; glow *= Math.exp(-q * .9);
      const z = w * .40 * (1 + .012 * Math.sin(t / 900)), X = w / 2, Y = h * .49, g = c.createRadialGradient(X, Y, 0, X, Y, z * 1.25); g.addColorStop(0, `rgba(255,206,130,${.20 + .3 * glow})`); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const d of D) { d.vx += (-d.ox * 16 - d.vx * 3.4) * q; d.vy += (-d.oy * 16 - d.vy * 3.4) * q; d.ox += d.vx * q; d.oy += d.vy * q; spark(c, X + (d.x + d.ox) * z, Y + (d.y + d.oy) * z, w * .024 * d.s * (1 + .5 * glow), .62 + .38 * Math.sin(t / 420 + d.p)); }
      const n = [T('name1'), T('name2')]; title(c, n[0], X, Y - z * .30, w * .092, z * 1.35, 1); title(c, '&', X, Y - z * .02, w * .055, z, .85); title(c, n[1], X, Y + z * .25, w * .092, z * .98, 1);
      for (let i = M.length; i--;) { const m = M[i]; m.t += q; if (m.t > .9) { M.splice(i, 1); continue; } if (m.t < 0) continue; const k = m.t / .9, x = m.x + k * m.dx, y = m.y + k * m.dy, l = c.createLinearGradient(x, y, x - m.dx * .28, y - m.dy * .28); l.addColorStop(0, `rgba(255,244,210,${Math.sin(k * Math.PI)})`); l.addColorStop(1, 'rgba(255,220,150,0)'); c.strokeStyle = l; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - m.dx * .28, y - m.dy * .28); c.stroke(); }
    });
    // แตะแล้วดาวแตกกระจาย ก่อนไหลกลับมาล้อมชื่อเหมือนเดิม
    box.onclick = () => { if (calm) return; glow = 1; for (const d of D) { const v = 1.6 + R() * 2.2; d.vx += d.x * v + Math.cos(d.a) * .9; d.vy += d.y * v + Math.sin(d.a) * .9; } const w = cv.clientWidth, h = cv.clientHeight; for (let i = 0; i < 4; i++) M.push({ x: w * R() * .5, y: h * R() * .3, dx: w * .55, dy: h * .28, t: -i * .22 }); Music.ping([76, 81, 85, 88]); st.go(); };
  });

  /* ---------- คืนดาว: ลากเชื่อมดาวเปิดการ์ด ---------- */
  // มุมบนเส้นโค้งหัวใจ เลือกเองให้ดาวห่างพอ ๆ กันและมีดวงที่รอยบุ๋มบน รูปจึงอ่านเป็นหัวใจตั้งแต่ยังเป็นเส้นตรง
  const ARC = [Math.PI, 3.75, 4.35, 4.95, 5.55, TAU, 7.016, 7.616, 8.216, 8.816, Math.PI + TAU], N9 = 10, heart = a => [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17], HEART = ARC.slice(0, N9).map(heart);
  let night0; // สถานะฉากเปิด สร้างใหม่ทุกครั้งที่เปิดซองซ้ำ
  function stars() {
    const cv = $('#stars', env), btn = $('#open', env); if (!cv || night0?.cv === cv && !night0.done) return; let hit = 0, ptr = null, burst = 0, glow = 0, finish = null; const lit = [];
    const F = Array.from({ length: 150 }, () => ({ x: R(), y: R() * .8, s: .4 + R() ** 3 * 1.7, p: R() * 6, v: 1 + R() * 2 })), P = [], M = [];
    const at = (i, w, h) => { const s = Math.min(w * .33, h * .19); return [w / 2 + HEART[i % N9][0] * s, h * .47 + HEART[i % N9][1] * s]; };
    const pop = (x, y, n, v) => { for (let i = 0; i < n; i++) { const a = R() * TAU, k = v * R() ** .5; P.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, l: .6 + R() * 1.3, s: .7 + R() * 1.7 }); } };
    const NOTE = [62, 66, 69, 74, 78, 81, 86, 90, 93, 98], join = (w, h) => { const [x, y] = at(hit, w, h); lit[hit] = performance.now(); pop(x, y, 14, 90); Music.ping([NOTE[hit]]); hit++; if (hit === N9) { burst = performance.now(); } };
    const st = stage(cv, (c, w, h, q, t) => {
      const k = burst ? clamp((t - burst) / 1500) : 0; glow += (hit / N9 - glow) * q * 3; c.globalCompositeOperation = 'lighter';
      for (const s of F) { const a = (.35 + .4 * Math.sin(t / 1000 * s.v + s.p)) * (.6 + .7 * glow), z = 1 + k * k * 1.5, X = w / 2 + (s.x - .5) * w * z, Y = h * .47 + (s.y * h - h * .47) * z; c.globalAlpha = clamp(a); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(X, Y, s.s * (1 + k), 0, TAU); c.fill(); } c.globalAlpha = 1;
      if (hit > 1 || ptr && hit) { // เส้นเชื่อมดาว
        const S = Math.min(w * .33, h * .19), soft = ease(clamp(k * 3)); // ครบดวงสุดท้ายแล้วเส้นตรงโค้งตัวเป็นหัวใจเต็มรูป
        const line = (wd, col) => { c.beginPath(); c.moveTo(...at(0, w, h)); for (let i = 1; i < hit + (hit === N9); i++) { const A = at(i - 1, w, h), B = at(i, w, h); if (!soft) { c.lineTo(...B); continue; } for (let j = 1; j <= 12; j++) { const u = j / 12, H = heart(ARC[i - 1] + (ARC[i] - ARC[i - 1]) * u); c.lineTo(A[0] + (B[0] - A[0]) * u + (w / 2 + H[0] * S - A[0] - (B[0] - A[0]) * u) * soft, A[1] + (B[1] - A[1]) * u + (h * .47 + H[1] * S - A[1] - (B[1] - A[1]) * u) * soft); } } if (hit === N9) c.closePath(); else if (ptr) c.lineTo(...ptr); c.lineWidth = wd; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
        const z = 1 + ease(k) * .5; c.save(); c.translate(w / 2, h * .47); c.scale(z, z); c.translate(-w / 2, -h * .47); c.globalAlpha = 1 - k ** 3; line(12, `rgba(255,196,96,${.10 + .12 * k})`); line(5, 'rgba(255,214,140,.24)'); line(1.6, '#fff0c8'); c.restore();
      }
      for (let i = 0; i < N9; i++) { const [x, y] = at(i, w, h), l = lit[i], b = l ? 1 : .55 + .35 * Math.sin(t / 420 - i * .7), s = (l ? 7 + 9 * Math.exp(-(t - l) / 220) : i === hit ? 6.4 : 4.6) * b * (1 - k); if (s < .1) continue; const g = c.createRadialGradient(x, y, 0, x, y, s * 3.4); g.addColorStop(0, l ? 'rgba(255,232,170,.9)' : 'rgba(206,222,255,.7)'); g.addColorStop(.25, l ? 'rgba(255,190,90,.35)' : 'rgba(150,180,255,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - s * 3.4, y - s * 3.4, s * 6.8, s * 6.8); c.fillStyle = '#fffdf3'; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j * TAU / 8, r = j % 2 ? s * .2 : s * 1.15; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); if (i === hit && ready_()) { const e = t / 1500 % 1; c.beginPath(); c.arc(x, y, 9 + e * 20, 0, TAU); c.strokeStyle = `rgba(255,236,190,${.7 * (1 - e)})`; c.lineWidth = 1.3; c.stroke(); } }
      if (burst && k > .12 && !finish) { finish = true; for (let i = 0; i < N9; i++) pop(...at(i, w, h), 26, 300); for (let i = 0; i < 12; i++) M.push({ x: R() * w * 1.2, y: -R() * h * .3, t: -R() * .9, v: 420 + R() * 380 }); }
      for (const m of M) { m.t += q; if (m.t < 0) continue; const x = m.x - m.v * m.t * .6, y = m.y + m.v * m.t, g = c.createLinearGradient(x, y, x + 54, y - 90); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(190,210,255,0)'); c.strokeStyle = g; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 54, y - 90); c.stroke(); }
      for (let i = P.length; i--;) { const p = P[i]; p.t += q; if (p.t > p.l) { P.splice(i, 1); continue; } const e = Math.exp(-1.5 * q); p.vx *= e; p.vy *= e; p.x += p.vx * q; p.y += p.vy * q; c.globalAlpha = 1 - p.t / p.l; c.fillStyle = '#ffe6ac'; c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if (k >= 1) { night0.end?.(); return false; }
    }, { always: true });
    const ready_ = () => env.classList.contains('ready'), pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const near_ = p => { const w = cv.clientWidth, h = cv.clientHeight; while (hit < N9) { const [x, y] = at(hit, w, h); if (Math.hypot(p[0] - x, p[1] - y) > 34) break; join(w, h); } };
    btn.onpointerdown = e => { if (hit >= N9) return; try { btn.setPointerCapture(e.pointerId); } catch { } Music.start(); ptr = pos(e); near_(ptr); }; btn.onpointermove = e => { if (!ptr || hit >= N9) return; ptr = pos(e); near_(ptr); }; btn.onpointerup = btn.onpointercancel = () => { ptr = null; };
    night0 = { cv, done: false,
      // ปล่อยนิ้วหรือแตะเฉย ๆ ดาวที่เหลือต่อกันเอง แขกทุกคนเปิดการ์ดได้แน่นอน
      async run() { while (hit < N9) { join(cv.clientWidth, cv.clientHeight); await wait(calm ? 0 : 130); } if (!calm) await new Promise(ok => { night0.end = ok; setTimeout(ok, 2600); }); st.stop(); night0.done = true; } };
  }

  /* ---------- ฉากขอบคุณ ---------- */
  let party = 0;
  const end = () => { party = 0; };
  function thanks(box, who, yes) {
    const th = document.documentElement.dataset.theme, cv = $('#sky'), c = cv.getContext('2d'), me = party = performance.now(); if (th === 'rose' || calm) return false; const act = fin[th]?.(); let was = 0, gap; // gap = ช่องว่างระหว่างคำขอบคุณกับคู่บ่าวสาว วัดจากของจริงเพราะชื่อยาวไม่เท่ากัน
    const w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; const L = Array.from({ length: 15 }, () => ({ x: R(), y: .55 + R() * .6, s: .4 + R() * .6, v: .5 + R() * .6 })), F = Array.from({ length: 70 }, () => [R(), R() * .62, .4 + R() * 1.2, R() * 6]); const float = img('lotus/krathong'), t0 = performance.now(), label = names(who), WD = Math.min(w, 520);
    const f = t => {
      if (party !== me || !box.open) return; const s = (t - t0) / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      if (act) { act(c, w, h, s, t, Math.min(.05, s - was), { label, WD }); was = s; } else if (th === 'night') {
        for (const p of F) { c.globalAlpha = .35 + .35 * Math.sin(s * 1.6 + p[3]); c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(p[0] * w, p[1] * h, p[2], 0, TAU); c.fill(); } c.globalAlpha = 1;
        // ดาวพุ่งขึ้นจากทะเลเมฆ มาเรียงเป็นหัวใจล้อมชื่อแขก
        gap ??= [$('.words', box).getBoundingClientRect().bottom, $('#kiss').getBoundingClientRect().top]; const z = Math.max(46, Math.min(WD * .34, (gap[1] - gap[0]) * .5)), X = w / 2, Y = Math.max(gap[0] + z * .84, (gap[0] + gap[1]) / 2 - z * .04), on = clamp((s - 2.6) / 1.2), g = c.createRadialGradient(X, Y, 0, X, Y, z * 1.4); g.addColorStop(0, `rgba(255,206,130,${.30 * on})`); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.fillRect(X - z * 1.4, Y - z * 1.4, z * 2.8, z * 2.8);
        for (const d of ring()) { const u = clamp((s - .2 - d.d * 1.7) / 1.5), k = 1 - (1 - u) ** 3; if (!u) continue; const x0 = X + Math.cos(d.a) * w * .5, y0 = h * 1.04, x = x0 + (X + d.x * z - x0) * k + Math.sin(k * Math.PI) * Math.sin(d.p) * WD * .12, y = y0 + (Y + d.y * z - y0) * k; spark(c, x, y, WD * .021 * d.s * (1 + .9 * Math.sin(k * Math.PI)), k < 1 ? .9 : .66 + .34 * Math.sin(s * 2.4 + d.p)); }
        title(c, label, X, Y - z * .06, z * .30, z * 1.40, on);
      } else {
        // คำอวยพรของแขกลอยไปกับดอกบัวที่จุดเทียน ล่องผ่านหน้าคู่บ่าวสาว
        const put = (x, y, z, a, tx) => { if (!float.naturalWidth) return; const H = z * float.naturalHeight / float.naturalWidth, b = y + Math.sin(t / 700 + x) * z * .018; c.globalAlpha = a; c.save(); c.translate(x, b + H * .74); c.scale(1, -.42); c.globalAlpha = a * .22; c.drawImage(float, -z / 2, -H * .26, z, H); c.restore(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, b, 0, x, b, z * .85); g.addColorStop(0, `rgba(255,184,96,${.30 + .05 * Math.sin(t / 110 + x)})`); g.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = g; c.fillRect(x - z, b - z, z * 2, z * 2); c.globalCompositeOperation = 'source-over'; c.drawImage(float, -z / 2 + x, b - H / 2, z, H); if (tx) { c.font = `600 ${Math.min(z * .11, 19)}px ${Theme.type()}`; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(70,16,40,.75)'; c.strokeText(tx, x, b + H * .60); c.fillStyle = '#fff1da'; c.fillText(tx, x, b + H * .60); } c.globalAlpha = 1; };
        for (const l of [...L].sort((a, b) => a.y - b.y)) { const y = .60 + (l.y - .55) * .46, p = ((l.x + s * .012 * l.v) % 1.2) - .1; put(p * w, y * h, WD * (.05 + (y - .58) * .34), clamp((p + .1) * 6) * clamp((1.1 - p) * 6)); }
        const k = ease(clamp(s / 9)); put(w / 2 + Math.sin(s * .5) * WD * .05 + (k - .15) * WD * .20, h * (.77 - .01 * k), WD * (.44 - .15 * k), clamp(s * 1.4), label);
      }
      requestAnimationFrame(f);
    }; requestAnimationFrame(f); return true;
  }

  const make = { bloom, conch, moon, starheart }, fin = {}, gates = {}; // gates = ฉากเปิดของธีมที่ไม่มีแผ่นฟิล์ม
  // ธีมใน worlds.js มาลงชื่อเพิ่มที่นี่
  const words = () => { const th = document.documentElement.dataset.theme; $('#near').textContent = th === 'rose' ? '' : W('left')[th](daysLeft()); for (const k in make) $('#' + k)?.setAttribute('aria-label', W(k)); if (th !== 'rose' && env.isConnected && env.classList.contains('ready')) $('.tap', env).textContent = W('tap')[th]; };
  // เรียกเมื่อเริ่มหรือเปลี่ยนธีม ของธีมอื่นไม่ถูกโหลดเลย
  function enter(id) { document.documentElement.dataset.theme = id; document.documentElement.toggleAttribute('data-print', !!THEMES[id].print); document.documentElement.toggleAttribute('data-neo', !!THEMES[id].neo); document.documentElement.toggleAttribute('data-curve', !!THEMES[id].curve); document.documentElement.toggleAttribute('data-cloth', !!THEMES[id].cloth); for (const k of THEMES[id].parts) make[k]?.(); if (id === 'night') stars(); gates[id]?.set(); }
  const id_ = () => document.documentElement.dataset.theme, reset = () => gates[id_()] ? gates[id_()].set() : stars();
  return { /* ตัวหนังสือบนผืนผ้าใบต้องเป็นฟอนต์เดียวกับข้อความในการ์ด */ type: () => Type.canvas('text') || (/classic|modern/.test(document.documentElement.dataset.font) ? "'Noto Serif Thai','Trirong',serif" : "'Trirong','Noto Serif Thai',serif"), kit: { stage, near, once, img, clamp, ease, TAU, make, fin, gates }, enter, words, thanks, end, opening: async () => { if (gates[id_()]) return gates[id_()].run(); stars(); await night0.run(); }, reset };
})();
