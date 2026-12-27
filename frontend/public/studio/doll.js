/* ตุ๊กตาคู่บ่าวสาวที่แต่งได้: ทรงผม สีผม สีผิว สีชุด
   ภาพเรนเดอร์แยกเป็นชั้น (ตัวผ้าสีกลาง, แผนที่ผิว/ผ้า, ผมทีละทรง) แล้วระบายสีในเครื่องแขก
   จึงได้ทุกส่วนผสมโดยไม่ต้องเรนเดอร์ทีละแบบ และแขกโหลดเฉพาะทรงที่คู่นั้นเลือก */
window.Doll = (() => {
  const SETS = {
    rose: { n: 51, cols: 8, w: 400, h: 480, face: 40, spin: [12, 50], g: '#2e292a', f: '#ffffff' },
    lotus: { n: 40, cols: 8, w: 400, h: 480, face: 39, spin: [0, 39], lift: 1.3, touch: false, g: '#c2436d', f: '#f39ab0' },
    night: { n: 12, cols: 6, w: 560, h: 560, face: 6, spin: [0, 11], g: '#1b2342', f: '#f3f3fc' },
    // ท่าเดียวกับธีมกุหลาบแต่คนละชุด จึงใช้ภาพแยกชั้นร่วมกันผ่าน art
    sky: { n: 51, cols: 8, w: 400, h: 480, face: 40, spin: [12, 50], g: '#b9cbe6', f: '#ffffff', art: 'rose' },
    villa: { n: 12, cols: 6, w: 520, h: 520, face: 0, spin: [0, 11], g: '#77785a', f: '#fff4ee' },
    palace: { n: 12, cols: 6, w: 520, h: 520, face: 6, spin: [0, 11], g: '#6b2a34', f: '#fff3ea' },
    vine: { n: 12, cols: 6, w: 520, h: 520, face: 0, spin: [0, 11], g: '#2b2320', f: '#fff6ea' },
    coast: { n: 12, cols: 6, w: 520, h: 520, face: 0, spin: [0, 11], g: '#e9e2d2', f: '#ffffff' },
    forest: { n: 12, cols: 6, w: 520, h: 520, face: 0, spin: [0, 11], g: '#4f6650', f: '#fdfdf4' },
    fair: { n: 12, cols: 6, w: 560, h: 560, face: 0, spin: [0, 11], g: '#2b2768', f: '#fff6e6' },
    space: { n: 12, cols: 6, w: 560, h: 560, face: 0, spin: [0, 11], g: '#eef0fa', f: '#fff4f0', cap: true },
    zoo: { n: 12, cols: 6, w: 560, h: 560, face: 0, spin: [0, 11], g: '#cdb08a', f: '#fffaf0' }
  };
  const HAIR = { g: ['slick', 'side', 'messy', 'curly'], f: ['bun', 'long', 'pony', 'bob'] };
  const BASE = { g: { hair: 'slick', tint: '#2a211e', skin: '#f1c9b2' }, f: { hair: 'bun', tint: '#4a2c22', skin: '#f1c9b2' } };
  const REF = [241, 201, 178]; // สีผิวเฉลี่ยในภาพเรนเดอร์ สีที่เลือกหารด้วยค่านี้จึงได้ตัวคูณ
  const art = (theme) => SETS[theme].art || theme;
  const url = (theme, n) => `/studio/assets/dolls/${art(theme)}/${n}.webp`;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const pics = new Map();
  // โหลดไม่สำเร็จต้องลองใหม่ได้ จึงจำไว้เฉพาะภาพที่มาครบ
  async function fetchPic(im, u) {
    for (let i = 0; i < 3; i++) {
      try {
        await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = i ? `${u}?r=${i}` : u; });
        await im.decode?.().catch(() => {}); return im;
      } catch { await new Promise((r) => setTimeout(r, 500 * (i + 1))); }
    }
    pics.delete(u); throw new Error('doll');
  }
  function pic(u) {
    if (!pics.has(u)) { const im = new Image(); pics.set(u, im); im.ready = fetchPic(im, u); }
    return pics.get(u).ready;
  }
  const has = (u) => { const im = pics.get(u); return im?.complete && im.naturalWidth ? im : null; };
  const full = (theme, o) => { const r = {}; for (const k of ['g', 'f']) r[k] = { ...BASE[k], cloth: SETS[theme][k], ...o?.[k] }; return r; };
  const names = (theme, o) => {
    const r = full(theme, o); const at = (k) => k + Math.max(0, HAIR[k].indexOf(r[k].hair));
    return ['b', 'm', at('g'), at('f'), ...(DOLL_MAP[art(theme)].j && (SETS[theme].cap || r.f.hair === 'bun') ? ['j'] : [])]; // j = พวงมะลิรอบมวย หรือหมวกแก้วของชุดอวกาศ (cap) ที่ครอบผมทุกทรง
  };
  const load = (theme, o) => Promise.all(names(theme, o).map((n) => pic(url(theme, n))));

  const canv = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e.getContext('2d', { willReadFrequently: true }); };
  const work = {};
  /** วาดเฟรม i ลงผืนผ้าใบ into คืน false ถ้าภาพยังมาไม่ครบ */
  function draw(theme, o, i, into) {
    const { w, h, cols, n, lift = 1.05, touch = true } = SETS[theme]; const N = names(theme, o); const L = N.map((x) => has(url(theme, x))); if (L.some((x) => !x)) return false;
    i = Math.max(0, Math.min(n - 1, i)); const r = full(theme, o); const W = work[theme] ||= [canv(w, h), canv(w, h), canv(w, h)]; const [a, m, x] = W;
    const X = i % cols; const Y = Math.floor(i / cols); const k = into.width / w; const c = into.getContext('2d');
    a.clearRect(0, 0, w, h); a.drawImage(L[0], X * w, Y * h, w, h, 0, 0, w, h); m.drawImage(L[1], X * w / 2, Y * h / 2, w / 2, h / 2, 0, 0, w, h);
    const A = a.getImageData(0, 0, w, h); const P = A.data; const M = m.getImageData(0, 0, w, h).data;
    const skin = [r.f, r.g].map((q) => rgb(q.skin).map((v, j) => v / REF[j])); const cloth = [r.f, r.g].map((q) => rgb(q.cloth));
    for (let p = 0; p < P.length; p += 4) {
      const R = M[p]; const G = M[p + 1]; const B = M[p + 2]; if (P[p + 3] < 3 || (R < 10 && G < 10 && B < 10)) continue;
      // แดง = ผิวเจ้าสาว, แดง+เขียว = ผิวเจ้าบ่าว, เขียว = ผ้าเจ้าบ่าว, น้ำเงิน = ผ้าเจ้าสาว
      let gs = Math.min(R, G) / 255; let bs = R / 255 - gs; let gc = G / 255 - gs; const bc = B / 255; let rest = Math.max(0, 1 - gs - bs - gc - bc);
      // แขนเจ้าสาวทาบสูท: แดงครึ่งเขียวครึ่งคือรอยต่อของสองคน ไม่ใช่ผิวเจ้าบ่าว (ชุดไทยไม่ทาบกัน และเสื้อเจ้าบ่าวไม่ย้อม)
      const mix = touch ? Math.min(gs, rest) : 0; gs -= mix; rest -= mix; bs += mix; gc += mix; const cl = gc + bc;
      const y = ((P[p] + P[p + 1] + P[p + 2]) / 765) ** 1.35 * lift; const sheen = y * y * 14; // ผ้าเข้มยังเห็นรอยพับจากแสงเหลือบ
      for (let q = 0; q < 3; q++) { const v = P[p + q]; const C = cloth[0][q] * bc + cloth[1][q] * gc; P[p + q] = v * (rest + skin[0][q] * bs + skin[1][q] * gs) + C * y + sheen * (cl - C / 255); }
    }
    a.putImageData(A, 0, 0); c.clearRect(0, 0, into.width, into.height); c.drawImage(a.canvas, 0, 0, into.width, into.height);
    ['g', 'f'].forEach((who, j) => {
      const [cw, ch, at] = DOLL_MAP[art(theme)][N[2 + j]]; const T = rgb(r[who].tint);
      x.clearRect(0, 0, w, h); x.drawImage(L[2 + j], X * cw, Y * ch, cw, ch, 0, 0, cw, ch); const D = x.getImageData(0, 0, cw, ch); const H = D.data;
      for (let p = 0; p < H.length; p += 4) {
        if (!H[p + 3]) continue; const l = H[p] / 255; const hi = Math.max(0, l - .55) * 110;
        for (let q = 0; q < 3; q++) H[p + q] = T[q] * (.3 + 1.15 * l) + hi * (.45 + T[q] / 400);
      }
      x.putImageData(D, 0, 0); c.drawImage(x.canvas, 0, 0, cw, ch, at[i * 2] * k, at[i * 2 + 1] * k, cw * k, ch * k);
    });
    if (L[4]) { const [cw, ch, at] = DOLL_MAP[art(theme)].j; c.drawImage(L[4], X * cw, Y * ch, cw, ch, at[i * 2] * k, at[i * 2 + 1] * k, cw * k, ch * k); }
    return true;
  }
  /** จุดกลางหัวของตุ๊กตา ใช้ตัดภาพตัวอย่างทรงผม */
  function head(theme, who, i = SETS[theme].face) { const [cw, ch, at] = DOLL_MAP[art(theme)][who + '0']; return [at[i * 2] + cw / 2, at[i * 2 + 1] + ch / 2]; }
  return { SETS, HAIR, full, load, draw, head };
})();
