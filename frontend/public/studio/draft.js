/* ฉบับร่างของลูกค้า: เก็บเฉพาะสิ่งที่แก้ ทับบนค่าตั้งต้นของธีม
   หน้าแขก: ได้ร่างมากับหน้าใน window.CARD   หน้าแก้: เก็บในเครื่องก่อนเสมอ แล้วค่อยส่งขึ้นเซิร์ฟเวอร์ (cloud.js)
   รูปร่างข้อมูล: { v, skin, font, date, mapQuery, photos, watchPhoto, giftQr, plan, dress, order, hidden, text: { th, en } }
   รูปที่อัปโหลดแล้วเก็บเป็น "file:<ชื่อไฟล์>" ย้ายเซิร์ฟเวอร์ทีหลังได้โดยไม่ต้องแก้ร่าง */
const CARD = window.CARD || {}; // { mode: 'guest' | 'edit', api, id, slug, draft }
const Draft = {
  key: 'wedding-draft', data: null, base: '',
  read() {
    if (CARD.mode === 'guest') { this.files(CARD.id); return this.data = this.full(CARD.draft); }
    try { const c = JSON.parse(localStorage['wedding-cloud'] || 'null'); if (c) this.files(c.id); const d = JSON.parse(localStorage[this.key]); if (d && d.v === 1 && d.text) this.data = this.full(d); } catch { } return this.data;
  },
  files(id) { this.base = `${CARD.api}/files/${id}/`; },
  images(d, f) { const o = { ...d }; if (o.photos) o.photos = o.photos.map(f); for (const k of ['watchPhoto', 'giftQr']) if (o[k]) o[k] = f(o[k]); return o; },
  full(d) { return this.images(d, s => s.startsWith('file:') ? this.base + s.slice(5) : s); },
  short(d) { return this.images(d, s => this.base && s.startsWith(this.base) ? 'file:' + s.slice(this.base.length) : s); },
  // คืน false เมื่อเก็บไม่ได้ (เช่น พื้นที่เต็ม) หน้าแก้การ์ดจะได้บอกลูกค้าตรง ๆ
  write() { try { localStorage[this.key] = JSON.stringify(this.short(this.data)); return true; } catch { return false; } },
  clear() { this.data = null; try { localStorage.removeItem(this.key); localStorage.removeItem('wedding-cloud'); } catch { } },
  merge(config, text) {
    if (!this.data) return; const { v, text: t, ...c } = this.data;
    Object.assign(config, c); for (const l of ['th', 'en']) Object.assign(text[l], t[l]);
  }
};
Draft.read();
