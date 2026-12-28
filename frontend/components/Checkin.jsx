'use client';
import { useEffect, useState } from 'react';
import { Couple, Sky, art } from './fx.jsx';
import { oops } from '../lib/toast.js';
import { call, useRoom } from './useRoom.js';

/** แขกมาถึงงาน: เซ็นชื่อลงสมุดบนมือถือตัวเอง แล้วเปิดหน้านี้ค้างไว้ลุ้นรางวัลได้เลย */
export default function Checkin({ card }) {
  const store = `door-${card.slug}`; const [list, setList] = useState(null); const [form, setForm] = useState(null); const [boom, setBoom] = useState(0);
  useEffect(() => { let v = []; try { v = JSON.parse(localStorage[store] || '[]'); } catch { /* โหมดส่วนตัว */ } setList(v); if (!v.length) { let name = ''; try { name = JSON.parse(sessionStorage.rsvp || '{}')['f-name'] || ''; } catch { /* ไม่มีชื่อเดิม */ } setForm({ name, guests: 1, note: '' }); } }, [store]);
  const keep = (v) => { setList(v); try { localStorage[store] = JSON.stringify(v); } catch { /* ยังเห็นในหน้านี้ */ } };
  const send = async (f) => {
    const key = f.key || crypto.randomUUID?.() || uuid(); const r = await call(`${card.api}/api/public/${card.slug}/checkin`, { method: 'POST', body: { key, name: f.name, guests: f.guests, note: f.note } });
    const row = { ...f, ...r, key }; keep(f.key ? list.map((x) => (x.key === key ? row : x)) : [...list, row]); setForm(null); setBoom((n) => n + 1); navigator.vibrate?.(30); scrollTo({ top: 0 });
  };
  const last = list?.at(-1);
  return (<Page card={card} boom={boom} near={form || !last ? 0.35 : 1}>
    {list === null ? null : form ? <Sign key={form.key ?? list.length} card={card} first={form} send={send} back={list.length ? () => setForm(null) : null} /> : <Done card={card} list={list} again={() => setForm({ name: '', guests: 1, note: '' })} fix={() => setForm(last)} />}
  </Page>);
}
const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
const Page = ({ card, boom, near, children }) => (<main className="arrive" data-skin={card.skin}><img className="scene" src={art(card.skin, 'palms')} alt="" /><div className="two"><Couple close={near} /></div>
  <div className="book"><Sky skin={card.skin} boom={boom} petals={10} /><p className="names"><span>{card.a}</span> <i>&amp;</i> <span>{card.b}</span></p>{children}</div></main>);

function Sign({ card, first, send, back }) {
  const [f, setF] = useState(first); const [busy, setBusy] = useState(false); const put = (x) => setF((o) => ({ ...o, ...x }));
  return (<form className="sign" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await send({ ...f, name: f.name.trim(), note: f.note.trim() }); } catch (x) { oops(x); setBusy(false); } }}>
    <h1>{first.key ? 'แก้ชื่อหรือจำนวนคน' : 'ถึงงานแล้ว เซ็นชื่อตรงนี้เลย'}</h1>
    <label htmlFor="ck-n">ชื่อของคุณ</label><input id="ck-n" className="line" value={f.name} onChange={(e) => put({ name: e.target.value })} maxLength={80} required autoComplete="name" enterKeyHint="done" placeholder="เช่น ป้าสมศรี" />
    <div className="heads"><span id="ck-g">มากี่คน</span><div role="group" aria-labelledby="ck-g"><button type="button" aria-label="ลดหนึ่งคน" disabled={f.guests < 2} onClick={() => put({ guests: f.guests - 1 })}>−</button><output aria-live="polite">{f.guests}</output><button type="button" aria-label="เพิ่มหนึ่งคน" disabled={f.guests > 19} onClick={() => put({ guests: f.guests + 1 })}>+</button></div></div>
    <label htmlFor="ck-w">คำอวยพร <small>ไม่เขียนก็ได้</small></label><textarea id="ck-w" rows={2} value={f.note} onChange={(e) => put({ note: e.target.value })} maxLength={300} placeholder={`ถึง ${card.a} กับ ${card.b}`} />
    <button className="stampit" disabled={busy}>{busy ? 'กำลังเช็กอิน' : first.key ? 'บันทึก' : 'เช็กอิน'}</button>{back && <button type="button" className="quiet" onClick={back}>ยกเลิก</button>}
    <p className="who">ชื่อและคำอวยพรเห็นได้เฉพาะบ่าวสาว ชื่อจะขึ้นจอในงานตอนต้อนรับและสุ่มรางวัล <a href="/privacy" target="_blank" rel="noopener">นโยบายความเป็นส่วนตัว</a></p></form>);
}

function Done({ card, list, again, fix }) {
  const { state: s } = useRoom(`${card.api}/api/public/${card.slug}/game`, 5000); const w = s?.kind === 'draw' && s.phase === 'show' ? s.winner : null; const last = list.at(-1);
  const won = w && list.find((x) => (w.kid ? w.kid === x.id : x.name === w.name));
  if (won) return <div className="won" role="alert"><Sky skin={card.skin} boom={s.past.length} petals={30} colors={['#fff3cf', '#ffd98a', '#fff']} /><p>คุณคือผู้โชคดี</p><h1 className={won.name.length > 14 ? 'long' : ''}>{won.name}</h1><p>ชูมือถือขึ้นสูง ๆ เลย</p></div>;
  return (<div className="signed"><p className="ink" key={`${last.key}${last.name}`}>{last.name}</p><p className="stamp" aria-label={`เช็กอินแล้ว ลำดับที่ ${last.no}`}><small>มาถึงแล้ว</small><b>{last.no}</b><small>ลำดับที่</small></p>
    <h1>เช็กอินแล้ว ยินดีต้อนรับ</h1><p className="tell">ถ้ามีสุ่มผู้โชคดี ชื่อของคุณอยู่ในนั้นแล้ว เปิดหน้านี้ไว้ ได้รางวัลเมื่อไรจอจะเป็นสีทอง</p>
    <a className="stampit" href={`/w/${card.slug}/play`}>เข้าห้องเกม</a>
    <div className="more"><button type="button" onClick={again}>เช็กอินให้อีกคน</button><button type="button" onClick={fix}>แก้ชื่อ</button><a href={`/w/${card.slug}`}>ดูการ์ด</a></div>
    {list.length > 1 && <p className="also">เครื่องนี้เช็กอินให้ {list.map((x) => x.name).join(', ')}</p>}</div>);
}
