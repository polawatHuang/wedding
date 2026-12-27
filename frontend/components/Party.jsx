'use client';
import { useRef } from 'react';
import { Game } from './Landing.jsx';
import { RoomForm, useOwner } from './Owner.jsx';

const STEPS = [
  ['game-phone', 'แก้คำถามเป็นเรื่องของคุณ', 'มีตัวอย่างให้ครบ แก้หรือใช้ได้เลย ทำบนมือถือก่อนวันงาน', 'รีโมตคุมเกมบนมือถือ'],
  ['game-screen', 'เปิดจอใหญ่ในงาน', 'เปิดลิงก์บนโน้ตบุ๊กที่ต่อโปรเจกเตอร์หรือทีวี คิวอาร์จะขึ้นบนจอ', 'จอใหญ่พร้อมคิวอาร์ให้แขกสแกน'],
  ['game-guest', 'แขกสแกนแล้วเล่นได้เลย', 'ไม่ต้องโหลดแอป คุณกดเริ่มเกมจากมือถือเครื่องเดียว', 'หน้าเล่นเกมบนมือถือแขก'],
];
/** หน้าเกม: ห้องเกมอยู่บนสุด คนที่ตั้งใจมาใช้ไม่ต้องหา */
export default function Party({ price, free, host }) {
  const o = useOwner(); const top = useRef(null); const card = o?.card;
  const up = () => { if (card?.slug) { location.href = '/live'; return; } top.current.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); (document.getElementById('rm-a') || document.getElementById('rm-slug'))?.focus({ preventScroll: true }); };
  return (<><section className="openroom"><div className="say"><h1><span>เกมในงานแต่ง</span> <span>เปิดห้องได้ในนาทีเดียว</span></h1><p className="lead">ตอบคำถามแบ่งทีม สุ่มผู้โชคดี และบิงโก แขกเล่นด้วยมือถือตัวเอง</p></div>
      <div className="desk" ref={top}>{card?.slug ? <div className="roomform"><p className="for">ห้องเกมของ <b>{card.a} &amp; {card.b}</b> เปิดอยู่แล้ว</p><a className="go big" href="/live">เข้าห้องเกม</a><p className="small"><a href="/my">ดูการ์ดและแขกในงานของฉัน</a></p></div> : <RoomForm o={o} host={host} />}</div>
      <img className="live" src="/shots/game-screen.webp" width="1280" height="720" alt="จอใหญ่ในงานแต่ง แสดงคิวอาร์ให้แขกสแกนเข้าห้องเกม" fetchPriority="high" /></section>
    <section className="how3"><h2>ใช้เกมในงานได้ใน 3 ขั้น</h2><ol>{STEPS.map(([img, h, p, alt]) => <li key={h} className={img}><div><img src={`/shots/${img}.webp`} alt={alt} loading="lazy" /></div><h3>{h}</h3><p>{p}</p></li>)}</ol></section>
    <Game n1={card?.a ?? 'ภูมิ'} n2={card?.b ?? 'มะลิ'} free={free} pay={price} go={up} cta={card?.slug ? 'เข้าห้องเกม' : 'เปิดห้องเกมของเรา'} /></>);
}
