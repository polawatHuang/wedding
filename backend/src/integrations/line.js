import { AppError } from '../errors.js';

/** LINE Login v2.1 https://developers.line.biz/en/docs/line-login/integrate-line-login/ */
export const host = { auth: 'https://access.line.me/oauth2/v2.1/authorize', api: 'https://api.line.me' };
export const authorizeUrl = (o) => `${host.auth}?${new URLSearchParams({ response_type: 'code', client_id: o.channel, redirect_uri: o.redirect, state: o.state, nonce: o.nonce, scope: 'profile openid', code_challenge: o.challenge, code_challenge_method: 'S256', ui_locales: 'th' })}`;
async function post(path, form) {
  let r; try { r = await fetch(host.api + path, { method: 'POST', body: new URLSearchParams(form), signal: AbortSignal.timeout(10e3) }); } catch { throw new AppError(502, 'line_down', 'เชื่อมต่อ LINE ไม่ได้ ลองใหม่อีกครั้ง'); }
  if (!r.ok) throw new AppError(401, 'line_rejected', 'LINE ไม่ยืนยันการเข้าสู่ระบบ ลองใหม่จากหน้าการ์ด'); return r.json();
}
export async function identify(o) {
  const t = await post('/oauth2/v2.1/token', { grant_type: 'authorization_code', code: o.code, redirect_uri: o.redirect, client_id: o.channel, client_secret: o.secret, code_verifier: o.verifier });
  const c = await post('/oauth2/v2.1/verify', { id_token: t.id_token || '', client_id: o.channel, nonce: o.nonce });
  if (c.iss !== 'https://access.line.me' || c.aud !== o.channel || c.nonce !== o.nonce || !c.sub || c.exp * 1000 < Date.now()) throw new AppError(401, 'line_rejected', 'LINE ไม่ยืนยันการเข้าสู่ระบบ ลองใหม่จากหน้าการ์ด');
  return { sub: c.sub, name: c.name };
}
