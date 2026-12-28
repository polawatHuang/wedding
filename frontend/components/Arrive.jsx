'use client';
import { useRef, useState } from 'react';
import { Couple, Sky } from './fx.jsx';

const SAMPLE = [['ป้าสมศรี', 2, '17:42'], ['พี่ต้น', 4, '17:38'], ['อาจารย์วิภา', 1, '17:35']];
/** ลองเช็กอินบนหน้าขาย: พิมพ์ชื่อหนึ่งครั้ง เห็นครบว่าไปโผล่ที่ไหนบ้าง */
export default function Arrive({ cta, go }) {
  const [name, setName] = useState(''); const [list, setList] = useState(SAMPLE); const [hi, setHi] = useState(null); const [boom, setBoom] = useState(0); const box = useRef(null);
  const sign = (e) => { e.preventDefault(); const v = name.trim() || 'เพื่อนสนิท'; setHi({ v, k: Date.now() }); setList((o) => [[v, 1, 'เมื่อกี้'], ...o].slice(0, 4)); setBoom((n) => n + 1); setName(''); document.activeElement?.blur(); };
  return (<section className="doorway" id="checkin"><div className="head"><h2><span>สแกนเช็กอินหน้างาน</span> <span>ไม่ต้องเขียนสมุดอีกแล้ว</span></h2><p>แขกใส่ชื่อครั้งเดียว ชื่อขึ้นจอต้อนรับ เข้าเกมสุ่มรางวัล และเก็บเป็นรายชื่อให้คุณดาวน์โหลด</p></div>
    <div className="trail" ref={box}>
      <form onSubmit={sign}><h3><b>1</b>แขกเซ็นชื่อบนมือถือ</h3><div className="pg"><label htmlFor="ar-n">ลองใส่ชื่อแขก</label><input id="ar-n" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="เพื่อนสนิท" autoComplete="off" /><button className="go">เช็กอิน</button></div></form>
      <div className="tv"><h3><b>2</b>จอหน้างานต้อนรับด้วยชื่อ</h3><div className="glass"><Sky skin="rose" boom={boom} petals={12} /><Couple close={hi ? 1 : 0.3} /><p aria-live="polite">{hi ? <span key={hi.k}>ยินดีต้อนรับ<b>{hi.v}</b></span> : <span>ยินดีต้อนรับ<b>แขกของเรา</b></span>}</p></div></div>
      <div className="sheet"><h3><b>3</b>คุณได้รายชื่อครบ</h3><table><thead><tr><th scope="col">ชื่อ</th><th scope="col">คน</th><th scope="col">เวลา</th></tr></thead><tbody>{list.map(([n, g, t], i) => <tr key={`${n}${t}${list.length - i}`} className={i === 0 && hi ? 'new' : ''}><td>{n}</td><td>{g}</td><td>{t}</td></tr>)}</tbody></table><p>เปิดใน Excel ได้ ใช้ส่งข้อความขอบคุณหลังงานต่อได้เลย</p></div>
    </div>
    <div className="link"><p><b>ชื่อที่เช็กอินเข้าเกมสุ่มผู้โชคดีให้เอง</b>แขกไม่ต้องกรอกซ้ำ และคุณไม่ต้องเขียนฉลาก</p><button type="button" className="go big" onClick={go}>{cta}</button></div><small className="eg">ชื่อในตัวอย่างเป็นชื่อสมมติ</small></section>);
}
