/** ส่งการ์ดที่กำลังดูให้แฟนช่วยเลือก: แฟนเปิดแล้วเห็นการ์ดที่มีชื่อสองคน พร้อมปุ่มใช้ธีมนี้ต่อได้เลย
    มือถือเปิดแผงแชร์ของเครื่อง เครื่องที่ไม่มีเปิด LINE ให้ */
export async function toPartner(id, a, b) {
  const q = new URLSearchParams({ ...(a.trim() && b.trim() && { a: a.trim(), b: b.trim() }), utm_source: 'line' }); const url = `${location.origin}/preview/${id}?${q}`; const text = 'การ์ดแต่งงานแบบนี้ชอบไหม';
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open(`https://line.me/R/msg/text/?${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
}
