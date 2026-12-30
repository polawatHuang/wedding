/** รายชื่อสถานที่จาก Google (Places API New) และแกะลิงก์แชร์ของแอปแผนที่
    คืน { list } หรือ { fail } ให้ผู้ดูแลอ่านสาเหตุ ไม่โยน error และไม่ส่ง key หรือคำค้นของลูกค้าลง log */
const WHY = { API_KEY_INVALID: 'key', API_KEY_HTTP_REFERRER_BLOCKED: 'limit', API_KEY_IP_ADDRESS_BLOCKED: 'limit', API_KEY_SERVICE_BLOCKED: 'limit', SERVICE_DISABLED: 'off', BILLING_DISABLED: 'money' };
// เอนไปทางไทยก่อน แต่ไม่ตัดต่างประเทศทิ้ง บางคู่จัดงานที่อื่น
const THAI = { rectangle: { low: { latitude: 5.6, longitude: 97.3 }, high: { latitude: 20.5, longitude: 105.7 } } };
export async function suggest({ key, q }) {
  let r; let j;
  try {
    r = await fetch('https://places.googleapis.com/v1/places:autocomplete', { method: 'POST', headers: { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ input: q, languageCode: 'th', regionCode: 'TH', locationBias: THAI }), signal: AbortSignal.timeout(6e3) });
    j = await r.json().catch(() => ({}));
  } catch { return { fail: 'offline' }; }
  if (!r.ok) return { fail: r.status === 429 ? 'busy' : WHY[j.error?.details?.find((d) => WHY[d.reason])?.reason] || (r.status === 403 ? 'off' : 'offline') };
  const list = (j.suggestions ?? []).map((s) => s.placePrediction?.structuredFormat).filter((f) => f?.mainText?.text).slice(0, 5);
  return { list: list.map((f) => ({ name: f.mainText.text.slice(0, 80), area: (f.secondaryText?.text ?? '').replace(/[\s,]*ประเทศไทย$/, '').slice(0, 78) })) };
}

/* ลิงก์แชร์เป็นลิงก์ย่อ ต้องตามไปดูว่าชี้ที่ไหน ตามเฉพาะโดเมนของ Google ที่รู้จัก
   ไม่งั้นมีคนใช้เซิร์ฟเวอร์เราเป็นทางผ่านไปเรียกที่อยู่ภายในได้ */
const SHORT = /^(maps\.app\.goo\.gl|goo\.gl)$/; const MAPS = /^(www\.|maps\.)?google\.(com|co\.th)$/;
const read = (s) => { try { const u = new URL(s); return u.protocol === 'https:' && !u.port && !u.username ? u : null; } catch { return null; } };
export async function follow(link) {
  let u = read(link); if (!u || !SHORT.test(u.hostname) || (u.hostname === 'goo.gl' && !u.pathname.startsWith('/maps/'))) return null;
  for (let i = 0; i < 5; i += 1) {
    let r; try { r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(6e3) }); } catch { return null; }
    const to = r.headers.get('location'); r.body?.cancel().catch(() => {}); if (!to) return null;
    u = read(new URL(to, u).href); if (u?.hostname === 'consent.google.com') u = read(u.searchParams.get('continue'));
    if (!u) return null; if (MAPS.test(u.hostname) && (u.pathname.startsWith('/maps') || u.hostname.startsWith('maps.'))) return u.href; if (!SHORT.test(u.hostname)) return null;
  }
  return null;
}
