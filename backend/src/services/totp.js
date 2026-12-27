import crypto from 'node:crypto';

/* รหัส 6 หลักเปลี่ยนทุก 30 วินาที ตาม RFC 6238 ใช้กับ Google Authenticator และแอปแบบเดียวกันได้ทุกตัว */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const newSecret = () => [...crypto.randomBytes(32)].map((b) => ABC[b & 31]).join('');
const bytes = (s) => { let n = 0; let v = 0; const out = []; for (const c of s) { v = (v << 5) | ABC.indexOf(c); n += 5; if (n >= 8) { n -= 8; out.push((v >> n) & 255); v &= (1 << n) - 1; } } return Buffer.from(out); };
export const stepNow = () => Math.floor(Date.now() / 30e3);
export function codeAt(secret, step) {
  const m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(step)); const h = crypto.createHmac('sha1', bytes(secret)).update(m).digest(); const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
/** คืนช่วงเวลาที่รหัสตรง หรือ 0 เผื่อนาฬิกาคลาดหนึ่งช่วง และไม่รับช่วงที่ใช้ไปแล้ว */
export function match(secret, code, used = 0) {
  const c = String(code ?? '').replace(/\s/g, ''); if (!/^\d{6}$/.test(c)) return 0; const now = stepNow();
  for (const s of [now, now - 1, now + 1]) if (s > used && crypto.timingSafeEqual(Buffer.from(codeAt(secret, s)), Buffer.from(c))) return s;
  return 0;
}
