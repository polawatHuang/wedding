/* ================= แก้ข้อมูลงานตรงนี้ =================
   ชื่อบ่าวสาว ข้อความ และเมนู ทั้งไทยและอังกฤษ แก้ใน text.js
   ใส่ชื่อแขกบนซองได้ด้วยลิงก์ เช่น index.html?to=คุณสมชาย */
const CONFIG = {
  date: '2027-12-25T14:00:00+07:00',
  mapQuery: 'สวนเบญจกิติ กรุงเทพฯ',   // ชื่อสถานที่หรือพิกัดสำหรับ Google Maps
  music: '',                       // ใส่ไฟล์เพลง เช่น 'song.mp3' ถ้าว่างจะเล่น Canon in D แบบกล่องดนตรี
  song: null,                      // เพลงของเรา { k: up|yt|sc|sp, id, title, by, at } up คือไฟล์ที่อัปโหลด
  photos: ['photo-8', 'photo-2', 'photo-3', 'photo-4', 'photo-5', 'photo-6', 'photo-9'].map(n => `assets/${n}.webp`),  // รูปแนวตั้ง 840x1200 วางทับชื่อเดิม หรือเพิ่มลดรายการตรงนี้
  watchPhoto: 'assets/photo-5.webp', // รูปในฝานาฬิกาพก (ตัดเป็นวงกลม) ปรับตำแหน่งที่ .locket img ใน style.css
  giftQr: 'assets/qr-sample.png',  // วางรูป QR รับเงินจริงใน assets แล้วแก้ชื่อไฟล์ตรงนี้ ป้าย "ตัวอย่าง" จะหายเอง
  rsvpUrl: '',                     // ใส่ลิงก์ Google Form ถ้าว่างจะใช้ฟอร์มในการ์ดแล้วส่งทาง LINE
  plan: [ // เวลาและไอคอน ส่วนชื่อช่วงงานอยู่ใน text.js
    ['14:00', 'M8 42V22L24 10l16 12v20zM24 10V3M21 6h6M19 42V32a5 5 0 0110 0v10M24 20v5M21.500 22h5'],
    ['15:00', 'M8 9h22L19 24zM19 24v16M12 40h14M12.500 15h13M34 8l-8 8M36 25l5-3v14a3 3 0 11-3-3'],
    ['17:00', 'M24 38a14 14 0 100-28 14 14 0 000 28zM24 32a8 8 0 100-16 8 8 0 000 16zM5 8v10a3 3 0 006 0V8M8 8v32M43 40V8c-4 3-5 10-4 17h4'],
    ['20:00', 'M6 33v-8l5-2 5-9h17l5 9 5 2v8zM11 23h27M24 14v9M10 33a4 4 0 008 0M31 33a4 4 0 008 0']
  ]
};

// ฉบับร่างของลูกค้าทับค่าตั้งต้น (draft.js) หน้าการ์ดจริงจะได้ค่านี้จากเซิร์ฟเวอร์แทน
const BASE = { config: structuredClone(CONFIG), text: structuredClone(TEXT) };
Draft.merge(CONFIG, TEXT);

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const env = $('#envelope'), card = $('#card');

/* ---------- ภาพเคลื่อนไหวจากแผ่นเฟรม ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
function sheet(sel, src, n, cols) {
  const cv = $(sel), c = cv.getContext('2d'), im = new Image(); let at = 0;
  const s = { n, cols, el: cv, im, src }, draw = s.draw = i => { at = s.at = i; if (s.doll) { const { theme, o, w, h } = s.doll; if (cv.width / cv.height !== w / h) cv.height = Math.round(cv.width * h / w); if (Doll.draw(theme, o, i, cv)) return; } if (!im.complete || !im.naturalWidth) return; const { n, cols } = s, w = im.naturalWidth / cols, h = im.naturalHeight / Math.ceil(n / cols); if (cv.width / cv.height !== w / h) cv.height = Math.round(cv.width * h / w); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(im, i % cols * w, Math.floor(i / cols) * h, w, h, 0, 0, cv.width, cv.height); };
  im.addEventListener('load', () => draw(Math.min(at, s.n - 1)));
  return s;
}
const couple = sheet('#couple', 'assets/couple.webp', 51, 8), dance = sheet('#dance', 'assets/dance.webp', 18, 6), lid = sheet('#lid', 'assets/watch.webp', 20, 5);
function playOnce(s, fps) { const t0 = performance.now(); (function f(t) { const i = Math.min(s.n - 1, Math.max(0, Math.floor((t - t0) / 1000 * fps))); s.draw(i); if (i < s.n - 1) requestAnimationFrame(f); })(t0); }
/* ---------- ย้อมสีชุด: แตะสีไหน ชุดของทุกคนเปลี่ยนตาม ---------- */
// ภาพเรนเดอร์เป็นผ้าสีกลาง ใช้หน้ากากเฉพาะผ้าย้อมแบบ multiply จึงยังเห็นรอยจีบและเงาจริง ผิวและผมไม่เปลี่ยน
const dye = (() => {
  const mask = new Image(), cv = dance.el, c = cv.getContext('2d'), off = document.createElement('canvas'), o = off.getContext('2d'), W = off.width = cv.width, H = off.height = cv.height;
  const btns = $$('#swatch button'); let cols = btns.map(b => b.style.getPropertyValue('--c').trim()); 
  let from = cols[0], to = cols[0], k = 1, at = 0, cur = 0, id = 0, sp;
  function paint(i) {
    at = i; dance.draw(i); const w = mask.naturalWidth / 6, h = mask.naturalHeight / 3; if (!w || !dance.im.naturalWidth) return;
    // สีใหม่ไล่จากชายกระโปรงขึ้นบน มีแถบประกายสว่างนำหน้า
    const y = H * (1.12 - k * 1.3), g = o.createLinearGradient(0, y - H * .06, 0, y + H * .10);
    if (k < 1) { g.addColorStop(0, from); g.addColorStop(.35, '#fff7e2'); g.addColorStop(.55, '#fff7e2'); g.addColorStop(1, to); }
    o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); o.fillStyle = k < 1 ? g : to; o.fillRect(0, 0, W, H);
    o.globalCompositeOperation = 'destination-in'; o.drawImage(mask, i % 6 * w, Math.floor(i / 6) * h, w, h, 0, 0, W, H);
    c.globalCompositeOperation = 'multiply'; c.drawImage(off, 0, 0);
    // ตัดขอบกลับตามความโปร่งเดิมของภาพ ไม่งั้นขอบชุดจะทึบเป็นหยัก
    c.globalCompositeOperation = 'destination-in'; c.drawImage(dance.im, i % 6 * w, Math.floor(i / 6) * h, w, h, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
  }
  function pick(n, tap) {
    btns.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); if (n === cur && k === 1 && !tap) return;
    from = cols[cur]; to = cols[cur = n]; shade(); const me = ++id, t0 = performance.now(); if (calm) { k = 1; paint(at); return; }
    const f = t => { if (me !== id) return; k = Math.min(1, Math.max(0, (t - t0) / 950)); paint(at); if (k < 1) requestAnimationFrame(f); }; k = 0; requestAnimationFrame(f);
    if (tap) { sp ||= sparks($('#dust')); for (const x of [.25, .75]) [.86, .62, .40].forEach((y, j) => sp.burst(sp.w * (.085 + .83 * x), sp.h * y, 16, 130, [to, '#f0c465', '#fff1c9'], { wait: j * .24, g: 70, life: 1.1, s: 2.2 })); }
  }
  // ธีมกระดาษย้อมผ้าด้วย CSS จึงบอกสีผ่านตัวแปร
  const shade = () => { const st = cv.closest('.dress').style; st.setProperty('--dye', cols[cur]); cols.forEach((v, i) => st.setProperty('--c' + (i + 1), v)); }; shade();
  // โชว์ให้เห็นว่าเปลี่ยนสีได้ จนกว่าแขกจะแตะเลือกเอง
  let auto = !calm, vis = false; new IntersectionObserver(([e]) => vis = e.isIntersecting, { threshold: .6 }).observe(cv.closest('.dress').querySelector('.swatch')); new IntersectionObserver(([e]) => { if (e.isIntersecting) vis = true; }, { threshold: .6 }).observe(cv);
  setInterval(() => { if (auto && vis && !document.hidden) pick((cur + 1) % cols.length); }, 3400);
  btns.forEach((b, i) => b.onclick = () => { auto = false; pick(i, true); }); btns[0].setAttribute('aria-pressed', true);
  mask.addEventListener('load', () => paint(at)); dance.im.addEventListener('load', () => paint(at));
  return { paint, mask, recolor(L) { btns.forEach((b, i) => b.style.setProperty('--c', L[i])); cols = L; from = to = L[cur]; k = 1; shade(); paint(at); }, stop() { auto = false; }, get cols() { return cols; } };
})();
// กลุ่มเต้นรำขยับเฉพาะตอนอยู่ในจอ ประหยัดแบตเตอรี่
{
  let on = false, i = 0;
  const step = () => { if (!on) return; dye.paint(i = (i + 1) % dance.n); setTimeout(() => requestAnimationFrame(step), 115); };
  if (!calm) new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) step(); }).observe(dance.el);
}
// กลีบกุหลาบปลิวผ่านหน้าแรก
const petal = new Image();
function petals() {
  const cv = $('#petals'), c = cv.getContext('2d'), im = petal, d = Math.min(devicePixelRatio || 1, 2);
  let w, h; const size = () => { w = cv.offsetWidth; h = cv.offsetHeight; cv.width = w * d; cv.height = h * d; c.scale(d, d); }; size(); addEventListener('resize', size);
  const R = Math.random, P = Array.from({ length: 22 }, () => ({ x: R(), y: -R() * 1.3, s: 9 + R() ** 2 * 24, k: Math.floor(R() * 6), v: .035 + R() * .05, a: R() * 6, r: R() * 6 }));
  let last = performance.now(), on = true;
  const f = t => {
    if (!on) return; const q = Math.min(.05, (t - last) / 1000); last = t; c.clearRect(0, 0, w, h);
    for (const p of P) {
      p.y += p.v * q * (1 + p.s / 26); p.a += q * 1.3; p.r += q * .8; p.x += Math.sin(p.a) * .025 * q + .012 * q;
      if (p.y > 1.06) { p.y = -.06; p.x = R(); }
      c.save(); c.translate(p.x * w, p.y * h); c.rotate(p.r); c.scale(1, .45 + .55 * Math.abs(Math.cos(p.a))); c.globalAlpha = .92; const u = im.naturalHeight || 1; if (im.naturalWidth) c.drawImage(im, p.k * u, 0, u, u, -p.s / 2, -p.s / 2, p.s, p.s); c.restore();
    }
    requestAnimationFrame(f);
  };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(f); } }).observe(cv);
  requestAnimationFrame(f);
}

/* ---------- ลมพัดดอกไม้สองข้าง ---------- */
// ดัดภาพกรอบด้วย WebGL: โคนชิดขอบแทบไม่ขยับ ปลายใบไหวมาก และลมไล่เป็นระลอกจากบนลงล่าง
// เครื่องไหนใช้ไม่ได้ ภาพ <img> เดิมยังแสดงอยู่ แขกแค่ไม่เห็นลม
const BREEZE = `precision highp float;
uniform vec2 S; uniform float T; uniform sampler2D A, B;
const float IW = 1.06, IH = 1.272; // ขนาดภาพเทียบความกว้างการ์ด ต้องตรงกับ .frame img ใน style.css
void main() {
  vec2 p = vec2(gl_FragCoord.x, S.y - gl_FragCoord.y) / S.x; float H = S.y / S.x;
  float side = step(.5, p.x), e = min(p.x, 1. - p.x), a = smoothstep(.0, .17, e); a *= a * .8 + .2;
  if (e > .45) { gl_FragColor = vec4(0.); return; }
  float gust = .45 + .35 * sin(p.y * 2.3 - T * .9 + side * 1.4) + .2 * sin(p.y * 1.1 - T * .43 + 2.);
  float q = T + side * 3.7;
  vec2 d = vec2(sin(p.y * 6. - q * 1.5) + .5 * sin(p.y * 15. + p.x * 9. - q * 2.3), .8 * sin(p.y * 9. + p.x * 22. - q * 1.8) + .35 * sin(p.y * 21. - q * 2.9)) * .0115 * gust;
  d += vec2(sin(p.y * 70. + p.x * 40. - q * 5.), cos(p.x * 80. - p.y * 30. + q * 5.7)) * .0011 * gust; // ใบเล็กสั่นระริก
  p += d * a;
  vec2 u = vec2((p.x + .03) / IW, p.y / IH), v = vec2(u.x, (p.y - H + IH) / IH);
  u.y = max(u.y, 0.); v.y = min(v.y, 1.); // ใบที่ไหวพ้นขอบจอ ห้ามเปิดช่องว่างที่ขอบ
  vec4 t = u.y > 1. ? vec4(0.) : texture2D(A, u) * (1. - smoothstep(.89, 1., u.y));
  vec4 b = v.y < 0. ? vec4(0.) : texture2D(B, v) * smoothstep(0., .06, v.y);
  gl_FragColor = (t + b * (1. - t.a)) * (1. - smoothstep(.3, .45, e));
}`;
let windOn = null; // ใช้สลับภาพกรอบเมื่อเปลี่ยนชุดสี
let blown = false;
async function breeze() {
  if (blown || th().print) return; blown = true; // ธีมกระดาษไม่มีกรอบดอกไม้
  const box = $('.frame'), ims = $$('.frame img'), cv = document.createElement('canvas');
  try {
    await Promise.all(ims.map(im => im.complete && im.naturalWidth ? 0 : new Promise((ok, no) => { im.addEventListener('load', ok); setTimeout(no, 60000); })));
    const g = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) return;
    const pr = g.createProgram();
    for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec2 P;void main(){gl_Position=vec4(P,0.,1.);}'], [g.FRAGMENT_SHADER, BREEZE]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return; g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'P'); g.vertexAttribPointer(g.getAttribLocation(pr, 'P'), 2, g.FLOAT, false, 0, 0);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const tex = ims.map(() => g.createTexture());
    const fill = () => ims.forEach((im, i) => {
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tex[i]);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.uniform1i(g.getUniformLocation(pr, 'AB'[i]), i);
    });
    fill(); windOn = fill;
    const S = g.getUniformLocation(pr, 'S'), T = g.getUniformLocation(pr, 'T');
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(box.clientWidth * d); cv.height = Math.round(box.clientHeight * d); g.viewport(0, 0, cv.width, cv.height); g.uniform2f(S, cv.width, cv.height); };
    box.append(cv); size(); addEventListener('resize', size);
    let dead = false, last = 0; const t0 = performance.now();
    cv.addEventListener('webglcontextlost', () => { dead = true; cv.remove(); box.classList.remove('windy'); });
    // 30 เฟรมต่อวินาทีพอสำหรับลมเบา ๆ และหยุดวาดตอนหน้าแรกบังกรอบอยู่ ประหยัดแบตเตอรี่
    const f = t => {
      if (dead) return; requestAnimationFrame(f);
      if (t - last < 30 || (scrollY < 2 && last)) return; last = t;
      g.uniform1f(T, (t - t0) / 1000); g.drawArrays(g.TRIANGLES, 0, 3); box.classList.add('windy');
    };
    requestAnimationFrame(f);
  } catch { cv.remove(); box.classList.remove('windy'); }
}

/* ---------- เติมข้อมูล ---------- */
const to = new URLSearchParams(location.search).get('to');
// ลูกค้าที่แก้ชื่อสถานที่แต่ยังไม่ตั้งแผนที่ ให้ค้นจากชื่อสถานที่ แขกจะได้ไม่ไปผิดที่ตามค่าตัวอย่าง
const mapQ = () => CONFIG.mapQuery === BASE.config.mapQuery && TEXT.th.venue !== BASE.text.th.venue ? TEXT.th.venue.replace(/\s+/g, ' ').trim() || CONFIG.mapQuery : CONFIG.mapQuery;
const mapHref = () => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQ());
$('#map').href = mapHref();
const planList = cls => {
  $('#plan').innerHTML = CONFIG.plan.map((_, i) => `<li class="${cls}"><svg viewBox="0 0 48 48" aria-hidden="true"><path/></svg><time></time><b data-t="plan.${i}.0"></b><p data-t="plan.${i}.1"></p></li>`).join('');
  // ค่ามาจากลูกค้า จึงใส่ผ่าน DOM ไม่ต่อเป็น HTML
  $$('#plan li').forEach((e, i) => { $('path', e).setAttribute('d', CONFIG.plan[i][1]); $('time', e).textContent = CONFIG.plan[i][0]; });
};
planList('rv');

function photoCards(attr) {
  $$('#reel figure').forEach(e => e.remove());
  $('#reel').insertAdjacentHTML('afterbegin', CONFIG.photos.map(() => `<figure><span><img alt="" draggable="false"></span></figure>`).join(''));
  $$('#reel figure img').forEach((e, i) => e[attr] = attr === 'src' ? CONFIG.photos[i] : e.dataset.src = CONFIG.photos[i]);
  $('#dots').innerHTML = CONFIG.photos.map(() => '<b></b>').join('');
}
photoCards('data-src');
$('.locket img').dataset.src = CONFIG.watchPhoto;
// รูปสถานที่: ยังไม่ใส่ใช้รูปของธีม ใส่แล้วใช้รูปลูกค้าทุกธีม (data-hall ให้ธีมที่เป็นภาพวาดสลับมาแสดงรูปจริง)
const hall = () => { const u = CONFIG.venuePhoto, im = $('.place .barn'); im.dataset.src = u || 'assets/barn.webp'; im.alt = u ? T('venue').replace(/\s+/g, ' ') : T('altBarn'); document.documentElement.toggleAttribute('data-hall', !!u); return im; };
$('#qr').dataset.src = CONFIG.giftQr; $('#qr-sample').hidden = !CONFIG.giftQr.startsWith('assets/qr-sample');

/* ---------- สลับภาษา: ไทยเป็นค่าเริ่มต้น จำภาษาที่แขกเลือกไว้ ---------- */
let lang = 'th'; try { if (localStorage.lang in TEXT) lang = localStorage.lang; } catch { }
const T = k => k.split('.').reduce((o, i) => o[i], TEXT[lang]), onLang = [], guest = $('#guest'); // เก็บไว้ก่อน เพราะซองถูกถอดออกหลังเปิด
const fillText = e => e.replaceChildren(...T(e.dataset.t).split('\n').flatMap((l, i) => i ? [document.createElement('br'), l] : [l]));
function say() {
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(fillText);
  $$('[data-aria]').forEach(e => e.setAttribute('aria-label', T(e.dataset.aria)));
  $$('[data-alt]').forEach(e => e.alt = T(e.dataset.alt)); hall();
  guest.textContent = T('dear') + ' ' + (to ? to.slice(0, 40) : T('guest'));
  // ปุ่มบอกภาษาที่จะสลับไป จึงเขียนด้วยภาษานั้นเสมอ
  const next = lang === 'th' ? 'en' : 'th', b = $('#lang'); b.lang = next; b.firstChild.textContent = next === 'en' ? 'EN' : 'ไทย'; b.setAttribute('aria-label', next === 'en' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย');
  onLang.forEach(f => f());
}
$('#lang').onclick = () => {
  // สองภาษายาวไม่เท่ากัน: จำว่าแขกกำลังดูส่วนไหน แล้วเลื่อนกลับไปที่เดิมหลังสลับ
  const mid = innerHeight / 2, at = $$('.content [data-t], .content img').map(e => [e, e.getBoundingClientRect()]).filter(([, q]) => q.height).sort((a, b) => Math.abs(a[1].top - mid) - Math.abs(b[1].top - mid))[0], y = scrollY;
  lang = lang === 'th' ? 'en' : 'th'; try { localStorage.lang = lang; } catch { }
  say();
  if (y > innerHeight * .4 && at) scrollBy({ top: at[0].getBoundingClientRect().top - at[1].top, behavior: 'instant' });
  if (!calm) [...$$('[data-t]'), guest].forEach(e => e.animate([{ opacity: 0, filter: 'blur(4px)' }, {}], { duration: 650, easing: 'ease-out' }));
};
say();

/* ---------- โหลดภาพให้ครบก่อนเปิดซอง ---------- */
// ชุดสี: รูปที่มีโทนกุหลาบถูกอบแยกไว้ใน assets/<ชุดสี>/ รูปอื่นใช้ร่วมกัน
const SKINNED = /assets\/([\w-]+)\.webp(?:\?v=\d+)?$/, th = () => THEMES[themeOf(skin)];
let skin = CONFIG.skin || 'rose'; document.documentElement.dataset.skin = skin;
/* รูปคู่รักและภาพปกของธีมกระดาษมีเลขรุ่นของตัวเอง ฉากซองกับ CSS ต้องใช้เลขเดียวกัน ไม่งั้นโหลดรูปเดียวสองรอบ */
const FACE = /^(lead|coda|walk|duo|her|him|g3|g4|palms|barn)$/, ver = n => { const v = th().print && FACE.test(n) ? 5 : th().v; return v ? `?v=${v}` : ''; };
const asset = s => { const n = s.match(SKINNED)?.[1]; return skin !== 'rose' && n && (n.startsWith('open-') || th().own.includes(n)) ? s.replace('assets/', `assets/${skin}/`) + ver(n) : s; }; // v: เปลี่ยนรูปในชื่อเดิมแล้วเพิ่มเลข แขกที่เคยเปิดจะได้รูปใหม่
Object.assign(couple, th().couple); document.documentElement.dataset.theme = themeOf(skin); document.documentElement.toggleAttribute('data-print', !!th().print); document.documentElement.toggleAttribute('data-pose', !th().print && !!CONFIG.pair); document.documentElement.toggleAttribute('data-drawn', !th().print && CONFIG.pair === 'art');
const reel_ = () => film.slice(0, th().film); // แต่ละธีมมีจำนวนแผ่นฟิล์มไม่เท่ากัน ธีมคืนดาวไม่มีเลย
const film = Array.from({ length: 12 }, () => new Image()), PER = 8;
// ลองใหม่เมื่อเน็ตสะดุด ภาพไหนโหลดไม่ได้จริง ๆ ก็ข้าม ไม่ให้แขกค้างที่ซอง
async function load(im, src, tries = 3) {
  im.ok = false;
  for (let i = 0; i < tries; i++) {
    try { await new Promise((ok, no) => { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', no, { once: true }); im.src = i && !src.startsWith('data:') ? src + '?r=' + i : src; }); await im.decode?.().catch(() => {}); im.ok = true; return; }
    catch { await wait(500 * (i + 1)); }
  }
}
// ชุดแรกคือสิ่งที่เห็นตอนเปิดซอง ชุดหลังคือภาพที่ต้องเลื่อนลงไปถึงจะเจอ
const own = e => [e, e.dataset.src], mine_ = e => !(th().print && e.closest('.frame,.wist,.spray,.scene')) && (!e.closest('[data-only]') || e.closest('[data-only]').dataset.only.split(' ').includes(themeOf(skin))), lidOn = () => themeOf(skin) === 'rose';
/* ธีมกระดาษ: รูปแรกของคู่ขึ้นเต็มหน้าแรก รูปสุดท้ายปิดท้าย ยังไม่ใส่รูปของตัวเองก็ใช้รูปตัวอย่างที่เข้ากับธีม */
const sample = s => /^assets\/photo-/.test(s), leads = () => { if (!th().print) return []; const L = CONFIG.photos, a = L[0], z = L[L.length - 1], pickP = (s, n) => sample(s) ? `assets/${n}.webp` : s; const all = [[$('#lead'), pickP(a, 'lead')], ...(skin === 'seal' ? [] : [[$('#coda'), skin === 'gatsby' ? 'assets/coda.webp' : pickP(z, 'coda')]]), ...(th().pics || []).map(([id, i, n]) => [$('#' + id), pickP(L[Math.min(i, L.length - 1)], n)])]; return all.map(([im, u]) => [im, CONFIG.pics?.[im.id] || u]); };
/* คู่บ่าวสาวหน้าแรกมีสามแบบ: ตุ๊กตา 3D (ค่าเริ่มต้น เจ้าของร้านเลือกเอง) ภาพวาด 2D ประจำธีม (pair: 'art') และรูปของคู่ในกรอบ (pair: 'photo') */
const POSE = { rose: 5, lotus: 2, night: 3, sky: 9, villa: 2, palace: 8, vine: 6, coast: 9, forest: 5, fair: 2, space: 3, zoo: 8 }, posed = () => !th().print && !!CONFIG.pair, poseIm = $('#pose img'), duoIm = $('#duo'), drawn = () => posed() && CONFIG.pair === 'art';
const pose = () => { if (drawn()) return [duoIm, `assets/${skin === 'rose' ? '' : skin + '/'}paint.webp`]; const s = CONFIG.photos[0]; return [poseIm, !s || sample(s) ? `assets/photo-${POSE[themeOf(skin)]}.webp` : s]; };
/* ชุดแรก: ทุกอย่างบนซองและหน้าแรก รวมรูปพื้นหลังใน CSS (PRE มาจาก lib/hints.json) แขกจึงไม่เห็นของตกแต่งโผล่ทีละชิ้น */
const heroic = e => !!e.closest('.hero,.frame,#envelope'), pre = (Array.isArray(window.PRE) ? window.PRE : window.PRE?.[skin] || []).filter(u => !(posed() && /couple/.test(u))).map(u => [new Image(), u]);
const reel = () => calm ? [] : reel_().map((im, i) => { im.fetchPriority = i < 2 ? 'high' : 'auto'; return [im, `assets/open-${i}.webp?v=2`]; });
const still_ = $$('[data-src]').filter(mine_), top_ = e => e.matches('.still, .scene>img') || heroic(e);
const first = [...pre, ...(calm ? [] : [[petal, 'assets/petals.webp']]), ...(posed() ? [pose()] : CONFIG.dolls || th().print ? [] : [[couple.im, couple.src]]), ...leads().filter(([im], i) => !i || heroic(im)), ...still_.filter(top_).map(own)];
const later = [...still_.filter(e => !top_(e)).map(own), ...leads().filter(([im], i) => i && !heroic(im)), ...(th().print || posed() ? [] : [[dance.im, dance.src], [dye.mask, 'assets/dance-mask.webp']]), ...(lidOn() ? [[lid.im, lid.src]] : [])];
let got = 0; const tap = $('.tap'), total = first.length + (calm ? 0 : th().film);
const tell = () => { tap.textContent = env.classList.contains('ready') ? T('tap') : `${T('preparing')} ${Math.round(got / total * 100)}%`; };
onLang.push(tell); tell();
const track = l => Promise.all(l.map(([im, src]) => load(im, asset(src)).then(() => { if (l !== later) { got++; tell(); } })));
// ตุ๊กตาที่ลูกค้าแต่งเองใช้ชุดภาพแยกชั้น ถ้าไม่เคยแต่งใช้ภาพสำเร็จเดิม เปลี่ยนให้เห็นเมื่อภาพมาครบแล้วเท่านั้น
let dollNo = 0;
async function dressDolls() {
  const me = ++dollNo; document.documentElement.toggleAttribute('data-pose', posed()); document.documentElement.toggleAttribute('data-drawn', drawn()); if (th().print) { couple.doll = null; return; } if (posed()) { couple.doll = null; const [im, u] = pose(); return im.getAttribute('src') === asset(u) ? undefined : load(im, asset(u)); }
  for (const [im, u] of [[dance.im, dance.src], [dye.mask, 'assets/dance-mask.webp']]) if (im.getAttribute('src') !== asset(u)) load(im, asset(u)); const theme = themeOf(skin), o = CONFIG.dolls, u = asset(couple.src); let ok = !!o;
  if (o) await Doll.load(theme, o).catch(() => { ok = false; });
  if (!ok && couple.im.getAttribute('src') !== u) await load(couple.im, u);
  if (me !== dollNo) return; const { w, h } = Doll.SETS[theme]; couple.doll = ok ? { theme, o, w, h } : null; couple.draw(Math.min(couple.at ?? 0, couple.n - 1));
}
/* แผ่นฟิล์มโหลดตามลำดับทีละสองแผ่น พอประเมินจากความเร็วเน็ตจริงแล้วว่าแผ่นที่เหลือมาทันระหว่างเล่น ก็ให้เปิดซองได้เลย ไม่ต้องรอครบ
   ใช้แผ่นคมชัดเต็มขนาดเสมอ แม้เน็ตช้า (?v= เปลี่ยนเมื่อเปลี่ยนไฟล์ เพราะเบราว์เซอร์จำรูปไว้ 30 วัน) */
function roll() {
  const L = reel(), N = L.length, t0 = performance.now(); let next = 0, done = 0, go; const enough = new Promise(r => { go = r; }); if (!N) go();
  const work = async () => { while (next < N) { const [im, u] = L[next++]; await load(im, asset(u)); done++; got++; tell(); const each = (performance.now() - t0) / done; if (done === N || (done > 1 && L[0][0].ok && L[1][0].ok && (N - done) * each < done * PER / th().fps * 750)) go(); } };
  return { enough, all: Promise.all([work(), work()]) };
}
/* หน้าเลือกธีมบังการ์ดอยู่ และเลือกเสร็จหน้าจะโหลดใหม่ จึงไม่โหลดรูปการ์ดมาแย่งเน็ตกับรูปธีม (wake ใช้เมื่อต้องทำต่อในหน้าเดิม) */
let wake; const shelved = CARD.mode === 'edit' && (!Draft.data || (location.hash === '#themes' && !Draft.fresh)), awake = shelved ? new Promise(r => { wake = r; }) : Promise.resolve();
let core; const isReady = awake.then(() => { const film_ = roll(), front = track(first); core = Promise.all([front, CONFIG.dolls && dressDolls()]); Promise.all([core, film_.all]).then(() => track(later)); return Promise.all([core, film_.enough]); }).then(() => { env.classList.add('ready'); tell(); });

/* ---------- เปิดซอง ---------- */
// วาดทีละเฟรมบน canvas ไม่ใช้ <video> เพราะมือถือบางเครื่อง (เช่นโหมดประหยัดแบต) ไม่ยอมเล่นเองและโชว์ปุ่มเล่นสีเทาทับ
function playFilm() {
  return new Promise(done => {
    const cv = $('#film'), c = cv.getContext('2d'), film = reel_(), FPS = th().fps, n = film.length * PER; let t = 0, last = 0, shown = -1, stuck = 0;
    const f = now => {
      const step = last ? Math.min(now - last, 90) : 0; last = now;
      const i = Math.min(n - 1, Math.floor((t + step) / 1000 * FPS)), k = Math.floor(i / PER), im = film[k];
      // เน็ตสะดุดกลางเรื่อง: ค้างภาพล่าสุดรอแผ่นถัดไป ถ้านานเกินไปก็เข้าการ์ดเลย
      if (!im.ok) { stuck += step; return stuck < 4000 ? requestAnimationFrame(f) : done(); }
      t += step;
      if (i !== shown) {
        const w = im.naturalWidth / 4, h = im.naturalHeight / 2;
        c.drawImage(im, i % 4 * w, Math.floor(i % PER / 4) * h, w, h, 0, 0, cv.width, cv.height);
        if (Math.floor(shown / PER) !== k) film[k + 1]?.decode?.().catch(() => {}); // ถอดรหัสแผ่นถัดไปล่วงหน้า ภาพจะได้ไม่กระตุก
        shown = i;
      }
      i < n - 1 ? requestAnimationFrame(f) : done();
    };
    requestAnimationFrame(f);
  });
}
let started = false;
async function open() {
  if (env.classList.contains('opening')) return;
  env.classList.add('opening'); document.body.classList.add('film'); $('#open').disabled = true; Music.start(); // เพลงต้องเริ่มในจังหวะแตะ ไม่งั้นมือถือบล็อกเสียง
  await isReady; scrollTo(0, 0);
  if (!th().film) await Theme.opening(); else if (!calm && film[0].ok) await playFilm();
  document.body.classList.remove('locked'); card.inert = false; card.classList.add('go');
  if (calm) couple.draw(couple.n - 1); else { if (!started) petals(); wait(900).then(live); }
  const fade = env.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 300 : 1300, easing: 'ease-in-out', fill: 'both' }); await fade.finished;
  env.remove(); fade.cancel(); // ยกเลิกตรงนี้ เพราะพอหลุดจากหน้าแล้วหาแอนิเมชันไม่เจอ ซองจะโปร่งใสค้างตอนดูแบบแขก
  document.body.classList.remove('film');
  $('#sound').classList.add('show');
  if (!calm) breeze();
  started = true; dispatchEvent(new Event('card-open'));
  await wait(calm ? 0 : 4200); ready = true; hint();
}
$('#open').onclick = open;
if (CARD.auto) isReady.then(() => wait(350)).then(open); // หน้าขาย: ผู้ชมแตะซองมาแล้วหนึ่งครั้ง ไม่ต้องแตะซ้ำ
// คู่บ่าวสาวขยับ: ธีมทั่วไปเล่นจบครั้งเดียว ธีมคืนดาวแกว่งขาบนพระจันทร์วนไปเรื่อย ๆ
let beat = 0; function live() {
  clearInterval(beat); const { n, fps, loop } = th().couple; if (!loop) return playOnce(couple, fps); if (calm) return couple.draw(0);
  let i = 0; beat = setInterval(() => { if (scrollY < innerHeight && !document.hidden) { i = (i + 1) % (n * 2 - 2); couple.draw(i < n ? i : n * 2 - 2 - i); } }, 1000 / fps);
}
// เปิดซองซ้ำ (ดูในมุมแขก) และข้ามซอง (กลับมาแก้ต่อ)
function replay() {
  scrollTo(0, 0); env.getAnimations().forEach(a => a.cancel()); env.classList.remove('opening'); $('#open', env).disabled = false; const cv = $('#film', env); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  card.classList.remove('go'); card.inert = true; Acts.reset(); couple.draw(0); document.body.classList.add('locked'); document.body.prepend(env); tell(); Theme.words(); if (!th().film) Theme.reset();
}
async function skip() {
  env.classList.add('opening'); await core; document.body.classList.remove('locked'); card.inert = false; card.classList.add('go'); couple.draw(couple.n - 1); if (th().couple.loop) live(); env.remove(); $('#sound').classList.add('show');
  if (!calm && !started) petals(); if (!calm) core.then(breeze); started = true; dispatchEvent(new Event('card-open'));
}

/* ---------- ข้อความหน้าแรก: ขึ้นทีละช่วง ตัวใหญ่สุดเท่าที่ที่ว่างของภาพรับได้ ---------- */
const Acts = (() => {
  const box = $('.hero-text'), acts = $$('.act', box), dots = $$('.acts button', box), root = document.documentElement, STAY = [4200, 5200, 5200];
  let at = 0, timer = 0, q = 0;
  acts.forEach(a => $$('.ln', a).forEach((e, i) => e.style.setProperty('--j', i))); acts[0].classList.add('first');
  // ชื่อยาวหรือข้อความหลายบรรทัดต้องไม่ล้นกล่อง จึงย่อจากใหญ่สุดลงมาจนพอดี (วัดด้วย offset เพราะไม่ถูกแอนิเมชันรบกวน)
  function fits(a, px, slack = 0) {
    a.style.fontSize = px + 'px'; const L = $$('.ln', a).filter(e => e.offsetHeight); if (!L.length) return true;
    const y = e => { let t = 0; for (; e && e !== a; e = e.offsetParent) t += e.offsetTop; return t; }, top = Math.min(...L.map(y)), end = Math.max(...L.map(e => y(e) + e.offsetHeight));
    return end - top <= a.clientHeight + slack && (a.classList.contains('row') ? L.reduce((n, e) => n + e.offsetWidth, px * .4) <= a.clientWidth : L.every(e => e.scrollWidth <= e.clientWidth + 1 && e.offsetWidth <= a.clientWidth));
  }
  const size = (a, max, min = 13) => { let px = max; while (px > min && !fits(a, px)) px -= px > 40 ? 2 : 1; return px; };
  // บรรทัดที่ตั้งใจแบ่งไว้ไม่ควรขาดกลาง (1 พฤษภาคม / 2570) ยอมเล็กลงนิดก่อน ยาวเกินจริงค่อยตัดบรรทัด
  const lines = (a, max, min) => { a.classList.add('flat'); size(a, max, min); if (!fits(a, parseFloat(a.style.fontSize))) { a.classList.remove('flat'); size(a, max); } };
  const fit = () => { Type.paint(); base(); Type.size(acts, fits); };
  function base() {
    const w = Math.min(innerWidth, 500), [names, req, when] = acts; if (!box.clientHeight && !th().print) return;
    if (th().print) { const [big, small] = th().names || [.165, .08]; names.classList.remove('row'); if (th().line) { const k = [w * (th().line > 0 && th().line !== true ? th().line : .115), w * (th().lineMin || .06)]; names.classList.add('row'); if (size(names, ...k) > k[1] || fits(names, k[1])) { req.style.fontSize = when.style.fontSize = ''; return; } names.classList.remove('row'); } lines(names, w * big, w * small); req.style.fontSize = when.style.fontSize = ''; return; } names.classList.remove('row'); const tall = size(names, w * .2); names.classList.add('row');
    if (tall >= size(names, w * .2) * .92) { names.classList.remove('row'); size(names, w * .2); }
    lines(req, w * .088, w * .062); lines(when, w * .088, w * .062);
    // สองช่วงนี้ต้องตัวเท่ากัน ไม่งั้นสลับข้อความแล้วขนาดกระโดด
    const same = Math.min(...[req, when].map(a => parseFloat(a.style.fontSize))); for (const a of [req, when]) a.style.fontSize = same + 'px';
  }
  const editing = () => !!document.querySelector('.editing:not(.preview)');
  // ช่วงที่ลูกค้าลบข้อความจนว่าง ข้ามไป แขกจะได้ไม่เห็นหน้าว่าง
  const has = i => i === 0 || editing() || $$('[data-t]', acts[i]).some(e => e.textContent.trim()), next = () => [1, 2, 0].map(n => (at + n) % 3).find(has) ?? 0;
  function go(i) {
    if (!has(i)) i = 0; dots.forEach((e, n) => e.hidden = !has(n));
    at = i; acts.forEach((a, n) => { a.classList.toggle('off', a.classList.contains('on') && n !== i); a.classList.toggle('on', n === i); });
    if (i) acts[0].classList.remove('first'); dots.forEach((e, n) => { e.classList.toggle('on', n === i); e.setAttribute('aria-pressed', n === i); }); later();
  }
  // หยุดตอนเลื่อนพ้นหน้าแรก สลับแท็บ หรือกำลังแก้การ์ด ข้อความจะได้ไม่หนีมือ
  const busy = () => th().print || editing() || document.hidden || scrollY > innerHeight * .5 || !card.classList.contains('go');
  function later(ms = STAY[at]) { clearTimeout(timer); timer = setTimeout(() => busy() ? later(1200) : go(next()), ms); }
  dots.forEach((e, i) => e.onclick = ev => { ev.stopPropagation(); go(i); });
  box.addEventListener('click', () => editing() || go(next()));
  const soon = () => { cancelAnimationFrame(q); q = requestAnimationFrame(fit); };
  new MutationObserver(soon).observe(box, { childList: true, characterData: true, subtree: true }); new MutationObserver(soon).observe(root, { attributeFilter: ['data-theme', 'data-font', 'lang'] });
  new ResizeObserver(soon).observe(box); addEventListener('resize', soon); document.fonts?.ready.then(soon); document.fonts?.addEventListener('loadingdone', soon);
  addEventListener('card-open', () => go(at));
  return { go, fit, show(key) { const i = acts.findIndex(a => $(`[data-t="${key}"]`, a)); if (i >= 0 && i !== at) go(i); }, reset() { acts[0].classList.add('first'); go(0); clearTimeout(timer); } };
})();

/* ---------- เลื่อนหน้า ---------- */
let ready = false;
// คำชวนเลื่อนอยู่แค่หน้าแรก พอแขกเริ่มเลื่อนแล้วต้องหายไป ไม่ลอยทับเนื้อหา
function hint() { $('.hint').classList.toggle('show', ready && scrollY < innerHeight * .25); }
const plan = $('#plan');
addEventListener('scroll', () => {
  hint(); const r = plan.getBoundingClientRect();
  plan.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height)).toFixed(3));
}, { passive: true });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .1 });
$$('.rv').forEach(e => seen.observe(e));

/* ---------- แกลเลอรี: วงล้อรูป 3D ปัดได้ แตะดูเต็มจอ ---------- */
{
  const reel = $('#reel'); let cards = $$('figure', reel), n = cards.length, dots = $$('#dots b'); const cap = $('#cap'), view = $('#view'), big = $('#big');
  let pos = 0, goal = 0, cur = -1, run = 0, spread = calm ? 1 : 0, drag = null, vis = false, rest = 0;
  const mod = i => ((i % n) + n) % n, words = i => T('photos')[i] || '';
  function draw() {
    cards.forEach((e, i) => {
      let d = mod(i - pos); if (d > n / 2) d -= n; const a = Math.abs(d), s = Math.sign(d);
      // ธีมกระดาษวางรูปแบบของตัวเองใน print.css บอกแค่ว่ารูปนี้ห่างจากรูปหน้ากี่ใบ
      if (th().print) { e.style.transform = e.style.opacity = ''; e.style.setProperty('--dim', 0); e.style.setProperty('--at', d.toFixed(3)); e.style.setProperty('--away', a.toFixed(3)); e.style.setProperty('--tip', (i * 5 % 7 - 3) * 1.5 + 'deg'); e.style.zIndex = 20 - Math.round(a * 4); e.style.visibility = a > 2.3 ? 'hidden' : ''; return; }
      e.style.transform = `translateX(${(s * Math.min(a, 1) * 60 + s * Math.max(0, a - 1) * 26) * spread}%) translateZ(${-Math.min(a, 3) * 150}px) rotateY(${-s * Math.min(a, 1) * 38 * spread}deg) rotateZ(${s * Math.min(a, 1) * 2.5 * spread}deg)`;
      e.style.opacity = Math.min(1, Math.max(0, 2.3 - a)); e.style.setProperty('--dim', Math.min(.5, a * .34)); e.style.zIndex = 20 - Math.round(a * 4); e.style.visibility = a > 2.3 ? 'hidden' : '';
    });
    const k = mod(Math.round(pos)); if (k !== cur) { cur = k; name(); }
  }
  function name() {
    dots.forEach((e, i) => e.classList.toggle('on', i === cur)); cards.forEach((e, i) => { e.classList.toggle('on', i === cur); $('img', e).alt = words(i); });
    cap.textContent = words(cur); if (!calm) cap.animate([{ opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' }, {}], { duration: 700, easing: 'ease-out' });
    if (view.open) show();
  }
  function show() { big.src = CONFIG.photos[cur]; big.alt = words(cur); $('#bigcap').textContent = words(cur); if (!calm) big.animate([{ opacity: 0, scale: .94 }, {}], { duration: 450, easing: 'ease-out' }); }
  // เคลื่อนแบบหน่วงเข้าหาเป้าหมาย หยุดวาดเองเมื่อถึงที่
  function step() { run = 0; pos += (goal - pos) * (calm ? 1 : .1); spread += (1 - spread) * .06; if (Math.abs(goal - pos) < .001) pos = goal; draw(); if (pos !== goal || spread < .999) go(); }
  function go() { run ||= requestAnimationFrame(step); }
  const move = d => { goal = Math.round(goal) + d; rest = Date.now() + 8000; go(); };
  $$('[data-go]').forEach(b => b.onclick = () => move(+b.dataset.go));
  addEventListener('keydown', e => { if ((view.open || reel.matches(':hover')) && /^Arrow(Left|Right)$/.test(e.key)) move(e.key === 'ArrowRight' ? 1 : -1); });
  function swipe(el, w, tap) {
    el.onpointerdown = e => { if (e.button) return; drag = { x: e.clientX, g: goal, t: Date.now(), m: 0 }; };
    el.onpointermove = e => { if (!drag) return; drag.m = e.clientX - drag.x; if (Math.abs(drag.m) < 6) return; if (!drag.on) { drag.on = 1; try { el.setPointerCapture(e.pointerId); } catch { } } if (el === reel) { goal = drag.g - drag.m / w(); go(); } };
    el.onpointerup = el.onpointercancel = e => {
      if (!drag) return; const { m, g, t } = drag, quick = Date.now() - t < 350; drag = null; rest = Date.now() + 8000;
      if (Math.abs(m) < 6) { if (e.type === 'pointerup') tap(e); return; }
      goal = Math.abs(m) > (quick ? 24 : w() * .5) ? Math.round(g - (Math.abs(m) / w() < 1 ? Math.sign(m) : m / w())) : Math.round(g); go();
    };
  }
  swipe(reel, () => reel.clientWidth * .4, e => {
    const x = e.clientX - reel.getBoundingClientRect().left, w = reel.clientWidth; if (x < w * .2) move(-1); else if (x > w * .8) move(1); else if (window.onPhoto?.(cur)) return; else { view.showModal(); show(); }
  });
  window.gallery = { draw, rebuild(i = 0) { photoCards('src'); cards = $$('figure', reel); n = cards.length; dots = $$('#dots b'); cur = -1; pos = goal = Math.min(i, n - 1); draw(); }, get cur() { return cur; } };
  swipe(big, () => innerWidth * .5, () => { });
  view.onclick = e => { if (e.target === view || e.target.closest('.x')) view.close(); };
  setInterval(() => { if (!calm && vis && !drag && !view.open && !document.hidden && Date.now() > rest) { goal = Math.round(goal) + 1; go(); } }, 4200);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !vis) { rest = Math.max(rest, Date.now() + 2500); go(); } vis = e.isIntersecting; }, { threshold: .3 }).observe(reel);
  onLang.push(() => name()); draw();
}

/* ---------- นับถอยหลัง ---------- */
let due = +new Date(CONFIG.date); const two = n => String(n).padStart(2, '0');
function tick() {
  const s = Math.max(0, Math.floor((due - Date.now()) / 1000));
  for (const [k, v] of [['#d', Math.floor(s / 86400)], ['#h', two(Math.floor(s / 3600) % 24)], ['#m', two(Math.floor(s / 60) % 60)], ['#s', two(s % 60)]]) {
    const e = $(k); if (e.textContent === String(v)) continue; e.textContent = v;
    if (!calm) e.animate([{ transform: 'translateY(-.35em)', opacity: 0 }, {}], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
tick(); setInterval(tick, 1000);
// บล็อกวันงานและชื่อเต็มของธีมกระดาษ คำนวณจากวันจริงกับชื่อจริง ลูกค้าไม่ต้องพิมพ์ซ้ำ
// ป้ายชื่อบนของตกแต่งใช้ชื่อเต็มเสมอ แขกอ่านอักษรย่อแล้วไม่รู้ว่าใคร
const mono = k => T(k).trim();
function cal() {
  const d = new Date(CONFIG.date), f = o => new Intl.DateTimeFormat(lang === 'th' ? 'th-TH-u-nu-latn' : 'en-GB', { timeZone: 'Asia/Bangkok', ...o }), year = f({ year: 'numeric' }).formatToParts(d).find(p => p.type === 'year')?.value;
  const hm = new Intl.DateTimeFormat(lang === 'th' ? 'en-GB' : 'en-US', { timeZone: 'Asia/Bangkok', hour: lang === 'th' ? '2-digit' : 'numeric', minute: '2-digit' }).format(d);
  for (const [k, v] of [['.wk', f({ weekday: 'long' }).format(d)], ['.mo', f({ month: 'long' }).format(d)], ['.dd', f({ day: 'numeric' }).format(d)], ['.yr', year], ['.hr', lang === 'th' ? `เวลา ${hm} น.` : `at ${hm}`]]) $('.cal ' + k).textContent = v;
  $$('.sum .mono').forEach(e => { e.replaceChildren(mono('name1'), document.createElement('i'), mono('name2')); e.style.setProperty('--n', (mono('name1') + mono('name2')).replace(/\p{M}/gu, '').length); }); globalThis.onCal?.(d, f);
}
cal(); onLang.push(cal);

/* ---------- นาฬิกาพก: ฝาเปิดเมื่อเลื่อนถึง เข็มหมุนไปหาเวลาจริง แตะเพื่อเปิดปิด ---------- */
{
  const box = $('#watch'), hands = $('.hands'), locket = $('.locket'), H = { dial: [.5287, .0117, .23565, 0, .33569, .15356, 0, .02339], photo: [.49841, -.01544, .25079, 0, .28461, .56355, 0, -.03088] };
  // วางเข็มและรูปลงบนระนาบเอียงของภาพ 3D ด้วยเมทริกซ์ที่คำนวณจากกล้องตัวเดียวกับที่เรนเดอร์
  const lay = () => { const w = box.clientWidth, h = box.clientHeight, u = 200; [[hands, H.dial], [locket, H.photo]].forEach(([e, m]) => { const [a, b, c, d, f, g, p, q] = m; e.style.transform = `matrix3d(${[a * w / u, d * h / u, 0, p / u, b * w / u, f * h / u, 0, q / u, 0, 0, 1, 0, c * w, g * h, 0, 1].map(v => v.toFixed(7))})`; }); };
  new ResizeObserver(lay).observe(box);
  let open = false, busy = 0, at = 0, whirl = 1;
  function turn(v) {
    if (open === v) return; open = v; const id = ++busy, from = at, to = v ? lid.n - 1 : 0, t0 = performance.now();
    if (!v) box.classList.remove('open'); if (calm) { lid.draw(at = to); box.classList.toggle('open', v); set(); return; }
    const f = t => { if (id !== busy) return; const k = Math.min(1, Math.max(0, (t - t0) / 1150)); lid.draw(at = Math.round(from + (to - from) * k)); if (v && k > .5) box.classList.add('open'); if (k < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f); if (v) { whirl = 0; const w0 = t0 + 500; const g = t => { if (id !== busy) return; const k = Math.min(1, Math.max(0, (t - w0) / 2200)); whirl = 1 - (1 - k) ** 4; set(); if (k < 1) requestAnimationFrame(g); }; requestAnimationFrame(g); }
  }
  function set() {
    const n = new Date(), s = n.getSeconds() + n.getMilliseconds() / 1000, m = n.getMinutes() + s / 60, h = n.getHours() % 12 + m / 60, z = whirl;
    // เข็มวินาทีเดินเป็นจังหวะติ๊กเบา ๆ แบบนาฬิกาไขลาน
    const q = Math.floor(s * 5) / 5; [['#hh', h * 30 - 360 * (1 - z)], ['#mh', m * 6 - 1080 * (1 - z)], ['#sh', q * 6 - 720 * (1 - z)]].forEach(([k, a]) => $(k).setAttribute('transform', `rotate(${a.toFixed(2)})`));
  }
  let vis = false; set(); setInterval(() => { if (vis && open && whirl === 1 && !document.hidden) set(); }, calm ? 1000 : 200);
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(box);
  const once = new IntersectionObserver(([e]) => { if (e.isIntersecting) { once.disconnect(); setTimeout(() => turn(true), calm ? 0 : 500); } }, { threshold: .55 }); once.observe(box);
  box.onclick = () => { once.disconnect(); turn(!open); };
}

/* ---------- ประกายทองและพลุ ---------- */
// วาดเส้นหางตามทิศความเร็ว ใช้ทั้งตอนชนแก้วและฉากขอบคุณ หยุดวาดเองเมื่อประกายหมด
function sparks(cv, { night = false } = {}) {
  const c = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), R = Math.random; let P = [], run = 0, last = 0, w = 0, h = 0;
  const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  new ResizeObserver(size).observe(cv); size();
  const f = t => {
    const q = Math.min(.04, (t - last) / 1000); last = t; c.clearRect(0, 0, w, h); if (night) c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    P = P.filter(p => (p.t += q) < p.l);
    for (const p of P) {
      if (p.t < 0) continue; const drag = Math.exp(-p.k * q); p.vx *= drag; p.vy = p.vy * drag + p.g * q; p.x += p.vx * q; p.y += p.vy * q;
      const a = 1 - p.t / p.l; c.globalAlpha = Math.min(1, a * 1.6) * (p.tw ? .55 + .45 * Math.sin(p.t * 26 + p.tw) : 1);
      if (p.im) { const u = petal.naturalHeight; if (u) { p.a += q * p.va; c.save(); c.translate(p.x + Math.sin(p.t * 1.4 + p.tw) * 14, p.y); c.rotate(p.a); c.scale(1, .45 + .55 * Math.abs(Math.cos(p.a * 1.3))); c.globalAlpha = Math.min(1, a * 3); c.drawImage(petal, p.im % 6 * u, 0, u, u, -p.s / 2, -p.s / 2, p.s, p.s); c.restore(); } continue; }
      c.strokeStyle = p.c; c.lineWidth = p.s * (.4 + .6 * a); c.beginPath(); c.moveTo(p.x - p.vx * .045, p.y - p.vy * .045); c.lineTo(p.x, p.y); c.stroke();
      if (night) { c.globalAlpha *= .22; c.lineWidth *= 4; c.stroke(); } // แสงฟุ้งรอบประกายพลุ
    }
    c.globalAlpha = 1; run = P.length ? requestAnimationFrame(f) : 0; if (!run) c.clearRect(0, 0, w, h);
  };
  const go = () => { if (!run) { last = performance.now(); run = requestAnimationFrame(f); } };
  return {
    burst(x, y, n, v, cols, o = {}) { for (let i = 0; i < n; i++) { const a = R() * 6.283, s = v * (o.ring ? .82 + R() * .22 : R() ** .5); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + (o.up || 0), g: o.g ?? 60, k: o.k ?? 1.7, t: -(o.wait || 0), l: (o.life || 1.6) * (.65 + R() * .5), s: o.s || 1.8, c: cols[Math.floor(R() * cols.length)], tw: R() < .5 ? R() * 6 + .1 : 0 }); } go(); },
    rise(x, y, to, time) { for (let i = 0; i < 9; i++) P.push({ x: x + (R() - .5) * 2, y: y + i * 5, vx: 0, vy: (to - y) / time * 1.35, g: 60, k: .55, t: -i * .012, l: time, s: 2, c: '#ffdf9e' }); go(); },
    petals(n, l = 9) { for (let i = 0; i < n; i++) P.push({ im: 1 + Math.floor(R() * 6), x: R() * w, y: -20, vx: 0, vy: h / l * 1.3, g: 0, k: 0, t: -R() * 7, l, s: 10 + R() * 16, a: R() * 6, va: .6 + R(), tw: R() * 6 }); go(); },
    clear() { P = []; }, get w() { return w; }, get h() { return h; }
  };
}

/* ---------- ชนแก้ว ---------- */
{
  const box = $('#cheers'), sp = sparks($('#spark')); let t = 0;
  function clink() {
    if (calm) return; clearTimeout(t); box.classList.remove('clink'); void box.offsetWidth; box.classList.add('clink');
    // ประกายออกพอดีจังหวะขอบแก้วแตะกัน
    t = setTimeout(() => { sp.burst(sp.w / 2, sp.h * .235, 70, 330, ['#f6c65b', '#e0962f', '#fff0c4', '#d97b86'], { up: -70, g: 260, life: 1.5, s: 2.2 }); sp.burst(sp.w / 2, sp.h * .235, 14, 90, ['#fff6da'], { g: 20, life: .6, s: 4 }); }, 620);
  }
  box.onclick = clink; let done = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !done) { done = true; setTimeout(clink, 500); } else if (!e.isIntersecting) done = false; }, { threshold: .6 }).observe(box);
}

/* ---------- ฉากขอบคุณหลังแขกตอบรับ: พลุ กลีบกุหลาบ และคู่บ่าวสาว ---------- */
/** รูปคู่ในกรอบทรงเดียวกับแกลเลอรีของธีม วาดลงผืนผ้าใบสำหรับฉากขอบคุณ */
function framed(cv) {
  const W = cv.width = 560, night = themeOf(skin) === 'night', H = cv.height = night ? 560 : 800, c = cv.getContext('2d'), st = getComputedStyle(document.documentElement), sh = (st.getPropertyValue('--shape') || st.getPropertyValue('--arch')).trim(), im = poseIm;
  const path = z => { const p = new Path2D(), m = sh.match(/^polygon\((.*)\)$/s), X = x => W / 2 + (x - .5) * (W - z * 2), Y = y => H / 2 + (y - .5) * (H - z * 2); if (m) m[1].split(',').forEach((q, i) => { const [x, y] = q.trim().split(/\s+/).map(v => parseFloat(v) / 100); p[i ? 'lineTo' : 'moveTo'](X(x), Y(y)); }); else if (night || sh) p.ellipse(W / 2, H / 2, W / 2 - z, H / 2 - z, 0, 0, 7); else p.roundRect(z, z, W - z * 2, H - z * 2, [W / 2 - z, W / 2 - z, 10, 10]); p.closePath(); return p; };
  const g = c.createLinearGradient(0, 0, W, H); [[0, '#fff3cf'], [.42, '#d9a75a'], [.6, '#f8dfa6'], [1, '#bd8638']].forEach(v => g.addColorStop(...v)); c.fillStyle = g; c.fill(path(2)); if (!im.naturalWidth) return;
  c.clip(path(24)); const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; c.drawImage(im, (W - w) / 2, (H - h) * .3, w, h);
}
const thanks = (() => {
  const dlg = $('#thanks'), kiss = $('#kiss'); let sky, timer, yes = true, how = '', who = '';
  let party = null; // ฉากเดียวกันใช้ฉลองตอนเจ้าของการ์ดสร้างลิงก์เสร็จ
  const fill = () => { if (party) { $('#th1').textContent = party[0]; $('#th2').textContent = party[1]; $('#th3').textContent = party[2]; return; } $('#th1').textContent = who; $('#th2').replaceChildren(...T(yes ? 'seeYou' : 'missYou').split('\n').flatMap((l, i) => i ? [document.createElement('br'), l] : [l])); $('#th3').textContent = yes || how !== 'sentLine' ? T(how) : ''; };
  const sets = [['#ffd98a', '#fff3cf', '#f0a63c'], ['#ff9fae', '#ffd9df', '#ffcf8f'], ['#ffc38f', '#fff0dc', '#ef7d6a'], ['#d9b8ff', '#ffe9f3', '#ffd98a']];
  function shot(i = 0) {
    const R = Math.random, x = sky.w * (.5 + (R() - .5) * Math.min(.8, 620 / sky.w)), y = sky.h * (.08 + R() * .26), v = Math.min(sky.w, 520) * (.62 + R() * .4), c = sets[(i + Math.floor(R() * 2)) % 4];
    sky.rise(x, sky.h * .7, y, .85); sky.burst(x, y, 120, v * 1.15, c, { wait: .8, life: 2.3, k: 1.9, g: 55, ring: i % 2, s: 2 }); sky.burst(x, y, 40, v * .5, ['#fff6dd', c[0]], { wait: .8, life: 1.5, k: 1.9, g: 45 });
  }
  dlg.addEventListener('close', () => { clearInterval(timer); sky?.clear(); Theme.end(); });
  $('#thx').onclick = () => dlg.close(); onLang.push(() => who && fill());
  return (name, go, by, own = null) => {
    party = own; dlg.classList.toggle('mine', !!own); who = (T('dearYou') + name.replace(/^คุณ\s*/, lang === 'th' ? '' : '$&')).slice(0, 60); yes = go; how = by; fill(); dlg.classList.toggle('bye', !yes); if (!dlg.open) dlg.showModal();
    if (th().print) { const im = $('#lead'), W = kiss.width = 600, H = kiss.height = 760, k = Math.max(W / im.naturalWidth, H / im.naturalHeight) || 0; if (k) kiss.getContext('2d').drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) * .2, im.naturalWidth * k, im.naturalHeight * k); }
    kiss.classList.toggle('art', drawn()); if (drawn()) { const { naturalWidth: w, naturalHeight: h } = duoIm; if (w) { kiss.width = w; kiss.height = h; kiss.getContext('2d').drawImage(duoIm, 0, 0); } } else if (posed()) framed(kiss);
    const f0 = th().couple.loop ? 0 : couple.n - 1; if (couple.doll) { kiss.width = couple.doll.w; kiss.height = couple.doll.h; Doll.draw(couple.doll.theme, couple.doll.o, f0, kiss); }
    const im = couple.im, { n, cols } = couple, w = couple.doll || th().print || posed() ? 0 : im.naturalWidth / cols, h = im.naturalHeight / Math.ceil(n / cols), f = f0; if (w) { kiss.width = w; kiss.height = h; kiss.getContext('2d').drawImage(im, f % cols * w, Math.floor(f / cols) * h, w, h, 0, 0, w, h); }
    if (!own && Theme.thanks(dlg, who, yes)) { clearInterval(timer); return; }
    if (calm) return; sky ||= sparks($('#sky'), { night: true }); sky.petals(yes ? 34 : 26, 9); clearInterval(timer);
    if (yes) { let i = 0; shot(0); setTimeout(() => dlg.open && shot(1), 450); timer = setInterval(() => { if (document.hidden) return; shot(++i); if (i % 5 === 0) sky.petals(16, 9); if (i > 40) clearInterval(timer); }, 1150); }
  };
})();

/* ---------- เพลง: สังเคราะห์ Canon in D (Pachelbel, สาธารณสมบัติ) ---------- */
const Music = (() => {
  let ac, out, el, on = true, next = 0, bar = 0, begun = false, held = false;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const chord = [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [42, 49, 54, 57], [43, 50, 55, 59], [38, 45, 50, 54], [43, 50, 55, 59], [45, 52, 57, 61]];
  const tune = [[78, 81], [76, 73], [74, 78], [73, 69], [71, 74], [69, 66], [71, 74], [73, 76]];
  function note(m, t, len, v) {
    for (const [k, g] of [[1, 1], [2, .28], [4, .07]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = hz(m) * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len / k ** .5); o.connect(a).connect(out); o.start(t); o.stop(t + len); }
  }
  function plan() {
    while (next < ac.currentTime + 3) {
      const c = chord[bar % 8], b = .36; [0, 2, 1, 3, 2, 3].forEach((n, i) => note(c[n] + 12, next + i * b, 2, .075));
      note(c[0], next, 2.6, .1); if (bar > 7) tune[bar % 8].forEach((n, i) => note(n, next + i * b * 3, 2.4, .085));
      next += b * 6; bar++;
    }
  }
  function start() {
    if (begun) return; begun = true; make(); if (Song.own) { hold(true); Song.sound(true, true); } // คู่ที่ใส่เพลงเอง การ์ดทั้งใบมีเพลงเดียว ไม่มีดนตรีของธีมมาซ้อน
  }
  function make() {
    if (CONFIG.music) { el = new Audio(CONFIG.music); el.loop = true; el.play().catch(() => set(false)); return; }
    try {
      ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); const d = ac.createDelay(1), f = ac.createGain(); d.delayTime.value = .34; f.gain.value = .3;
      out.connect(ac.destination); out.connect(d); d.connect(f).connect(d); f.connect(ac.destination); next = ac.currentTime + .3; plan(); setInterval(() => ac.state === 'running' && plan(), 800);
    } catch { set(false); }
  }
  // held = เพลงของคู่บ่าวสาวกำลังเล่นแทน กล่องดนตรีต้องเงียบ และปุ่มเสียงต้องคุมเพลงนั้น
  const apply = p => held ? Song.sound(p) : box(p), show = v => { on = v; $('#sound').setAttribute('aria-pressed', v); label(); };
  function hold(v) { held = v; box(!v && on && !document.hidden); }
  function box(p) { if (el) p ? el.play().catch(() => {}) : el.pause(); else if (ac) p ? ac.resume() : ac.suspend(); }
  function set(v) { show(v); apply(v); }
  const label = () => $('#sound').setAttribute('aria-label', T(on ? 'mute' : 'play'));
  onLang.push(label); label();
  document.addEventListener('visibilitychange', () => apply(on && !document.hidden));
  $('#sound').onclick = () => { if (!on) Song.quiet(); set(!on); };
  // เสียงกรุ๊งกริ๊งตอนแตะของในการ์ด ดังเฉพาะเมื่อแขกเปิดเสียงอยู่
  function ping(L) { if (!on) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); if (!out) { out = ac.createGain(); out.connect(ac.destination); } L.forEach((m, i) => note(m, ac.currentTime + .02 + i * .09, 1.6, .07)); } catch { } }
  return { start, ping, hold, show, set, get on() { return on; } };
})();

/* ---------- เพลงของเรา: แผ่นเสียงที่กดเล่นได้ ----------
   ไฟล์ที่อัปโหลดเล่นด้วยปุ่มของเราเอง ส่วน SoundCloud และ Spotify ต้องใช้แถบเล่นของเขาตามเงื่อนไข
   YouTube ห้ามซ่อนวิดีโอหรือวางอะไรทับ วิดีโอจึงขึ้นแทนรูปบนปก ไม่เล็กกว่า 200x200 และไม่เล่นตอนแขกมองไม่เห็น
   เริ่มเมื่อแขกกดเท่านั้น เพลงขึ้นแล้วดนตรีของธีมหยุดให้ */
const Song = (() => {
  const box = $('.song'), tv = $('.tv', box), name = $('.songn', box); let a = null, api, near = false, now = '', at = 0, ui = {};
  const FRAME = { sc: s => `https://w.soundcloud.com/player/?url=${encodeURIComponent('https://soundcloud.com/' + s.id)}&visual=false&hide_related=true&show_comments=false&show_teaser=false&show_reposts=false`, sp: s => `https://open.spotify.com/embed/${s.id}` };
  const mk = (tag, o, ...k) => { const e = Object.assign(document.createElement(tag), o); e.append(...k); return e; }, clock = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  // เส้นคลื่นเป็นลวดลายประจำเพลง (คำนวณจากรหัสไฟล์) ไม่ได้วัดจากเสียงจริง บอกแค่ว่าเล่นถึงไหน
  const wave = id => { let h = 7, x = ''; for (let k = 0; k < 44; k++) { h = (h * 31 + id.charCodeAt(k % id.length) + k) % 997; const y = 5 + (.35 + .65 * Math.sin(Math.PI * (k + .5) / 44)) * (6 + h % 26); x += `M${k * 5 + 2.5} ${(36 - y) / 2}v${y}`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 36' preserveAspectRatio='none'><path d='${x}' stroke='#000' stroke-width='2.600' stroke-linecap='round'/></svg>`)}")`; };
  const album = $('.s-album', box), art = () => { const P = CONFIG.photos || []; [['.s-cover b', P[0]], ['.s-wax b', P[1] || P[0]]].forEach(([q, p]) => { $(q, album).style.backgroundImage = p ? `url("${p}")` : ''; }); };
  const words = () => { if (ui.go) { ui.go.setAttribute('aria-label', T(a && !a.paused ? 'songStop' : 'songPlay')); ui.bar.setAttribute('aria-label', T('songSeek')); } };
  function tick() { if (!a) return; const d = a.duration, ok = isFinite(d) && d > 0; ui.bar.disabled = !ok; ui.bar.value = ok ? a.currentTime / d * 1000 : 0; ui.bar.parentNode?.style.setProperty('--p', ui.bar.value / 10 + '%'); ui.t.textContent = clock(a.currentTime || at); ui.d.textContent = ok ? clock(d) : '–:––'; }
  // เล่นไม่ได้ก็กลับไปใช้ดนตรีของธีม แขกไม่เจอการ์ดเงียบ
  function sound(p, soft) { if (!a) return; if (p && a instanceof Tube && !here) return Music.hold(false); if (p) a.play().catch(e => { if (e.name !== 'AbortError') { Music.hold(false); if (!soft) toast.bad(T('songBad')); } }); else a.pause(); }
  const load = () => api ||= new Promise((ok, no) => { if (window.YT?.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; no(); }; document.head.append(s); });
  // หน้าตาเหมือน Audio ทุกอย่าง ปุ่ม เส้นคลื่น และปุ่มเสียงจึงใช้โค้ดชุดเดียวกันกับไฟล์ที่อัปโหลด
  class Tube extends EventTarget {
    constructor(s) {
      super(); this.paused = true; this.ended = false; const say = k => this.dispatchEvent(new Event(k)), bad = () => { if (a === this) lost(s); };
      load().then(() => {
        if (a !== this) return; const spot = mk('div', {}); $('.s-cover', album).append(spot);
        this.y = new YT.Player(spot, { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: s.id, playerVars: { playsinline: 1, controls: 0, rel: 0, fs: 0, start: s.at || 0 }, events: { onError: bad, onReady: () => { this.ok = true; say('timeupdate'); if (this.want) this.play(); },
          onStateChange: ({ data: n }) => { if (n === 1) { this.paused = this.ended = false; clearInterval(this.i); this.i = setInterval(() => say('timeupdate'), 250); say('play'); } else if (n === 2 || n === 0) { clearInterval(this.i); this.paused = true; this.ended = n === 0; say('pause'); if (n === 0) say('ended'); } } } });
      }, bad);
    }
    get currentTime() { return this.ok && this.y.getCurrentTime?.() || 0; } set currentTime(n) { if (this.ok) this.y.seekTo(n, true); }
    get duration() { return this.ok && this.y.getDuration?.() || NaN; }
    // บางเครื่องไม่ยอมให้เริ่มจากปุ่มนอกวิดีโอ ต้องบอกให้แตะที่วิดีโอ ไม่ปล่อยให้กดแล้วเงียบ
    async play() { if (!this.ok) { this.want = true; return; } this.want = false; this.y.playVideo(); clearTimeout(this.t); this.t = setTimeout(() => { if (a === this && this.paused && this.y.getPlayerState?.() !== 3) toast(T('songTap')); }, 2500); }
    pause() { this.want = false; clearTimeout(this.t); if (this.ok) this.y.pauseVideo(); }
    removeAttribute() { clearInterval(this.i); clearTimeout(this.t); try { this.y?.destroy(); } catch { } $$('.s-cover iframe,.s-cover div', album).forEach(e => e.remove()); }
  }
  // เจ้าของปิดไม่ให้เล่น หรือเน็ตบล็อก: กลับเป็นรูปคู่ แล้วให้ไปฟังที่ YouTube
  function lost(s) { const k = now; clear(); now = k; box.classList.remove('s-yt'); tv.className = 'tv'; tv.replaceChildren(mk('a', { className: 's-go', href: `https://www.youtube.com/watch?v=${s.id}${s.at ? `&t=${s.at}` : ''}`, target: '_blank', rel: 'noopener', textContent: T('songGo') })); if (document.querySelector('.editing:not(.preview)')) toast.bad('คลิปนี้เล่นบนการ์ดไม่ได้ เลือกคลิปอื่นของเพลงเดียวกัน'); }
  function file(s) {
    if (s.k === 'yt') a = new Tube(s); else { a = new Audio(); a.preload = 'none'; a.src = Draft.base + s.id; } at = s.at || 0; const me = a; let fresh = true;
    const go = mk('button', { type: 'button', className: 's-pp', onclick: () => sound(a.paused) }), bar = mk('input', { type: 'range', min: 0, max: 1000, value: 0, disabled: true, oninput: () => { if (isFinite(a.duration)) { a.currentTime = bar.value / 1000 * a.duration; tick(); } } });
    go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="s-p1" d="M8 5.2v13.6L19 12z"/><path class="s-p2" d="M7 5h3.600v14H7zM13.400 5H17v14h-3.600z"/></svg>';
    const line = mk('div', { className: 's-wave' }, mk('i', {}), bar); line.style.setProperty('--w8', wave(s.id));
    ui = { go, bar, t: mk('span', {}), d: mk('span', {}) }; tv.className = 'tv s-up'; tv.replaceChildren(go, line, ui.t, ui.d); album.onclick = () => sound(a.paused); words(); tick();
    const on = (k, f) => me.addEventListener(k, () => a === me && f());
    on('loadedmetadata', () => { if (fresh && at && at < me.duration) me.currentTime = at; fresh = false; tick(); }); on('timeupdate', tick);
    on('play', () => { box.classList.add('s-on'); Music.hold(true); Music.show(true); words(); one(); });
    on('pause', () => { box.classList.remove('s-on'); words(); if (!me.ended && !document.hidden) Music.show(false); });
    on('ended', () => { me.currentTime = at; tick(); if (!Music.on || document.hidden) return; sound(true); }); // วนจากท่อนเดิม เหมือนดนตรีของธีม
    if (near) a.preload = 'metadata';
  }
  // เห็นเครื่องเล่นอยู่แล้วไม่ต้องมีปุ่มเสียงอีกปุ่ม เลื่อนพ้นไปค่อยกลับมาให้หยุดเพลงได้
  let here = false; const own = () => !!a && !(a instanceof Tube), one = () => document.body.classList.toggle('song-here', here && !box.hidden && (own() || box.classList.contains('s-on')));
  // เปิดดนตรีของธีมกลับมา แถบของ SoundCloud หรือ Spotify ต้องหยุดก่อน สั่งหยุดตรงๆ ไม่ได้ จึงโหลดใหม่
  function quiet() { if (!a && box.classList.contains('s-on')) { clear(); put(); one(); } }
  function clear() { if (a) { const o = a; a = null; o.pause(); o.removeAttribute('src'); Music.hold(false); } ui = {}; now = ''; album.onclick = null; box.classList.remove('s-on'); tv.replaceChildren(); }
  function put() {
    const s = CONFIG.song; if (!s || box.hidden) return; art(); const key = [s.k, s.id, s.at || 0].join(); if (key === now) { words(); return; }
    box.classList.toggle('s-yt', s.k === 'yt'); if (s.k === 'up') { clear(); now = key; return file(s); }
    if (!near) return; clear(); now = key; if (s.k === 'yt') return file(s); const f = mk('iframe', { title: s.title || T('songTitle'), allow: 'autoplay; encrypted-media', src: FRAME[s.k](s) }); tv.className = 'tv ' + s.k; tv.replaceChildren(f);
  }
  function draw(home) { const s = CONFIG.song; box.hidden = !s || !home; if (home && box.parentElement !== home) home.append(box); document.documentElement.classList.toggle('has-song', !box.hidden); if (box.hidden) { clear(); return one(); } name.replaceChildren(...[s.title && mk('b', { textContent: s.title }), s.by && mk('small', { textContent: s.by })].filter(Boolean)); name.hidden = !['up', 'yt'].includes(s.k) || !name.childNodes.length; put(); one(); }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; if (a) a.preload = 'metadata'; put(); } }, { rootMargin: '400px 0px' }).observe(box);
  // แตะเล่นในแถบของ SoundCloud หรือ Spotify หน้าเว็บไม่ได้รับการแตะ รู้ได้จากโฟกัสที่ย้ายเข้าไป
  addEventListener('blur', () => setTimeout(() => { if (!a && tv.contains(document.activeElement)) { Music.set(false); box.classList.add('s-on'); one(); } }));
  new IntersectionObserver(([e]) => box.classList.toggle('s-seen', e.isIntersecting), { threshold: .25 }).observe(album);
  new IntersectionObserver(([e]) => { here = e.isIntersecting; one(); }, { threshold: .4 }).observe(box);
  onLang.push(words); return { draw, sound, quiet, get own() { return own(); } };
})();


/* ---------- RSVP: ส่งเข้าระบบเมื่อมีเซิร์ฟเวอร์ ถ้าไม่มีหรือส่งไม่ได้ ใช้ LINE หรือคัดลอกแทน ---------- */
{
  const dlg = $('#dlg'), form = $('#form');
  const text = () => [`${T('msgTitle')}: ${T('name1')} & ${T('name2')}`, `${T('msgName')}: ${$('#f-name').value.trim()}`, T(form.go.value), $('#f-yes').checked && `${T('msgGuests')}: ${$('#f-n').value}`, $('#f-note').value.trim() && `${T('msgNote')}: ${$('#f-note').value.trim()}`].filter(Boolean).join('\n');
  const sync = () => { $('#line').href = 'https://line.me/R/msg/text/?' + encodeURIComponent(text()); $('#f-n').disabled = $('#f-no').checked; };
  const ids = ['f-name', 'f-yes', 'f-no', 'f-n', 'f-note'], val = e => e.type === 'radio' ? 'checked' : 'value';
  // จำคำตอบที่ส่งสำเร็จไว้ในเครื่อง แขกกลับมาเปิดอีกครั้งจะได้รู้ว่าตอบแล้ว ไม่ต้องลังเลว่าส่งถึงหรือยัง
  const doneKey = 'rsvp-done-' + CARD.id, said = document.createElement('p'); said.id = 'said'; $('#rsvp').after(said); let done = null; try { if (CARD.mode === 'guest') done = JSON.parse(localStorage[doneKey] || 'null'); } catch { }
  const tell = () => { said.hidden = !done; if (done) said.textContent = T(done['f-yes'] ? 'saidYes' : 'saidNo').replace('{n}', done['f-n'] || 1); }; tell(); onLang.push(tell);
  try { const d = JSON.parse(sessionStorage.rsvp || 'null') || done || {}; ids.forEach(i => i in d && ($('#' + i)[val($('#' + i))] = d[i])); } catch { }
  form.oninput = () => { sync(); try { sessionStorage.rsvp = JSON.stringify(Object.fromEntries(ids.map(i => [i, $('#' + i)[val($('#' + i))]]))); } catch { } };
  form.onsubmit = e => e.preventDefault(); sync(); onLang.push(sync);
  // รหัสประจำเครื่องของแขก ส่งซ้ำจึงเป็นการแก้คำตอบเดิม ไม่ใช่เพิ่มคน
  const direct = $('#send'), other = on => { $('#line').hidden = $('#copy').hidden = !on; };
  const mine = () => { const n = 'rsvp-' + CARD.id; let k; try { k = localStorage[n]; } catch { } if (!k) { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; k = [...b].map(x => x.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-'); try { localStorage[n] = k; } catch { } } return k; };
  if (CARD.api || CARD.mode === 'demo') { direct.hidden = false; other(false); }
  direct.onclick = async () => {
    if (!$('#f-name').value.trim()) $('#f-name').value = ''; if (!form.reportValidity()) return;
    if (CARD.mode !== 'guest') { reply('sentTry'); return; } // เจ้าของการ์ดกำลังดูตัวอย่าง
    direct.disabled = true; const t = toast.wait(T('sending'));
    try {
      const go = $('#f-yes').checked, r = await fetch(`${CARD.api}/api/public/${CARD.slug}/rsvp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: mine(), name: $('#f-name').value.trim(), going: go, guests: go ? +$('#f-n').value : 1, note: $('#f-note').value.trim() }) });
      if (!r.ok) throw 0; done = Object.fromEntries(ids.map(i => [i, $('#' + i)[val($('#' + i))]])); try { localStorage[doneKey] = JSON.stringify(done); } catch { } tell(); t.close(); reply('sentApi');
    } catch { t.bad(T('sendFail')); other(true); } finally { direct.disabled = false; }
  };
  $('#rsvp').onclick = () => { if (CONFIG.rsvpUrl) location.href = CONFIG.rsvpUrl; else dlg.showModal(); };
  $('#close').onclick = () => dlg.close(); 
  // ห้ามคืนค่า false จาก onclick ไม่งั้นเบราว์เซอร์ยกเลิกการกดปุ่มและลิงก์ทั้งฟอร์ม
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  const reply = by => { dlg.close(); thanks($('#f-name').value.trim(), form.go.value === 'yes', by); };
  // LINE เปิดในแท็บใหม่ จึงเตรียมฉากขอบคุณไว้รอตอนแขกกลับมาที่การ์ด
  $('#line').onclick = e => { if (!form.reportValidity()) { e.preventDefault(); return; } setTimeout(() => { if (!document.hidden) reply('sentLine'); else document.addEventListener('visibilitychange', () => reply('sentLine'), { once: true }); }, 900); };
  $('#copy').onclick = async () => { if (!form.reportValidity()) return; try { await navigator.clipboard.writeText(text()); toast.ok(T('copied')); reply('sentCopy'); } catch { toast.bad(T('copyFail')); } };
}

/* ---------- ใส่ฉบับร่างใหม่ทั้งใบโดยไม่โหลดหน้าใหม่ (หน้าแก้การ์ดเรียกใช้) ---------- */
const SECTIONS = ['gallery', 'count', 'place', 'plan', 'dress', 'menu', 'gift', 'rsvp'];
async function setSkin(id) {
  if (id === skin) return; const from = themeOf(skin); skin = id; document.documentElement.dataset.skin = id; const moved = from !== themeOf(id);
  if (moved) { clearInterval(beat); document.documentElement.dataset.theme = themeOf(id); document.documentElement.toggleAttribute('data-print', !!th().print); Object.assign(couple, th().couple); }
  const swap = (im, src) => { const u = asset(src); return im.getAttribute('src') === u ? 0 : load(im, u); };
  await Promise.all([...new Set([...$$('[data-src]').filter(mine_), $('.still', env)])].filter(e => /^assets\/[\w/-]+\.webp$/.test(e.dataset.src) && !/photo-/.test(e.dataset.src)).map(e => swap(e, e.dataset.src)).concat(swap(petal, 'assets/petals.webp'), ...(th().print ? leads().map(([im, u]) => swap(im, u)) : posed() ? [] : [swap(dance.im, dance.src), swap(dye.mask, 'assets/dance-mask.webp')]), dressDolls(), lidOn() ? swap(lid.im, lid.src) : 0));
  if (id === skin && moved) { Theme.enter(themeOf(id)); say(); dispatchEvent(new Event('resize')); if (started) { couple.draw(couple.n - 1); if (th().couple.loop) live(); } }
  if (id === skin) { if (moved) gallery.draw(); if (started && !calm) breeze(); windOn?.(); reel_().forEach((im, i) => swap(im, `assets/open-${i}.webp?v=2`)); }
}
/* ---------- แผนที่จริงในการ์ด ----------
   โหลดเมื่อเลื่อนใกล้ถึงและเฉพาะธีมที่แสดง หน้าแรกจึงไม่ช้าลง
   สร้าง iframe ใหม่แทนการเปลี่ยน src เพราะการเปลี่ยน src ทำให้ปุ่มย้อนกลับของแขกค้างอยู่ในแผนที่ */
const gmap = (() => {
  const box = $('.gmap'); let near = false, now = '', wait;
  const put = () => {
    if (!near || !box.offsetParent) return;
    const u = `https://www.google.com/maps?q=${encodeURIComponent(mapQ())}&z=15&hl=${lang}&output=embed`; if (u === now) return; now = u;
    const f = document.createElement('iframe'); f.title = lang === 'th' ? 'แผนที่สถานที่จัดงาน' : 'Map of the venue'; f.allowFullscreen = true; f.src = u; box.replaceChildren(f);
  };
  const draw = () => { $('#map').href = mapHref(); clearTimeout(wait); wait = setTimeout(put, 600); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; put(); } }, { rootMargin: '700px 0px' }).observe(box); onLang.push(draw); return { draw };
})();
function layout() {
  const box = $('.content'), L = CONFIG.order || SECTIONS;
  // ย้ายที่เฉพาะเมื่อลำดับเปลี่ยนจริง กรอบวิดีโอและแผนที่ที่ถูกย้ายจะโหลดใหม่และเพลงหยุด
  const now = [...box.children].filter(e => e.tagName === 'SECTION'), same = L.every((k, i) => now[i]?.classList.contains(k));
  L.forEach(k => { const e = box.querySelector('section.' + k); if (!same) box.append(e); e.hidden = (CONFIG.hidden || []).includes(k); });
  Song.draw(L.map(k => box.querySelector('section.' + k)).find(e => !e.hidden));
}
function applyDraft() {
  const put = (to, from) => { for (const k in to) if (!(k in from)) delete to[k]; Object.assign(to, structuredClone(from)); };
  const old = JSON.stringify(CONFIG.photos); put(CONFIG, BASE.config); put(TEXT.th, BASE.text.th); put(TEXT.en, BASE.text.en); Draft.merge(CONFIG, TEXT);
  document.documentElement.dataset.font = CONFIG.font || 'hand';
  Acts.fit(); due = +new Date(CONFIG.date); tick(); gmap.draw();
  planList('rv in');
  $('#qr').src = CONFIG.giftQr; $('#qr-sample').hidden = !CONFIG.giftQr.startsWith('assets/qr-sample'); $('.locket img').src = CONFIG.watchPhoto; { const im = hall(), u = asset(im.dataset.src); if (im.getAttribute('src') !== u) im.src = u; }
  if (JSON.stringify(CONFIG.photos) !== old) { gallery.rebuild(gallery.cur); } for (const [im, u] of leads()) if (im.getAttribute('src') !== asset(u)) im.src = asset(u);
  cal();
  if (CONFIG.dress) dye.recolor(CONFIG.dress); layout(); say(); return (CONFIG.skin || 'rose') === skin ? dressDolls() : setSkin(CONFIG.skin || 'rose');
}
document.documentElement.dataset.font = CONFIG.font || 'hand'; if (CONFIG.dress) dye.recolor(CONFIG.dress); layout();
Theme.enter(themeOf(skin)); onLang.push(Theme.words); Theme.words(); isReady.then(Theme.words);
