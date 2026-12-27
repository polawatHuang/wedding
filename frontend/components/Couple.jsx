'use client';
import { useEffect, useRef } from 'react';
import { doll } from '../lib/doll-client.js';
import { art } from '../lib/themes.js';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** คู่บ่าวสาว 3D จากแผ่นภาพ โหลดและเล่นเฉพาะตอนอยู่ในจอ มือถือจะได้ไม่ร้อน
    to = เลขภาพปลายทาง (เดินไปหาแล้วหยุด) ไม่ใส่ = เล่นไปกลับวนเรื่อย ๆ */
export default function Couple({ t, to, className, dolls }) {
  const ref = useRef(null); const goal = useRef(to); goal.current = to; const wear = useRef(null); const paint = useRef(null);
  useEffect(() => {
    const cv = ref.current; const c = cv.getContext('2d'); let im = null; let timer = 0; let i = 0; let dir = 1;
    const draw = paint.current = () => { if (wear.current && wear.current.D.draw(t.id, wear.current.o, i, cv)) return; if (im?.naturalWidth) c.clearRect(0, 0, t.w, t.h); if (im?.naturalWidth) c.drawImage(im, (i % t.cols) * t.w, Math.floor(i / t.cols) * t.h, t.w, t.h, 0, 0, t.w, t.h); };
    const tick = () => { if (document.hidden) return; if (goal.current !== undefined) { if (i === goal.current) return; i += Math.sign(goal.current - i); } else { if (i + dir < 0 || i + dir >= t.n) dir = -dir; i += dir; } draw(); };
    const ob = new IntersectionObserver(([e]) => {
      clearInterval(timer); if (!e.isIntersecting) return;
      const run = () => { if (calm()) { i = goal.current ?? (t.n === 12 ? 0 : t.n - 1); draw(); timer = setInterval(() => { if (goal.current !== undefined && i !== goal.current) { i = goal.current; draw(); } }, 300); return; } draw(); timer = setInterval(tick, 1000 / t.fps); };
      if (im) { if (im.naturalWidth) run(); return; } im = new Image(); im.onload = run; im.src = art(t.id, 'couple');
    }, { rootMargin: '200px' });
    ob.observe(cv); return () => { ob.disconnect(); clearInterval(timer); };
  }, [t]);
  // ลุคใหม่ขึ้นเมื่อภาพครบแล้วเท่านั้น ระหว่างรอยังเห็นลุคเดิม
  useEffect(() => {
    if (!dolls) return undefined; let on = true;
    doll().then(async (D) => { await D.load(t.id, dolls); if (on) { wear.current = { D, o: dolls }; paint.current?.(); } }).catch(() => {}); return () => { on = false; };
  }, [t, dolls]);
  return <canvas ref={ref} width={t.w} height={t.h} className={className} role="img" aria-label={`ตุ๊กตาคู่บ่าวสาว 3D ธีม${t.name}`} />;
}
