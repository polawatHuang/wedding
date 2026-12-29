'use client';
import { useEffect, useRef } from 'react';

/** เมนูเป็น <details> ใช้ได้แม้สคริปต์ยังไม่มา ส่วนนี้เพิ่มให้ปิดเองเมื่อเลือกหัวข้อหรือกด Esc (แตะที่อื่นปิดด้วยม่านใน landing.css) */
export default function Shut() {
  const at = useRef(null);
  useEffect(() => {
    const box = at.current.closest('details'); const shut = () => { box.open = false; };
    const pick = (e) => { if (e.target.closest('a')) shut(); };
    const key = (e) => { if (e.key === 'Escape' && box.open) { shut(); box.querySelector('summary').focus(); } };
    document.addEventListener('keydown', key); box.addEventListener('click', pick);
    return () => { document.removeEventListener('keydown', key); box.removeEventListener('click', pick); };
  }, []);
  return <i ref={at} hidden />;
}
