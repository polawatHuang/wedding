/* ปุ่มของหน้าตัวอย่างธีม: เลือกแล้วส่งธีมกลับไปแท็บเดิมที่ลูกค้าเปิดค้างไว้ จะได้ไม่เหลือสองแท็บ */
{
  const $ = id => document.getElementById(id), { id, a, b } = document.body.dataset;
  // แท็บเดิมอาจถูกปิด หรือแอปอย่าง LINE เปิดทับในหน้าเดียวกัน จึงต้องทำงานต่อในแท็บนี้ได้
  const tab = () => { try { return window.opener && !opener.closed && typeof opener.pickTheme === 'function' ? opener : null; } catch { return null; } };
  const shut = say => { window.close(); setTimeout(() => { $('said').textContent = say; $('said').hidden = false; }, 400); };
  // จอคอมเตี้ยกว่ามือถือ ถ้าปล่อยเต็มจอหัวการ์ดจะถูกตัด จึงวาดเท่ามือถือแล้วย่อทั้งใบ
  const view = $('view'), f = view.firstElementChild, fit = () => { const wide = view.clientWidth >= 700, H = view.clientHeight, h = Math.max(H, 844), k = H / h; view.classList.toggle('phone', wide); f.style.cssText = wide ? `width:430px;height:${h}px;transform:scale(${k}) translateX(-50%)` : ''; };
  fit(); addEventListener('resize', fit);
  $('back').onclick = () => { if (tab()) shut('กลับไปที่แท็บเดิมเพื่อดูธีมอื่น'); else if (history.length > 1 && document.referrer.startsWith(location.origin)) history.back(); else location.href = '/create'; };
  $('use').onclick = () => {
    const t = tab(); if (t) { t.pickTheme(id); return shut('เลือกธีมแล้ว กลับไปทำต่อที่แท็บเดิม'); }
    try { const old = JSON.parse(localStorage['wedding-start'] || 'null') || {}; localStorage['wedding-start'] = JSON.stringify({ ...old, ...(a && b && { a, b }), skin: id }); } catch { /* ไปต่อได้ แค่ต้องเลือกธีมอีกครั้ง */ }
    location.href = '/create';
  };
}
