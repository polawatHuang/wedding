/* จำว่าลูกค้ามาจากไหนและใช้โค้ดอะไร ใช้ทั้งหน้าขายและหน้าทำการ์ด ไม่อยู่บนการ์ดของแขก
   ส่งขึ้นเซิร์ฟเวอร์เฉพาะ "ขั้นไหน มาจากช่องทางไหน" วันละครั้งต่อเครื่อง ไม่มีรหัสประจำตัว */
const Track = window.Track = (() => {
  const base = document.currentScript?.dataset.api || window.CARD?.api || '', q = new URLSearchParams(location.search), MONTH = 30 * 864e5;
  const get = k => { try { const v = JSON.parse(localStorage[k] || 'null'); return v && Date.now() - v.at < MONTH ? v.v : null; } catch { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage[k] = JSON.stringify({ v, at: Date.now() }); } catch { } };
  const clean = s => String(s || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
  const NAMES = [['google', /google/], ['facebook', /facebook|fb\.|^fb$|messenger/], ['instagram', /instagram|^ig$/], ['tiktok', /tiktok/], ['line', /line\.(me|biz)|^line$|lineoa/]];
  function from() {
    if (q.get('from') === 'card') return 'card'; if (clean(q.get('code'))) return 'partner';
    const known = s => NAMES.find(([, r]) => r.test(s))?.[0], tag = (q.get('utm_source') || '').toLowerCase(); if (tag) return known(tag) || 'other';
    // แอปบางตัวไม่ส่งที่มาให้ แต่แนบรหัสโฆษณาไว้ในลิงก์
    if (q.has('fbclid')) return 'facebook'; if (q.has('ttclid')) return 'tiktok'; if (q.has('gclid')) return 'google';
    try { const h = new URL(document.referrer).host; if (h && h !== location.host) return known(h) || 'other'; } catch { } return null;
  }
  const now = from(); if (now) put('wedding-from', now); if (clean(q.get('code'))) put('wedding-code', clean(q.get('code')));
  const day = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
  const me = {
    deal: null, get source() { return get('wedding-from') || 'direct'; }, get code() { return get('wedding-code'); }, drop() { put('wedding-code', null); me.deal = null; }, clean,
    hit(step) {
      // เครื่องของผู้ดูแลไม่นับ ตัวเลขจึงเป็นลูกค้าจริง
      try { if (!base || localStorage['ww-staff']) return; const s = JSON.parse(localStorage['ww-seen'] || '{}'), d = day(), done = s.d === d ? s.s : []; if (done.includes(step)) return; localStorage['ww-seen'] = JSON.stringify({ d, s: [...done, step] }); } catch { return; }
      fetch(`${base}/api/hit`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ step, source: me.source }) }).catch(() => { });
    },
    ready: Promise.resolve()
  };
  // โค้ดในลิงก์ผิดหรือถูกปิดแล้ว ลืมไปเงียบ ๆ ลูกค้าไม่ได้พิมพ์เอง
  if (me.code && base) me.ready = fetch(`${base}/api/codes/${me.code}`).then(async r => { if (r.ok) { me.deal = await r.json(); dispatchEvent(new Event('ww-deal')); } else if (r.status === 404) me.drop(); }).catch(() => { });
  me.hit('visit'); return me;
})();
