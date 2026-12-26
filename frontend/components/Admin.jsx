'use client';
import { useCallback, useEffect, useState } from 'react';
import { call } from './useRoom.js';

const day = (s) => new Date(s).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export default function Admin({ api }) {
  const [token, setToken] = useState(undefined); const [err, setErr] = useState('');
  useEffect(() => { try { setToken(sessionStorage.admin || ''); } catch { setToken(''); } }, []);
  const ask = useCallback(async (p, o = {}) => { try { return await call(`${api}/api/admin${p}`, { ...o, headers: { Authorization: `Bearer ${token}` } }); } catch (e) { if (e.code === 'sign_in') { sessionStorage.removeItem('admin'); setToken(''); } throw e; } }, [api, token]);
  if (token === undefined) return null;
  if (!token) return (
    <main className="host"><h1>ผู้ดูแลระบบ</h1><form className="setup" onSubmit={async (e) => { e.preventDefault(); setErr(''); const f = new FormData(e.currentTarget); try { const r = await call(`${api}/api/admin/login`, { method: 'POST', body: Object.fromEntries(f) }); sessionStorage.admin = r.token; setToken(r.token); } catch (x) { setErr(x.message); } }}>
      <label htmlFor="u">ชื่อผู้ใช้</label><input id="u" name="username" autoComplete="username" required /><label htmlFor="p">รหัสผ่าน</label><input id="p" name="password" type="password" autoComplete="current-password" required /><button className="main">เข้าสู่ระบบ</button><p className="err" role="alert">{err}</p></form></main>);
  return <Panel ask={ask} api={api} token={token} out={async () => { try { await call(`${api}/api/auth/sign-out`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }); } catch { /* ออกจากเครื่องนี้ต่อ */ } sessionStorage.removeItem('admin'); setToken(''); }} />;
}
function Panel({ ask, api, token, out }) {
  const [tab, setTab] = useState('pay'); const [o, setO] = useState(null); const [err, setErr] = useState('');
  const load = useCallback(() => ask('/overview').then(setO).catch((e) => setErr(e.message)), [ask]); useEffect(() => { load(); }, [load, tab]);
  return (
    <main className="host admin"><header><b>ผู้ดูแลระบบ</b><button type="button" className="soft" onClick={out}>ออกจากระบบ</button></header>
      {o && <dl><div><dt>รอตรวจสลิป</dt><dd>{o.totals.review}</dd></div><div><dt>ส่งแขกแล้ว</dt><dd>{o.totals.published}</dd></div><div><dt>การ์ดทั้งหมด</dt><dd>{o.totals.cards}</dd></div><div><dt>รายรับ (บาท)</dt><dd>{Number(o.totals.income).toLocaleString()}</dd></div></dl>}
      {o?.free && <p className="note">ตอนนี้เปิดให้เผยแพร่ฟรี (FREE_PUBLISH=true) ก่อนขายจริงให้ตั้งเป็น false แล้ว Restart App</p>}
      <nav>{[['pay', 'การชำระเงิน'], ['cards', 'การ์ด'], ['set', 'ตั้งค่า']].map(([k, n]) => <button type="button" key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{n}</button>)}</nav><p className="err" role="alert">{err}</p>
      {tab === 'pay' && <Pay ask={ask} api={api} token={token} changed={load} />}{tab === 'cards' && <Cards ask={ask} changed={load} />}{tab === 'set' && o && <Settings ask={ask} o={o} changed={load} />}
    </main>);
}
const SAY = { review: 'รอตรวจ', checking: 'รอตรวจ', paid: 'จ่ายแล้ว', rejected: 'ไม่ผ่าน' };
function Pay({ ask, api, token, changed }) {
  const [st, setSt] = useState('review'); const [list, setList] = useState(null); const [img, setImg] = useState({}); const [err, setErr] = useState('');
  const load = useCallback(() => ask(`/payments?status=${st}`).then((r) => setList(r.list)).catch((e) => setErr(e.message)), [ask, st]); useEffect(() => { setList(null); load(); }, [load]);
  const see = async (id) => { const r = await fetch(`${api}/api/admin/payments/${id}/slip`, { headers: { Authorization: `Bearer ${token}` } }); if (!r.ok) { setErr('ไม่พบรูปสลิปนี้'); return; } const u = URL.createObjectURL(await r.blob()); setImg((o) => ({ ...o, [id]: u })); };
  const decide = async (id, ok) => { setErr(''); try { await ask(`/payments/${id}`, { method: 'POST', body: { ok } }); } catch (e) { setErr(e.message); } load(); changed(); };
  return (<section><label htmlFor="st">แสดง</label><select id="st" value={st} onChange={(e) => setSt(e.target.value)}><option value="review">รอตรวจ</option><option value="paid">จ่ายแล้ว</option><option value="rejected">ไม่ผ่าน</option><option value="">ทั้งหมด</option></select><p className="err" role="alert">{err}</p>
    {list?.length === 0 && <p className="tip">ไม่มีรายการ</p>}{(list || []).map((p) => <article key={p.id}><h2>{p.names}</h2><p>{p.amount.toLocaleString()} บาท · {day(p.created_at)} · {SAY[p.status]}</p>{p.message && <p className="tip">{p.message}</p>}{p.trans_ref && <p className="tip">อ้างอิง {p.trans_ref}</p>}
      {img[p.id] ? <img src={img[p.id]} alt={`สลิปของ ${p.names}`} /> : <button type="button" className="soft" onClick={() => see(p.id)}>ดูสลิป</button>}
      {['review', 'checking'].includes(p.status) && <><p className="tip">เทียบยอดกับแอปธนาคารก่อนกดอนุมัติ</p><div className="links"><button type="button" className="main" onClick={() => decide(p.id, true)}>เงินเข้าแล้ว อนุมัติ</button><button type="button" className="soft warn" onClick={() => decide(p.id, false)}>ไม่พบยอดนี้</button></div></>}</article>)}</section>);
}
function Cards({ ask, changed }) {
  const [q, setQ] = useState(''); const [list, setList] = useState([]); const [sure, setSure] = useState(''); const [err, setErr] = useState('');
  const load = useCallback((v) => ask(`/cards?q=${encodeURIComponent(v)}`).then((r) => setList(r.list)).catch((e) => setErr(e.message)), [ask]); useEffect(() => { load(''); }, [load]);
  const run = async (id, path, method) => { setErr(''); setSure(''); try { await ask(`/cards/${id}${path}`, { method }); } catch (e) { setErr(e.message); } load(q); changed(); };
  return (<section><form className="find" onSubmit={(e) => { e.preventDefault(); load(q); }}><label htmlFor="q">ค้นจากชื่อ ลิงก์ หรือรหัสการ์ด</label><div><input id="q" value={q} onChange={(e) => setQ(e.target.value)} /><button className="soft">ค้นหา</button></div></form><p className="err" role="alert">{err}</p>
    {list.map((c) => <article key={c.id}><h2>{c.names}</h2><p>{c.published_at ? <a href={`/w/${c.slug}`} target="_blank" rel="noopener">/w/{c.slug}</a> : 'ฉบับร่าง'} · {c.paid_at ? 'จ่ายแล้ว' : 'ยังไม่จ่าย'} · {day(c.created_at)}</p><p className="tip">รหัส {c.id}</p>
      <div className="links">{!c.paid_at && (sure === `g${c.id}` ? <button type="button" className="soft warn" onClick={() => run(c.id, '/grant', 'POST')}>แตะอีกครั้ง ให้ใช้ฟรี</button> : <button type="button" className="soft" onClick={() => setSure(`g${c.id}`)}>ให้ใช้ฟรี</button>)}{sure === `d${c.id}` ? <button type="button" className="soft warn" onClick={() => run(c.id, '', 'DELETE')}>แตะอีกครั้ง ลบถาวร</button> : <button type="button" className="soft" onClick={() => setSure(`d${c.id}`)}>ลบการ์ด</button>}</div></article>)}</section>);
}
const TYPES = [['', 'ยังไม่ตั้ง'], ['02001', 'พร้อมเพย์ เบอร์โทร'], ['02003', 'พร้อมเพย์ เลขบัตร/เลขภาษี'], ['01004', 'กสิกรไทย'], ['01014', 'ไทยพาณิชย์'], ['01002', 'กรุงเทพ'], ['01006', 'กรุงไทย'], ['01025', 'กรุงศรี'], ['01011', 'ทีเอ็มบีธนชาต'], ['01030', 'ออมสิน'], ['03000', 'บัญชีร้านค้า (K SHOP, แม่มณี)']];
function Settings({ ask, o, changed }) {
  const s = o.settings; const [msg, setMsg] = useState(''); const [bad, setBad] = useState(false);
  const F = ({ n, label, tip, ...p }) => <><label htmlFor={n}>{label}</label><input id={n} name={n} defaultValue={s[n]} aria-describedby={tip ? `${n}-t` : undefined} {...p} />{tip && <p className="tip" id={`${n}-t`}>{tip}</p>}</>;
  const S = ({ n, label }) => <><label htmlFor={n}>{label}</label><input id={n} name={n} type="password" autoComplete="off" placeholder={s[n] ? 'ตั้งไว้แล้ว เว้นว่างเพื่อใช้ค่าเดิม' : 'ยังไม่ตั้ง'} /></>;
  return (<form className="setup" onSubmit={async (e) => { e.preventDefault(); setBad(false); setMsg('กำลังบันทึก'); try { await ask('/settings', { method: 'PUT', body: Object.fromEntries(new FormData(e.currentTarget)) }); setMsg('บันทึกแล้ว'); changed(); } catch (x) { setBad(true); setMsg(x.message); } }}>
    <fieldset><legend>ราคาและการรับเงิน</legend>{F({ n: 'price', label: 'ราคาต่องาน (บาท)', type: 'number', min: 1, required: true })}{F({ n: 'promptpay', label: 'พร้อมเพย์รับเงิน', inputMode: 'numeric', tip: 'เบอร์โทร 10 หลัก เลขบัตรหรือเลขภาษี 13 หลัก ไม่มีขีด เว้นว่างเพื่อปิดรับเงิน' })}{F({ n: 'account_name', label: 'ชื่อบัญชีภาษาไทย ไม่ใส่คำนำหน้า' })}{F({ n: 'contact', label: 'ช่องทางติดต่อที่ลูกค้าเห็น', placeholder: 'LINE @ร้านของคุณ' })}</fieldset>
    <fieldset><legend>ตรวจสลิปอัตโนมัติ (Slip2Go)</legend><p className="tip">ตั้งไม่ครบก็รับเงินได้ แต่ต้องกดอนุมัติเองทุกรายการ</p>{F({ n: 'slip2go_url', label: 'API URL จากหน้า Slip2Go', type: 'url' })}{S({ n: 'slip2go_secret', label: 'Secret Key' })}<label htmlFor="receiver_type">ประเภทบัญชีที่รับเงิน</label><select id="receiver_type" name="receiver_type" defaultValue={s.receiver_type}>{TYPES.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>{F({ n: 'receiver_number', label: 'เลขบัญชีที่ปรากฏในสลิป', tip: 'ตัวเลขล้วน หลักที่ถูกปิดใช้ x เช่น xxxxxx1234' })}</fieldset>
    <fieldset><legend>LINE Login</legend>{F({ n: 'line_channel', label: 'Channel ID', inputMode: 'numeric' })}{S({ n: 'line_secret', label: 'Channel secret' })}<p className="tip">ใส่ Callback URL นี้ใน LINE Developers<br /><code>{o.callback}</code></p></fieldset>
    <button className="main">บันทึก</button><p className={bad ? 'err' : 'tip'} role="status">{msg}</p></form>);
}
