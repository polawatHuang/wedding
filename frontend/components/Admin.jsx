'use client';
import { isOver, thaiDay } from '../lib/day.js';
import { fresh, latest } from '../lib/catalog.js';
import { THEMES } from '../lib/themes.js';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { oops, toast } from '../lib/toast.js';
import Desk, { Badge, Icon, PAGES } from './Desk.jsx';
import News from './News.jsx';
import Praise from './Praise.jsx';
import { call } from './useRoom.js';

const day = (s) => new Date(s).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export default function Admin({ api }) {
  const [token, setToken] = useState(undefined);
  useEffect(() => { try { setToken(sessionStorage.admin || ''); } catch { setToken(''); } }, []);
  const ask = useCallback(async (p, o = {}) => {
    const auth = { Authorization: `Bearer ${token}` }; try {
      const r = await call(`${api}/api/admin${p}`, { ...o, headers: auth });
      // ราคาหรือวันสิ้นสุดเปลี่ยน ทุกหน้าต้องเปลี่ยนตามเลย ยิงซ้ำอีกครั้งเพราะหลังบ้านบางโปรเซสจำค่าเก่าไว้ได้ถึง 10 วินาที
      if (p === '/settings' && o.method === 'PUT') { const fresh = () => fetch('/refresh', { method: 'POST', headers: auth, keepalive: true }).catch(() => {}); await fresh(); setTimeout(fresh, 12000); }
      return r;
    } catch (e) { if (e.code === 'sign_in') { sessionStorage.removeItem('admin'); setToken(''); } throw e; } }, [api, token]);
  const [code, setCode] = useState(false); const [note, setNote] = useState('');
  if (token === undefined) return null;
  if (!token) return (
    <main className="adm-in"><form className="setup" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); try { const r = await call(`${api}/api/admin/login`, { method: 'POST', body: Object.fromEntries(f) }); sessionStorage.admin = r.token; try { localStorage['ww-staff'] = '1'; } catch { /* ไม่เป็นไร */ } setCode(false); setNote(''); setToken(r.token); } catch (x) { if (x.code === 'need_code') setCode(true); else oops(x); } }}>
      <img src="/brand/header-wine.svg" width="165" height="52" alt="JQ Wedding" /><h1>เข้าสู่ระบบผู้ดูแล</h1>{note && <p className="note" role="status">{note}</p>}
      <label htmlFor="u">ชื่อผู้ใช้</label><input id="u" name="username" autoComplete="username" required /><label htmlFor="p">รหัสผ่าน</label><input id="p" name="password" type="password" autoComplete="current-password" required />{code && <><label htmlFor="c">รหัส 6 หลักจากแอปยืนยันตัวตน</label><input id="c" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} autoFocus required /></>}<button className="main">เข้าสู่ระบบ</button></form></main>);
  return <Panel ask={ask} api={api} token={token} out={async (why) => { setNote(typeof why === 'string' ? why : ''); try { await call(`${api}/api/auth/sign-out`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }); } catch { /* ออกจากเครื่องนี้ต่อ */ } sessionStorage.removeItem('admin'); setToken(''); }} />;
}
function Panel({ ask, api, token, out }) {
  const [tab, setTab] = useState('home'); const [o, setO] = useState(null);
  // จำหน้าไว้ในลิงก์ รีเฟรชหรือกดย้อนกลับแล้วยังอยู่หน้าเดิม
  useEffect(() => { const f = () => { const k = location.hash.slice(1); setTab(Object.hasOwn(PAGES, k) ? k : 'home'); }; f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const go = (k) => { location.hash = k; };
  const load = useCallback(() => ask('/overview').then(setO).catch(oops), [ask]); useEffect(() => { load(); }, [load, tab]);
  // เปิดค้างไว้โดยไม่มีใครแตะ 30 นาที ออกให้เอง กันคนอื่นมาใช้ต่อ
  const leave = useRef(out); leave.current = out;
  useEffect(() => {
    let at = Date.now(); const touch = () => { if (Date.now() - at < 18e5) at = Date.now(); }; const look = () => { if (Date.now() - at >= 18e5) { clearInterval(t); leave.current('ออกจากระบบให้แล้ว เพราะไม่มีการใช้งาน 30 นาที'); } };
    const t = setInterval(look, 15e3); const on = ['pointerdown', 'keydown', 'scroll']; on.forEach((k) => addEventListener(k, touch, { passive: true, capture: true })); document.addEventListener('visibilitychange', look);
    return () => { clearInterval(t); on.forEach((k) => removeEventListener(k, touch, { capture: true })); document.removeEventListener('visibilitychange', look); };
  }, []);
  return (
    <Desk tab={tab} go={go} wait={o?.totals.review ?? 0} free={o?.settings.free} out={out}>
      {tab === 'home' && <>{o ? <Kpi t={o.totals} go={go} /> : <div className="kpi" aria-hidden="true">{[1, 2, 3, 4].map((i) => <div key={i} />)}</div>}{o && <Beta ask={ask} on={o.settings.free} until={o.settings.free_until} ready={Boolean(o.settings.promptpay)} changed={load} />}<Stats ask={ask} /></>}
      {tab === 'pay' && <Pay ask={ask} api={api} token={token} changed={load} />}{tab === 'codes' && <Codes ask={ask} />}{tab === 'cards' && <Cards ask={ask} changed={load} />}{tab === 'hot' && o && <Hot ask={ask} o={o} changed={load} />}{tab === 'news' && <News ask={ask} api={api} token={token} />}{tab === 'praise' && <Praise ask={ask} />}{tab === 'set' && o && <Settings ask={ask} api={api} o={o} changed={load} />}{tab === 'team' && <Team ask={ask} />}{tab === 'log' && <Log ask={ask} />}
    </Desk>);
}
/** ตัวเลขสี่ช่องกดไปหน้าที่จัดการเรื่องนั้นได้เลย */
function Kpi({ t, go }) {
  return (<div className="kpi">{[['pay', 'pay', 'รอตรวจสลิป', t.review, 'รายการ'], ['cash', 'pay', 'รายรับทั้งหมด', Number(t.income).toLocaleString(), 'บาท'], ['cards', 'cards', 'การ์ดทั้งหมด', t.cards, 'ใบ'], ['sent', 'cards', 'ส่งแขกแล้ว', t.published, 'ใบ']].map(([i, k, n, v, u]) => <button type="button" key={i} className={i === 'pay' && t.review > 0 ? 'hey' : undefined} onClick={() => go(k)}><span><Icon n={i} />{n}</span><b>{v}<small>{u}</small></b></button>)}</div>);
}
const KIND = { review: 'wait', checking: 'wait', paid: 'ok', rejected: 'bad' };
const SAY = { review: 'รอตรวจ', checking: 'รอตรวจ', paid: 'จ่ายแล้ว', rejected: 'ไม่ผ่าน', refunded: 'คืนเงินแล้ว' };
function Pay({ ask, api, token, changed }) {
  const [st, setSt] = useState('review'); const [list, setList] = useState(null); const [img, setImg] = useState({}); const [sure, setSure] = useState(null);
  const load = useCallback(() => ask(`/payments?status=${st}`).then((r) => setList(r.list)).catch(oops), [ask, st]); useEffect(() => { setList(null); load(); }, [load]);
  const see = async (id) => { const r = await fetch(`${api}/api/admin/payments/${id}/slip`, { headers: { Authorization: `Bearer ${token}` } }); if (!r.ok) { toast.bad('ไม่พบรูปสลิปนี้'); return; } const u = URL.createObjectURL(await r.blob()); setImg((o) => ({ ...o, [id]: u })); };
  const decide = async (id, ok) => { try { await ask(`/payments/${id}`, { method: 'POST', body: { ok } }); toast.ok(ok ? 'อนุมัติแล้ว ลูกค้าสร้างลิงก์ได้เลย' : 'บันทึกว่าไม่พบยอด ลูกค้าส่งสลิปใหม่ได้'); } catch (e) { oops(e); } load(); changed(); };
  // แอดมินโอนคืนเองนอกระบบ ปุ่มนี้แค่บันทึกและล็อกการ์ดกลับ
  const refund = async (id) => { if (sure !== id) { setSure(id); return; } setSure(null); try { await ask(`/payments/${id}/refund`, { method: 'POST' }); toast.ok('บันทึกว่าคืนเงินแล้ว'); } catch (e) { oops(e); } load(); changed(); };
  const late = (p) => Date.now() - new Date(p.decided_at || p.created_at) > 7 * 864e5;
  return (<section><div className="pills" role="group" aria-label="แสดงเฉพาะ">{[['review', 'รอตรวจ'], ['paid', 'จ่ายแล้ว'], ['rejected', 'ไม่ผ่าน'], ['refunded', 'คืนเงิน'], ['', 'ทั้งหมด']].map(([v, n]) => <button type="button" key={v} aria-pressed={st === v} onClick={() => setSt(v)}>{n}</button>)}</div>
    {list?.length === 0 && <p className="none"><Icon n="pay" />{st === 'review' ? 'ไม่มีสลิปรอตรวจ' : 'ไม่มีรายการ'}</p>}{(list || []).map((p) => <article key={p.id}><h2>{p.names}<Badge kind={KIND[p.status]}>{SAY[p.status]}</Badge></h2><p><b>{p.amount.toLocaleString()} บาท</b> · {day(p.created_at)}{p.code && ` · โค้ด ${p.code}`}</p>{p.message && <p className="tip">{p.message}</p>}{p.trans_ref && <p className="tip">อ้างอิง {p.trans_ref}</p>}
      {img[p.id] ? <img src={img[p.id]} alt={`สลิปของ ${p.names}`} /> : <button type="button" className="soft" onClick={() => see(p.id)}>ดูสลิป</button>}
      {['review', 'checking'].includes(p.status) && <><p className="tip">เทียบยอดกับแอปธนาคารก่อนกดอนุมัติ</p><div className="links"><button type="button" className="main" onClick={() => decide(p.id, true)}>เงินเข้าแล้ว อนุมัติ</button><button type="button" className="soft warn" onClick={() => decide(p.id, false)}>ไม่พบยอดนี้</button></div></>}
      {p.status === 'paid' && (p.published_at ? <p className="tip">สร้างลิงก์ให้แขกแล้ว ไม่เข้าเงื่อนไขคืนเงิน</p> : <><p className="tip">{late(p) ? 'เกิน 7 วันหลังจ่ายแล้ว อยู่นอกเงื่อนไขคืนเงิน' : 'ยังไม่สร้างลิงก์และไม่เกิน 7 วัน คืนเงินได้'} โอนคืนลูกค้าก่อน แล้วค่อยกดบันทึก การ์ดจะกลับเป็นยังไม่จ่าย</p><button type="button" className={sure === p.id ? 'soft warn' : 'soft'} onClick={() => refund(p.id)}>{sure === p.id ? 'แตะอีกครั้ง โอนคืนแล้ว' : 'บันทึกว่าคืนเงินแล้ว'}</button></>)}</article>)}</section>);
}
const FROM = { direct: 'เข้าตรงหรือไม่ทราบ', card: 'ลิงก์ท้ายการ์ด', partner: 'ลิงก์พาร์ตเนอร์', google: 'Google', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', line: 'LINE', other: 'เว็บอื่น' };
const STEPS = [['visit', 'เข้าเว็บ'], ['pick', 'เริ่มเลือกธีม'], ['named', 'เลือกธีมและใส่ชื่อแล้ว'], ['start', 'เข้าหน้าแต่งการ์ด'], ['change', 'แก้การ์ดอย่างน้อย 1 จุด'], ['share', 'เปิดหน้าส่งการ์ด'], ['pay', 'เปิดหน้าจ่ายเงิน'], ['paid', 'จ่ายแล้ว'], ['published', 'สร้างลิงก์ให้แขก']];
const PAGE = { home: 'หน้าแรก', demo: 'การ์ดตัวอย่าง', theme: 'หน้าแนะนำธีม', preview: 'ตัวอย่างธีมเต็มจอ', pick: 'เลือกธีม', names: 'ใส่ชื่อคู่บ่าวสาว', seal: 'ซองการ์ดของตัวเอง', edit: 'แต่งการ์ด', share: 'ส่งการ์ด', my: 'งานของฉัน', games: 'เกม', services: 'บริการของเรา', reviews: 'รีวิว', articles: 'รวมบทความ', article: 'อ่านบทความ', about: 'เกี่ยวกับเรา', contact: 'ติดต่อเรา', legal: 'ข้อกำหนดและนโยบาย' };
const long = (s) => (s < 60 ? `${s} วิ` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} นาที`); const pct = (a, b) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
/** แต่ละหน้ามีคนเข้ากี่คน กี่ครั้ง แล้วไปไหนต่อ ใช้หาว่าหน้าไหนทำให้คนออก */
function Pages({ r }) {
  if (!r.pages) return <article className="wide"><h2>คนเข้าหน้าไหนบ้าง</h2><p className="note">อัปเดตหลังบ้านบน Plesk ก่อน แล้วระบบจะเริ่มนับรายหน้า</p></article>;
  const high = Math.max(1, ...r.pages.map((p) => p.views)); const home = r.pages.find((p) => p.page === 'home'); const T = r.total;
  return (<><article className="wide"><h2>คนเข้าหน้าไหนบ้าง</h2>{r.pages.length ? <div className="scroll"><table className="pagetab"><thead><tr><th scope="col">หน้า</th><th scope="col">คน</th><th scope="col">ครั้ง</th><th scope="col">อยู่เฉลี่ย</th><th scope="col">ออกจากเว็บ</th><th scope="col">ไปต่อที่</th></tr></thead><tbody>{r.pages.map((p) => <tr key={p.page}><th scope="row">{PAGE[p.page] ?? p.page}<i className="mini"><b style={{ width: `${(p.views / high) * 100}%` }} /></i></th><td>{baht(p.people)}</td><td>{baht(p.views)}</td><td>{p.secs ? long(p.secs) : '–'}</td><td>{pct(p.left, p.views)}%</td><td>{p.next.length ? p.next.slice(0, 2).map((x) => `${PAGE[x.page] ?? x.page} ${baht(x.n)}`).join(', ') : '–'}</td></tr>)}</tbody></table></div> : <p className="tip">ยังไม่มีข้อมูล รอคนเข้าเว็บครั้งต่อไป</p>}
    <p className="tip">{r.since ? `เริ่มนับรายหน้า ${short(r.since)} ` : ''}“คน” นับวันละครั้งต่อเครื่อง “ออกจากเว็บ” คือไม่ได้เปิดหน้าอื่นของเราต่อ เป็นค่าประมาณ แถบยาวตามจำนวนครั้ง</p></article>
    {home && <article className="wide"><h2>คนที่เข้าหน้าแรก ทำอะไรต่อ</h2><dl className="quad"><div><dt>ออกโดยไม่เปิดหน้าอื่น</dt><dd>{pct(home.left, home.views)}%</dd></div><div><dt>อยู่หน้าแรกเฉลี่ย</dt><dd>{home.secs ? long(home.secs) : '–'}</dd></div><div><dt>เลื่อนลงไปดูต่อ</dt><dd>{baht(T.scroll)} <small>คน</small></dd></div><div><dt>เปิดการ์ดตัวอย่าง</dt><dd>{baht(T.demo)} <small>คน</small></dd></div></dl>
      <p className="note">{home.people < 30 ? `ตอนนี้มี ${baht(home.people)} คน รอให้ถึง 30 คนก่อนค่อยสรุป คนน้อยตัวเลขแกว่งมาก` : home.left / home.views < 0.5 ? 'เกินครึ่งไปต่อหน้าอื่น หน้าแรกทำงานได้ดี ดูขั้นถัดไปในตารางด้านบน' : T.scroll < home.people * 0.3 ? 'ส่วนใหญ่ออกตั้งแต่จอแรก ลองเปลี่ยนภาพหรือข้อความจอแรก และดูว่าโพสต์ที่พาคนมาพูดตรงกับหน้าเว็บไหม' : T.demo < home.people * 0.2 ? 'คนเลื่อนดูแต่ไม่เปิดการ์ด ลองทำปุ่มเปิดการ์ดให้เด่นขึ้น' : 'คนเปิดการ์ดดูแล้วแต่ยังไม่ไปต่อ อาจยังไม่พร้อมทำหรือยังไม่เจอธีมที่ชอบ'}</p></article>}</>);
}
const baht = (n) => Number(n).toLocaleString('en-US'); const short = (d) => new Date(`${d}T00:00:00+07:00`).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short' });
function Stats({ ask }) {
  const [days, setDays] = useState(30); const [r, setR] = useState(null); const [at, setAt] = useState(null);
  useEffect(() => { let on = true; setR(null); setAt(null); ask(`/stats?days=${days}`).then((x) => on && setR(x)).catch((e) => on && oops(e)); return () => { on = false; }; }, [ask, days]);
  const top = r ? Math.max(1, ...STEPS.map(([k]) => r.total[k] || 0)) : 1; const high = r ? Math.max(1, ...r.daily.map((d) => d.baht)) : 1;
  // ชี้จุดที่คนหายมากสุดเฉพาะตอนมีคนพอให้เชื่อได้
  const steps = STEPS.filter(([k]) => r && k in r.total); const whole = r && (!r.pages || (r.since && r.since <= r.daily[0].d)); // ช่วงที่เริ่มก่อนนับขั้นใหม่ เทียบกันไม่ได้
  const drop = whole && r.total.visit >= 50 ? steps.slice(0, r.pages ? 5 : 3).map(([k, n], i) => ({ n, to: steps[i + 1][1], a: r.total[k], b: r.total[steps[i + 1][0]] })).filter((x) => x.a >= 10 && x.b < x.a).sort((x, y) => x.b / x.a - y.b / y.a)[0] : null;
  return (<section className="stats"><div className="bar"><h2>สถิติ</h2><div className="pills" role="group" aria-label="ช่วงเวลา">{[1, 7, 30, 90].map((n) => <button type="button" key={n} aria-pressed={days === n} onClick={() => setDays(n)}>{n === 1 ? 'วันนี้' : `${n} วัน`}</button>)}</div></div>
    {r && <><article><h2>จากเข้าเว็บจนถึงขายได้</h2><ol className="funnel">{steps.map(([k, n]) => <li key={k}><span>{n}</span><i><b style={{ width: `${(r.total[k] / top) * 100}%` }} /></i><strong>{baht(r.total[k])}</strong><small>{r.total.visit ? `${Math.round((r.total[k] / r.total.visit) * 100)}%` : ''}</small></li>)}</ol>
      {drop && <p className="note">คนหายมากสุดระหว่าง “{drop.n}” กับ “{drop.to}” ไปต่อ {baht(drop.b)} จาก {baht(drop.a)}</p>}<p className="tip">เปอร์เซ็นต์เทียบกับคนเข้าเว็บ นับวันละครั้งต่อเครื่อง ไม่นับเครื่องที่เคยเข้าหน้าผู้ดูแล{r.pages && !whole && ` ขั้นที่เพิ่มใหม่เริ่มนับ${r.since ? ` ${short(r.since)}` : 'เมื่อมีคนเข้า'} ช่วงก่อนหน้านั้นจึงดูน้อยกว่าจริง`}</p></article>
      <article><h2>ยอดขาย</h2><p className="sum">{baht(r.total.baht)} <small>บาท {days === 1 ? 'วันนี้' : `ใน ${days} วัน`}</small></p>{r.total.baht > 0 && <><div className="bars" onPointerLeave={() => setAt(null)}>{r.daily.map((d) => <button type="button" key={d.d} aria-label={`${short(d.d)} ${d.n} งาน ${baht(d.baht)} บาท`} onPointerEnter={() => setAt(d)} onFocus={() => setAt(d)} onClick={() => setAt(d)}><i style={{ height: `${(d.baht / high) * 100}%` }} /></button>)}</div><div className="ends"><span>{short(r.daily[0].d)}</span><span>{short(r.daily.at(-1).d)}</span></div></>}
        <p className="tip" role="status">{at ? `${short(at.d)} ขายได้ ${at.n} งาน ${baht(at.baht)} บาท` : r.total.baht ? 'แตะแท่งเพื่อดูยอดของวันนั้น' : 'ยังไม่มียอดขายในช่วงนี้'}</p></article>
      <Pages r={r} />
      <article className="wide"><h2>ลูกค้ามาจากไหน</h2>{r.sources.length ? <div className="scroll"><table><thead><tr><th scope="col">ช่องทาง</th><th scope="col">เข้าเว็บ</th><th scope="col">เริ่มทำ</th><th scope="col">จ่าย</th><th scope="col">บาท</th></tr></thead><tbody>{r.sources.map((s) => <tr key={s.source}><th scope="row">{FROM[s.source]}</th><td>{baht(s.visit)}</td><td>{baht(s.start)}</td><td>{baht(s.paid)}</td><td>{baht(s.baht)}</td></tr>)}</tbody></table></div> : <p className="tip">ยังไม่มีข้อมูล</p>}<p className="tip">โพสต์ลิงก์ใน TikTok หรือ Facebook ให้ต่อท้ายด้วย ?utm_source=tiktok หรือ ?utm_source=facebook ตัวเลขจะแม่นขึ้น</p></article></>}</section>);
}
function Codes({ ask }) {
  const [list, setList] = useState(null); const [open, setOpen] = useState(false); const [sure, setSure] = useState('');
  const load = useCallback(() => ask('/codes').then((r) => setList(r.list)).catch(oops), [ask]); useEffect(() => { load(); }, [load]);
  const run = async (f, ok) => { setSure(''); try { await f(); toast.ok(ok); } catch (e) { oops(e); } load(); };
  const copy = async (code) => { const u = `${location.origin}/?code=${code}`; try { await navigator.clipboard.writeText(u); toast.ok(`คัดลอก ${u} แล้ว ส่งให้พาร์ตเนอร์ได้เลย`); } catch { toast.bad(`คัดลอกไม่ได้ ลิงก์คือ ${u}`); } };
  return (<section>
    {open ? <form className="setup" onSubmit={async (e) => { e.preventDefault(); try { const k = await ask('/codes', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) }); setOpen(false); toast.ok(`สร้างโค้ด ${k.code} แล้ว กด “คัดลอกลิงก์” ส่งให้พาร์ตเนอร์`); load(); } catch (x) { oops(x); } }}><fieldset><legend>สร้างโค้ด</legend>
      <label htmlFor="kc">โค้ด</label><input id="kc" name="code" required minLength={3} maxLength={20} autoComplete="off" autoCapitalize="characters" placeholder="NID100" aria-describedby="kc-t" /><p className="tip" id="kc-t">A-Z และ 0-9 สั้น จำง่าย</p>
      <label htmlFor="kp">ชื่อพาร์ตเนอร์</label><input id="kp" name="partner" maxLength={80} aria-describedby="kp-t" /><p className="tip" id="kp-t">ลูกค้าไม่เห็นชื่อนี้ เว้นว่างได้ถ้าเป็นโค้ดของร้านเอง</p>
      <label htmlFor="kd">ลูกค้าได้ลด (บาท)</label><input id="kd" name="discount" type="number" min="0" required defaultValue="100" /><label htmlFor="km">ค่าคอมต่อการขาย 1 งาน (บาท)</label><input id="km" name="commission" type="number" min="0" required defaultValue="150" /><p className="tip">สร้างแล้วแก้ตัวเลขไม่ได้ เงื่อนไขใหม่ให้สร้างโค้ดใหม่</p>
      <div className="links"><button className="main">สร้างโค้ด</button><button type="button" className="soft" onClick={() => setOpen(false)}>ยกเลิก</button></div></fieldset></form> : <button type="button" className="main" onClick={() => setOpen(true)}>สร้างโค้ด</button>}
    {list?.length === 0 && <p className="none"><Icon n="codes" />ยังไม่มีโค้ด สร้างโค้ดแรกให้พาร์ตเนอร์ได้เลย</p>}{(list || []).map((k) => <article key={k.code}><h2>{k.code}<Badge kind={k.active ? 'ok' : ''}>{k.active ? 'ใช้ได้' : 'ปิดอยู่'}</Badge></h2><p>{k.partner || 'โค้ดของร้าน'} · ลด {baht(k.discount)} บาท{k.commission > 0 && ` · ค่าคอม ${baht(k.commission)} บาทต่องาน`}</p><p>ใส่โค้ด {baht(k.used)} การ์ด · ขายได้ {baht(k.sold)} งาน · {baht(k.income)} บาท</p>
      {k.commission > 0 && <p><b>ค่าคอมที่ต้องจ่าย {baht(k.due)} บาท</b>{k.paid_out > 0 && ` · จ่ายไปแล้ว ${baht(k.paid_out)}`}</p>}{k.waiting > 0 && <p className="tip">อีก {baht(k.waiting)} บาทยังไม่ถึงกำหนด เพราะลูกค้ายังขอคืนเงินได้</p>}
      <div className="links"><button type="button" className="soft" onClick={() => copy(k.code)}>คัดลอกลิงก์</button><button type="button" className="soft" onClick={() => run(() => ask(`/codes/${k.code}`, { method: 'PUT', body: { active: !k.active } }), k.active ? 'ปิดโค้ดแล้ว ลูกค้าที่ใส่โค้ดไว้ก่อนยังได้ราคาเดิม' : 'เปิดโค้ดแล้ว')}>{k.active ? 'ปิดโค้ด' : 'เปิดโค้ด'}</button></div>
      {k.due > 0 && <button type="button" className={sure === k.code ? 'soft warn' : 'soft'} onClick={() => (sure === k.code ? run(() => ask(`/codes/${k.code}/payout`, { method: 'POST', body: { amount: k.due } }), 'บันทึกว่าจ่ายค่าคอมแล้ว') : setSure(k.code))}>{sure === k.code ? `แตะอีกครั้ง โอน ${baht(k.due)} บาทแล้ว` : 'บันทึกว่าจ่ายค่าคอมแล้ว'}</button>}</article>)}</section>);
}
function Cards({ ask, changed }) {
  const [q, setQ] = useState(''); const [list, setList] = useState([]); const [sure, setSure] = useState('');
  const load = useCallback((v) => ask(`/cards?q=${encodeURIComponent(v)}`).then((r) => setList(r.list)).catch(oops), [ask]); useEffect(() => { load(''); }, [load]);
  const run = async (id, path, method) => { setSure(''); try { await ask(`/cards/${id}${path}`, { method }); toast.ok(method === 'DELETE' ? 'ลบการ์ดแล้ว' : 'ให้ใช้ฟรีแล้ว ลูกค้าสร้างลิงก์ได้เลย'); } catch (e) { oops(e); } load(q); changed(); };
  return (<section><form className="find" onSubmit={(e) => { e.preventDefault(); load(q); }}><label htmlFor="q">ค้นจากชื่อ ลิงก์ หรือรหัสการ์ด</label><div><input id="q" value={q} onChange={(e) => setQ(e.target.value)} /><button className="soft">ค้นหา</button></div></form>
    {list.length === 0 && <p className="none"><Icon n="cards" />ไม่พบการ์ด</p>}{list.map((c) => <article key={c.id}><h2>{c.names}<Badge kind={c.published_at ? 'ok' : ''}>{c.published_at ? 'ส่งแขกแล้ว' : 'ฉบับร่าง'}</Badge><Badge kind={c.paid_at ? 'ok' : ''}>{c.paid_at ? 'จ่ายแล้ว' : 'ยังไม่จ่าย'}</Badge></h2><p>{c.published_at && <><a href={`/w/${c.slug}`} target="_blank" rel="noopener">/w/{c.slug}</a> · </>}สร้างเมื่อ {day(c.created_at)}</p><p className="tip">รหัส {c.id}</p>
      <div className="links">{!c.paid_at && (sure === `g${c.id}` ? <button type="button" className="soft warn" onClick={() => run(c.id, '/grant', 'POST')}>แตะอีกครั้ง ให้ใช้ฟรี</button> : <button type="button" className="soft" onClick={() => setSure(`g${c.id}`)}>ให้ใช้ฟรี</button>)}{sure === `d${c.id}` ? <button type="button" className="soft warn" onClick={() => run(c.id, '', 'DELETE')}>แตะอีกครั้ง ลบถาวร</button> : <button type="button" className="soft" onClick={() => setSure(`d${c.id}`)}>ลบการ์ด</button>}</div></article>)}</section>);
}
const TYPES = [['', 'ยังไม่ตั้ง'], ['02001', 'พร้อมเพย์ เบอร์โทร'], ['02003', 'พร้อมเพย์ เลขบัตร/เลขภาษี'], ['01004', 'กสิกรไทย'], ['01014', 'ไทยพาณิชย์'], ['01002', 'กรุงเทพ'], ['01006', 'กรุงไทย'], ['01025', 'กรุงศรี'], ['01011', 'ทีเอ็มบีธนชาต'], ['01030', 'ออมสิน'], ['03000', 'บัญชีร้านค้า (K SHOP, แม่มณี)']];
function Settings({ ask, api, o, changed }) {
  const s = o.settings; const [trying, setTrying] = useState(false); const [ask2, setAsk2] = useState(false);
  const tryMap = async () => { setTrying(true); const t = toast.wait('กำลังค้นหาสถานที่จาก Google'); try { const r = await ask('/places-test', { method: 'POST' }); t.ok(`ใช้ได้แล้ว พบ ${r.n} แห่ง เช่น ${r.name}`); } catch (e) { t.bad(e.message); } setTrying(false); };
  const trySong = async () => { setTrying(true); const t = toast.wait('กำลังค้นเพลงจาก YouTube'); try { const r = await ask('/songs-test', { method: 'POST' }); t.ok(`ใช้ได้แล้ว พบ ${r.n} เพลง เช่น ${r.name}`); } catch (e) { t.bad(e.message); } setTrying(false); };
  const tryChat = async () => { setTrying(true); const t = toast.wait('กำลังถามผู้ช่วยว่า ราคาเท่าไร'); try { const r = await ask('/chat-test', { method: 'POST' }); if (r.web === false) t.bad('ผู้ช่วยตอบได้ แต่ยังอ่านข้อมูลจากหน้าเว็บไม่ได้ ตรวจ WEB_ORIGINS บน Plesk ให้เป็นที่อยู่เว็บ'); else t.ok(`ผู้ช่วยตอบว่า: ${r.text}`); } catch (e) { t.bad(e.message); } setTrying(false); };
  const F = ({ n, label, tip, ...p }) => <div className="f"><label htmlFor={n}>{label}</label><input id={n} name={n} defaultValue={s[n]} aria-describedby={tip ? `${n}-t` : undefined} {...p} />{tip && <p className="tip" id={`${n}-t`}>{tip}</p>}</div>;
  const S = ({ n, label }) => <div className="f"><label htmlFor={n}>{label}</label><input id={n} name={n} type="password" autoComplete="off" placeholder={s[n] ? 'ตั้งไว้แล้ว เว้นว่างเพื่อใช้ค่าเดิม' : 'ยังไม่ตั้ง'} /></div>;
  return (<form className="setup opts" onSubmit={async (e) => { e.preventDefault(); const t = toast.wait('กำลังบันทึก'); try { await ask('/settings', { method: 'PUT', body: Object.fromEntries(new FormData(e.currentTarget)) }); t.ok('บันทึกแล้ว'); setAsk2(false); changed(); } catch (x) { if (x.code === 'need_confirm') setAsk2(true); t.bad(x.message); } }}>
    <fieldset><legend>ราคาและการรับเงิน</legend>{F({ n: 'price', label: 'ราคาต่องาน (บาท)', type: 'number', min: 1, required: true })}{F({ n: 'promptpay', label: 'พร้อมเพย์รับเงิน', inputMode: 'numeric', tip: 'เบอร์โทร 10 หลัก เลขบัตรหรือเลขภาษี 13 หลัก ไม่มีขีด เว้นว่างเพื่อปิดรับเงิน' })}{F({ n: 'account_name', label: 'ชื่อบัญชีภาษาไทย ไม่ใส่คำนำหน้า' })}{F({ n: 'contact', label: 'ช่องทางติดต่อที่ลูกค้าเห็น', placeholder: 'โทร 08x-xxx-xxxx' })}{F({ n: 'seller', label: 'ชื่อผู้ขายและที่อยู่', tip: 'แสดงในหน้าข้อตกลงการใช้บริการ' })}{F({ n: 'line_oa', label: 'LINE OA ของร้าน', placeholder: '@yourshop', tip: 'ขึ้นต้นด้วย @ ลูกค้าใช้ทักถามและขอคืนเงิน' })}</fieldset>
    <fieldset><legend>โซเชียลของร้าน</legend>{'facebook' in s ? <><p className="tip">วางลิงก์เต็มของเพจ ช่องที่ใส่จะขึ้นท้ายเว็บใน 1 นาที ช่องว่างจะไม่แสดง</p>{[['facebook', 'Facebook', 'https://www.facebook.com/ชื่อเพจ'], ['instagram', 'Instagram', 'https://www.instagram.com/ชื่อบัญชี'], ['tiktok', 'TikTok', 'https://www.tiktok.com/@ชื่อบัญชี'], ['youtube', 'YouTube', 'https://www.youtube.com/@ชื่อช่อง'], ['x', 'X', 'https://x.com/ชื่อบัญชี']].map(([n, label, placeholder]) => <Fragment key={n}>{F({ n, label, type: 'url', placeholder })}</Fragment>)}</> : <p className="tip">อัปเดตหลังบ้านบน Plesk ก่อน แล้วช่องใส่ลิงก์จะขึ้นตรงนี้</p>}</fieldset>
    <fieldset><legend>ตรวจสลิปอัตโนมัติ (Slip2Go)</legend><p className="tip">ตั้งไม่ครบก็รับเงินได้ แต่ต้องกดอนุมัติเองทุกรายการ</p>{F({ n: 'slip2go_url', label: 'API URL จากหน้า Slip2Go', type: 'url' })}{S({ n: 'slip2go_secret', label: 'Secret Key' })}<div className="f"><label htmlFor="receiver_type">ประเภทบัญชีที่รับเงิน</label><select id="receiver_type" name="receiver_type" defaultValue={s.receiver_type}>{TYPES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div>{F({ n: 'receiver_number', label: 'เลขบัญชีที่ปรากฏในสลิป', tip: 'ตัวเลขล้วน หลักที่ถูกปิดใช้ x เช่น xxxxxx1234' })}</fieldset>
    <fieldset><legend>LINE Login</legend><p className="tip">ใส่ครบสองช่องแล้ว ปุ่มเข้าด้วย LINE จะขึ้นที่หน้าทำการ์ดทันที และที่หน้าแรกใน 1 นาที เว้น Channel ID ว่างเพื่อปิด</p>{F({ n: 'line_channel', label: 'Channel ID', inputMode: 'numeric' })}{S({ n: 'line_secret', label: 'Channel secret' })}<p className="tip">ใส่ Callback URL นี้ใน LINE Developers<br /><code>{o.callback}</code></p>{!o.callback.startsWith(`${api}/`) && <p className="err" role="alert">เข้าด้วย LINE จะไม่สำเร็จ เพราะที่อยู่นี้ไม่ตรงกับ API ที่เว็บใช้อยู่ แก้ API_URL บน Plesk เป็น {api} แล้ว Restart App</p>}</fieldset>
    <fieldset><legend>ผู้ช่วย AI มุมขวาล่าง (MiniMax)</legend><p className="tip">ไม่ใส่ key ผู้ช่วยยังตอบคำถามที่พบบ่อยได้ แต่พิมพ์ถามเองไม่ได้ หน้าเว็บเปลี่ยนตามใน 1 นาที</p>{S({ n: 'minimax_key', label: 'API key' })}{F({ n: 'chat_model', label: 'ชื่อโมเดล', required: true, autoCapitalize: 'none', spellCheck: false })}{F({ n: 'chat_daily', label: 'ตอบได้สูงสุดต่อวัน (ข้อความ)', type: 'number', min: 0, max: 100000, required: true, tip: `วันนี้ใช้ไป ${o.chatToday} ข้อความ ใส่ 0 เพื่อปิด AI` })}<button type="button" className="soft" disabled={trying} onClick={tryChat}>ทดสอบค่าที่บันทึกไว้</button></fieldset>
    {'maps_daily' in s && <fieldset><legend>รายชื่อสถานที่ตอนพิมพ์ (Google Maps)</legend><p className="tip">ใส่ key แล้วลูกค้าพิมพ์ชื่อสถานที่จะมีรายการให้เลือก หมุดไม่ผิดที่ ไม่ใส่ก็พิมพ์ชื่อหรือวางลิงก์แผนที่เองได้</p>{S({ n: 'maps_key', label: 'API key จาก Google Cloud' })}{F({ n: 'maps_daily', label: 'ค้นได้สูงสุดต่อวัน (ครั้ง)', type: 'number', min: 0, max: 100000, required: true, tip: `วันนี้ใช้ไป ${o.placesToday} ครั้ง พิมพ์หนึ่งชื่อนับหลายครั้ง ใส่ 0 เพื่อปิด` })}<button type="button" className="soft" disabled={trying} onClick={tryMap}>ทดสอบ key ที่บันทึกไว้</button></fieldset>}
    {'yt_daily' in s && <fieldset><legend>ค้นเพลงใส่การ์ด (YouTube)</legend><p className="tip">ฟรี ไม่ต้องผูกบัตร ใส่ key แล้วลูกค้าค้นชื่อเพลงในหน้าแต่งการ์ดได้เลย ไม่ใส่ก็วางลิงก์เพลงเองได้</p>{S({ n: 'yt_key', label: 'API key จาก Google Cloud' })}{F({ n: 'yt_daily', label: 'ค้นได้สูงสุดต่อวัน (ครั้ง)', type: 'number', min: 0, max: 100000, required: true, tip: `วันนี้ใช้ไป ${o.songsToday} ครั้ง Google ให้ฟรีราว 100 ครั้งต่อวัน เพลงที่เคยค้นแล้วไม่นับซ้ำ` })}<button type="button" className="soft" disabled={trying} onClick={trySong}>ทดสอบ key ที่บันทึกไว้</button></fieldset>}
    {ask2 && <fieldset><legend>ยืนยันว่าเป็นคุณ</legend><label htmlFor="set-c">รหัสผ่านปัจจุบันของคุณ</label><input id="set-c" name="confirm" type="password" autoComplete="current-password" autoFocus required aria-describedby="set-ct" /><p className="tip" id="set-ct">ใช้ตอนเปลี่ยนบัญชีรับเงิน Slip2Go หรือ LINE กันคนอื่นย้ายเงินไปที่อื่น</p></fieldset>}
    <div className="keep"><button className="main">{ask2 ? 'ยืนยันและบันทึก' : 'บันทึกการตั้งค่า'}</button></div></form>);
}
/** ป้าย HOT: ให้ระบบนับจากการ์ดที่ลูกค้าส่งแขกจริง หรือร้านเลือกเองสูงสุด 6 ธีม */
const LIVE = latest(THEMES);
function Hot({ ask, o, changed }) {
  const old = o.settings.hot; const used = Object.fromEntries((o.used || []).map((r) => [r.skin, r.n])); const [auto, setAuto] = useState(old === 'auto'); const [pick, setPick] = useState(old && old !== 'auto' ? old.split(',') : []); const [busy, setBusy] = useState(false);
  if (old === undefined) return <section><h2>ป้ายธีม</h2><p>ใช้ได้หลังอัปเดตหลังบ้าน เข้า Plesk กด Pull แล้ว Restart App</p></section>;
  const next = auto ? 'auto' : pick.join(','); const isNew = new Set(fresh(LIVE)); const top = (o.used || []).filter((r) => r.n >= 3).slice(0, 3).map((r) => THEMES.find((t) => t.id === r.skin)?.name).filter(Boolean);
  const flip = (id) => { if (pick.includes(id)) setPick(pick.filter((x) => x !== id)); else if (pick.length >= 6) toast.bad('เลือกได้สูงสุด 6 ธีม เอาออกก่อนหนึ่งธีม'); else setPick([...pick, id]); };
  const save = async () => { setBusy(true); try { await ask('/settings', { method: 'PUT', body: { hot: next } }); await changed(); toast.ok('บันทึกแล้ว หน้าเลือกธีมเปลี่ยนใน 1 นาที'); } catch (e) { oops(e); } setBusy(false); };
  return (<section className="hotpick"><h2>ป้าย HOT และปุ่มยอดนิยม</h2><p className="tip">ธีมที่ติด HOT ขึ้นก่อนเมื่อลูกค้ากด “ยอดนิยม” ถัดไปเรียงตามจำนวนการ์ดที่ส่งแขกใน 90 วัน</p>
    <div className="two" role="radiogroup" aria-label="วิธีติดป้าย HOT"><label><input type="radio" name="hot" checked={auto} onChange={() => setAuto(true)} />ระบบเลือกให้</label><label><input type="radio" name="hot" checked={!auto} onChange={() => setAuto(false)} />เลือกเอง</label></div>
    {auto ? <p>{top.length ? `ตอนนี้ติดที่ ${top.join(', ')} นับจากการ์ดที่ส่งแขกใน 90 วัน` : 'ยังไม่มีธีมไหนถูกส่งแขกครบ 3 ใบใน 90 วัน จึงยังไม่ติดป้าย อยากติดตอนนี้ให้กด “เลือกเอง”'}</p>
      : <><p>แตะตามลำดับที่อยากให้ขึ้นก่อน เลือกแล้ว {pick.length} จาก 6</p><ul>{LIVE.map((t) => <li key={t.id}><button type="button" aria-pressed={pick.includes(t.id)} onClick={() => flip(t.id)}><img src={`/shots/${t.id}-hero.webp?v=7`} alt="" width="585" height="1266" loading="lazy" /><b>{t.name}</b><small>ส่งแขกแล้ว {used[t.id] || 0} ใบ</small></button></li>)}</ul></>}
    <button type="button" className="main" disabled={busy || next === old} onClick={save}>บันทึกป้าย HOT</button>
    <p className="tip">ป้าย NEW ติดเองกับธีมใหม่สุด {isNew.size} ธีม และหายไปเมื่อครบ 30 วัน: {LIVE.filter((t) => isNew.has(t.id)).map((t) => t.name).join(', ') || 'ตอนนี้ไม่มี'}</p></section>);
}
/** วันที่ตามเวลาไทย นับจากวันนี้ไปอีก n วัน */
const plus = (n) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
/** สวิตช์ Open Beta อยู่หน้าภาพรวม ทุกหน้ามีป้ายบอกสถานะที่หัวจอ เพราะกระทบรายได้ทั้งร้าน */
function Beta({ ask, on, until, ready, changed }) {
  const [open, setOpen] = useState(''); const [busy, setBusy] = useState(false); const over = isOver(until);
  // วันเก่าที่เลยมาแล้วไม่เอามาใส่ให้ตอนเปิดใหม่ เพราะบันทึกไม่ได้อยู่ดี
  const saved = over ? '' : until || ''; const [day, setDay] = useState(saved); const today = plus(0);
  const show = (k) => { setDay(saved); setOpen(open === k ? '' : k); };
  const save = async (body, said) => { setBusy(true); try { await ask('/settings', { method: 'PUT', body }); await changed(); setOpen(''); toast.ok(said); } catch (e) { oops(e); } setBusy(false); };
  const left = saved ? Math.round((Date.parse(saved) - Date.parse(today)) / 864e5) : 0; const part = (d, o) => new Intl.DateTimeFormat('th-TH', { ...o, timeZone: 'Asia/Bangkok' }).format(new Date(`${d}T12:00:00+07:00`));
  const pick = (<><div className="when"><label htmlFor="beta-d">ใช้ฟรีถึงสิ้นวันที่</label><input id="beta-d" type="date" value={day} min={today} onChange={(e) => setDay(e.target.value)} /></div>
    <div className="quick" role="group" aria-label="เลือกวันแบบเร็ว">{[['อีก 7 วัน', plus(7)], ['อีก 30 วัน', plus(30)], ['ไม่กำหนด', '']].map(([n, d]) => <button type="button" key={n} aria-pressed={day === d} onClick={() => setDay(d)}>{n}</button>)}</div></>);
  return (<section className={on ? 'betabox on' : 'betabox'}><div><h2 id="beta-t">Open Beta</h2><p>{on ? 'ลูกค้าส่งการ์ดให้แขกได้ฟรี' : 'ลูกค้าต้องจ่ายเงินก่อนส่งการ์ด'}</p></div>
    <button type="button" role="switch" aria-checked={on} aria-labelledby="beta-t" disabled={busy} onClick={() => show('switch')}><i /></button>
    {(on || over) && <div className="term">{until && <time dateTime={until} aria-hidden="true"><small>{part(until, { month: 'short' })}</small><b>{part(until, { day: 'numeric' })}</b></time>}
      <div><strong>{over ? 'ช่วงทดลองหมดแล้ว' : !until ? 'ฟรีแบบไม่กำหนดวัน' : left ? <>เหลืออีก <b>{left}</b> วัน</> : 'วันนี้วันสุดท้าย'}</strong><p>{until ? <>{over ? 'เมื่อ' : 'ถึงสิ้น'}{part(until, { weekday: 'long' })}ที่ <span>{thaiDay(until)}</span></> : 'ใช้ฟรีจนกว่าคุณจะปิดเอง'}</p></div>
      {on && open !== 'date' && <button type="button" className="soft" onClick={() => show('date')}>{until ? 'เปลี่ยนวัน' : 'กำหนดวัน'}</button>}</div>}
    {on && open === 'date' && <form className="ask" onSubmit={(e) => { e.preventDefault(); save({ free_until: day }, day ? `ใช้ฟรีถึงสิ้นวันที่ ${thaiDay(day)}` : 'ไม่กำหนดวันแล้ว ฟรีจนกว่าจะปิดเอง'); }}>{pick}
      <p className="tip">{day ? `หลังวันที่ ${thaiDay(day)} ระบบเริ่มเก็บเงินเอง` : 'ระบบไม่เก็บเงินจนกว่าคุณจะปิดสวิตช์เอง'}</p><button className="main" disabled={busy || day === (until || '')}>บันทึก</button><button type="button" className="soft" onClick={() => setOpen('')}>ยกเลิก</button></form>}
    {open === 'switch' && <form className="ask" onSubmit={(e) => { e.preventDefault(); save(on ? { free: false } : { free: true, free_until: day }, on ? 'ปิด Open Beta แล้ว เริ่มเก็บเงิน' : 'เปิด Open Beta แล้ว ลูกค้าใช้ฟรีได้เลย'); }}>{!on && pick}
      <p>{on ? 'ปิดแล้วเริ่มเก็บเงินทันที การ์ดที่สร้างลิงก์ไปแล้วใช้ต่อได้ฟรี' : 'เปิดแล้วทุกคนสร้างลิงก์ส่งแขกได้ฟรีทันที'} หน้าขายเปลี่ยนตามใน 1 นาที</p>{on && !ready && <p className="note">ยังไม่ได้ใส่พร้อมเพย์ในเมนู “ตั้งค่า” ถ้าปิดตอนนี้ลูกค้าจะจ่ายเงินและส่งการ์ดไม่ได้</p>}<button className="main" disabled={busy}>{on ? 'ปิด Open Beta' : 'เปิด Open Beta'}</button><button type="button" className="soft" onClick={() => setOpen('')}>ยกเลิก</button></form>}
    {on && !open && until && (ready ? <p className="tip foot">พ้นวันนี้ระบบเริ่มเก็บเงินเอง การ์ดที่ส่งแขกไปแล้วยังใช้ฟรี</p> : <p className="note foot">ใส่พร้อมเพย์ในเมนู “ตั้งค่า” ก่อนวันสิ้นสุด ไม่งั้นลูกค้าใหม่จะจ่ายเงินและส่งการ์ดไม่ได้</p>)}
    </section>);
}
/* ทุกอย่างในแท็บนี้ให้กรอกรหัสของตัวเองก่อน กันคนอื่นใช้เครื่องที่เปิดค้างไว้ */
function Confirm({ id, title, action, warn, run, close, children }) {
  const [busy, setBusy] = useState(false);
  return (<form className="setup" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await run(Object.fromEntries(new FormData(e.currentTarget))); } catch (x) { oops(x); setBusy(false); } }}>
    <fieldset><legend>{title}</legend>{children}<label htmlFor={`${id}-c`}>รหัสผ่านปัจจุบันของคุณ</label><input id={`${id}-c`} name="confirm" type="password" autoComplete="current-password" required />
      <div className="links"><button className={warn ? 'soft warn' : 'main'} disabled={busy}>{action}</button><button type="button" className="soft" onClick={close}>ยกเลิก</button></div></fieldset></form>);
}
/* รหัส 2 ชั้น: สแกน QR ด้วยแอปแล้วกรอกรหัสกลับมา จึงรู้แน่ว่าแอปใช้ได้ก่อนเปิด QR วาดในเครื่องนี้ ไม่ส่งความลับไปเว็บอื่น */
function TwoFa({ ask, on, done, close }) {
  const [s, setS] = useState(null); const [qr, setQr] = useState('');
  useEffect(() => { if (s) QRCode.toDataURL(s.url, { margin: 1, width: 440 }).then(setQr).catch(oops); }, [s]);
  const code = <><label htmlFor="tc">รหัส 6 หลักจากแอป</label><input id="tc" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required /></>;
  if (on) return <Confirm id="off" title="ปิดรหัส 2 ชั้น" action="ปิดรหัส 2 ชั้น" warn close={close} run={async (f) => { await ask('/2fa/off', { method: 'POST', body: f }); done('ปิดรหัส 2 ชั้นแล้ว'); }}>{code}</Confirm>;
  if (!s) return <Confirm key="a" id="two" title="เปิดรหัส 2 ชั้น" action="ต่อไป" close={close} run={async (f) => setS(await ask('/2fa/start', { method: 'POST', body: f }))}><p className="tip">ลงแอป Google Authenticator ในมือถือก่อน แล้วกรอกรหัสผ่านของคุณ</p></Confirm>;
  return (<form className="setup" onSubmit={async (e) => { e.preventDefault(); try { await ask('/2fa/on', { method: 'POST', body: { ticket: s.ticket, code: new FormData(e.currentTarget).get('code') } }); done('เปิดรหัส 2 ชั้นแล้ว ครั้งหน้าใช้รหัสผ่านคู่กับรหัสจากแอป'); } catch (x) { oops(x); } }}>
    <fieldset><legend>สแกนด้วยแอป Google Authenticator</legend>{qr && <img className="qr2" src={qr} width="220" height="220" alt="QR สำหรับเพิ่มบัญชีในแอปยืนยันตัวตน" />}<p className="tip">ใช้มือถือเครื่องนี้อยู่ สแกนไม่ได้ ให้เพิ่มเองในแอปด้วยคีย์นี้</p><code className="secret">{s.secret.replace(/(.{4})(?=.)/g, '$1 ')}</code>{code}
      <div className="links"><button className="main">เปิดใช้</button><button type="button" className="soft" onClick={close}>ยกเลิก</button></div></fieldset></form>);
}
function Team({ ask }) {
  const [list, setList] = useState([]); const [act, setAct] = useState(null); const [made, setMade] = useState(null);
  const load = useCallback(() => ask('/admins').then((r) => setList(r.list)).catch(oops), [ask]); useEffect(() => { load(); }, [load]);
  const start = (a) => { setMade(null); setAct(a); }; const close = () => setAct(null);
  const done = (text, m = null) => { setAct(null); toast.ok(text); setMade(m); load(); };
  const copy = async () => { try { await navigator.clipboard.writeText(made.password); toast.ok('คัดลอกรหัสผ่านแล้ว'); } catch { toast.bad('คัดลอกไม่ได้ กดค้างที่รหัสผ่านเพื่อคัดลอก'); } };
  return (<section>
    {made && <article className="note"><h2>รหัสผ่านของ {made.username}</h2><code className="secret">{made.password}</code><p>แสดงครั้งเดียว ส่งให้เจ้าตัวตอนนี้ แล้วให้เปลี่ยนรหัสเองในหน้านี้</p><button type="button" className="soft" onClick={copy}>คัดลอกรหัสผ่าน</button></article>}
    {act?.k === 'add' ? <Confirm id="add" title="เพิ่มผู้ดูแล" action="เพิ่ม" close={close} run={async (f) => { const r = await ask('/admins', { method: 'POST', body: f }); done('เพิ่มผู้ดูแลแล้ว', r); }}><label htmlFor="nu">ชื่อผู้ใช้</label><input id="nu" name="username" required minLength={3} maxLength={40} autoComplete="off" autoCapitalize="none" aria-describedby="nu-t" /><p className="tip" id="nu-t">a-z 0-9 อย่างน้อย 3 ตัว ระบบจะสุ่มรหัสผ่านให้</p></Confirm> : <button type="button" className="main" onClick={() => start({ k: 'add' })}>เพิ่มผู้ดูแล</button>}
    {list.map((a) => <article key={a.id}><h2>{a.username}{a.me && ' (คุณ)'}{a.twofa !== undefined && <Badge kind={a.twofa ? 'ok' : 'wait'}>{a.twofa ? 'รหัส 2 ชั้นเปิดแล้ว' : 'ยังไม่เปิดรหัส 2 ชั้น'}</Badge>}</h2><p className="tip">เพิ่มเมื่อ {day(a.created_at)}</p>
      {act?.id === a.id ? (act.k === 'two' ? <TwoFa ask={ask} on={a.twofa} done={done} close={close} /> : act.k === 'mine'
        ? <Confirm id="mine" title="เปลี่ยนรหัสผ่าน" action="เปลี่ยนรหัส" close={close} run={async (f) => { await ask('/password', { method: 'PUT', body: f }); done('เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นต้องเข้าสู่ระบบใหม่'); }}><label htmlFor="np">รหัสผ่านใหม่ (12 ตัวขึ้นไป)</label><input id="np" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /></Confirm>
        : act.k === 'reset'
          ? <Confirm id="reset" title={`ตั้งรหัสใหม่ให้ ${a.username}`} action="ตั้งรหัสใหม่" close={close} run={async (f) => { const r = await ask(`/admins/${a.id}/reset`, { method: 'POST', body: f }); done('ตั้งรหัสใหม่แล้ว รหัสเดิมใช้ไม่ได้', r); }} />
          : <Confirm id="del" title={`ลบ ${a.username}`} action="ลบผู้ดูแล" warn close={close} run={async (f) => { await ask(`/admins/${a.id}`, { method: 'DELETE', body: f }); done(`ลบ ${a.username} แล้ว`); }} />)
        : <div className="links">{a.me ? <><button type="button" className="soft" onClick={() => start({ k: 'mine', id: a.id })}>เปลี่ยนรหัสผ่าน</button>{a.twofa !== undefined && <button type="button" className={a.twofa ? 'soft' : 'main'} onClick={() => start({ k: 'two', id: a.id })}>{a.twofa ? 'ปิดรหัส 2 ชั้น' : 'เปิดรหัส 2 ชั้น'}</button>}</> : <><button type="button" className="soft" onClick={() => start({ k: 'reset', id: a.id })}>ตั้งรหัสใหม่</button><button type="button" className="soft" onClick={() => start({ k: 'del', id: a.id })}>ลบ</button></>}</div>}</article>)}</section>);
}
const DID = { login: 'เข้าสู่ระบบ', 'free.on': 'เปิด Open Beta', 'free.off': 'ปิด Open Beta เริ่มเก็บเงิน', 'settings.save': 'แก้ตั้งค่า', 'payment.approve': 'อนุมัติสลิป', 'payment.reject': 'ไม่อนุมัติสลิป', 'payment.refund': 'บันทึกคืนเงิน', 'code.add': 'สร้างโค้ด', 'code.on': 'เปิดโค้ด', 'code.off': 'ปิดโค้ด', 'code.payout': 'บันทึกจ่ายค่าคอม', 'card.grant': 'ให้ใช้การ์ดฟรี', 'card.delete': 'ลบการ์ด', 'news.add': 'เขียนบทความ', 'news.save': 'แก้บทความ', 'news.on': 'เผยแพร่บทความ', 'news.off': 'เอาบทความลง', 'news.delete': 'ลบบทความ', 'review.add': 'เพิ่มรีวิว', 'review.live': 'แสดงรีวิว', 'review.wait': 'พักรีวิวไว้ตรวจ', 'review.hidden': 'ซ่อนรีวิว', 'review.delete': 'ลบรีวิว', 'admin.add': 'เพิ่มผู้ดูแล', 'admin.reset': 'ตั้งรหัสใหม่ให้', 'admin.delete': 'ลบผู้ดูแล', 'password.change': 'เปลี่ยนรหัสผ่านตัวเอง', 'twofa.on': 'เปิดรหัส 2 ชั้น', 'twofa.off': 'ปิดรหัส 2 ชั้น', 'login.block': 'มีคนเดารหัสผิดหลายครั้ง พักการเข้าของชื่อ' };
const FIELD = { free_until: 'วันสิ้นสุดช่วงทดลอง', price: 'ราคา', promptpay: 'พร้อมเพย์', account_name: 'ชื่อบัญชี', contact: 'ช่องทางติดต่อ', seller: 'ชื่อผู้ขาย', receiver_type: 'ประเภทบัญชี', receiver_number: 'เลขบัญชีในสลิป', slip2go_url: 'Slip2Go URL', slip2go_secret: 'Slip2Go Secret', line_channel: 'LINE Channel ID', line_secret: 'LINE Channel secret', line_oa: 'LINE OA', minimax_key: 'MiniMax API key', chat_model: 'โมเดลผู้ช่วย AI', chat_daily: 'โควตาผู้ช่วย AI', maps_key: 'Google Maps API key', maps_daily: 'โควตาค้นสถานที่', yt_key: 'YouTube API key', yt_daily: 'โควตาค้นเพลง', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', x: 'X' };
const what = (r) => { if (r.action === 'settings.save') return r.target.split(',').map((k) => FIELD[k] || k).join(', '); if (r.names) return r.names; return r.action.startsWith('payment.') ? `รายการ ${r.target}` : r.action.startsWith('card.') ? `รหัส ${r.target}` : r.target; };
function Log({ ask }) {
  const [list, setList] = useState(null); const [more, setMore] = useState(false);
  const load = useCallback(async (before) => { try { const r = await ask(`/history${before ? `?before=${before}` : ''}`); setList((o) => (before ? [...o, ...r.list] : r.list)); setMore(r.more); } catch (e) { oops(e); } }, [ask]); useEffect(() => { load(); }, [load]);
  return (<section>{list?.length === 0 && <p className="none"><Icon n="log" />ยังไม่มีประวัติ</p>}
    {list?.length > 0 && <ol className="log">{list.map((r) => <li key={r.id}><p><b>{DID[r.action] || r.action}</b> {what(r)}</p><p className="tip">{r.actor || (r.action === 'login.block' ? 'ระบบ' : 'ผู้ดูแลที่ถูกลบ')} · {day(r.created_at)}</p></li>)}</ol>}
    {more && <button type="button" className="soft" onClick={() => load(list.at(-1).id)}>ดูเก่ากว่านี้</button>}</section>);
}
