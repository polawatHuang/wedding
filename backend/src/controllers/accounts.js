import { seal, unseal } from '../crypto.js';
import { AppError } from '../errors.js';
import { env } from '../env.js';
import { audit } from '../repositories/accounts.js';
import * as admins from '../services/admins.js';
import * as auth from '../services/auth.js';
import * as chat from '../services/chat.js';
import * as places from '../services/places.js';
import * as songs from '../services/songs.js';
import * as cards from '../services/cards.js';
import * as articles from '../services/articles.js';
import * as reviews from '../services/reviews.js';
import * as codes from '../services/codes.js';
import * as stats from '../services/stats.js';
import * as pay from '../services/payments.js';
import * as settings from '../services/settings.js';

export const config = async (req, res) => res.json(await settings.forWeb());
export const codeCheck = async (req, res) => res.json(await codes.check(req.params.code));
export const hit = async (req, res) => { await stats.hit(req.body); res.status(204).end(); };
export const view = async (req, res) => { await stats.view(req.body); res.status(204).end(); };
export const chatReply = async (req, res) => res.json(await chat.reply(req.body));
export const placeSearch = async (req, res) => res.json(await places.suggest(req.body));
export const placeLink = async (req, res) => res.json(await places.open(req.body));
export const placeTest = async (req, res) => res.json(await places.check());
export const songSearch = async (req, res) => res.json(await songs.search(req.body));
export const songName = async (req, res) => res.json(await songs.named(req.body));
export const songTest = async (req, res) => res.json(await songs.check());
export const chatTest = async (req, res) => res.json(await chat.check());
/* ---------- LINE ---------- */
const COOKIE = 'line_flow'; const cookie = { httpOnly: true, sameSite: 'lax', secure: env.apiUrl.startsWith('https'), path: '/api/auth/line', maxAge: 10 * 6e4 };
export const lineStart = async (req, res) => { const { flow, url } = await auth.start({ web: String(req.query.web || ''), challenge: String(req.query.c || '') }); res.cookie(COOKIE, seal(Buffer.from(JSON.stringify(flow)), COOKIE).toString('base64url'), cookie).redirect(url); };
export const lineCallback = async (req, res) => {
  let flow = null; try { flow = JSON.parse(unseal(Buffer.from(/(?:^|; )line_flow=([\w-]+)/.exec(req.headers.cookie || '')?.[1] ?? '', 'base64url'), COOKIE)); } catch { /* คุกกี้หายหรือหมดอายุ */ }
  res.clearCookie(COOKIE, { ...cookie, maxAge: undefined });
  try { res.redirect(await auth.finish(flow, { state: req.query.state, code: req.query.code })); } catch (e) { if (!(e instanceof AppError)) throw e; const web = flow?.web || env.origins[0]; if (!web) throw e; res.redirect(`${web}/#login=fail`); }
};
export const exchange = async (req, res) => res.json(await auth.exchange(req.body));
export const signOut = async (req, res) => res.json(await auth.signOut(req.get('authorization')));
export const requireUser = async (req, res, next) => { req.user = await auth.whoami(req.get('authorization'), 'user'); if (!req.user) throw new AppError(401, 'sign_in', 'เข้าสู่ระบบด้วย LINE อีกครั้ง'); next(); };
export const leave = async (req, res) => res.json(await auth.leave(req.user));
export const myCards = async (req, res) => res.json({ list: await cards.mine(req.user) });
/* ---------- การ์ดของฉัน ---------- */
export const claim = async (req, res) => { const u = await auth.whoami(req.get('x-session') ? `Bearer ${req.get('x-session')}` : '', 'user'); if (!u) throw new AppError(401, 'sign_in', 'เข้าสู่ระบบด้วย LINE อีกครั้ง'); res.json(await cards.claim(req.card, u)); };
export const newKey = async (req, res) => res.json(await cards.newKey(req.card));
export const payStatus = async (req, res) => res.json(await pay.status(req.card));
export const payCode = async (req, res) => res.json(await pay.status(await codes.apply(req.card, req.body?.code)));
export const paySlip = async (req, res) => res.status(201).json(await pay.submit(req.card, req.body));
/* ---------- ผู้ดูแล ---------- */
export const adminLogin = async (req, res) => { const { id, token } = await auth.adminLogin(req.body); await audit(id, 'login', req.ip); res.json({ token }); };
export const requireAdmin = async (req, res, next) => { req.admin = await auth.whoAdmin(req.get('authorization')); if (!req.admin) throw new AppError(401, 'sign_in', 'เข้าสู่ระบบอีกครั้ง'); next(); };
export const overview = async (req, res) => res.json({ totals: await pay.totals(), settings: await settings.forAdmin(), used: await settings.skinsUsed(), chatToday: await chat.used(), placesToday: await places.used(), songsToday: await songs.used(), callback: `${env.apiUrl}/api/auth/line/callback` });
export const saveSettings = async (req, res) => {
  const changed = await settings.save(req.body, async () => { if (req.body.confirm === undefined) throw new AppError(403, 'need_confirm', 'กรอกรหัสผ่านของคุณเพื่อยืนยันการเปลี่ยนบัญชีรับเงินหรือ LINE'); await admins.confirm(req.admin, req.body.confirm); }); const rest = changed.filter((k) => k !== 'free');
  if (changed.includes('free')) await audit(req.admin, req.body.free ? 'free.on' : 'free.off');
  if (rest.length) await audit(req.admin, 'settings.save', rest.join(','));
  res.json(await settings.forAdmin());
};
export const payments = async (req, res) => res.json({ list: await pay.list(String(req.query.status || '')) });
export const slip = async (req, res) => { const s = await pay.slip(req.params.pid); res.type(s.type).send(s.b); };
export const refund = async (req, res) => { await pay.refund(req.params.pid); await audit(req.admin, 'payment.refund', req.params.pid); res.json({ ok: true }); };
export const decide = async (req, res) => { const ok = req.body?.ok === true; await pay.decide(req.params.pid, ok); await audit(req.admin, ok ? 'payment.approve' : 'payment.reject', req.params.pid); res.json({ ok: true }); };
export const report = async (req, res) => res.json(await stats.report(req.query.days));
export const news = async (req, res) => res.set('Cache-Control', 'public, max-age=30').json(await ('page' in req.query || 'q' in req.query ? articles.shelf(req.query) : articles.live()));
export const newsOne = async (req, res) => res.set('Cache-Control', 'public, max-age=30').json(await articles.read(req.params.slug));
export const newsList = async (req, res) => res.json(await articles.list());
export const newsGet = async (req, res) => res.json(await articles.get(req.params.nid));
export const newsAdd = async (req, res) => { const a = await articles.add(req.body); await audit(req.admin, 'news.add', a.slug); res.status(201).json(a); };
export const newsSave = async (req, res) => { const a = await articles.save(req.params.nid, req.body); await audit(req.admin, 'news.save', a.slug); res.json(a); };
export const newsLive = async (req, res) => { const on = req.body?.live === true; const a = await articles.publish(req.params.nid, on); await audit(req.admin, on ? 'news.on' : 'news.off', a.slug); res.json(a); };
export const newsRemove = async (req, res) => { const a = await articles.remove(req.params.nid); await audit(req.admin, 'news.delete', a.slug); res.json({ ok: true }); };
export const newsImage = async (req, res) => res.status(201).json(await articles.image(req.body));

export const reviewLive = async (req, res) => res.set('Cache-Control', 'public, max-age=30').json(await reviews.live());
export const reviewList = async (req, res) => res.json(await reviews.list());
export const reviewAdd = async (req, res) => { const r = await reviews.add(req.body); await audit(req.admin, 'review.add', r.name); res.status(201).json(r); };
export const reviewSave = async (req, res) => { const r = await reviews.save(req.params.rid, req.body); await audit(req.admin, `review.${r.status}`, r.name); res.json(r); };
export const reviewRemove = async (req, res) => { const r = await reviews.remove(req.params.rid); await audit(req.admin, 'review.delete', r.name); res.json({ ok: true }); };

export const codeList = async (req, res) => res.json({ list: await codes.list() });
export const codeAdd = async (req, res) => { const k = await codes.add(req.body); await audit(req.admin, 'code.add', k.code); res.status(201).json(k); };
export const codeSet = async (req, res) => { const on = req.body?.active === true; await audit(req.admin, on ? 'code.on' : 'code.off', await codes.toggle(req.params.code, on)); res.json({ ok: true }); };
export const codePayout = async (req, res) => { const k = await codes.payout(req.params.code, req.body?.amount); await audit(req.admin, 'code.payout', `${k} ${req.body.amount} บาท`); res.json({ ok: true }); };
export const search = async (req, res) => res.json({ list: await cards.search(String(req.query.q || '').trim().slice(0, 60)) });
export const grant = async (req, res) => { await cards.grant(req.params.cid); await audit(req.admin, 'card.grant', req.params.cid); res.json({ ok: true }); };
export const remove = async (req, res) => { await cards.remove(req.params.cid); await audit(req.admin, 'card.delete', req.params.cid); res.json({ ok: true }); };
export const adminList = async (req, res) => res.json({ list: await admins.list(req.admin) });
export const adminAdd = async (req, res) => { const a = await admins.add(req.admin, req.body); await audit(req.admin, 'admin.add', a.username); res.status(201).json(a); };
export const adminReset = async (req, res) => { const a = await admins.reset(req.admin, req.params.aid, req.body); await audit(req.admin, 'admin.reset', a.username); res.json(a); };
export const adminRemove = async (req, res) => { const a = await admins.remove(req.admin, req.params.aid, req.body); await audit(req.admin, 'admin.delete', a.username); res.json({ ok: true }); };
export const myPassword = async (req, res) => { await admins.changePassword(req.admin, auth.sessionHash(req.get('authorization')), req.body); await audit(req.admin, 'password.change'); res.json({ ok: true }); };
export const twofaStart = async (req, res) => res.json(await admins.twofaStart(req.admin, req.body));
export const twofaOn = async (req, res) => { await admins.twofaOn(req.admin, auth.sessionHash(req.get('authorization')), req.body); await audit(req.admin, 'twofa.on'); res.json({ ok: true }); };
export const twofaOff = async (req, res) => { await admins.twofaOff(req.admin, req.body); await audit(req.admin, 'twofa.off'); res.json({ ok: true }); };
export const history = async (req, res) => res.json(await admins.history(req.query.before));
