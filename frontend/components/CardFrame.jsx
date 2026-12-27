'use client';
import { useEffect, useRef } from 'react';

/** การ์ดจริงในกรอบเล็ก: วาดที่ขนาดมือถือ 390 พิกเซลเสมอแล้วย่อทั้งใบ
    ถ้าปล่อยให้การ์ดจัดหน้าตามกรอบ จอคอมที่เตี้ยจะบีบจนตัวหนังสือชนตุ๊กตา */
export default function CardFrame(props) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current; const fit = () => { const k = Math.min(1, el.clientWidth / 390); const f = el.firstChild; f.style.width = `${el.clientWidth / k}px`; f.style.height = `${el.clientHeight / k}px`; f.style.transform = `scale(${k})`; };
    // มือถือเปิดเต็มจอ ใช้ขนาดจริงของเครื่อง ไม่ต้องย่อ
    if (matchMedia('(max-width:899px)').matches) return undefined;
    fit(); const ob = new ResizeObserver(fit); ob.observe(el); return () => ob.disconnect();
  }, []);
  return <div className="fit" ref={box}><iframe allow="autoplay" {...props} /></div>;
}
