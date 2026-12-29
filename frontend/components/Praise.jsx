'use client';
import { useCallback, useEffect, useState } from 'react';
import { oops, toast } from '../lib/toast.js';
import { Badge } from './Desk.jsx';
import { THEMES } from '../lib/themes.js';

const NEW = { name: '', skin: 'rose', rating: 5, body: '', status: 'live', sample: false }; const KEYS = Object.keys(NEW);
const SAY = { wait: 'รอตรวจ', live: 'ขึ้นเว็บแล้ว', hidden: 'ซ่อนอยู่' };
/** หน้าผู้ดูแล: ตรวจ แก้ เพิ่ม ซ่อน และลบรีวิว */
export default function Praise({ ask }) {
  const [list, setList] = useState(null); const [at, setAt] = useState(null); const [old, setOld] = useState(false); const [sure, setSure] = useState(''); const [busy, setBusy] = useState(false);
  const load = useCallback(() => ask('/reviews').then((r) => setList(r.list)).catch((e) => { if (e.code === 'not_found') setOld(true); else oops(e); }), [ask]); useEffect(() => { load(); }, [load]);
  if (old) return <section><p className="note">อัปเดตหลังบ้านบน Plesk ก่อน (Pull แล้วรัน db:migrate และ Restart App) แล้วระบบรีวิวจะใช้ได้</p></section>;
  const send = async (r, ok) => { setBusy(true); try { await ask(r.id ? `/reviews/${r.id}` : '/reviews', { method: r.id ? 'PUT' : 'POST', body: Object.fromEntries(KEYS.map((k) => [k, r[k]])) }); toast.ok(ok); setAt(null); await load(); } catch (e) { oops(e); } setBusy(false); setSure(''); };
  const drop = async (r) => { if (sure !== r.id) { setSure(r.id); return; } setSure(''); try { await ask(`/reviews/${r.id}`, { method: 'DELETE' }); toast.ok('ลบรีวิวแล้ว'); } catch (e) { oops(e); } load(); };
  if (at) return (<section className="setup"><form className="setup" onSubmit={(e) => { e.preventDefault(); send(at, at.status === 'live' ? 'บันทึกแล้ว หน้าแรกเปลี่ยนตามในไม่กี่นาที' : 'บันทึกแล้ว'); }}><fieldset><legend>{at.id ? 'แก้รีวิว' : 'เพิ่มรีวิว'}</legend>
    {at.customer && <p className="tip">ลูกค้าเขียนเอง แก้คำผิดได้ แต่อย่าเปลี่ยนความหมายหรือจำนวนดาว</p>}
    <label htmlFor="r-n">ชื่อที่แสดง</label><input id="r-n" value={at.name} onChange={(e) => setAt({ ...at, name: e.target.value })} maxLength={80} required />
    <label htmlFor="r-s">จำนวนดาว</label><select id="r-s" value={at.rating} onChange={(e) => setAt({ ...at, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ดาว</option>)}</select>
    <label htmlFor="r-t">ธีมที่ใช้</label><select id="r-t" value={at.skin} onChange={(e) => setAt({ ...at, skin: e.target.value })}>{!THEMES.some((t) => t.id === at.skin) && <option value={at.skin}>{at.skin}</option>}{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
    <label htmlFor="r-b">ข้อความ</label><textarea id="r-b" rows={5} value={at.body} onChange={(e) => setAt({ ...at, body: e.target.value })} minLength={10} maxLength={600} required />
    <label htmlFor="r-u">สถานะ</label><select id="r-u" value={at.status} onChange={(e) => setAt({ ...at, status: e.target.value })}><option value="live">แสดงบนหน้าเว็บ</option><option value="wait">รอตรวจ</option><option value="hidden">ซ่อนไว้</option></select>
    {!at.customer && <><label className="tick"><input type="checkbox" checked={at.sample} onChange={(e) => setAt({ ...at, sample: e.target.checked })} />เป็นข้อความตัวอย่าง</label><p className="tip">ติ๊กไว้ จะไม่ขึ้นหน้าเว็บ ถ้าไม่ติ๊ก ต้องเป็นรีวิวที่ลูกค้าส่งมาจริง เช่นทาง LINE และลูกค้าอนุญาตแล้ว</p></>}
    <div className="links"><button className="main" disabled={busy}>บันทึก</button><button type="button" className="soft" onClick={() => setAt(null)}>ยกเลิก</button></div></fieldset></form></section>);
  const real = (list || []).filter((r) => !r.sample && r.status === 'live').length;
  return (<section><button type="button" className="main" onClick={() => setAt({ ...NEW })}>เพิ่มรีวิว</button><p className="note">{real >= 3 ? `หน้าแรกแสดงรีวิวจริง ${real} รายการ` : `หน้าแรกยังไม่แสดงส่วนรีวิว อนุมัติรีวิวจริงครบ 3 รายการแล้วจะขึ้นเอง ตอนนี้มี ${real}`}</p>
    {(list || []).map((r) => <article key={r.id}><h2>{r.name}<Badge kind={{ wait: 'wait', live: 'ok' }[r.status]}>{SAY[r.status]}</Badge></h2><p><span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span> · {r.sample ? 'ตัวอย่าง' : r.customer ? `ลูกค้าเขียนเอง${r.trial ? ' ช่วงใช้ฟรี' : ''}` : 'ร้านเพิ่มให้'}</p><p>{r.body}</p>
      <div className="links tri">{r.status !== 'live' ? <button type="button" className="main" disabled={busy} onClick={() => send({ ...r, status: 'live' }, 'ขึ้นหน้าแรกในไม่กี่นาที')}>แสดงบนเว็บ</button> : <button type="button" className="soft" disabled={busy} onClick={() => send({ ...r, status: 'hidden' }, 'ซ่อนแล้ว')}>ซ่อน</button>}<button type="button" className="soft" onClick={() => setAt(r)}>แก้ไข</button><button type="button" className={sure === r.id ? 'soft warn' : 'soft'} onClick={() => drop(r)}>{sure === r.id ? 'กดอีกครั้งเพื่อลบ' : 'ลบ'}</button></div></article>)}</section>);
}
