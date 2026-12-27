'use client';
import { useEffect, useRef, useState } from 'react';
import { oops, toast } from '../lib/toast.js';
import { signIn, useOwner } from './Owner.jsx';
import { art } from './fx.jsx';

const LineIn = ({ children }) => { const [busy, setBusy] = useState(false); return <button type="button" className="lineIn" disabled={busy} onClick={async () => { setBusy(true); await signIn('/my'); setBusy(false); }}>{children}</button>; };

/** ที่ลงหลังเข้าสู่ระบบ: การ์ด แขก และเกม อยู่ในหน้าเดียว ลูกค้าไม่ต้องเดาว่าอะไรอยู่ตรงไหน */
export default function My() {
  const o = useOwner(); const auto = useRef(false); const [busy, setBusy] = useState('');
  // กดเข้าด้วย LINE มาจากหน้าแรก ไปต่อให้เลย ไม่ต้องกดซ้ำ
  useEffect(() => { if (!o || auto.current || location.hash !== '#line') return; auto.current = true; history.replaceState(null, '', location.pathname); if (o.user) return; if (o.config.line) signIn('/my'); else toast.bad('ตอนนี้เข้าด้วย LINE ไม่ได้ ใช้งานต่อได้เลยโดยไม่ต้องเข้าสู่ระบบ'); }, [o]);
  if (!o) return <section className="mine wait"><p role="status">กำลังเปิดงานของคุณ</p></section>;
  const { card, user, list, config } = o; const { Cloud } = window;
  const out = async () => { await Cloud.signOut(); location.reload(); };
  const swap = async (id) => { setBusy(id); try { if (Cloud.me?.dirty) await Cloud.save(); const m = await Cloud.openCard(id); if (m) toast.bad(m); else location.reload(); } catch (e) { oops(e); } setBusy(''); };
  const drop = async () => { setBusy('drop'); try { const m = await Cloud.drop(); if (m) { try { sessionStorage['wedding-say'] = m; } catch { /* แค่ไม่ได้บอกผล */ } location.reload(); return; } } catch (e) { oops(e); } setBusy(''); };
  const Picks = ({ all }) => <div className="which" role="group" aria-label="เลือกการ์ด">{list.filter((c) => all || list.length > 1).map((c) => <button type="button" key={c.id} aria-pressed={c.id === card?.id} disabled={Boolean(busy)} onClick={() => c.id !== card?.id && swap(c.id)}>{c.names}<small>{c.published_at ? 'ส่งแล้ว' : 'ฉบับร่าง'}</small></button>)}</div>;
  const Who = () => (user ? <p className="hi">เข้าด้วย LINE ของ <b>{user.name || 'คุณ'}</b> <button type="button" onClick={out}>ออกจากระบบ</button></p> : config.line ? <div className="keepit"><LineIn>เข้าด้วย LINE</LineIn><p>{card ? 'เก็บงานนี้ไว้ในบัญชี เปิดจากเครื่องไหนก็ได้' : 'เคยทำไว้แล้ว เปิดต่อจากบัญชีของคุณ'}</p></div> : null);

  if (!card) return (<section className="mine first"><h1>{user ? `ยินดีต้อนรับ ${user.name || ''}` : 'งานแต่งของคุณ เริ่มตรงไหนก่อนดี'}</h1><p className="lead">เริ่มจากอันไหนก่อนก็ได้ ทั้งสองอย่างใช้ชื่อและลิงก์เดียวกัน</p>
    {list.length > 0 && <Picks all />}
    <div className="ways2"><a href="/create#themes" className="way card"><img src={art('rose', 'envelope')} alt="" /><span><b>ทำการ์ดเชิญ</b><em>เลือกธีม ใส่ชื่อ แล้วส่งลิงก์ให้แขก</em></span></a>
      <a href="/games" className="way game"><img src="/shots/game-screen.webp" alt="" /><span><b>เล่นเกมในงาน</b><em>ใส่ชื่อสองคน เปิดห้องเกมได้ทันที</em></span></a></div><Who /></section>);

  return (<section className="mine"><div className="top"><div className="env"><img src={art(card.skin, 'envelope')} alt="" /><b>{card.a} &amp; {card.b}</b></div>
    <div><h1>งานของ <span>{card.a} &amp; {card.b}</span></h1><p className="lead">{card.slug ? 'การ์ดพร้อมส่ง และห้องเกมพร้อมใช้' : 'การ์ดยังเป็นฉบับร่าง แขกยังไม่เห็น'}</p><Who /></div></div>
    <Picks />
    <div className="three"><Invite card={card} /><Guests card={card} /><Games card={card} free={config.free || card.paid} /></div>
    <p className="new"><a href="/create#themes">เปลี่ยนธีมการ์ด</a><a href="/contact">ถามแอดมิน</a><button type="button" className="bin" disabled={Boolean(busy)} onClick={drop}>ลบการ์ดนี้</button></p></section>);
}

function Invite({ card }) {
  const copy = async () => { const u = window.Cloud.guestLink(''); try { await navigator.clipboard.writeText(u); toast.ok('คัดลอกลิงก์แล้ว ส่งให้แขกได้เลย'); } catch { toast.bad(`คัดลอกไม่ได้ ลิงก์คือ ${u}`); } };
  return (<article className="do paper"><h2>การ์ดเชิญ</h2><p>{card.slug ? 'แก้ได้ตลอด แขกเห็นฉบับล่าสุดเสมอ' : 'แต่งให้พอใจ แล้วสร้างลิงก์ส่งแขก'}</p>
    <div className="btns">{card.slug ? <><button type="button" className="go big" onClick={copy}>คัดลอกลิงก์ให้แขก</button><a className="go big ghost" target="_blank" rel="noopener" href={`https://line.me/R/msg/text/?${encodeURIComponent(`ขอเชิญร่วมงานแต่งงานของเรา\n${card.a} & ${card.b}\n${window.Cloud.guestLink('')}`)}`}>ส่งทาง LINE</a><a className="see" href="/create">แก้การ์ด</a><a className="see" href={`/w/${card.slug}`} target="_blank" rel="noopener">ดูการ์ดแบบแขก</a></> : <><a className="go big" href="/create">แต่งการ์ดต่อ</a><a className="go big ghost" href="/create#share">สร้างลิงก์ส่งแขก</a></>}</div></article>);
}
function Guests({ card }) {
  const [r, setR] = useState(null); const [err, setErr] = useState(false);
  useEffect(() => { if (card.slug) window.Cloud.replies().then(setR).catch(() => setErr(true)); }, [card.slug]);
  return (<article className="do"><h2>แขกที่ตอบรับ</h2>
    {!card.slug ? <p>ส่งลิงก์การ์ดแล้ว ชื่อแขกกับจำนวนคนจะขึ้นที่นี่</p> : err ? <p>โหลดรายชื่อไม่ได้ โหลดหน้านี้ใหม่อีกครั้ง</p> : !r ? <p>กำลังโหลดรายชื่อ</p> : !r.list.length ? <p>ยังไม่มีใครตอบ คัดลอกลิงก์การ์ดส่งให้แขกได้เลย</p> : <>
      <p className="sum"><b>{r.going}</b> คนจะมา{r.declined > 0 && <span> มาไม่ได้ {r.declined} คำตอบ</span>}</p>
      <details><summary>ดูรายชื่อและคำอวยพร</summary><ul>{r.list.map((x, i) => <li key={i}><b>{x.name}</b><span>{x.going ? `${x.guests} คน` : 'มาไม่ได้'}</span>{x.note && <q>{x.note}</q>}</li>)}</ul></details></>}</article>);
}
const Games = ({ card, free }) => (<article className="do stage3"><img src="/shots/game-screen.webp" alt="" loading="lazy" /><div><h2>เกมวันงาน 3 เกม</h2><p>ตอบคำถามแบ่งทีม สุ่มผู้โชคดี และบิงโก แขกเล่นด้วยมือถือตัวเอง</p>
  <div className="btns"><a className="go big" href="/live">{card.slug ? 'เข้าห้องเกม' : free ? 'เปิดห้องเกม' : 'ดูวิธีเปิดห้องเกม'}</a><a className="see" href="/games">วิธีใช้และลองเล่น</a></div></div></article>);
