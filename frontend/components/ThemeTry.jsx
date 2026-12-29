'use client';
import { useEffect, useRef, useState } from 'react';
import { toPartner } from '../lib/partner.js';
import CardFrame from './CardFrame.jsx';

/** ใส่ชื่อแล้วเปิดตัวอย่างของธีมนี้ หรือเข้าไปทำการ์ดด้วยธีมนี้ต่อได้เลย */
export default function ThemeTry({ id, name, shot, children }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [live, setLive] = useState(''); const [ready, setReady] = useState(false); const [wide, setWide] = useState(false); const dlg = useRef(null);
  useEffect(() => { const m = matchMedia('(min-width:900px)'); const on = () => setWide(m.matches); on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const [n1, n2] = [a.trim() || 'ภูมิ', b.trim() || 'มะลิ'];
  const see = () => { document.activeElement?.blur(); setReady(false); setLive(`/demo/${id}?open&${new URLSearchParams({ a: n1, b: n2 })}`); if (!wide) dlg.current.showModal(); window.Track?.hit('demo'); window.Track?.view?.('demo'); };
  const make = () => { try { localStorage['wedding-start'] = JSON.stringify({ a: a.trim(), b: b.trim(), skin: id }); } catch { /* ไปต่อได้ แค่ต้องใส่ชื่ออีกครั้ง */ } location.href = '/create#themes'; };
  const type = (f) => (e) => { f(e.target.value); setLive(''); };
  return (<section className="hero one"><div className="say">{children}
    <form onSubmit={(e) => { e.preventDefault(); see(); }}><div className="duo wear"><label htmlFor="th-a">ชื่อคุณ</label><input id="th-a" className="n1" value={a} onChange={type(setA)} maxLength={40} placeholder="ภูมิ" autoComplete="off" /><b className="amp" aria-hidden="true">&amp;</b><label htmlFor="th-b">ชื่อแฟน</label><input id="th-b" className="n2" value={b} onChange={type(setB)} maxLength={40} placeholder="มะลิ" autoComplete="off" /></div>
      <div className="acts"><button className="go big">เปิดซองธีมนี้</button><button type="button" className="go big ghost" onClick={make}>ทำการ์ดฟรี</button></div></form></div>
    <div className="stage"><div className="holder"><div className={live && ready ? 'phone on' : 'phone'}><button type="button" className="cover" onClick={see} aria-label={`เปิดตัวอย่างธีม${name}`}><img src={shot} width="585" height="1266" alt={`การ์ดแต่งงานออนไลน์ธีม${name} บนมือถือ`} fetchPriority="high" /></button>
      {live && wide && <CardFrame key={live} src={live} title={`ตัวอย่างธีม${name}`} onLoad={() => setReady(true)} />}</div></div></div>
    <dialog ref={dlg} className="full" onClose={() => { setLive(''); window.Track?.back?.(); }} aria-label="ตัวอย่างการ์ด">{live && !wide && <><div className="view"><CardFrame src={live} title={`ตัวอย่างธีม${name}`} /></div><div className="bar"><button type="button" className="shut" onClick={() => dlg.current.close()}>ปิด</button><button type="button" className="shut" onClick={() => toPartner(id, a, b)}>ส่งให้แฟนดู</button><button type="button" className="go" onClick={make}>ใช้ธีมนี้</button></div></>}</dialog></section>);
}
