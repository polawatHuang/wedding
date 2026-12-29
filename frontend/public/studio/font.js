/* ================= ตัวหนังสือที่ลูกค้าแต่งเอง =================
   CONFIG.fonts { head, text } ฟอนต์ทั้งการ์ด   CONFIG.size { head, text } ขนาดทั้งการ์ด (%)
   CONFIG.style { ช่อง: { f ฟอนต์, s ขนาด %, c สี, b หนา } } เฉพาะจุด   เก็บเป็น % ของขนาดที่ธีมออกแบบไว้ จอไหนก็ได้สัดส่วนเดิม */
const Type = (() => {
  const root = document.documentElement, FACES = Object.fromEntries((window.FONTS || []).map(f => [f.id, f])), loaded = new Set(), css = f => `'${f.name}','Noto Serif Thai',sans-serif`;
  // ข้อความที่อยู่ด้วยกันเป็นก้อนเดียว แต่งพร้อมกันทั้งก้อน เช่น ชื่อสองคน หรือคำเชิญสี่บรรทัด
  const SLOTS = { names: '.hero h1.act', req: '.hero .act.req', date: '.hero .date,.hero .cal,.hero .d8:not(.gho)', quote: '.hero .quote', sign: '#card .sign', planTime: '#plan time', planName: '#plan b', planNote: '#plan p', cap: '#cap' };
  const HEAD = 'names sign cap'.split(' ');
  const list = (s, a = document) => [...a.querySelectorAll(s)];
  const slotOf = e => { for (const k in SLOTS) if (e.closest(SLOTS[k])) return k; return e.dataset.t || null; };
  const blocks = k => SLOTS[k] ? list(SLOTS[k]) : list(`#card [data-t="${k}"]`).filter(e => slotOf(e) === k);
  // ปฏิทินวันงานมีหลายขนาดในก้อนเดียว จึงคูณทีละชิ้นที่มีตัวหนังสือ สัดส่วนที่ธีมจัดไว้จะได้ไม่เพี้ยน
  const inked = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  const leaves = b => { const L = b.matches('.cal') ? list('*', b).filter(inked) : b.matches('.ln') ? [] : list('.ln', b); return L.length ? L : [b]; };
  /** กรอบของตัวหนังสือจริง ไม่ใช่ของกล่องที่กว้างเต็มการ์ด */
  function box(b) {
    const w = document.createTreeWalker(b, 4), r = document.createRange(), R = []; while (w.nextNode()) { r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width) R.push(q); }
    if (!R.length) return b.getBoundingClientRect(); const left = Math.min(...R.map(q => q.left)), top = Math.min(...R.map(q => q.top)), right = Math.max(...R.map(q => q.right)), bottom = Math.max(...R.map(q => q.bottom)); return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  const isHead = (k, b) => HEAD.includes(k) || b.matches('h2,.script');
  const CONF = k => (CONFIG.style || {})[k] || {};
  function load(id) {
    const f = FACES[id]; if (!f || loaded.has(id)) return f; loaded.add(id); if (document.querySelector(`link[data-face="${id}"]`)) return f;
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${f.name.replaceAll(' ', '+')}:wght@${f.w.join(';')}&display=swap` })); return f;
  }
  let set = [], sized = [], real = {}; const hear = [];
  const put = (L, e, k, v) => { e.style.setProperty(k, v, 'important'); L.push([e, k]); }, wipe = L => { for (const [e, k] of L) e.style.removeProperty(k); L.length = 0; };
  const face = (e, f) => { for (const k of ['--script', '--serif', '--show', '--head']) put(set, e, k, css(f)); };
  /** ฟอนต์ สี ความหนา: ใส่ก่อนวัดขนาด เพราะแต่ละฟอนต์กว้างไม่เท่ากัน */
  function paint() {
    wipe(sized); wipe(set); const g = CONFIG.fonts || {}, h = load(g.head), t = load(g.text);
    if (h) for (const k of ['--script', '--show', '--head']) put(set, root, k, css(h));
    if (t) { put(set, root, '--serif', css(t)); put(set, root, '--fine', css(t)); }
    // ฟอนต์ที่มีน้ำหนักเดียว ไม่ให้เบราว์เซอร์ปั้นตัวหนาปลอมจนเส้นเลอะ
    if (h || t || CONFIG.style) put(set, root, 'font-synthesis', 'none');
    for (const k in CONFIG.style || {}) { const s = CONF(k), f = load(s.f); for (const b of blocks(k)) { if (f) face(b, f); for (const e of leaves(b)) { if (f) put(set, e, 'font-family', css(f)); if (s.b != null) put(set, e, 'font-weight', s.b ? 700 : 400); if (s.c) { put(set, e, 'color', s.c); put(set, e, '-webkit-text-fill-color', s.c); } } }
      // ชื่อบนซองและฉากขอบคุณใช้ฟอนต์เดียวกับหน้าแรก แต่คงขนาดกับสีของฉากนั้น
      if (k === 'names' && f) for (const e of list('.mg,.wm,.m1,.m2,#thanks .pair')) put(set, e, 'font-family', css(f)); }
  }
  /** ขนาด: คูณจากขนาดของธีม ใหญ่จนล้นการ์ดเมื่อไรหยุดที่พอดี   acts กับ fits มาจากหน้าแรก (script.js) ที่ต้องพอดีกรอบภาพ */
  function size(acts = [], fits) {
    real = {}; const G = CONFIG.size || {}, st = CONFIG.style || {}, any = (G.head || 100) !== 100 || (G.text || 100) !== 100;
    if (!any && !Object.values(st).some(s => s.s)) return tell();
    const C = document.querySelector('#card').getBoundingClientRect(), gap = C.width * .045, keys = any ? [...new Set([...Object.keys(SLOTS), ...list('#card [data-t]').map(slotOf)])] : Object.keys(st).filter(k => st[k].s);
    for (const k of keys) for (const b of blocks(k)) {
      const want = (st[k]?.s || 100) / 100 * ((isHead(k, b) ? G.head : G.text) || 100) / 100; if (want === 1 || !b.getClientRects().length) continue;
      const L = leaves(b).map(e => [e, parseFloat(getComputedStyle(e).fontSize)]), act = acts.find(a => a.contains(b)), at = act && parseFloat(getComputedStyle(act).fontSize), own = act?.style.fontSize; let n = want;
      const go = () => { for (const [e, px] of L) put(sized, e, 'font-size', px * n + 'px'); };
      const ok = () => { if (act && !fits(act, at, act.closest('[data-print]') ? 3 : 0)) return false; /* ธีมรูปถ่าย กล่องสูงตามตัวหนังสือ เศษพิกเซลจากการปัดไม่ใช่การล้น */ const q = box(b); return q.left >= C.left + gap && q.right <= C.right - gap && L.every(([e]) => !e.clientWidth || e.scrollWidth <= e.clientWidth + 1); };
      go(); while (n > 1 && !ok()) { n = Math.max(1, n - .03); go(); } if (act) act.style.fontSize = own; real[k] = n / want;
    }
    tell();
  }
  const tell = () => hear.forEach(f => f());
  return {
    FACES, load, css, paint, size, slotOf, blocks, box, isHead, hear,
    /** ขนาดจริงที่เห็นตอนนี้ และได้กี่ส่วนของที่ขอ (น้อยกว่า 1 คือชนขอบการ์ดแล้ว) */
    now(k) { const b = blocks(k).find(e => e.getClientRects().length); if (!b) return null; const e = leaves(b)[0]; return { px: parseFloat(getComputedStyle(e).fontSize), part: real[k] ?? 1, font: getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, ''), bold: +getComputedStyle(e).fontWeight >= 600, color: getComputedStyle(e).color, block: b }; },
    /** ฟอนต์ที่ธีมออกแบบมา ก่อนลูกค้าเปลี่ยน ใช้โชว์ในหน้าเลือก */
    theme() { const was = root.dataset.font; wipe(set); root.dataset.font = 'hand'; const c = getComputedStyle(root), o = [c.getPropertyValue('--show'), c.getPropertyValue('--serif')]; root.dataset.font = was; paint(); return o; },
    canvas: k => { const f = FACES[k === 'head' && (CONFIG.style || {}).names?.f || (CONFIG.fonts || {})[k]]; return f && css(f); }
  };
})();
