/** ค้นเพลงจาก YouTube Data API (ฟรี มีโควตาต่อวัน) และถามชื่อเพลงจากลิงก์ด้วย oEmbed ซึ่งไม่ต้องใช้ key
    คืน { list } { song } หรือ { fail } ไม่โยน error และไม่ส่ง key หรือคำค้นของลูกค้าลง log */
const WHY = { quotaExceeded: 'quota', rateLimitExceeded: 'quota', keyInvalid: 'key', API_KEY_INVALID: 'key', accessNotConfigured: 'off', SERVICE_DISABLED: 'off', ipRefererBlocked: 'limit', API_KEY_HTTP_REFERRER_BLOCKED: 'limit', API_KEY_IP_ADDRESS_BLOCKED: 'limit', API_KEY_SERVICE_BLOCKED: 'limit' };
// ชื่อที่ได้มาเข้ารหัสแบบ HTML หน้าเว็บวาดเป็นข้อความล้วน จึงต้องถอดก่อน
const plain = (s, n) => String(s ?? '').replace(/&(?:#(\d+)|(amp|lt|gt|quot|apos));/g, (_, d, k) => (d ? String.fromCodePoint(Math.min(Number(d), 0x10ffff)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k])).trim().slice(0, n);
export async function search({ key, q }) {
  let r; let j;
  // เอาเฉพาะคลิปหมวดเพลงที่เจ้าของยอมให้เล่นนอก YouTube ไม่งั้นเลือกไปแล้วแขกกดฟังไม่ได้
  const p = new URLSearchParams({ part: 'snippet', type: 'video', videoEmbeddable: 'true', videoSyndicated: 'true', videoCategoryId: '10', safeSearch: 'strict', regionCode: 'TH', relevanceLanguage: 'th', maxResults: '8', q });
  try {
    r = await fetch(`https://www.googleapis.com/youtube/v3/search?${p}`, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(8e3) });
    j = await r.json().catch(() => ({}));
  } catch { return { fail: 'offline' }; }
  if (!r.ok) { const e = j.error ?? {}; const why = [...(e.details ?? []), ...(e.errors ?? [])].map((d) => WHY[d.reason]).find(Boolean); return { fail: why || (r.status === 403 ? 'off' : r.status === 429 ? 'quota' : 'offline') }; }
  return { list: (j.items ?? []).filter((v) => /^[\w-]{11}$/.test(v.id?.videoId)).map((v) => ({ k: 'yt', id: v.id.videoId, title: plain(v.snippet?.title, 150), by: plain(v.snippet?.channelTitle, 100) })) };
}
// ที่อยู่ประกอบจากรหัสที่ตรวจรูปแบบแล้วเท่านั้น ไม่รับลิงก์จากลูกค้าตรง ๆ เซิร์ฟเวอร์จึงไม่ถูกใช้ไปเรียกที่อื่น
const ASK = {
  yt: (id) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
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
