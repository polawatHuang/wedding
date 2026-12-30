'use client';
import { useEffect, useRef, useState } from 'react';
import { Couple, Sky } from './fx.jsx';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const LONG = 6200;
/* เล่าผ่านแขกคนเดียว ลูกค้าเห็นงานของตัวเอง ไม่ใช่รายการฟีเจอร์ */
const STEPS = [
  ['สองเดือนก่อนงาน', 'ส่งลิงก์เดียวใน LINE', 'ชื่อคุณสองคนขึ้นตั้งแต่ในแชต ป้าสมศรีรู้ทันทีว่าการ์ดของใคร'],
  ['ป้าแตะเปิด', 'กุหลาบบานเต็มจอ เห็นรูปคู่ของคุณ', 'จ่าหน้าซองถึงป้าโดยเฉพาะ แผนที่ กำหนดการ และสีชุดอยู่ในใบเดียว'],
  ['อีกนาทีถัดมา', 'คุณรู้แล้วว่าป้ามากี่คน', 'แขกตอบรับในการ์ด ระบบนับให้ ไม่ต้องไล่ทักถามทีละคน'],
  ['วันงาน หน้าประตู', 'ป้าสแกนปุ๊บ ชื่อขึ้นจอปั๊บ', 'เช็กอินด้วยคิวอาร์ มีพลุต้อนรับ ไม่ต้องต่อแถวเขียนสมุด'],
  ['ช่วงแจกรางวัล', 'มือถือป้าสว่างเป็นสีทอง', 'ชื่อที่เช็กอินเข้าเกมสุ่มเอง ทั้งห้องหันมาปรบมือให้ป้า'],
  ['เช้าวันรุ่งขึ้น', 'ทุกชื่อ ทุกคำอวยพร ยังอยู่', 'ดาวน์โหลดรายชื่อไว้ขอบคุณทีหลัง การ์ดเปิดดูซ้ำได้อีก 1 ปี'],
];

const Chat = ({ n1, n2 }) => (<div className="s-chat"><p className="who"><i>ป้า</i>ป้าสมศรี</p><p className="me">ป้าคะ เรียนเชิญค่ะ</p><div className="link"><img src="/studio/og/velvet-s.webp?v=6" width="720" height="378" alt="" /><b>{n1} &amp; {n2} ขอเชิญร่วมงานแต่งงาน</b><span>แตะเพื่อเปิดการ์ดเชิญ</span></div><p className="her">สวยจังลูก ป้าดูสามรอบแล้ว</p></div>);
function Open({ n1, n2 }) {
  const v = useRef(null); const [at, setAt] = useState(0); const [off, setOff] = useState(false);
  useEffect(() => { const m = v.current; m.muted = true; if (calm()) { setOff(true); return; } m.playbackRate = 1.25; m.play().catch(() => setOff(true)); }, []);
  return (<div className="s-open">{off ? <img src="/film/velvet-end.webp?v=2" alt="" /> : <video ref={v} src="/film/velvet.mp4?v=2" poster="/film/velvet.webp?v=2" muted playsInline preload="auto" onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)} />}
    {!off && <p className={at < 0.7 ? 'to' : 'to gone'}>เรียน<b>คุณป้าสมศรี</b></p>}<p className={off || at > 4.6 ? 'couple-names pale in' : 'couple-names pale'} style={{ '--n': Math.min(16, Math.max(4, n1.length, n2.length)) }}><b>{n1}</b><i>&amp;</i><b>{n2}</b></p></div>);
}
const Yes = () => (<div className="s-yes"><div className="slip"><small>ป้าสมศรีตอบว่า</small><b>ไปแน่นอนลูก</b><p>มา 2 คน กับลุงชัย</p><q>ขอให้รักกันนาน ๆ นะลูก</q></div><p className="sum">ตอนนี้มาแล้ว <b>128</b> คน</p></div>);
function Door() { const [n, setN] = useState(0); useEffect(() => { const t = setTimeout(() => setN(1), 700); return () => clearTimeout(t); }, []); return (<div className="s-door"><Sky skin="rose" boom={n} petals={14} /><p>ยินดีต้อนรับ<b>คุณป้าสมศรี</b><small>มาด้วยกัน 2 คน</small></p><Couple close={0.4} /></div>); }
const Win = () => (<div className="s-win"><i /><div className="gold"><Couple close={1} /><small>คุณคือผู้โชคดี</small><b>ป้าสมศรี</b><p>ชูมือถือขึ้นสูง ๆ เลย</p></div></div>);
const After = () => (<div className="s-after"><ul>{[['ป้าสมศรี', 2, 'ขอให้รักกันนาน ๆ นะลูก'], ['แก๊งมัธยม', 4, 'เตรียมทิชชู่ไปสองห่อ ใช้หมดเลย'], ['อาจารย์วิภา', 1, 'ภูมิใจในตัวเธอทั้งสองคน'], ['พี่ต้น', 3, 'บิงโกรอบหน้าขอแก้มือ']].map(([n, k, w]) => <li key={n}><b>{n}</b><span>{k} คน</span><q>{w}</q></li>)}</ul><p>ดาวน์โหลดรายชื่อ</p></div>);
const SCENES = [Chat, Open, Yes, Door, Win, After];

export default function Tale({ n1, n2 }) {
  const [i, setI] = useState(0); const [run, setRun] = useState(false); const [hold, setHold] = useState(false); const box = useRef(null); const Now = SCENES[i];
  useEffect(() => { if (calm()) { setHold(true); return undefined; } const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.5 }); io.observe(box.current); return () => io.disconnect(); }, []);
  const on = run && !hold;
  // แถบเวลาเดินด้วย CSS จบแล้วค่อยไปตอนถัดไป หยุดแถบก็หยุดเรื่อง ไม่มีนาฬิกาสองเรือน
  const jump = (k) => { setI((k + STEPS.length) % STEPS.length); };
  return (<section className="tale" id="story"><div className="head"><h2><span>ตามป้าสมศรี</span> <span>ไปงานแต่งของคุณ</span></h2><p>ลิงก์เดียวที่คุณส่งให้ป้าวันนี้ ทำอะไรให้บ้างจนจบงาน</p></div>
    <div className={on ? 'play run' : 'play'} style={{ '--long': `${LONG}ms` }}>
      <ol>{STEPS.map(([w, h, t], k) => <li key={w} className={k < i ? 'was' : k === i ? 'now' : ''}><button type="button" aria-current={k === i ? 'step' : undefined} onClick={() => jump(k)}><i><u key={k === i ? 'a' : 'b'} onAnimationEnd={() => k === i && jump(i + 1)} /></i><small>{w}</small><b>{h}</b><span>{t}</span></button></li>)}</ol>
      <div className="show" ref={box}><div className="scene-in" key={i} aria-hidden="true"><Now n1={n1} n2={n2} /></div><button type="button" className="nextup" onClick={() => jump(i + 1)} aria-label="ดูตอนถัดไป" /><button type="button" className="hold" onClick={() => setHold(!hold)} aria-label={hold ? 'เล่นต่อ' : 'หยุดไว้'}><svg viewBox="0 0 24 24" aria-hidden="true">{hold ? <path d="M8 5l11 7-11 7z" /> : <path d="M7 5h4v14H7zM13.500 5h4v14h-4z" />}</svg></button></div>
      <div className="cap" key={`c${i}`}><small>{STEPS[i][0]}</small><b>{STEPS[i][1]}</b><p>{STEPS[i][2]}</p></div>
    </div>
    <div className="link"><p>เรื่องสมมติ แต่ทุกอย่างนี้ทำได้จริงในระบบของเรา</p></div></section>);
}
