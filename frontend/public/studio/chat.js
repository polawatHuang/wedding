/* ผู้ช่วยมุมขวาล่าง: คำถามที่พบบ่อยตอบเองทันที (ไม่เสียค่า AI) คำถามอื่นส่งให้ AI ผ่านหลังบ้าน
   AI ปิดหรือล่ม ผู้ช่วยยังตอบคำถามพบบ่อยและพาไปหาแอดมินทาง LINE ได้ */
(() => {
  const root = document.documentElement, create = location.pathname.startsWith('/create'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const k in props) if (/^(aria-|data-)/.test(k)) e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
  if (create) root.classList.add('ww-create');
  const store = { get(k) { try { return JSON.parse(sessionStorage[k] || 'null'); } catch { return null; } }, set(k, v) { try { sessionStorage[k] = JSON.stringify(v); } catch { } } };

  /* ---------- ตุ๊กตา: หันมามอง ไหว้ และหันซ้ายขวาตอนคิด ---------- */
  const faces = [el('span', { className: 'ww-face', 'aria-hidden': 'true' }), el('span', { className: 'ww-face', 'aria-hidden': 'true' })];
  let moveT = 0; const pose = f => faces.forEach(x => x.style.setProperty('--f', f));
  function act(list, loop) { clearInterval(moveT); if (calm) return pose(5); let i = 0; pose(list[0]); moveT = setInterval(() => { i++; if (i >= list.length) { if (!loop) return clearInterval(moveT); i = 0; } pose(list[i]); }, 70); }
  const TURN = [0, 1, 2, 3, 4, 5], WAI = [5, 6, 7, 8, 9, 10, 10, 10, 10, 10, 10, 9, 8, 7, 6, 5], THINK = [5, 4, 3, 2, 2, 2, 2, 3, 4, 5, 5, 5, 5];

  /* ---------- หน้าตา ---------- */
  const hint = el('button', { type: 'button', className: 'hint', hidden: true }), openB = el('button', { type: 'button', className: 'open', 'aria-label': 'ถามผู้ช่วย', 'aria-expanded': 'false', 'aria-controls': 'ww-chat' }, faces[0]);
  const fab = el('div', { id: 'ww-fab' }, hint, openB);
  const log = el('div', { id: 'ww-log', role: 'log', 'aria-live': 'polite', tabIndex: 0, 'aria-label': 'ข้อความ' }), input = el('input', { type: 'text', maxLength: 600, autocomplete: 'off', placeholder: 'พิมพ์คำถาม', 'aria-label': 'พิมพ์คำถาม', enterKeyHint: 'send' });
  const send = el('button', { className: 'send', 'aria-label': 'ส่ง' }, svg('M12 19V5M5 12l7-7 7 7')), form = el('form', { hidden: true }, input, send);
  const title = el('h2', { tabIndex: -1, id: 'ww-title' }, 'ผู้ช่วย JQ Wedding'), note = el('small', { hidden: true }, 'AI อาจตอบพลาด คำถามส่งไปประมวลผลต่างประเทศ อย่าพิมพ์ข้อมูลลับ ', el('a', { href: '/privacy', target: '_blank' }, 'ความเป็นส่วนตัว'));
  const box = el('div', { id: 'ww-chat', role: 'dialog', 'aria-labelledby': 'ww-title', hidden: true }, el('header', {}, faces[1], el('div', {}, title, el('p', {}, 'ถามเรื่องการ์ด ราคา หรือวันงาน')), el('button', { type: 'button', className: 'shut', 'aria-label': 'ปิด', onclick: () => shut() }, svg('M6 6l12 12M18 6L6 18'))), log, form, note);

  /* ---------- พาไป ---------- */
  const PAGES = ['refund', 'privacy', 'terms', 'services', 'about', 'contact', 'games', 'my'], at = location.pathname.split('/')[1], here = create ? 'create' : at === 'themes' ? 'theme' : ['services', 'about', 'contact', 'games', 'my'].includes(at) ? at : 'home';
  const theme = () => create ? document.documentElement.dataset.theme || '' : at === 'themes' ? location.pathname.split('/')[2] : '';
  const names = () => ['a', 'b'].map(k => document.getElementById('lp-' + k)?.value.trim()).every(Boolean) ? '&' + new URLSearchParams({ a: document.getElementById('lp-a').value.trim(), b: document.getElementById('lp-b').value.trim() }) : '';
  function visit(to) {
    if (to.startsWith('tool-')) { shut(); const b = document.querySelector(`#edbar [data-tool="${to.slice(5)}"]`); if (b?.getAttribute('aria-pressed') !== 'true') b?.click(); return; }
    if (create && to === 'create') return shut(); // อยู่หน้านี้แล้ว
    // หน้าขายรับไปเปิดเอง ชื่อที่พิมพ์ไว้จึงตามไปด้วย
    if (!create && (to === 'create' || to.startsWith('demo-'))) { shut(); if (!dispatchEvent(new CustomEvent('ww-go', { detail: to, cancelable: true }))) return; }
    if (to === 'create' || to === 'themes') { if (create && location.hash === '#themes') location.reload(); else location.href = '/create#themes'; } // อยู่ที่นั่นแล้ว เบราว์เซอร์ไม่โหลดให้เอง
    else if (to.startsWith('demo-')) create ? window.open(`/demo/${to.slice(5)}?open`, '_blank', 'noopener') : location.href = `/demo/${to.slice(5)}?open${names()}`;
    else if (PAGES.includes(to)) create ? window.open('/' + to, '_blank', 'noopener') : location.href = '/' + to;
    else { const s = !create && document.getElementById(to); if (!s) return create ? window.open('/#' + to, '_blank', 'noopener') : location.href = '/#' + to; shut(); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); s.classList.remove('ww-glow'); void s.offsetWidth; s.classList.add('ww-glow'); }
  }
  const go = l => l.to === 'line' ? info?.line && el('a', { className: 'to line', href: `https://line.me/R/ti/p/${encodeURIComponent(info.line)}`, target: '_blank', rel: 'noopener' }, l.label) : el('button', { type: 'button', className: 'to', onclick: () => visit(l.to) }, l.label);
  const LINE = { to: 'line', label: 'คุยกับแอดมินใน LINE' };

  /* ---------- คุย ---------- */
  let info = null, talk = store.get('ww-talk') || [], busy = false;
  const end = () => { log.scrollTop = log.scrollHeight; };
  function show(m) { log.append(el('p', { className: m.role === 'user' ? 'me' : '' }, m.content)); const L = (m.links || []).map(go).filter(Boolean); if (L.length) log.append(el('div', { className: 'row' }, ...L)); end(); }
  function add(m, keep = true) { if (keep) { talk = [...talk, m].slice(-20); store.set('ww-talk', talk); } show(m); }
  const TOOLS = [
    ['แต่งตุ๊กตาให้เหมือนเรา', 'เลือกทรงผม สีผม สีผิว และสีชุดได้ทั้งสองคนค่ะ', ['tool-doll', 'แต่งตุ๊กตา']],
    ['ใส่รูปของเรา', 'ใส่ได้สูงสุด 12 รูปค่ะ แตะรูปเพื่อเปลี่ยนหรือครอปได้', ['tool-photos', 'ใส่รูป']],
    ['ส่งการ์ดให้แขกอย่างไร', 'ตั้งชื่อลิงก์แล้วส่งใน LINE ได้เลยค่ะ ใส่ชื่อแขกบนซองทีละคนได้ด้วย', ['tool-share', 'ส่งการ์ด']],
  ];
  function chips() {
    log.querySelector('.asks')?.remove(); const said = new Set(talk.map(m => m.content));
    const Q = [...(create ? TOOLS.filter(t => document.querySelector(`#edbar [data-tool="${t[2][0].slice(5)}"]`)) : []), ...info.qa].filter(q => !said.has(q[0])).slice(0, 4); if (!Q.length) return;
    log.append(el('div', { className: 'row asks' }, ...Q.map(([q, a, l]) => el('button', { type: 'button', className: 'q', onclick: () => { if (busy) return; log.querySelector('.asks')?.remove(); add({ role: 'user', content: q }); act(WAI); add({ role: 'assistant', content: a, links: l ? [{ to: l[0], label: l[1] }] : [] }); chips(); } }, q)))); end();
  }
  async function ask(text) {
    if (busy) return; busy = true; send.disabled = true; log.querySelector('.asks')?.remove(); add({ role: 'user', content: text }); input.value = '';
    const wait = el('p', {}, 'กำลังคิดคำตอบ'); log.append(wait); end(); act(THINK, true);
    const past = talk.slice(-9).map(({ role, content }) => ({ role, content: content.slice(0, 600) }));
    try {
      const r = await fetch(info.api + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(info.v > 1 ? { page: here, ...(theme() && { theme: theme() }) } : { page: create ? 'create' : 'home' }), messages: past }) /* หลังบ้านรุ่นเก่าไม่รู้จักหน้าใหม่ */ }), j = await r.json(); if (!r.ok) throw new Error(j.error.message);
      wait.remove(); act(WAI); add({ role: 'assistant', content: j.text, links: j.links });
    } catch (e) {
      // คำตอบที่ล้มเหลวไม่เก็บ และคืนคำถามให้แก้หรือส่งใหม่ได้
      wait.remove(); act(TURN); talk = talk.slice(0, -1); store.set('ww-talk', talk); if (!input.value) input.value = text;
      show({ role: 'assistant', content: /[ก-๙]/.test(e.message) ? e.message : 'เชื่อมต่อไม่ได้ค่ะ ตรวจอินเทอร์เน็ตแล้วลองใหม่', links: [LINE] }); chips();
    }
    busy = false; send.disabled = false;
  }
  form.onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (t) ask(t); };

  let loading = null;
  async function start() {
    log.replaceChildren(); show({ role: 'assistant', content: create ? 'สวัสดีค่ะ ติดตรงไหนถามได้เลย เดี๋ยวพาไปที่เครื่องมือให้' : 'สวัสดีค่ะ ยินดีด้วยกับงานแต่งนะคะ อยากรู้เรื่องไหนก่อนดี' });
    try { const r = await fetch('/chat.json'); if (!r.ok) throw 0; info = await r.json(); }
    catch { loading = null; show({ role: 'assistant', content: 'โหลดไม่สำเร็จค่ะ ปิดแล้วเปิดหน้าต่างนี้อีกครั้ง' }); return; }
    form.hidden = note.hidden = !info.chat; talk.forEach(show); if (!info.chat && info.line) log.append(el('div', { className: 'row' }, go(LINE))); chips();
  }
  function open() {
    hint.hidden = true; fab.dataset.open = ''; openB.setAttribute('aria-expanded', 'true'); box.hidden = false; act([...TURN, ...WAI]); loading ??= start();
    if (matchMedia('(pointer:fine)').matches && !form.hidden) input.focus(); else title.focus(); end();
  }
  function shut() { if (box.hidden) return; const inside = box.contains(document.activeElement); box.hidden = true; delete fab.dataset.open; openB.setAttribute('aria-expanded', 'false'); if (inside) openB.focus({ preventScroll: true }); }
  openB.onclick = hint.onclick = open; box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } });
  visualViewport?.addEventListener('resize', () => { root.style.setProperty('--ww-kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); end(); });

  /* ---------- ไม่บังเนื้อหา: หลบขณะเลื่อนลง กลับมาเมื่อหยุดหรือเลื่อนขึ้น ---------- */
  let y = scrollY, back = 0; addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; if (d > 4) fab.classList.add('tuck'); else if (d < -4) fab.classList.remove('tuck'); clearTimeout(back); back = setTimeout(() => fab.classList.remove('tuck'), 900); }, { passive: true });
  // จอเล็กเนื้อหาเต็มความกว้าง ปุ่มเต็มวงจึงบังตัวหนังสือเสมอ ให้โผล่มาทักก่อนแล้วแง้มอยู่ขอบจอ แตะได้ตลอด
  setTimeout(() => fab.classList.add('peek'), create ? 0 : 3500);

  const css = el('link', { rel: 'stylesheet', href: '/studio/chat.css' }); css.onload = () => { document.body.append(fab, box); setTimeout(() => act([...TURN, ...WAI]), 600); }; document.head.append(css);
  // ทักครั้งเดียวต่อการเข้าชม ตอนลูกค้าดูราคา ซึ่งเป็นจุดที่ลังเลที่สุด
  const price = !create && document.getElementById('price');
  if (price && !store.get('ww-hint')) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || !box.hidden) return; io.disconnect(); store.set('ww-hint', 1); hint.textContent = 'สงสัยเรื่องราคา ถามได้นะคะ'; hint.hidden = false; act([...TURN, ...WAI]); setTimeout(() => { hint.hidden = true; }, 3500); const y0 = scrollY, gone = () => { if (Math.abs(scrollY - y0) > 160) { hint.hidden = true; removeEventListener('scroll', gone); } }; addEventListener('scroll', gone, { passive: true }); /* อ่านต่อแล้วต้องหลบ ไม่ค้างทับเนื้อหา */ new IntersectionObserver(([p], o) => { if (!p.isIntersecting) { hint.hidden = true; o.disconnect(); } }).observe(price); }, { rootMargin: '0px 0px -30%', threshold: 1 }); io.observe(price.querySelector('h2')); /* ขึ้นตอนเห็นหัวข้อ ก่อนถึงปุ่มและราคา จะได้ไม่ทับ */ }
  // จอเล็กปุ่มมักลอยทับช่องกรอกชื่อ หลบไปจนกว่าฟอร์มจะเลื่อนพ้น ลูกค้าจึงพิมพ์ได้ทันที
  const hero = !create && document.querySelector('.hero form');
  if (hero) { const away = () => { const f = hero.getBoundingClientRect(), b = 100; fab.classList.toggle('yield', innerWidth < 600 && f.top < innerHeight && f.bottom > innerHeight - b); }; away(); addEventListener('scroll', away, { passive: true }); addEventListener('resize', away); }
})();
