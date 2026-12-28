'use client';
import { toast } from '../lib/toast.js';
import { useCallback, useEffect, useRef, useState } from 'react';

export async function call(url, { method = 'GET', body, headers } = {}) {
  let r; try { r = await fetch(url, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers }, body: body && JSON.stringify(body) }); } catch { throw Object.assign(new Error('อินเทอร์เน็ตหลุด กำลังลองใหม่'), { code: 'offline' }); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error?.message || 'ระบบขัดข้อง ลองใหม่อีกครั้ง'), { code: j.error?.code }); return j;
}

/** ถามสถานะห้องซ้ำ ๆ ใช้แทน WebSocket เพราะโฮสต์ปิดแอปเมื่อว่าง เน็ตหลุดก็กลับมาต่อเองได้
    skew = เวลาเซิร์ฟเวอร์ลบเวลาเครื่องนี้ ทุกจอจึงนับถอยหลังพร้อมกันแม้นาฬิกาเครื่องไม่ตรง */
export function useRoom(url, every = 1000) {
  const [state, set] = useState(null); const [lost, setLost] = useState(false); const skew = useRef(0); const kick = useRef(() => {});
  useEffect(() => {
    let dead = false; let t; let fails = 0;
    const go = async () => {
      clearTimeout(t); const t0 = Date.now();
      try { const s = await call(url); if (dead) return; const rtt = Date.now() - t0; if (rtt < 1500) skew.current = s.now + rtt / 2 - Date.now(); set(s); setLost(false); fails = 0; } catch { if (dead) return; fails += 1; if (fails > 2) setLost(true); }
      // เวลาสุ่มเล็กน้อย ไม่ให้มือถือทั้งงานถามพร้อมกัน
      t = setTimeout(go, (document.hidden ? Math.max(5000, every) : every) * (0.85 + Math.random() * 0.3) + Math.min(fails, 5) * 800);
    };
    kick.current = go; go(); const wake = () => { if (!document.hidden) go(); }; document.addEventListener('visibilitychange', wake);
    return () => { dead = true; clearTimeout(t); document.removeEventListener('visibilitychange', wake); };
  }, [url, every]);
  // เน็ตในงานหลุดบ่อย บอกค้างไว้ใบเดียวจนต่อได้
  useEffect(() => { if (!lost) return undefined; const t = toast.wait('อินเทอร์เน็ตหลุด กำลังต่อใหม่ให้เอง'); return () => t.ok('ต่ออินเทอร์เน็ตได้แล้ว'); }, [lost]);
  return { state, lost, now: useCallback(() => Date.now() + skew.current, []), refresh: useCallback(() => kick.current(), []) };
}
/** นาฬิกาที่กระตุ้นให้วาดใหม่ */
export function useTick(ms, on = true) { const [, f] = useState(0); useEffect(() => { if (!on) return undefined; const t = setInterval(() => f((x) => x + 1), ms); return () => clearInterval(t); }, [ms, on]); }
