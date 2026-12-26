/* ส่งร่างขึ้นเซิร์ฟเวอร์ ใช้เฉพาะเมื่อหน้าเว็บตั้ง CARD.api ไว้
   เจ้าของการ์ดยืนยันตัวด้วยกุญแจในลิงก์แก้ไข จนกว่าจะมีระบบสมาชิก */
const Cloud = (() => {
  const KEY = 'wedding-cloud'; let me = null, busy = null, timer = 0, state = ''; const hear = [];
  try { me = JSON.parse(localStorage[KEY] || 'null'); } catch { }
  const keep = () => { try { localStorage[KEY] = JSON.stringify(me); } catch { } };
  const tell = s => { state = s; hear.forEach(f => f(s)); };
  async function call(path, { method = 'GET', body, type } = {}) {
    let r; try { r = await fetch(CARD.api + '/api' + path, { method, headers: { ...(body && { 'Content-Type': type || 'application/json' }), ...(me && { 'X-Edit-Key': me.key }) }, body: body && !type ? JSON.stringify(body) : body }); }
    catch { throw Object.assign(new Error('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'), { code: 'offline' }); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error?.message || 'ระบบขัดข้อง ลองใหม่อีกครั้ง'), { code: j.error?.code }); return j;
  }
  // รูปที่ยังฝังอยู่ในร่างถูกอัปโหลดก่อน แล้วแทนด้วยที่อยู่ไฟล์
  async function images() {
    const d = Draft.data, L = [...new Set([...(d.photos || []), d.watchPhoto, d.giftQr].filter(s => s?.startsWith('data:')))], to = {};
    for (const s of L) { const b = await (await fetch(s)).blob(); to[s] = Draft.base + (await call(`/cards/${me.id}/images`, { method: 'POST', body: b, type: b.type })).file.slice(5); }
    if (L.length) { Draft.data = Draft.images(Draft.data, s => to[s] || s); Draft.write(); }
  }
  async function push() {
    tell('saving');
    try {
      if (!me) { const c = await call('/cards', { method: 'POST', body: { draft: { v: 1, text: Draft.data.text } } }); me = c; Draft.files(me.id); keep(); }
      await images(); me.rev = (await call('/cards/' + me.id, { method: 'PUT', body: { rev: me.rev, draft: Draft.short(Draft.data) } })).rev; keep(); tell('saved');
    } catch (e) { tell(e.code === 'conflict' ? 'conflict' : 'failed'); throw e; }
  }
  // ทีละครั้งเสมอ: เรียกซ้อนระหว่างบันทึก จะบันทึกฉบับล่าสุดต่อท้ายอีกรอบเดียว
  let again = false;
  function save() { clearTimeout(timer); if (busy) { again = true; return busy; } return busy = (async () => { try { do { again = false; await push(); } while (again); } finally { busy = null; } })(); }
  async function fetchCard() { const c = await call('/cards/' + me.id); Draft.files(me.id); return c; }
  return {
    get on() { return !!CARD.api; }, get me() { return me; }, get state() { return state; }, listen: f => hear.push(f), save,
    later() { if (me && this.on && state !== 'conflict') { tell('saving'); clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 1800); } },
    async publish(slug) { await save(); const r = await call(`/cards/${me.id}/publish`, { method: 'POST', body: { slug } }); me.slug = r.slug; keep(); return r; },
    replies: () => call(`/cards/${me.id}/rsvps`),
    editLink: () => `${location.origin}/#edit=${me.id}.${me.key}`,
    guestLink: to => `${location.origin}/w/${me.slug}${to ? '?to=' + encodeURIComponent(to) : ''}`,
    // เปิดจากลิงก์แก้ไข หรือเครื่องนี้ถือฉบับเก่ากว่าเซิร์ฟเวอร์: ดึงฉบับล่าสุดมาก่อน
    async boot() {
      if (!this.on) return; const m = /^#edit=([a-f0-9]{16})\.([\w-]{20,})$/.exec(location.hash), was = me;
      if (m) { history.replaceState(null, '', location.pathname); if (me?.id !== m[1]) me = { id: m[1], key: m[2], rev: 0 }; }
      if (!me) return;
      try {
        const c = await fetchCard(); me.slug = c.published ? c.slug : null; if (c.rev <= me.rev) { keep(); return; }
        if (was?.id !== me.id && localStorage[Draft.key]) localStorage['wedding-draft-old'] = localStorage[Draft.key]; // กันร่างเดิมในเครื่องหาย
        me.rev = c.rev; keep(); Draft.data = Draft.full(c.draft); Draft.write(); location.reload(); // ต้องเปลี่ยนใน Draft ด้วย เพราะหน้านี้เขียนร่างอีกครั้งตอนปิด
      } catch (e) { if (m && was?.id !== m[1]) { me = was; if (was) Draft.files(was.id); } return e.message; }
    }
  };
})();
