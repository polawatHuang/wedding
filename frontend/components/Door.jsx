'use client';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { Couple, Dolls, Sky, art } from './fx.jsx';
import { useOwner } from './Owner.jsx';

export function useQr(url, width = 720) { const [src, set] = useState(''); useEffect(() => { if (url) QRCode.toDataURL(url, { margin: 1, width, errorCorrectionLevel: 'M', color: { dark: '#3d0d1a', light: '#ffffff' } }).then(set); }, [url, width]); return src; }

/** โต๊ะหน้างาน: จอต้อนรับที่ชื่อแขกขึ้นทันทีที่เช็กอิน หรือป้ายกระดาษ A4 สำหรับงานที่ไม่มีจอ */
export default function Door() {
  const o = useOwner(); const [sign, setSign] = useState(false); useEffect(() => setSign(location.hash === '#sign'), []);
  if (!o) return <main className="host"><p role="status">กำลังเปิดจอต้อนรับ</p></main>;
  if (!o.card?.slug) return <main className="host"><h1>ยังไม่ได้เปิดใช้งานเช็กอิน</h1><p>กดเปิดใช้งานครั้งเดียว แล้วกลับมาเปิดจอนี้ได้เลย</p><a className="main" href="/my#checkin">ไปเปิดใช้งาน</a></main>;
  if (!o.config.checkin) return <main className="host"><h1>ระบบเช็กอินยังไม่พร้อม</h1><p>รอสักครู่แล้วโหลดหน้านี้ใหม่</p><a className="main" href="/my">ไปงานของฉัน</a></main>;
  const url = `${location.origin}/w/${o.card.slug}/checkin`; return sign ? <Paper card={o.card} url={url} /> : <Welcome card={o.card} url={url} />;
}

function Welcome({ card, url }) {
  const qr = useQr(url); const [n, setN] = useState(null); const [now, setNow] = useState(null); const [boom, setBoom] = useState(0); const [recent, setRecent] = useState([]); const top = useRef(null); const wait = useRef([]);
  useEffect(() => {
    let dead = false; let t;
    const go = async () => {
      try { const r = await window.Cloud.arrivals(); if (dead) return; const high = r.list[0]?.id ?? 0; if (top.current !== null) wait.current.push(...r.list.filter((x) => x.id > top.current).reverse()); top.current = high; setN(r.people); setRecent(r.list.slice(0, 6)); } catch { /* เน็ตหลุด รอบหน้าลองใหม่เอง */ }
      if (!dead) t = setTimeout(go, 3000);
    }; go(); return () => { dead = true; clearTimeout(t); };
  }, []);
  // แขกมาพร้อมกันหลายคน ต้อนรับทีละคน ถ้าคิวยาวก็เร่งให้ทัน
  useEffect(() => { let t; const go = () => { const x = wait.current.shift(); setNow(x || null); if (x) setBoom((k) => k + 1); t = setTimeout(go, x ? Math.max(1600, 4600 - wait.current.length * 500) : 400); }; go(); return () => clearTimeout(t); }, []);
  useEffect(() => { let l; const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then((x) => { l = x; }).catch(() => {}); }; on(); document.addEventListener('visibilitychange', on); return () => { document.removeEventListener('visibilitychange', on); l?.release?.(); }; }, []);
  return (<Dolls value={window.Draft.data?.dolls || null}><main className="room door" data-skin={card.skin}><div className="back" style={{ backgroundImage: `url(${art(card.skin, 'palms')})` }} /><Sky skin={card.skin} boom={boom} />
    <header><b className="script">{card.a} &amp; {card.b}</b>{n > 0 && <span>มาถึงแล้ว {n} คน</span>}</header>
    <section className={now ? 'greet' : ''}><div className="say" aria-live="polite">{now ? <div className="hello" key={now.id}><p>ยินดีต้อนรับ</p><h1 className={now.name.length > 14 ? 'long' : ''}>{now.name}</h1>{now.guests > 1 && <p>มาด้วยกัน {now.guests} คน</p>}</div> : <><h1><span>ถึงงานแล้ว</span><span>เช็กอินตรงนี้</span></h1><p>เปิดกล้องมือถือ ส่องคิวอาร์ แล้วใส่ชื่อ</p></>}</div>
      <div className="qr">{qr && <img src={qr} alt="คิวอาร์โค้ดเช็กอินเข้างาน" />}<p>ใส่แค่ชื่อ ไม่ต้องโหลดแอป</p></div><Couple close={now ? 1 : 0.3} /></section>
    {recent.length > 0 && <p className="lately">เพิ่งมาถึง {recent.map((x) => x.name).join(' · ')}</p>}
  </main></Dolls>);
}

/** ป้าย A4 ตั้งโต๊ะ ใช้รูปแทนพื้นหลัง CSS เพราะเครื่องพิมพ์มักข้ามพื้นหลัง */
function Paper({ card, url }) {
  const qr = useQr(url, 1200);
  return (<main className="signs"><div className="bar"><a href="/my">กลับ</a><p>พิมพ์แบบ A4 แนวตั้ง หรือเลือก “บันทึกเป็น PDF” ส่งร้านพิมพ์</p><button type="button" onClick={() => print()}>พิมพ์ป้าย</button></div>
    <article className="a4"><img className="bg" src={art(card.skin, 'palms')} alt="" /><div className="in"><p className="names">{card.a} <i>&amp;</i> {card.b}</p><h1>สแกนเพื่อเช็กอิน</h1>{qr && <img className="code" src={qr} alt="คิวอาร์โค้ดเช็กอินเข้างาน" />}<ol><li>เปิดกล้องมือถือ ส่องคิวอาร์</li><li>ใส่ชื่อและจำนวนคน</li><li>เล่นเกมในงานต่อได้เลย</li></ol><p className="url">{url.replace(/^https?:\/\//, '')}</p></div></article></main>);
}
