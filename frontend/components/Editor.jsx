'use client';
import { useEffect, useRef, useState } from 'react';
import { THEMES, art } from '../lib/themes.js';

/* ลองแต่งการ์ดในหน้าแรก: รูปอยู่ชั้นล่าง กรอบโปร่งของธีมทับข้างบน รูปที่ลูกค้าใส่จึงไปอยู่ใต้ดอกไม้และซุ้มเหมือนการ์ดจริง
   at = ตำแหน่งรูป (ซ้าย บน กว้าง สูง เป็น % ของการ์ด 390x800) · pos = ช่วงของรูปที่โชว์ · y = ขอบบนของชื่อ (%) */
const LOOKS = [
  { id: 'velvet', at: [0, 0, 100, 100], pos: '50% 12%', y: 62, ink: '#fff3ee' },
  { id: 'gatsby', at: [0, 0, 100, 100], pos: '50% 40%', y: 62, ink: '#fdf6e2' },
  { id: 'mauve', at: [0, 0, 100, 69.3], pos: '50% 40%', y: 77, ink: '#5b3650' },
  { id: 'dusk', at: [0, 0, 100, 71.3], pos: '50% 34%', y: 63, ink: '#f6f8ff' },
  { id: 'pearl', at: [16.2, 8.5, 67.6, 48.8], pos: '50% 30%', y: 65, ink: '#6d2f3e', arch: true },
];
const name = (id) => THEMES.find((t) => t.id === id).name; const frame = (id) => `/film/${id}-frame.webp`;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

function Sheet({ look, photo, cls, style }) {
  const [l, t, w, h] = look.at;
  return (<div className={`sheet ${cls}`} style={style} aria-hidden="true"><img className={look.arch ? 'pic arch' : 'pic'} src={photo || art(look.id, 'lead')} style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%`, objectPosition: photo ? '50% 28%' : look.pos }} alt="" loading="lazy" /><img src={frame(look.id)} width="780" height="1600" alt="" loading="lazy" /></div>);
}

export default function Editor({ n1, n2, setA, setB, a, b, go, cta }) {
  const [now, setNow] = useState(0); const [next, setNext] = useState(null); const [photo, setPhoto] = useState(''); const [bad, setBad] = useState(false);
  const box = useRef(null); const picks = useRef(null); const busy = useRef(false); const own = useRef(false); const look = LOOKS[next?.k ?? now];
  // ธีมใหม่แผ่ออกจากปุ่มที่แตะ รอรูปครบก่อนจึงไม่สะดุด
  const wear = async (k) => {
    if (busy.current || k === now) return; busy.current = true; const id = LOOKS[k].id;
    await Promise.all([frame(id), ...(photo ? [] : [art(id, 'lead')])].map((src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); }));
    if (!box.current) return; if (calm()) { setNow(k); busy.current = false; return; }
    const q = picks.current.children[k].getBoundingClientRect(); const r = box.current.getBoundingClientRect();
    setNext({ k, x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top }); setTimeout(() => { setNow(k); setNext(null); busy.current = false; }, 900);
  };
  // เปลี่ยนให้ดูเองจนกว่าลูกค้าจะแตะ จะได้รู้ว่าทั้งใบเปลี่ยนได้โดยไม่ต้องอ่าน
  const turn = useRef(wear); turn.current = wear;
  useEffect(() => {
    if (calm()) return undefined; let id = 0; const at = { k: 0 };
    const io = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting && !own.current) id = setInterval(() => { if (own.current) { clearInterval(id); return; } at.k = (at.k + 1) % LOOKS.length; turn.current(at.k); }, 3400); }, { threshold: 0.45 });
    io.observe(box.current); return () => { io.disconnect(); clearInterval(id); };
  }, []);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  const stop = () => { own.current = true; };
  const put = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; stop(); const url = URL.createObjectURL(f);
    try { const im = new Image(); im.src = url; await im.decode(); setPhoto(url); setBad(false); } catch { URL.revokeObjectURL(url); setBad(true); }
  };
  const wide = (n) => ({ '--n': Math.max(4, n.replace(/\p{M}/gu, '').length) });
  return (<section className="craft" id="edit"><div className="say"><h2><span>ลองเป็นการ์ดของคุณ</span> <span>ตรงนี้เลย</span></h2><p>แตะชื่อแล้วพิมพ์ ใส่รูปคู่ของคุณ แล้วเปลี่ยนธีมทั้งใบ ชื่อกับรูปยังอยู่ครบ</p></div>
    <div className="ecard" ref={box} onPointerDown={stop} onFocus={stop} style={{ color: look.ink }}><Sheet look={LOOKS[now]} photo={photo} cls="now" />{next && <Sheet look={LOOKS[next.k]} photo={photo} cls="new" style={{ '--x': `${next.x}px`, '--y': `${next.y}px` }} />}
      <div className="txt" style={{ top: `calc(${look.y}% * 800 / 730)` }}><input style={wide(n1)} aria-label="ชื่อบนการ์ด คนแรก" value={a} placeholder={n1} onChange={setA} maxLength={40} autoComplete="off" /><b>&amp;</b><input style={wide(n2)} aria-label="ชื่อบนการ์ด คนที่สอง" value={b} placeholder={n2} onChange={setB} maxLength={40} autoComplete="off" /><p>วันเสาร์ที่ 1 พฤษภาคม 2570 เวลา 16:00 น.</p></div>
      <label className="addpic"><input type="file" accept="image/*" onChange={put} /><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A1.500 1.500 0 015.500 7h2L9 4.800h6L16.500 7h2A1.500 1.500 0 0120 8.500v9a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 014 17.500z" /><circle cx="12" cy="12.800" r="3.400" /></svg>{photo ? 'เปลี่ยนรูป' : 'ใส่รูปของคุณ'}</label></div>
    <div className="tools"><p className="which" aria-live={own.current ? 'polite' : 'off'}>ธีม{name(look.id)}</p><div className="looks" role="group" aria-label="เปลี่ยนธีม" ref={picks}>{LOOKS.map((l, k) => <button type="button" key={l.id} aria-label={`ธีม${name(l.id)}`} aria-pressed={look === l} onClick={() => { stop(); wear(k); }}><img src={`/film/${l.id}-dot.webp`} width="144" height="144" alt="" loading="lazy" /></button>)}</div>
      <p className="small" role="status">{bad ? 'เปิดรูปนี้ไม่ได้ ลองเลือกรูป JPG หรือ PNG' : photo ? 'รูปนี้อยู่ในเครื่องคุณเท่านั้น ใส่อีกครั้งในหน้าทำการ์ดเพื่อบันทึก' : 'ส่งแขกไปแล้วก็ยังแก้ได้ แขกเปิดลิงก์เดิมเห็นของใหม่ทันที'}</p>
      <button type="button" className="go big" onClick={() => go(look.id)}>{cta}</button></div></section>);
}
