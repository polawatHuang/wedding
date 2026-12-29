'use client';
import { useEffect, useRef } from 'react';
import { THEMES } from '../lib/themes.js';

/** การ์ดหกใบแรกคลี่เป็นพัด เอียงตามเมาส์เหมือนถืออยู่ในมือ */
export default function Fan() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; const hand = el.firstElementChild; let live = true, raf = 0, last = 0, x = 0, y = 0, tx = 0, ty = 0;
    // รอรูปพร้อมก่อนค่อยคลี่ ไม่งั้นเบราว์เซอร์ถอดรูปกลางแอนิเมชันแล้วสะดุด แต่เน็ตช้าไม่ให้รอนาน
    Promise.race([Promise.allSettled([...el.querySelectorAll('img')].map((i) => i.decode())), new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(() => live && el.classList.add('open')));
    // ไล่ตามเมาส์ทีละเฟรมเอง ถ้าใช้ transition มันจะเริ่มใหม่ทุกครั้งที่เมาส์ขยับ คิดตามเวลาจริงให้จอ 60 และ 120Hz เร็วเท่ากัน
    const step = (t) => { const k = 1 - Math.exp(-Math.min(50, t - (last || t - 16)) / 140); last = t; x += (tx - x) * k; y += (ty - y) * k; hand.style.transform = `translateY(-3%) rotateY(${(x * 14).toFixed(3)}deg) rotateX(${(y * -9).toFixed(3)}deg)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : (last = 0); };
    const on = (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; raf ||= requestAnimationFrame(step); };
    const tilt = matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches; if (tilt) addEventListener('pointermove', on, { passive: true });
    return () => { live = false; cancelAnimationFrame(raf); removeEventListener('pointermove', on); };
  }, []);
  return <div className="fan" ref={ref}><div>{THEMES.slice(0, 6).map((t, i) => <a key={t.id} href={`/themes/${t.id}`} style={{ '--i': i - 2.5 }}><span><img src={`/shots/${t.id}-hero.webp?v=2`} width="585" height="1266" alt={`การ์ดแต่งงานธีม${t.name}`} /></span></a>)}</div></div>;
}
