import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { env } from './env.js';

const scrypt = promisify(crypto.scrypt);
export const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const token = (n = 32) => crypto.randomBytes(n).toString('base64url');
/** AES-256-GCM: [12 iv][16 tag][ข้อมูล] aad ผูกข้อมูลกับที่ใช้งาน ย้ายไปวางช่องอื่นแล้วเปิดไม่ได้ */
export function seal(buf, aad) { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', env.dataKey, iv); c.setAAD(Buffer.from(aad)); const b = Buffer.concat([c.update(buf), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]); }
export function unseal(buf, aad) { const d = crypto.createDecipheriv('aes-256-gcm', env.dataKey, buf.subarray(0, 12)); d.setAAD(Buffer.from(aad)); d.setAuthTag(buf.subarray(12, 28)); return Buffer.concat([d.update(buf.subarray(28)), d.final()]); }
export async function hashPassword(p) { const salt = crypto.randomBytes(16); return `${salt.toString('base64url')}.${(await scrypt(p.normalize('NFC'), salt, 64)).toString('base64url')}`; }
export async function checkPassword(p, stored) { const [s, h] = stored.split('.'); const a = Buffer.from(h, 'base64url'); return crypto.timingSafeEqual(a, await scrypt(p.normalize('NFC'), Buffer.from(s, 'base64url'), 64)); }
