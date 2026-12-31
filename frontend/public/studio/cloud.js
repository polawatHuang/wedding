/* ส่งร่างขึ้นเซิร์ฟเวอร์ ใช้เฉพาะเมื่อหน้าเว็บตั้ง CARD.api ไว้
   เจ้าของการ์ดยืนยันตัวด้วยกุญแจในลิงก์แก้ไข หรือบัญชี LINE ที่ผูกการ์ดไว้ */
// ถามก่อนลบ ปุ่มที่ปลอดภัยได้โฟกัสก่อน กดพลาดแล้วการ์ดไม่หาย
const sure = (head, text) => new Promise(done => {
  const mk = (tag, o, ...k) => { const e = Object.assign(document.createElement(tag), o); e.append(...k); return e; };
  const no = mk('button', { type: 'button', textContent: 'เก็บไว้', autofocus: true }), yes = mk('button', { type: 'button', className: 'yes', textContent: 'ลบการ์ด' });
  const box = mk('dialog', { className: 'sure' }, mk('h2', { id: 'sure-h', textContent: head }), mk('p', { textContent: text }), mk('div', {}, no, yes)); box.setAttribute('aria-labelledby', 'sure-h');
  let ok = false; no.onclick = () => box.close(); yes.onclick = () => { ok = true; box.close(); }; box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => { box.remove(); done(ok); };
  document.body.append(box); box.showModal();
});
const Cloud = (() => {
  const KEY = 'wedding-cloud'; let me = null, who = null, cfg = {}, busy = null, timer = 0, edits = 0, state = ''; const hear = []; let ready = Promise.resolve();
  try { me = JSON.parse(localStorage[KEY] || 'null'); } catch { }
  try { who = JSON.parse(localStorage['wedding-user'] || 'null'); } catch { }
  const keep = () => { try { localStorage[KEY] = JSON.stringify(me); } catch { } };
  const tell = s => { state = s; hear.forEach(f => f(s)); };
  async function call(path, { method = 'GET', body, type, head } = {}) {
    let r; try { r = await fetch(CARD.api + '/api' + path, { method, headers: { ...(body && { 'Content-Type': type || 'application/json' }), ...(me?.key && { 'X-Edit-Key': me.key }), ...(who && !me?.key && { Authorization: 'Bearer ' + who.token }), ...head }, body: body && !type ? JSON.stringify(body) : body }); }
    catch { throw Object.assign(new Error('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'), { code: 'offline' }); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error?.message || 'ระบบขัดข้อง ลองใหม่อีกครั้ง'), { code: j.error?.code }); return j;
  }
  // รูปที่ยังฝังอยู่ในร่างถูกอัปโหลดก่อน แล้วแทนด้วยที่อยู่ไฟล์
  async function images() {
    const d = Draft.data, L = [...new Set([...(d.photos || []), ...Object.values(d.pics || {}), d.watchPhoto, d.venuePhoto, d.giftQr].filter(s => s?.startsWith('data:')))], to = {};
    for (const s of L) { const b = await (await fetch(s)).blob(); to[s] = Draft.base + (await call(`/cards/${me.id}/images`, { method: 'POST', body: b, type: b.type })).file.slice(5); }
    if (L.length) { Draft.data = Draft.images(Draft.data, s => to[s] || s); Draft.write(); }
  }
  // ผูกการ์ดกับบัญชี LINE เปิดแก้จากเครื่องอื่นได้โดยไม่ต้องเก็บลิงก์
  async function claim() { if (!who || !me?.key || me.mine) return; try { await call('/cards/' + me.id + '/claim', { method: 'POST', head: { 'X-Session': who.token } }); me.mine = true; keep(); } catch (e) { if (e.code === 'sign_in') out(); else if (e.code === 'claimed') return e.message; } }
  function out() { who = null; try { localStorage.removeItem('wedding-user'); } catch { } hear.forEach(f => f(state)); }
  const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  async function login(code) {
    if (code === 'cancel') return; let v = ''; try { v = localStorage['wedding-login'] || ''; localStorage.removeItem('wedding-login'); } catch { }
    if (code === 'fail' || !v) return 'เข้าสู่ระบบไม่สำเร็จ กดเข้าด้วย LINE อีกครั้ง';
    try { who = await call('/auth/line/exchange', { method: 'POST', body: { code, verifier: v } }); localStorage['wedding-user'] = JSON.stringify(who); hear.forEach(f => f(state)); return await claim() || `เข้าสู่ระบบแล้ว สวัสดี ${who.name}`; } catch (e) { return e.message; }
  }
  async function push() {
    const n = edits; tell('saving');
    try {
      if (!me) { const c = await call('/cards', { method: 'POST', body: { draft: { v: 1, text: Draft.data.text }, code: Track.code || undefined, source: Track.source } }); me = c; Draft.files(me.id); keep(); await claim(); }
      await images(); me.rev = (await call('/cards/' + me.id, { method: 'PUT', body: { rev: me.rev, draft: Draft.short(Draft.data) } })).rev; const all = n === edits; if (all) delete me.dirty; keep(); tell(all ? 'saved' : 'saving'); // แก้เพิ่มระหว่างส่ง ยังมีอีกรอบรออยู่
    } catch (e) { tell(e.code === 'conflict' ? 'conflict' : 'failed'); throw e; }
  }
  // ทีละครั้งเสมอ: เรียกซ้อนระหว่างบันทึก จะบันทึกฉบับล่าสุดต่อท้ายอีกรอบเดียว
  let again = false;
  function save() { clearTimeout(timer); if (busy) { again = true; return busy; } return busy = (async () => { try { do { again = false; await push(); } while (again); } finally { busy = null; } })(); }
  async function fetchCard() { const c = await call('/cards/' + me.id); Draft.files(me.id); return c; }
  return {
    get on() { return !!CARD.api; }, get me() { return me; }, get state() { return state; }, listen: f => hear.push(f), save,
    later() { if (me && this.on && state !== 'conflict') { edits += 1; if (!me.dirty) { me.dirty = true; keep(); } tell('saving'); clearTimeout(timer); timer = setTimeout(() => save().catch(() => {}), 1800); } },
    async publish(slug, room) { await save(); const r = await call(`/cards/${me.id}/publish`, { method: 'POST', body: { slug, ...(room && { room }) } }); me.slug = r.slug; me.due = !!r.due; keep(); return r; },
    get user() { return who; }, get config() { return cfg; }, get ready() { return ready; },
    async signIn(back = '/my') { const v = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join(''); if (Draft.data) await save().catch(e => { if (!me || me.key) throw e; }); // การ์ดที่เปิดผ่านบัญชีบันทึกไม่ได้เมื่อหมดเวลาเข้าสู่ระบบ ร่างอยู่ในเครื่อง บันทึกต่อหลังเข้าใหม่
      localStorage['wedding-login'] = v; localStorage['wedding-back'] = back; location.href = `${CARD.api}/api/auth/line/start?web=${encodeURIComponent(location.origin)}&c=${await hex(v)}`; },
    async signOut() { try { await fetch(CARD.api + '/api/auth/sign-out', { method: 'POST', headers: { Authorization: 'Bearer ' + who.token } }); } catch { } out(); },
    async leave() { await call('/me', { method: 'DELETE', head: { Authorization: 'Bearer ' + who.token } }); out(); },
    // หมดอายุแล้วลืมบัญชีไปเลย ปุ่มเข้าด้วย LINE จะกลับมาแทน
    async myCards() { try { return await call('/me/cards', { head: { Authorization: 'Bearer ' + who.token } }); } catch (e) { if (e.code === 'sign_in') out(); throw e; } },
    openCard(id) { if (Draft.data) localStorage['wedding-draft-old'] = localStorage[Draft.key]; me = { id, key: me?.id === id ? me.key : null, rev: 0, mine: true }; keep(); return this.boot(); },
    // คืนคำบอกผลเมื่อลบแล้ว คืนค่าว่างเมื่อลูกค้าเปลี่ยนใจ ไม่ส่ง c มาคือใบที่เปิดอยู่
    async drop(c) {
      const here = !c || c.id === me?.id, id = c?.id || me?.id, sent = here ? me?.slug : c.published_at; await ready;
      if (id && !cfg.can_delete) throw new Error('ตอนนี้ลบเองไม่ได้ ทักร้านจากหน้าติดต่อเรา');
      const t = Draft.data?.text?.th || {}, names = c?.names || `${t.name1} & ${t.name2}`;
      if (!await sure(`ลบการ์ดของ ${names}`, sent ? 'แขกที่มีลิงก์จะเปิดการ์ดไม่ได้ทันที รายชื่อแขก คำอวยพร และเกมจะหายไปด้วย กู้คืนไม่ได้' : 'ข้อความและรูปที่แต่งไว้จะหายไป กู้คืนไม่ได้')) return '';
      let say = `ลบการ์ดของ ${names} แล้ว`;
      if (here) { clearTimeout(timer); await busy?.catch(() => {}); clearTimeout(timer); }
      if (here ? me : id) try { await call('/cards/' + (here ? me.id : id), { method: 'DELETE', head: who && (!here || !me.key) ? { Authorization: 'Bearer ' + who.token } : {} }); }
      catch (e) { if (!here || e.code !== 'no_access') throw e; say = `เอาการ์ดของ ${names} ออกจากเครื่องนี้แล้ว`; } // ลบไปแล้วจากเครื่องอื่น เหลือแต่ฉบับในเครื่องนี้
      if (here) { me = null; Draft.clear(); } return say;
    },
    // ยังไม่เคยบันทึกก็สร้างการ์ดให้ก่อน ไฟล์จะได้มีที่อยู่
    async song(f) { if (!me) await save(); return (await call(`/cards/${me.id}/song`, { method: 'POST', body: f, type: /^(audio\/|video\/mp4)/.test(f.type) ? f.type : 'application/octet-stream' })).id; },
    songs: q => call('/songs', { method: 'POST', body: { q } }),
    songName: s => call('/songs/name', { method: 'POST', body: s }),
    places: q => call('/places', { method: 'POST', body: { q } }),
    mapLink: url => call('/places/link', { method: 'POST', body: { url } }),
    game: (method = 'GET', body) => call(`/cards/${me.id}/game`, { method, body }),
    payment: () => call(`/cards/${me.id}/pay`),
    code: c => call(`/cards/${me.id}/code`, { method: 'PUT', body: { code: c } }),
    slip: f => call(`/cards/${me.id}/pay`, { method: 'POST', body: f, type: f.type }),
    async newKey() { me.key = (await call(`/cards/${me.id}/key`, { method: 'POST' })).key; keep(); },
    replies: id => id ? call(`/cards/${me.id}/rsvps/${id}`, { method: 'DELETE' }) : call(`/cards/${me.id}/rsvps`),
    arrivals: (method = 'GET', at = '', body) => call(`/cards/${me.id}/checkins${at}`, { method, body }),
    async review(method = 'GET', body) { const r = await call(`/cards/${me.id}/review`, { method, body }); if (method === 'PUT') { me.due = false; keep(); } return r; },
    editLink: () => `${location.origin}/create#edit=${me.id}.${me.key}`,
    guestLink: to => `${location.origin}/w/${me.slug}${to ? '?to=' + encodeURIComponent(to) : ''}`,
    // เปิดจากลิงก์แก้ไข หรือเครื่องนี้ถือฉบับเก่ากว่าเซิร์ฟเวอร์: ดึงฉบับล่าสุดมาก่อน
    async boot() {
      if (!this.on) return; ready = call('/config').then(c => { cfg = c; hear.forEach(f => f(state)); }).catch(() => {});
      const L = /^#login=([\w-]+)$/.exec(location.hash); let say = ''; if (L) { history.replaceState(null, '', location.pathname); say = await login(L[1]); }
      const m = /^#edit=([a-f0-9]{16})\.([\w-]{20,})$/.exec(location.hash), was = me;
      if (m) { history.replaceState(null, '', location.pathname); if (me?.id !== m[1]) me = { id: m[1], key: m[2], rev: 0 }; }
      if (!me) return say;
      try {
        const c = await fetchCard(); me.mine = c.mine; me.paid = c.paid; me.slug = c.published ? c.slug : null; me.due = !!c.due; if (c.rev <= me.rev) { keep(); if (me.dirty || (L && !me.key)) this.later(); return say; } // ครั้งก่อนปิดหน้าไปก่อนส่งเสร็จ ส่งต่อให้ครบ
        delete me.dirty;
        if (was?.id !== me.id && localStorage[Draft.key]) localStorage['wedding-draft-old'] = localStorage[Draft.key]; // กันร่างเดิมในเครื่องหาย
        me.rev = c.rev; keep(); Draft.data = Draft.full(c.draft); Draft.write(); location.reload(); // ต้องเปลี่ยนใน Draft ด้วย เพราะหน้านี้เขียนร่างอีกครั้งตอนปิด
        await new Promise(() => {}); // หยุดรอหน้าใหม่ งานที่ต่อจากนี้จะได้ทำหลังโหลดเสร็จ
      } catch (e) { if (m && was?.id !== m[1]) { me = was; if (was) Draft.files(was.id); } return e.message; }
    }
  };
})();
