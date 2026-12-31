/** ถามชื่อเพลงจากลิงก์ด้วย oEmbed ซึ่งฟรีและไม่ต้องใช้ key คืน { song } หรือ { fail } ไม่โยน error */
// ชื่อที่ได้มาเข้ารหัสแบบ HTML หน้าเว็บวาดเป็นข้อความล้วน จึงต้องถอดก่อน
const plain = (s, n) => String(s ?? '').replace(/&(?:#(\d+)|(amp|lt|gt|quot|apos));/g, (_, d, k) => (d ? String.fromCodePoint(Math.min(Number(d), 0x10ffff)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k])).trim().slice(0, n);
// ที่อยู่ประกอบจากรหัสที่ตรวจรูปแบบแล้วเท่านั้น ไม่รับลิงก์จากลูกค้าตรง ๆ เซิร์ฟเวอร์จึงไม่ถูกใช้ไปเรียกที่อื่น
const ASK = {
  sc: (id) => `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(`https://soundcloud.com/${id}`)}`,
  sp: (id) => `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/${id}`)}`,
};
export async function named({ k, id }) {
  try {
    const r = await fetch(ASK[k](id), { signal: AbortSignal.timeout(6e3) }); r.ok || r.body?.cancel().catch(() => {});
    // 401/403 = เจ้าของไม่ให้ฝัง 400/404 = ไม่มีเพลงนี้
    if (!r.ok) return { fail: r.status === 401 || r.status === 403 ? 'locked' : r.status === 400 || r.status === 404 ? 'gone' : 'offline' };
    const j = await r.json(); const by = plain(j.author_name, 100); const t = plain(j.title, 300);
    // SoundCloud ต่อชื่อศิลปินไว้ท้ายชื่อเพลงแล้ว ตัดออกจะได้ไม่ขึ้นซ้ำสองรอบ
    return { song: { k, id, title: (by && t.endsWith(` by ${by}`) ? t.slice(0, -by.length - 4) : t).slice(0, 150), by } };
  } catch { return { fail: 'offline' }; }
}
