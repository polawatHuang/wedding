/* ฉบับร่างของลูกค้า: เก็บเฉพาะสิ่งที่แก้ ทับบนค่าตั้งต้นของธีม
   ต้นแบบนี้เก็บในเครื่องลูกค้า พอมีระบบสมาชิกให้เปลี่ยนแค่ read/write ไปเรียกเซิร์ฟเวอร์
   รูปร่างข้อมูล: { v, skin, font, date, mapQuery, photos, watchPhoto, giftQr, plan, dress, order, hidden, text: { th, en } } */
const Draft = {
  key: 'wedding-draft', data: null,
  read() { try { const d = JSON.parse(localStorage[this.key]); if (d && d.v === 1 && d.text) this.data = d; } catch { } return this.data; },
  // คืน false เมื่อเก็บไม่ได้ (เช่น พื้นที่เต็ม) หน้าแก้การ์ดจะได้บอกลูกค้าตรง ๆ
  write() { try { localStorage[this.key] = JSON.stringify(this.data); return true; } catch { return false; } },
  clear() { this.data = null; try { localStorage.removeItem(this.key); } catch { } },
  merge(config, text) {
    if (!this.data) return; const { v, text: t, ...c } = this.data;
    Object.assign(config, c); for (const l of ['th', 'en']) Object.assign(text[l], t[l]);
  }
};
Draft.read();
