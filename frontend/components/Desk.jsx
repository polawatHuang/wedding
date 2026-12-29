'use client';
import { useEffect, useRef } from 'react';

/* ไอคอนเส้นชุดเดียวทั้งหน้าผู้ดูแล วาดบนตาราง 24 */
const ART = {
  home: 'M4 4h7v8H4zM13 4h7v5h-7zM13 12h7v8h-7zM4 15h7v5H4z', pay: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5', cards: 'M3 7h18v12H3zM3.5 7.5 12 14l8.5-6.5', codes: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 7v2M14 11v2M14 15v2',
  hot: 'M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.4-2.2-.8-1.5.1-2.8 1.7-2.800H18a3 3 0 0 0 3-3c0-5.6-4-10-9-10zM7.5 12h.01M9.5 8h.01M14.5 7.500h.01', news: 'M5 4h14v16H5zM8.5 8h7M8.5 12h7M8.5 16h4', praise: 'm12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.900L3.5 9.700l5.9-.9z',
  set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800v4.400M9 14.800v4.4', team: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.6 3.7-5.5 7.5-5.500s6.7 1.9 7.5 5.5', log: 'M12 21a9 9 0 1 0-8.5-6M3 9v6h6M12 7.500V12l3 2', more: 'M4 7h16M4 12h16M4 17h16', out: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4', shop: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', shut: 'm6 6 12 12M18 6 6 18', sent: 'M21 3 10 14M21 3l-7 18-4-7-7-4z', cash: 'M3 6h18v12H3zM12 14.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 9.500h.01M17.5 14.500h.01',
};
export const Icon = ({ n }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={ART[n]} /></svg>;
export const Badge = ({ kind = '', children }) => <span className={`badge ${kind}`}>{children}</span>;

const GROUPS = [['', [['home', 'ภาพรวม']]], ['งานขาย', [['pay', 'การชำระเงิน'], ['cards', 'การ์ดลูกค้า'], ['codes', 'โค้ดส่วนลด']]], ['หน้าเว็บ', [['hot', 'ธีม'], ['news', 'บทความ'], ['praise', 'รีวิว']]], ['ระบบ', [['set', 'ตั้งค่า'], ['team', 'ผู้ดูแล'], ['log', 'ประวัติ']]]];
export const PAGES = Object.fromEntries(GROUPS.flatMap(([, l]) => l));
const QUICK = [['home', 'ภาพรวม'], ['pay', 'ชำระเงิน'], ['cards', 'การ์ด'], ['praise', 'รีวิว']];

function Menu({ tab, wait, go }) {
  return GROUPS.map(([g, l]) => <div className="grp" key={g}>{g && <p>{g}</p>}{l.map(([k, n]) => <button type="button" key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><Icon n={k} /><span>{n}</span>{k === 'pay' && wait > 0 && <b className="cnt" aria-label={`รอตรวจ ${wait} รายการ`}>{wait}</b>}</button>)}</div>);
}
const Foot = ({ out }) => <div className="grp foot"><a href="/" target="_blank" rel="noopener"><Icon n="shop" /><span>ดูหน้าเว็บ</span></a><button type="button" onClick={() => out()}><Icon n="out" /><span>ออกจากระบบ</span></button></div>;
/** โครงหน้าผู้ดูแล: จอใหญ่มีเมนูซ้าย มือถือมีแถบล่างสี่หน้าที่ใช้บ่อย ที่เหลืออยู่ในปุ่มเมนู */
export default function Desk({ tab, go, wait, free, out, children }) {
  const box = useRef(null); const pick = (k) => { box.current?.close(); go(k); };
  // เปิดหน้าใหม่ต้องเริ่มจากบนสุด ไม่ค้างตำแหน่งของหน้าก่อน
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, [tab]);
  return (<div className="adm"><aside><a className="logo" href="/admin" onClick={(e) => { e.preventDefault(); go('home'); }}><img src="/brand/header-white.svg" width="165" height="52" alt="หน้าภาพรวมของผู้ดูแล" /></a><nav aria-label="เมนูผู้ดูแล"><Menu tab={tab} wait={wait} go={pick} /></nav><Foot out={out} /></aside>
    <header><img src="/brand/mark-wine.svg" width="32" height="32" alt="" /><h1>{PAGES[tab]}</h1>{free !== undefined && <button type="button" className={free ? 'badge ok' : 'badge'} onClick={() => go('home')}>Open Beta {free ? 'เปิด' : 'ปิด'}</button>}</header>
    <main>{children}</main>
    <nav className="tabs" aria-label="เมนูลัด">{QUICK.map(([k, n]) => <button type="button" key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><Icon n={k} />{n}{k === 'pay' && wait > 0 && <b className="cnt" aria-label={`รอตรวจ ${wait} รายการ`}>{wait}</b>}</button>)}<button type="button" aria-haspopup="dialog" aria-current={QUICK.some(([k]) => k === tab) ? undefined : 'page'} onClick={() => box.current.showModal()}><Icon n="more" />เมนู</button></nav>
    <dialog ref={box} aria-label="เมนูทั้งหมด" onClick={(e) => { if (e.target === box.current) box.current.close(); }}><div><div className="top"><b>เมนูทั้งหมด</b><button type="button" aria-label="ปิดเมนู" onClick={() => box.current.close()}><Icon n="shut" /></button></div><Menu tab={tab} wait={wait} go={pick} /><Foot out={out} /></div></dialog></div>);
}
