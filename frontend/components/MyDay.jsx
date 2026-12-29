'use client';
import { useEffect, useRef, useState } from 'react';
import { clock, csv, rows, tsv } from '../lib/guests.js';
import { oops, toast } from '../lib/toast.js';
import { useQr } from './Door.jsx';
import { RoomForm } from './Owner.jsx';

const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast.ok(ok); } catch { toast.bad('คัดลอกไม่ได้ ลองเปิดหน้านี้ใน Chrome หรือ Safari'); } };

/** แขกที่ตอบรับ: ยอดคน รายชื่อ และดาวน์โหลดรวมกับคนที่เช็กอิน */
export function Guests({ card, checkin }) {
  const [r, setR] = useState(null); const [err, setErr] = useState(false); const [sure, setSure] = useState(''); const [busy, setBusy] = useState(false);
  const drop = async (x) => { if (sure !== x.id) { setSure(x.id); return; } setBusy(true); try { setR(await window.Cloud.replies(x.id)); setSure(''); toast.ok(`ลบ ${x.name} แล้ว`); } catch (e) { oops(e); } setBusy(false); };
  useEffect(() => { if (card.slug) window.Cloud.replies().then(setR).catch(() => setErr(true)); }, [card.slug]);
  // ดึงใหม่ทุกครั้งที่กด ไฟล์จึงเป็นรายชื่อล่าสุดเสมอ
  const all = async () => { const [a, b] = await Promise.all([window.Cloud.replies(), checkin ? window.Cloud.arrivals() : { list: [] }]); setR(a); const v = rows(a.list, b.list); if (!v.length) throw new Error('ยังไม่มีรายชื่อให้ดาวน์โหลด ส่งลิงก์การ์ดให้แขกก่อน'); return v; };
  const save = async () => {
    try {
      const v = await all();
      // เบราว์เซอร์ใน LINE และ Facebook บันทึกไฟล์ไม่ได้ คัดลอกให้แทน
      if (/\bLine\/|FBAN|FBAV|Instagram/.test(navigator.userAgent)) { await copy(tsv(v), 'แอปนี้บันทึกไฟล์ไม่ได้ จึงคัดลอกรายชื่อให้แล้ว วางใน Google Sheets หรือ Excel ได้เลย'); return; }
      const u = URL.createObjectURL(new Blob([csv(v)], { type: 'text/csv;charset=utf-8' })); const a = Object.assign(document.createElement('a'), { href: u, download: `guests-${card.slug}.csv` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1e4); toast.ok(`ดาวน์โหลดแล้ว ${v.length} รายชื่อ เปิดด้วย Excel หรือ Google Sheets`);
    } catch (e) { oops(e); }
  };
  return (<article className="do"><h2>รายชื่อแขก</h2>
    {!card.slug ? <p>ส่งลิงก์การ์ดแล้ว ชื่อแขกกับจำนวนคนจะขึ้นที่นี่</p> : err ? <p>โหลดรายชื่อไม่ได้ โหลดหน้านี้ใหม่อีกครั้ง</p> : !r ? <p>กำลังโหลดรายชื่อ</p> : <>
      {!r.list.length ? <p>ยังไม่มีใครตอบ คัดลอกลิงก์การ์ดส่งให้แขกได้เลย</p> : <><p className="sum"><b>{r.going}</b> คนจะมา{r.declined > 0 && <span> มาไม่ได้ {r.declined} คำตอบ</span>}</p>
        <details><summary>ดูรายชื่อและคำอวยพร</summary><ul className={r.list[0].id ? 'can' : ''}>{r.list.map((x, i) => <li key={x.id ?? i}><b>{x.name}</b><span>{x.going ? `${x.guests} คน` : 'มาไม่ได้'}</span>{x.note && <q>{x.note}</q>}{x.id && <button type="button" className="bin" disabled={busy} aria-label={sure === x.id ? `กดอีกครั้งเพื่อลบ ${x.name}` : `ลบ ${x.name}`} onClick={() => drop(x)}>{sure === x.id ? 'กดอีกครั้งเพื่อลบ' : 'ลบ'}</button>}</li>)}</ul></details></>}
      <div className="btns"><button type="button" className="go big ghost" onClick={save}>ดาวน์โหลดรายชื่อ</button><button type="button" className="see" onClick={() => all().then((v) => copy(tsv(v), `คัดลอก ${v.length} รายชื่อแล้ว วางใน Google Sheets ได้เลย`)).catch(oops)}>คัดลอกเป็นตาราง</button></div></>}</article>);
}

const DESK = { open: 'เปิดใช้งานเช็กอิน', pay: 'ไปจ่ายเงินเพื่อเปิดใช้', wait: 'กำลังเปิดใช้งานเช็กอิน', to: '/my#checkin', say: 'เปิดใช้งานเช็กอินแล้ว พิมพ์ป้ายหรือเปิดจอต้อนรับได้เลย', note: 'แขกใช้ลิงก์นี้ทั้งเปิดการ์ด เช็กอิน และเล่นเกม แต่งการ์ดต่อทีหลังได้', lock: 'เปิดใช้งานแล้วขอคืนเงินไม่ได้' };
/** เช็กอินหน้างาน: เตรียมป้ายก่อนวันงาน แล้วดูคนมาถึงสด ๆ */
export function Checkins({ card, o }) {
  const box = useRef(null); const [ask, setAsk] = useState(false); 
  const url = card.slug ? `${location.origin}/w/${card.slug}/checkin` : ''; const qr = useQr(url, 480); const [r, setR] = useState(null); const [sure, setSure] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!card.slug) return undefined; let t; let dead = false; const go = async () => { if (!document.hidden) try { const x = await window.Cloud.arrivals(); if (!dead) setR(x); } catch { /* รอบหน้าลองใหม่ */ } if (!dead) t = setTimeout(go, 8000); }; go(); return () => { dead = true; clearTimeout(t); }; }, [card.slug]);
  // รายชื่อแขกด้านบนโหลดเสร็จแล้วดันหน้าลง จึงเลื่อนซ้ำจนลูกค้าแตะจอเอง
  useEffect(() => { if (location.hash !== '#checkin') return undefined; const go = () => box.current?.scrollIntoView({ block: 'start' }); go(); const w = new ResizeObserver(go); w.observe(document.body); const off = () => w.disconnect(); const on = ['pointerdown', 'wheel', 'touchstart', 'keydown']; on.forEach((k) => addEventListener(k, off, { once: true, passive: true })); const t = setTimeout(off, 4000); return () => { off(); clearTimeout(t); on.forEach((k) => removeEventListener(k, off)); }; }, []);
  const run = async (f, ok) => { setBusy(true); try { setR(await f()); setSure(''); toast.ok(ok); } catch (e) { oops(e); } setBusy(false); };
  const add = (e) => { e.preventDefault(); const f = e.currentTarget; const name = f.elements.name.value.trim(); run(async () => { const x = await window.Cloud.arrivals('POST', '', { name, guests: Number(f.elements.guests.value) }); f.reset(); return x; }, `เช็กอินให้ ${name} แล้ว`); };
  return (<article className="do checkins" id="checkin" ref={box}><div><h2>เช็กอินหน้างาน</h2><p>แขกสแกนแล้วใส่ชื่อเอง ชื่อเข้าเกมสุ่มผู้โชคดีให้ทันที ไม่ต้องใช้สมุดเซ็นชื่อ</p>
    <ol className="how">{[['เปิดใช้งาน', card.slug ? 'เรียบร้อยแล้ว' : 'กดครั้งเดียว ได้คิวอาร์ของงานคุณทันที'], ['ตั้งคิวอาร์ไว้หน้างาน', 'พิมพ์ป้ายตั้งโต๊ะ หรือเปิดจอต้อนรับบนแท็บเล็ต'], ['แขกส่องกล้องแล้วใส่ชื่อ', 'ชื่อขึ้นที่หน้านี้และบนจอทันที']].map(([h, p], i) => <li key={h} className={i === 0 && card.slug ? 'ok' : ''}><b>{h}</b><span>{p}</span></li>)}</ol>
    {!card.slug ? (ask ? <RoomForm o={o} host={location.host} as={DESK} /> : <div className="btns"><button type="button" className="go big" onClick={() => setAsk(true)}>เปิดใช้งานเช็กอิน</button></div>) : <>
      {r?.list.length > 0 && <p className="sum"><b>{r.people}</b> คนมาถึงแล้ว</p>}
      <div className="btns"><a className="go big" href="/door">เปิดจอต้อนรับ</a><a className="go big ghost" href="/door#sign">พิมพ์ป้ายคิวอาร์</a></div>
      <div className="aids"><h3>ตัวช่วยอื่น</h3><div><a className="see" href={`/w/${card.slug}/checkin`} target="_blank" rel="noopener">ลองเช็กอิน</a><button type="button" className="see" onClick={() => copy(url, 'คัดลอกลิงก์เช็กอินแล้ว')}>คัดลอกลิงก์เช็กอิน</button></div>
      <details><summary>ใส่ชื่อให้แขกที่ไม่มีมือถือ</summary><form className="byhand" onSubmit={add}><label htmlFor="ci-n">ชื่อ</label><input id="ci-n" name="name" maxLength={80} required autoComplete="off" /><label htmlFor="ci-g">จำนวนคน</label><input id="ci-g" name="guests" type="number" min={1} max={20} defaultValue={1} required inputMode="numeric" /><button className="go" disabled={busy}>เช็กอินให้</button></form></details>
      {r?.list.length > 0 && <details><summary>ดูคนที่มาถึงแล้ว {r.list.length} ชื่อ</summary><ul>{r.list.map((x) => <li key={x.id}><b>{x.name}</b><span>{x.guests} คน {clock(x.at)}</span>{x.note && <q>{x.note}</q>}<button type="button" className="bin" disabled={busy} aria-label={`ลบ ${x.name}`} onClick={() => (sure === x.id ? run(() => window.Cloud.arrivals('DELETE', `/${x.id}`), `ลบ ${x.name} แล้ว`) : setSure(x.id))}>{sure === x.id ? 'กดอีกครั้งเพื่อลบ' : 'ลบ'}</button></li>)}</ul>
        <button type="button" className="bin" disabled={busy} onClick={() => (sure === 'all' ? run(() => window.Cloud.arrivals('DELETE'), 'ล้างแล้ว พร้อมใช้วันงานจริง') : setSure('all'))}>{sure === 'all' ? `กดอีกครั้ง ลบทั้ง ${r.list.length} ชื่อ กู้คืนไม่ได้` : 'ซ้อมเสร็จแล้ว ล้างรายชื่อ'}</button></details>}</div></>}</div>
    {qr && <a className="code" href={`/w/${card.slug}/checkin`} target="_blank" rel="noopener"><img src={qr} width="480" height="480" alt="คิวอาร์โค้ดเช็กอินเข้างาน" /><span>แขกสแกนตรงนี้</span></a>}</article>);
}

const FEEL = ['', 'ยังไม่โอเค', 'พอใช้', 'ดี', 'ดีมาก', 'ชอบที่สุด'];
export function Review({ card, due, onSent }) {
  const [old, setOld] = useState(undefined); const [f, setF] = useState({ name: `${card.a} & ${card.b}`, rating: 0, body: '' }); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false); const [sure, setSure] = useState(false); const box = useRef(null);
  useEffect(() => { window.Cloud.review().then(({ review: r }) => { setOld(r); if (r) setF({ name: r.name, rating: r.rating, body: r.body }); setOpen(!r); }).catch(() => setOld(null)); }, []);
  useEffect(() => { if (old !== undefined && location.hash === '#review') box.current?.scrollIntoView({ block: 'start' }); }, [old]);
  if (old === undefined) return null;
  const send = async (e) => { e.preventDefault(); if (!f.rating) { toast.bad('แตะเลือกจำนวนดาวก่อน'); return; } setBusy(true); try { const { review } = await window.Cloud.review('PUT', { ...f, name: f.name.trim(), body: f.body.trim() }); setOld(review); setOpen(false); toast.ok(due ? 'ขอบคุณมาก คัดลอกลิงก์ส่งแขกได้แล้ว' : 'ขอบคุณมาก ส่งรีวิวแล้ว ร้านตรวจแล้วจะขึ้นหน้าเว็บ'); onSent?.(); } catch (x) { oops(x); } setBusy(false); };
  const drop = async () => { if (!sure) { setSure(true); return; } try { await window.Cloud.review('DELETE'); setOld(null); setSure(false); setF((o) => ({ ...o, rating: 0, body: '' })); setOpen(true); toast.ok('ลบรีวิวแล้ว'); } catch (x) { oops(x); } };
  return (<article className="do rate" id="review" ref={box}><h2>{old ? 'รีวิวของคุณ' : 'ใช้แล้วเป็นอย่างไรบ้าง'}</h2>
    {old && !open ? <><p>{'★'.repeat(old.rating)} <b>{old.name}</b></p><q>{old.body}</q><p>{{ wait: 'รอร้านตรวจก่อนขึ้นหน้าเว็บ', live: 'ขึ้นหน้าเว็บแล้ว', hidden: 'ตอนนี้ไม่ได้แสดงบนหน้าเว็บ' }[old.status]}</p><div className="btns"><button type="button" className="see" onClick={() => setOpen(true)}>แก้รีวิว</button><button type="button" className="see" onClick={drop}>{sure ? 'กดอีกครั้งเพื่อลบ' : 'ลบรีวิว'}</button></div></>
      : <form onSubmit={send}><fieldset><legend>ให้กี่ดาว</legend><div className="pickstar">{[1, 2, 3, 4, 5].map((n) => <label key={n} className={n <= f.rating ? 'on' : ''}><input type="radio" name="rating" value={n} checked={f.rating === n} onChange={() => setF({ ...f, rating: n })} aria-label={`${n} ดาว ${FEEL[n]}`} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.600l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.9z" /></svg></label>)}<span aria-live="polite">{FEEL[f.rating]}</span></div></fieldset>
        <label htmlFor="rv-b">เล่าให้คู่อื่นฟัง</label><textarea id="rv-b" rows={4} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} minLength={10} maxLength={600} required placeholder="แขกว่าอย่างไร ชอบตรงไหน อยากให้ปรับตรงไหน" />
        <label htmlFor="rv-n">ชื่อที่จะแสดง</label><input id="rv-n" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} required />
        <p className="tip">ชื่อ ดาว และข้อความนี้จะแสดงบนหน้าเว็บของเราหลังร้านตรวจ แก้หรือลบเองได้ทุกเมื่อ</p><div className="btns"><button className="go big" disabled={busy}>{due ? 'ส่งรีวิวแล้วรับลิงก์' : 'ส่งรีวิว'}</button>{old && <button type="button" className="see" onClick={() => setOpen(false)}>ยกเลิก</button>}</div></form>}</article>);
}
