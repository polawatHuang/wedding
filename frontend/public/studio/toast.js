/* การแจ้งเตือนชุดเดียวทั้งเว็บ: หน้าการ์ด หน้าขาย ห้องเกม และหน้าผู้ดูแล
   toast.ok('บันทึกแล้ว')  toast.bad('ส่งไม่ได้ ลองใหม่')  toast('ข้อความทั่วไป')
   const t = toast.wait('กำลังส่ง'); แล้ว t.ok(...) t.bad(...) หรือ t.close() ใช้ใบเดิม จอจึงไม่กระพริบ */
(() => {
  if (window.toast) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/studio/toast.css'; document.head.append(css);
  const NS = 'http://www.w3.org/2000/svg', ICON = { ok: 'M7 12.6l3.4 3.4L17 8.8', bad: 'M12 7v6M12 16.6v.1', info: 'M12 11.2v5.4M12 7.4v.1', wait: 'M12 4.5a7.5 7.5 0 1 1-7.5 7.5' };
  const box = document.createElement('div'); box.id = 'toasts'; if ('popover' in box) box.popover = 'manual';
  const live = [], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, en = () => document.documentElement.lang === 'en';
  // ต้องอยู่เหนือหน้าต่าง dialog ที่เปิดอยู่ และอยู่ข้างใน ไม่งั้นโปรแกรมอ่านจอไม่อ่านให้
  function lift() {
    let home = document.body; try { home = [...document.querySelectorAll('dialog:modal')].at(-1) || home; } catch { /* เบราว์เซอร์เก่าไม่รู้จัก :modal */ }
    if (box.parentNode !== home) home.append(box); if (!box.showPopover) return;
    try { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } catch { /* แสดงแบบธรรมดาด้วย z-index */ }
  }
  // dialog ปิดแล้วจะพาใบที่อยู่ข้างในหายไปด้วย จึงย้ายกลับออกมา
  document.addEventListener('close', e => { if (e.target.contains(box) && live.length) lift(); }, true);
  function make(text, kind) {
    const e = document.createElement('div'), i = document.createElement('i'), p = document.createElement('p'), x = document.createElement('button'), s = document.createElementNS(NS, 'svg'), d = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.append(d); i.append(s); x.type = 'button'; x.setAttribute('aria-label', en() ? 'Dismiss' : 'ปิดข้อความ'); x.textContent = '×'; e.append(i, p, x);
    const t = { e, text: '', timer: 0 };
    const arm = () => { clearTimeout(t.timer); if (t.kind !== 'wait') t.timer = setTimeout(close, (t.kind === 'bad' ? 5500 : 2600) + t.text.length * 45); };
    const close = () => { clearTimeout(t.timer); const n = live.indexOf(t); if (n < 0) return; live.splice(n, 1); e.classList.add('off'); setTimeout(() => { e.remove(); if (!live.length && !box.childElementCount) { try { box.hidePopover?.(); } catch { /* ปิดอยู่แล้ว */ } } }, calm ? 0 : 320); };
    const set = (text, kind) => {
      if (!live.includes(t)) { api(text, kind); return; } // ผู้ใช้ปัดทิ้งไปแล้วระหว่างรอ ผลลัพธ์ยังต้องบอก
      t.text = String(text); t.kind = kind; e.className = 'toast ' + kind; e.setAttribute('role', kind === 'bad' ? 'alert' : 'status'); d.setAttribute('d', ICON[kind]); p.textContent = t.text; arm();
    };
    x.onclick = close; e.onpointerenter = () => clearTimeout(t.timer); e.onpointerleave = arm;
    // ปัดขึ้นเพื่อเก็บ
    let y = null; e.onpointerdown = v => { y = v.clientY; }; e.onpointermove = v => { if (y != null && y - v.clientY > 24) { y = null; close(); } }; e.onpointerup = e.onpointercancel = () => { y = null; };
    live.push(t); lift(); box.append(e); set(text, kind); while (live.length > 3) (live.find(o => o.kind !== 'wait') || live[0]).close?.();
    return Object.assign(t, { close, ok: m => set(m, 'ok'), bad: m => set(m, 'bad') });
  }
  function api(text, kind = 'info') {
    if (!text) return null; const same = live.find(t => t.text === String(text) && t.kind === kind);
    // ข้อความเดิมซ้ำ ๆ เขย่าใบเดิมแทนการซ้อนใบใหม่
    if (same) { same.e.classList.remove('again'); void same.e.offsetWidth; same.e.classList.add('again'); clearTimeout(same.timer); same.e.onpointerleave(); return same; }
    return make(text, kind);
  }
  window.toast = Object.assign(api, { ok: t => api(t, 'ok'), bad: t => api(t, 'bad'), wait: t => api(t, 'wait') });

  // ฟองเตือนของเบราว์เซอร์หน้าตาไม่เข้ากับเว็บ และบางเครื่องเป็นภาษาอังกฤษ ใช้ใบของเราแทน แล้วพาไปที่ช่องแรกที่ต้องแก้
  let first = null; document.addEventListener('invalid', e => {
    e.preventDefault(); if (first) return; const f = first = e.target; setTimeout(() => { first = null; });
    const name = (f.labels?.[0]?.textContent || f.getAttribute('aria-label') || '').trim(), v = f.validity;
    toast.bad(en() ? (v.valueMissing ? `Please fill in ${name || 'this field'}` : `Please check ${name || 'this field'}`) : v.valueMissing ? (name ? `กรอก “${name}” ก่อน` : 'กรอกช่องนี้ก่อน') : v.tooShort ? `“${name}” ต้องมีอย่างน้อย ${f.minLength} ตัว` : v.rangeUnderflow || v.rangeOverflow ? `“${name}” ใส่ได้ ${f.min || 0}${f.max ? ` ถึง ${Number(f.max).toLocaleString()}` : ' ขึ้นไป'}` : v.typeMismatch && f.type === 'url' ? `“${name}” ต้องขึ้นต้นด้วย https://` : `ตรวจ “${name}” อีกครั้ง`);
    f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }, true);
})();
