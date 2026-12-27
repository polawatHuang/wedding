'use client';
import { useEffect, useState } from 'react';
import { A } from '../lib/themes.js';

/** ซองที่จดหมายเลื่อนออกมาเอง แตะตราครั่งเพื่อเก็บแล้วเปิดใหม่ได้ */
export function Letter({ name }) {
  const [up, setUp] = useState(false); useEffect(() => { const t = setTimeout(() => setUp(true), 700); return () => clearTimeout(t); }, []);
  return (<div className={up ? 'mail up' : 'mail'}>
    <img className="back" src={`${A}gift-back.webp`} width="900" height="1071" alt="" />
    <div className="note"><p className="dear">ถึง ว่าที่บ่าวสาว</p><p>มีคำถามเรื่องการ์ด ธีม หรือเกม ทักมาได้เลย</p><p className="sign">{name}</p><p>JQ Wedding สมุทรปราการ</p></div>
    <img className="front" src={`${A}gift-front.webp`} width="1040" height="750" alt="" />
    <button type="button" onClick={() => setUp(!up)} aria-label={up ? 'เก็บจดหมายเข้าซอง' : 'เปิดจดหมาย'} /></div>);
}

export function Copy({ text, label }) {
  const [said, setSaid] = useState('');
  const go = async () => { try { await navigator.clipboard.writeText(text); setSaid('คัดลอกแล้ว'); } catch { setSaid('กดค้างที่ข้อความเพื่อคัดลอก'); } setTimeout(() => setSaid(''), 2500); };
  return <button type="button" className="copy" onClick={go} aria-label={`คัดลอก${label}`}><span role="status">{said || 'คัดลอก'}</span></button>;
}
