'use client';
import { createContext, useContext, useEffect, useRef } from 'react';
import { doll } from '../lib/doll-client.js';

/** ตุ๊กตาที่คู่นี้แต่งไว้ ทุกจอในห้องเกมจึงเป็นคู่เดียวกับบนการ์ด */
export const Dolls = createContext(null);

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const art = (skin, name) => `/studio/assets/${skin === 'rose' ? '' : `${skin}/`}${name}.webp${name === 'palms' ? '?v=3' : ''}`; // เลขรุ่นของภาพปก เปลี่ยนรูปแล้วต้องขยับ ไม่งั้นเบราว์เซอร์ใช้รูปเก่าที่จำไว้
function stage(cv, frame) {
  const c = cv.getContext('2d'); let w; let h; let on = true; let last = performance.now(); const d = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); }; size(); addEventListener('resize', size);
  // หน้าขายใช้พายุชื่อด้วย เลื่อนพ้นจอแล้วหยุดวาด มือถือจะได้ไม่ร้อน
  let seen = true; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(cv);
  const f = (t) => { if (!on) return; const q = Math.min(0.05, (t - last) / 1000); last = t; if (seen) { c.clearRect(0, 0, w, h); frame(c, w, h, q, t / 1000); } requestAnimationFrame(f); }; requestAnimationFrame(f);
  return () => { on = false; io.disconnect(); removeEventListener('resize', size); };
}

/** คู่บ่าวสาว: close 0 = ยืนห่าง ๆ, 1 = จูบกัน ภาพเลื่อนไปหาค่าใหม่อย่างนุ่มนวล */
export function Couple({ close = 0, className = '' }) {
  const ref = useRef(null); const goal = useRef(close); goal.current = close; const mine = useContext(Dolls);
  useEffect(() => {
    const cv = ref.current; const c = cv.getContext('2d'); const im = new Image(); let D = null; const plain = () => { im.src = '/studio/assets/couple.webp'; };
    if (mine) doll().then(async (x) => { await x.load('rose', mine); D = x; }).catch(plain); else plain(); let at = goal.current * 50; let on = true; let shown = -1; let last = performance.now();
    const f = (t) => { if (!on) return; const q = Math.min(0.05, (t - last) / 1000); last = t; const g = goal.current * 50; at += Math.sign(g - at) * Math.min(Math.abs(g - at), 9 * q); if (calm()) at = g; const i = Math.round(at); if (i !== shown && D) { shown = i; D.draw('rose', mine, i, cv); } else if (i !== shown && im.complete && im.naturalWidth) { shown = i; c.clearRect(0, 0, 400, 480); c.drawImage(im, (i % 8) * 400, Math.floor(i / 8) * 480, 400, 480, 0, 0, 400, 480); } requestAnimationFrame(f); }; requestAnimationFrame(f);
    return () => { on = false; };
  }, [mine]);
  return <canvas ref={ref} width="400" height="480" className={`couple ${className}`} role="img" aria-label="คู่บ่าวสาว" />;
}

/** กลีบกุหลาบและพลุ: เปลี่ยน boom เพื่อยิงชุดใหม่ */
export function Sky({ skin, boom = 0, petals = 18, colors = ['#ffd98a', '#fff3cf', '#ff9fae', '#ffc38f', '#d9b8ff'] }) {
  const ref = useRef(null); const fire = useRef(null);
  useEffect(() => {
    if (calm()) return undefined; const R = Math.random; const im = new Image(); im.src = art(skin, 'petals'); const P = Array.from({ length: petals }, () => ({ x: R(), y: R() * 1.2 - 0.2, s: 12 + R() * 22, k: Math.floor(R() * 6), v: 0.03 + R() * 0.05, a: R() * 6, r: R() * 6 })); let S = [];
    fire.current = (w, h, n) => { for (let j = 0; j < n; j += 1) { const x = w * (0.15 + R() * 0.7); const y = h * (0.12 + R() * 0.35); const col = colors[Math.floor(R() * colors.length)]; const v = Math.min(w, h) * (0.35 + R() * 0.35); const wait = j * 0.32; for (let i = 0; i < 90; i += 1) { const a = R() * 6.28; const m = v * (0.35 + R() * 0.65); S.push({ x, y, u: Math.cos(a) * m, v: Math.sin(a) * m, t: -wait, l: 1.4 + R(), c: R() < 0.3 ? '#fff6dd' : col }); } } };
    const cv = ref.current; cv.fire = (n) => fire.current(cv.clientWidth, cv.clientHeight, n);
    return stage(cv, (c, w, h, q) => {
      c.globalCompositeOperation = 'source-over'; const u = im.complete ? im.naturalHeight : 0;
      if (u) for (const p of P) { p.y += p.v * q; p.a += q; p.r += q * 0.8; p.x += Math.sin(p.a) * 0.02 * q; if (p.y > 1.06) { p.y = -0.06; p.x = R(); } c.save(); c.globalAlpha = 0.85; c.translate(p.x * w, p.y * h); c.rotate(p.r); c.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.a))); c.drawImage(im, p.k * u, 0, u, u, -p.s / 2, -p.s / 2, p.s, p.s); c.restore(); }
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; S = S.filter((s) => s.t < s.l);
      for (const s of S) { s.t += q; if (s.t < 0) continue; const k = Math.exp(-1.9 * q); s.u *= k; s.v = s.v * k + 60 * q; s.x += s.u * q; s.y += s.v * q; c.globalAlpha = Math.max(0, 1 - s.t / s.l); c.strokeStyle = s.c; c.lineWidth = 2.4; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.u * 0.045, s.y - s.v * 0.045); c.stroke(); } c.globalAlpha = 1;
    });
  }, [skin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (boom) ref.current?.fire?.(4 + Math.min(4, boom % 5)); }, [boom]);
  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}

/** พายุกลีบกุหลาบที่มีชื่อแขก: หมุนเร็วขึ้นเรื่อย ๆ จนถึงเวลาเฉลย แล้วระเบิดออก */
export function Storm({ skin, names, revealAt, now, done }) {
  const ref = useRef(null); const live = useRef({}); live.current = { revealAt, done };
  useEffect(() => {
    const R = Math.random; const im = new Image(); im.src = art(skin, 'petals'); const list = names.length ? names : ['']; const N = calm() ? 0 : Math.min(64, Math.max(list.length, Math.min(26, list.length * 5)));
    const P = Array.from({ length: N }, (_, i) => ({ n: list[i % list.length], a: i * 2.4, r: 0.45 + 0.55 * R(), y: ((i + 0.5) / N) * 2 - 1, k: i % 6, w: 0.75 + R() * 0.5, tilt: R() * 6 })); const dust = Array.from({ length: N ? 170 : 0 }, () => ({ a: R() * 6.28, r: 0.1 + R(), y: R() * 2 - 1, k: Math.floor(R() * 6), w: 0.8 + R() * 0.8, s: 8 + R() * 18, t: R() * 6 })); let spin = 0; let out = 0;
    return stage(ref.current, (c, w, h, q, t) => {
      const left = (live.current.revealAt - now()) / 1000; const fast = live.current.done ? 0.6 : 0.5 + 3.4 * Math.min(1, Math.max(0, 1 - left / 7)) ** 2; spin += fast * q; if (live.current.done) out += q; const X = w / 2; const Y = h * 0.5; const RX = w * 0.46; const RY = h * 0.42; const u = im.complete ? im.naturalHeight : 0; const squeeze = live.current.done ? 1 + out * 1.6 : 1 - 0.45 * Math.min(1, Math.max(0, 1 - left / 2.2)); const fade = Math.max(0, 1 - out / 1.5); if (!fade) return;
      const all = [...dust, ...P].map((p) => { const a = p.a + spin * p.w; const z = Math.sin(a); const rr = p.r * squeeze * (0.6 + 0.4 * Math.abs(p.y)); return { p, x: X + Math.cos(a) * rr * RX, y: Y + p.y * RY * squeeze * 0.8 + z * rr * RY * 0.35, z }; }).sort((m, n) => m.z - n.z);
      for (const { p, x, y, z } of all) {
        const s = (p.n === undefined ? p.s : 54) * (0.65 + 0.5 * (z + 1)) * Math.min(1.35, w / 1100 + 0.35); c.save(); c.translate(x, y); c.globalAlpha = fade * (0.4 + 0.3 * (z + 1)); c.save(); c.rotate((p.t ?? p.tilt) + t * 0.9 * p.w); c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * p.w + p.a))); if (u) c.drawImage(im, p.k * u, 0, u, u, -s / 2, -s / 2, s, s); c.restore();
        if (p.n && z > 0) { c.globalAlpha = fade * Math.min(1, z * 1.8); c.font = `600 ${s * 0.42}px Anuphan, sans-serif`; c.textAlign = 'center'; c.lineWidth = s * 0.09; c.strokeStyle = '#2a0d1acc'; c.strokeText(p.n, 0, s * 0.14); c.fillStyle = '#ffe9b8'; c.fillText(p.n, 0, s * 0.14); } c.restore();
      }
    });
  }, [skin, names]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
// สัญลักษณ์คำตอบเป็นของงานแต่ง จำง่ายด้วยรูปและคำ ไม่พึ่งสีอย่างเดียว
export const MARKS = [
  ['แหวน', 'M16 13a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM12 13l-3-5 3-5h8l3 5-3 5zM9 8h14'],
  ['หัวใจ', 'M16 28C6 21 3 16 3 11a7 7 0 0113-3 7 7 0 0113 3c0 5-3 10-13 17z'],
  ['ดอกบัว', 'M16 27C8 27 3 22 2 15c5 0 8 2 10 5-2-6-1-11 4-16 5 5 6 10 4 16 2-3 5-5 10-5-1 7-6 12-14 12z'],
  ['แก้ว', 'M9 3h14l-1 8c-.6 4-3 6-6 6s-5.400-2-6-6zM16 17v11M10 29h12'],
];
export const Mark = ({ i }) => <svg viewBox="0 0 32 32" aria-hidden="true"><path d={MARKS[i][1]} /></svg>;
