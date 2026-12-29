'use client';
import { useEffect, useRef, useState } from 'react';
import { THEMES } from '../lib/themes.js';

/* หนังสั้นถ่ายจากการ์ดจริง โชว์ห้าธีมล่าสุด ใหม่สุดก่อน
   t = วินาทีที่ชื่อขึ้น · x y = กลางชื่อแนวนอนและขอบบนของชื่อ (% ของจอการ์ด) · ink = สีชื่อ
   มือถือเห็นหนังแค่ช่วงเดียว pan = ช่วงที่เลื่อนไปหาเมื่อชื่อขึ้น my = ขอบบนของชื่อในช่วงนั้น · tap = ยกปุ่มเปิดการ์ดขึ้น เมื่อหน้าคู่รักอยู่ล่างสุด */
export const FILMS = [
  { id: 'vellum', t: 4.4, x: 70, y: 40, ink: '#5c1523', pan: 24, my: 30 },
  { id: 'etch', t: 4.4, x: 50, y: 3, ink: '#434a30', pan: 26, my: 3 },
  { id: 'jade', t: 4.4, x: 50, y: 24, ink: '#fbf5e8', pale: 1, pan: 100, my: 6, tap: '64%' },
  { id: 'podere', t: 4.8, x: 50, y: 19, ink: '#3b4029', pan: 82, my: 1 },
  { id: 'arch', t: 4.6, x: 53, y: 17, ink: '#3b4630', pan: 14, my: 26 },
];
const name = (id) => THEMES.find((t) => t.id === id).name;
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches || Boolean(navigator.connection?.saveData);

/** จอแรก: การ์ดจริงเปิดเองทีละธีม ชื่อที่พิมพ์ขึ้นไปอยู่ในฉากทันที */
export default function Reel({ i, set, n1, n2, open, hush, children }) {
  const [named, setNamed] = useState(false); const [stop, setStop] = useState(false); const [far, setFar] = useState(false); const refs = useRef({}); const box = useRef(null); const seen = useRef(true);
  const now = FILMS[i]; const next = (i + 1) % FILMS.length;
  // เครื่องที่ห้ามเล่นเอง (โหมดประหยัดแบต) ให้เห็นฉากสุดท้ายแทนซองปิด ห้ามมีปุ่มเล่นสีเทา
  const play = (v) => { v.muted = true; v.play().catch((e) => { if (e.name === 'NotAllowedError') setStop(true); }); };
  useEffect(() => { if (still()) setStop(true); else setFar(true); }, []);
  useEffect(() => {
    setNamed(false); const v = refs.current[now.id]; if (!v || stop) return; v.currentTime = 0; if (seen.current && !hush) play(v);
  }, [i, stop, far]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = refs.current[now.id]; if (!v) return; if (hush) v.pause(); else if (seen.current && !stop) play(v); }, [hush]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; const v = box.current.querySelector('video.on'); if (!v) return; if (e.isIntersecting) play(v); else v.pause(); }); io.observe(box.current); return () => io.disconnect(); }, []);
  // พิมพ์ชื่ออยู่ ต้องเห็นชื่อเลย ไม่ต้องรอให้ซองเปิดจบ
  const typed = useRef(n1 + n2); useEffect(() => { if (typed.current === n1 + n2) return; typed.current = n1 + n2; const v = refs.current[now.id]; if (v && v.currentTime < now.t) v.currentTime = now.t; setNamed(true); }, [n1, n2]); // eslint-disable-line react-hooks/exhaustive-deps
  const wide = Math.min(16, Math.max(4, ...[n1, n2].map((n) => n.replace(/\p{M}/gu, '').length))); const show = named || stop;
  return (<div className={`reel f-${now.id} ${show ? 'lit' : ''}`} style={{ '--pan': `${now.pan}%`, '--tap': now.tap }} ref={box}>
    <div className="lens">
      {/* ภาพแรกมาใน HTML เสมอ จอแรกจึงไม่ว่างระหว่างรอหนัง */}
      <img src={`/film/${now.id}${stop ? '-end' : ''}.webp`} width="540" height="1108" alt={`การ์ดแต่งงานออนไลน์ ธีม${name(now.id)}`} fetchPriority="high" />
      {!stop && FILMS.map((f, k) => (k === i || (far && k === next)) && <video key={f.id} ref={(v) => { if (v) { v.muted = true; refs.current[f.id] = v; } else delete refs.current[f.id]; }} className={k === i ? 'on' : ''} src={`/film/${f.id}.mp4`} muted playsInline preload={k === i ? 'auto' : 'metadata'} aria-hidden="true" tabIndex={-1} disablePictureInPicture
        onTimeUpdate={(e) => { if (k === i && !named && e.currentTarget.currentTime >= f.t) setNamed(true); }} onEnded={() => k === i && set(next)} onError={() => k === i && setStop(true)} />)}
      <p className={`couple-names ${now.pale ? 'pale' : ''}`} style={{ color: now.ink, '--x': `${now.x}%`, '--y': `${now.y}%`, '--my': `${now.my}%`, '--n': wide }} aria-hidden="true"><b>{n1}</b><i>&amp;</i><b>{n2}</b></p>
      <button type="button" className="tapopen" onClick={() => open(now.id)} aria-label={`เปิดการ์ดธีม${name(now.id)}ของ ${n1} และ ${n2}`}><span>แตะเปิดการ์ดจริง</span></button>
      {children}
    </div>
    <div className="worldpick" role="group" aria-label="ดูธีมอื่น">{FILMS.map((f, k) => <button type="button" key={f.id} aria-pressed={k === i} aria-label={`ธีม${name(f.id)}`} onClick={() => set(k)}><img src={`/film/${f.id}-dot.webp`} width="96" height="96" alt="" loading="lazy" /></button>)}</div>
  </div>);
}
