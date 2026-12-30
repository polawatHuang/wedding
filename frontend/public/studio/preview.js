/* ปุ่มของหน้าตัวอย่างธีม: เลือกแล้วส่งธีมกลับไปแท็บเดิมที่ลูกค้าเปิดค้างไว้ จะได้ไม่เหลือสองแท็บ */
{
  const $ = id => document.getElementById(id), { id, a, b } = document.body.dataset;
  // แท็บเดิมอาจถูกปิด หรือแอปอย่าง LINE เปิดทับในหน้าเดียวกัน จึงต้องทำงานต่อในแท็บนี้ได้
  const tab = () => { try { return window.opener && !opener.closed && typeof opener.pickTheme === 'function' ? opener : null; } catch { return null; } };
  // มือถือหลายรุ่นไม่ยอมให้เว็บปิดแท็บ สั่งปิดแล้วยังอยู่ต้องพาไปต่อในแท็บนี้เอง ห้ามปล่อยให้ปุ่มดูเหมือนเสีย
  const shut = next => { window.close(); setTimeout(next, 350); };
  // กลับไปหน้าเดิมของรายการธีม (หน้า 2 หรือคำค้นอยู่ใน URL ที่มา) ไม่ใช้ history.back เพราะอาจไปย้อนการ์ดในกรอบแทน
  const list = () => { let q = ''; try { const r = new URL(document.referrer); if (r.origin === location.origin && r.pathname === '/create') q = r.search; } catch { /* เปิดจากลิงก์ตรง */ } location.replace(`/create${q}#themes`); };
  // ใช้ replace ทั้งสองทาง หน้าตัวอย่างต้องไม่ค้างในประวัติ ไม่งั้นกดย้อนกลับจากหน้าแต่งการ์ดแล้วเด้งมาที่นี่
  // จอคอมเตี้ยกว่ามือถือ ถ้าปล่อยเต็มจอหัวการ์ดจะถูกตัด จึงวาดเท่ามือถือแล้วย่อทั้งใบ
  const view = $('view'), f = view.firstElementChild, fit = () => { const wide = view.clientWidth >= 700, H = view.clientHeight, h = Math.max(H, 844), k = H / h; view.classList.toggle('phone', wide); f.style.cssText = wide ? `width:430px;height:${h}px;transform:scale(${k}) translateX(-50%)` : ''; };
  fit(); addEventListener('resize', fit);
  $('back').onclick = () => tab() ? shut(list) : list();
  const take = () => {
    try { const old = JSON.parse(localStorage['wedding-start'] || 'null') || {}; localStorage['wedding-start'] = JSON.stringify({ ...old, ...(a && b && { a, b }), skin: id }); } catch { /* ไปต่อได้ แค่ต้องเลือกธีมอีกครั้ง */ }
    location.replace('/create#themes');
  };
  $('use').onclick = () => { const t = tab(); if (!t) return take(); t.pickTheme(id); shut(take); };
}
