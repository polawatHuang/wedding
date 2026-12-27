'use client';
import { useEffect, useRef } from 'react';
import { THEMES } from '../lib/themes.js';

/** การ์ดหกธีมคลี่เป็นพัด เอียงตามเมาส์เหมือนถืออยู่ในมือ */
export default function Fan() {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; const t = setTimeout(() => el.classList.add('open'), 250); if (!matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return () => clearTimeout(t);
    const on = (e) => { el.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)); el.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3)); }; addEventListener('pointermove', on, { passive: true }); return () => { clearTimeout(t); removeEventListener('pointermove', on); }; }, []);
  return <div className="fan" ref={ref}><div>{THEMES.slice(0, 6).map((t, i) => <a key={t.id} href={`/themes/${t.id}`} style={{ '--i': i - 2.5 }}><img src={`/shots/${t.id}-hero.webp`} width="585" height="1266" alt={`การ์ดแต่งงานธีม${t.name}`} /></a>)}</div></div>;
}
