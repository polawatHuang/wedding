'use client';
import { useEffect, useRef, useState } from 'react';
import { A, THEMES } from '../lib/themes.js';
import Couple from './Couple.jsx';

// เดินตามการเลื่อน จึงต้องเปลี่ยนภาพเร็วกว่าตอนเล่นเอง
const T = { ...THEMES[0], fps: 40 };
/** ยิ่งเลื่อนอ่าน บ่าวสาวยิ่งเดินเข้าหากัน จบเรื่องพอดีกับตอนกอด */
export default function Walk({ steps }) {
  const box = useRef(null); const [to, setTo] = useState(0);
  useEffect(() => {
    let wait = 0; const on = () => { wait = 0; const r = box.current.getBoundingClientRect(); const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight * 1.25))); setTo(Math.round(k * (T.n - 1))); box.current.style.setProperty('--k', k.toFixed(3)); };
    const ask = () => { wait ||= requestAnimationFrame(on); }; on(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); return () => { cancelAnimationFrame(wait); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return (<section className="walk" ref={box}><div className="set" aria-hidden="true"><img className="far" src={`${A}palms.webp`} alt="" /><Couple t={T} to={to} className="pair" /></div>
    <ol>{steps.map(([h, p], i) => <li key={p}><div>{i ? <h2>{h}</h2> : <h1>{h}</h1>}<p>{p}</p></div></li>)}</ol></section>);
}
