'use client';
import { useEffect, useRef, useState } from 'react';
import { THEMES } from '../lib/themes.js';

/* หนังสั้นถ่ายจากการ์ดจริง เลือกห้าธีมที่ภาพคู่บ่าวสาวสวยจนคนหยุดดู สีไม่ซ้ำกัน ครึ่งล่างของภาพโล่งพอวางชื่อ ใบแรกต้องสวยสุดเพราะเห็นก่อน
   v = เลขรุ่นของไฟล์หนัง ถ่ายใหม่แล้วต้องขยับ ไม่งั้นคนที่เคยเข้าเว็บเห็นของเก่า · t = วินาทีที่ชื่อขึ้น · x y = กลางชื่อแนวนอนและขอบบนของชื่อ (% ของจอการ์ดบนคอม) · ink = สีชื่อบนคอม · pale = ชื่อสีอ่อนบนพื้นเข้ม
   pan = มือถือครอบภาพช่วงไหน (0 บนสุด) ให้หน้าคู่บ่าวสาวอยู่ครึ่งบนของจอ · tap = ปุ่มบนคอมห่างขอบล่างเท่าไร · deep = สีเข้มของธีม ไล่ขึ้นจากขอบล่างให้อ่านหัวข้อออก */
export const FILMS = [
  { id: 'velvet', v: '?v=3', t: 3.4, x: 50, y: 64, ink: '#fff3ee', pale: 1, pan: 45, deep: '#2b0510' },
  { id: 'gatsby', t: 3.4, x: 50, y: 64, ink: '#fdf6e2', pale: 1, pan: 0, deep: '#03201a' },
  { id: 'mauve', t: 3.6, x: 34, y: 67, ink: '#5b3650', pan: 20, deep: '#38202f', tap: '1.5%' },
  { id: 'dusk', t: 3.6, x: 50, y: 62, ink: '#f6f8ff', pale: 1, pan: 20, deep: '#1b2a4f', tap: '2%' },
  { id: 'pearl', t: 4.2, x: 50, y: 62, ink: '#6d2f3e', pan: 20, deep: '#4a1f2b', tap: '1.5%' },
];
const name = (id) => THEMES.find((t) => t.id === id).name;
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches || Boolean(navigator.connection?.saveData);

/** จอแรก: การ์ดจริงเปิดเองทีละธีม ชื่อที่พิมพ์ขึ้นไปอยู่ในฉากทันที */
export default function Reel({ i, set, n1, n2, open, hush, children }) {
  const [named, setNamed] = useState(false); const [stop, setStop] = useState(false); const [far, setFar] = useState(false);
  // เข้ามาปุ๊บต้องเห็นคู่บ่าวสาวกับชื่อเลย ไม่ใช่ซองปิด ค้างให้ดูก่อนแล้วค่อยเปิดซองใบถัดไป
  const [first, setFirst] = useState(true); const hold = useRef(0); const bar = useRef(null); const drag = useRef(null);
  const refs = useRef({}); const box = useRef(null); const seen = useRef(true);
  const now = FILMS[i]; const next = (i + 1) % FILMS.length; const turn = (k) => { clearTimeout(hold.current); setFirst(false); set(k); };
  useEffect(() => { if (!first || stop || hush || !far) return undefined; const id = setTimeout(() => { if (seen.current && document.activeElement?.tagName !== 'INPUT') turn(next); }, 4200); return () => clearTimeout(id); }, [first, stop, hush, far, n1, n2]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(hold.current), []);
  // เครื่องที่ห้ามเล่นเอง (โหมดประหยัดแบต) ให้เห็นฉากสุดท้ายแทนซองปิด ห้ามมีปุ่มเล่นสีเทา
  const play = (v) => { v.muted = true; v.play().catch((e) => { if (e.name === 'NotAllowedError') setStop(true); }); };
  useEffect(() => { if (still()) setStop(true); else { const go = () => setTimeout(() => setFar(true), 300); if (document.readyState === 'complete') { const id = go(); return () => clearTimeout(id); } addEventListener('load', go, { once: true }); return () => removeEventListener('load', go); } return undefined; }, []); // หนังรอให้ภาพแรกขึ้นก่อน ไม่แย่งเน็ตกัน
  useEffect(() => {
    clearTimeout(hold.current); bar.current?.style.setProperty('--at', 0); setNamed(false); const v = refs.current[now.id]; if (!v || stop || first) return; v.currentTime = 0; if (seen.current && !hush) play(v);
  }, [i, stop, far, first]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = refs.current[now.id]; if (!v || first) return; if (hush) { v.pause(); clearTimeout(hold.current); } else if (seen.current && !stop) play(v); }, [hush]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; const v = box.current.querySelector('video.on'); if (!v) return; if (e.isIntersecting) play(v); else v.pause(); }); io.observe(box.current); return () => io.disconnect(); }, []);
  // พิมพ์ชื่ออยู่ ต้องเห็นชื่อเลย ไม่ต้องรอให้ซองเปิดจบ
  const typed = useRef(n1 + n2); useEffect(() => { if (typed.current === n1 + n2) return; typed.current = n1 + n2; const v = refs.current[now.id]; if (v && v.currentTime < now.t) v.currentTime = now.t; setNamed(true); }, [n1, n2]); // eslint-disable-line react-hooks/exhaustive-deps
  const wide = Math.min(16, Math.max(4, ...[n1, n2].map((n) => n.replace(/\p{M}/gu, '').length))); const show = named || stop || first;
  return (<div className={`reel f-${now.id} ${show ? 'lit' : ''}`} style={{ '--pan': `${now.pan}%`, '--deep': now.deep, '--tap': now.tap }} ref={box}>
    <div className={`lens ${first ? 'first' : ''}`} onTouchStart={(e) => { drag.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={(e) => { if (!drag.current) return; const x = e.changedTouches[0].clientX - drag.current[0]; const y = e.changedTouches[0].clientY - drag.current[1]; drag.current = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) turn((i + (x < 0 ? 1 : FILMS.length - 1)) % FILMS.length); }}>
      {/* ภาพแรกมาใน HTML เสมอ จอแรกจึงไม่ว่างระหว่างรอหนัง */}
      <img src={`/film/${now.id}${stop || first ? '-end' : ''}.webp${now.v || ''}`} width="540" height="1108" alt={`การ์ดแต่งงานออนไลน์ ธีม${name(now.id)}`} fetchPriority="high" />
      {!stop && FILMS.map((f, k) => ((k === i && !first) || (far && k === next)) && <video key={f.id} ref={(v) => { if (v) { v.muted = true; refs.current[f.id] = v; } else delete refs.current[f.id]; }} className={k === i ? 'on' : ''} src={`/film/${f.id}.mp4${f.v || ''}`} muted playsInline preload={k === i || first ? 'auto' : 'metadata'} aria-hidden="true" tabIndex={-1} disablePictureInPicture
        onTimeUpdate={(e) => { if (k === i) bar.current?.style.setProperty('--at', e.currentTarget.currentTime / (e.currentTarget.duration || 8)); if (k === i && !named && e.currentTarget.currentTime >= f.t) setNamed(true); }} onEnded={() => { if (k === i) hold.current = setTimeout(() => turn(next), 1600); }} onError={() => k === i && setStop(true)} />)}
      <p className={`couple-names ${now.pale ? 'pale' : ''}`} style={{ color: now.ink, '--x': `${now.x}%`, '--y': `${now.y}%`, '--n': wide }} aria-hidden="true"><b>{n1}</b><i>&amp;</i><b>{n2}</b></p>
      <button type="button" className="tapopen" onClick={() => open(now.id)} aria-label={`เปิดการ์ดธีม${name(now.id)}ของ ${n1} และ ${n2}`}><span>แตะเปิดการ์ดจริง</span></button>
      {children}
    </div>
    <div className="worldpick" ref={bar} role="group" aria-label="ดูธีมอื่น">{FILMS.map((f, k) => <button type="button" key={f.id} aria-pressed={k === i} aria-label={`ธีม${name(f.id)}`} className={k < i ? 'was' : ''} onClick={() => turn(k)}><img src={`/film/${f.id}-dot.webp${f.v || ''}`} width="96" height="96" alt="" loading="lazy" /></button>)}</div>
  </div>);
}
