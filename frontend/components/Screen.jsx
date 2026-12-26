'use client';
import QRCode from 'qrcode';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Couple, Mark, Sky, Storm, art } from './fx.jsx';
import { useRoom, useTick } from './useRoom.js';

/** จอใหญ่ในงาน: ดูอย่างเดียว เปิดบนโน้ตบุ๊กที่ต่อโปรเจกเตอร์ */
export default function Screen({ card }) {
  const { state: s, lost, now } = useRoom(`${card.api}/api/public/${card.slug}/game`, 800); const [qr, setQr] = useState(''); const [host, setHost] = useState('');
  useTick(200, s?.phase === 'ask' || s?.phase === 'spin');
  useEffect(() => { const u = `${location.origin}/w/${card.slug}/play`; setHost(u.replace(/^https?:\/\//, '')); QRCode.toDataURL(u, { margin: 1, width: 520, color: { dark: '#3d0d1a', light: '#fffaf5' } }).then(setQr); }, [card.slug]);
  // จอโปรเจกเตอร์ต้องไม่ดับกลางงาน
  useEffect(() => { let l; const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then((x) => { l = x; }).catch(() => {}); }; on(); document.addEventListener('visibilitychange', on); return () => { document.removeEventListener('visibilitychange', on); l?.release?.(); }; }, []);
  const boom = useRef(0); const key = s && `${s.run}:${s.phase}:${s.winners?.length}`; const was = useRef(''); if (key && key !== was.current) { was.current = key; if (s.phase === 'show' && s.kind === 'draw') boom.current += 1; if (s.phase === 'end' || s.winners?.length) boom.current += 1; }
  const open = !s?.kind || s.phase === 'lobby' || s.phase === 'idle' || (s.kind === 'bingo' && !s.called.length);
  const join = <div className="qr">{qr && <img src={qr} alt="คิวอาร์โค้ดเข้าห้องเกม" />}<p>สแกนเข้าห้อง<br /><small>{host}</small></p></div>;
  return (
    <main className="room screen" data-skin={card.skin}>
      <div className="back" style={{ backgroundImage: `url(${art(card.skin, 'palms')})` }} />
      {s?.kind === 'draw' && s.phase !== 'idle' ? null : <Sky skin={card.skin} boom={boom.current} />}
      <header><b className="script">{card.a} &amp; {card.b}</b>{s && <span>{s.players} คนอยู่ในห้อง</span>}</header>
      {!s && <p className="center big">กำลังเปิดห้องเกม</p>}
      {s && open && <section className="lobby"><div><h1 className="script">{s.kind === 'quiz' ? 'รู้จักเราแค่ไหน' : s.kind === 'draw' ? 'ใครคือผู้โชคดี' : s.kind === 'bingo' ? 'บิงโกเรื่องของเรา' : 'พร้อมสนุกกันไหม'}</h1><p className="big">{s.kind === 'quiz' ? `ทีม${card.a} แข่งกับ ทีม${card.b}` : 'หยิบมือถือ แล้วสแกนเข้ามาเลย'}</p><Teams s={s} card={card} /></div>{join}<Couple close={0} /></section>}
      {s?.kind === 'quiz' && !open && <Quiz s={s} card={card} now={now} />}
      {s?.kind === 'draw' && !open && <Draw s={s} card={card} now={now} boom={boom.current} />}
      {s?.kind === 'bingo' && !open && <Bingo s={s} join={join} />}
      {lost && <p className="lost" role="status">อินเทอร์เน็ตหลุด กำลังต่อใหม่ให้เอง</p>}
    </main>
  );
}
const Teams = ({ s, card }) => <div className="teams"><span className="a">ทีม{card.a} <b>{s.teams.a}</b></span><span className="b">ทีม{card.b} <b>{s.teams.b}</b></span></div>;

function Quiz({ s, card, now }) {
  const wait = s.startsAt - now(); const left = Math.max(0, s.endsAt - now()); const max = Math.max(1, s.score.a, s.score.b); const best = s.counts && Math.max(1, ...s.counts);
  if (s.phase === 'end') return (
    <section className="final"><Couple close={1} className="huge" /><div><h1 className="script">{s.score.a === s.score.b ? 'เสมอกัน' : `ทีม${s.score.a > s.score.b ? card.a : card.b} ชนะ`}</h1><Score s={s} card={card} max={max} /><ol className="top">{(s.top || []).map((t, i) => <li key={t.id} style={{ '--i': i }}><b>{i + 1}</b><span>{t.name}</span><i>{t.points.toLocaleString()}</i></li>)}</ol></div></section>);
  return (
    <section className="quiz">
      <p className="step">ข้อ {s.i + 1} จาก {s.n}</p><h1 key={s.i}>{s.q}</h1>
      {s.phase === 'ask' && wait > 0 ? <p className="ready" key={Math.ceil(wait / 1000)}>{Math.ceil(wait / 1000)}</p> : (
        <div className="choices">{s.choices.map((c, i) => <div key={i} className={`choice m${i} ${s.phase === 'show' ? (i === s.answer ? 'right' : 'wrong') : ''}`} style={{ '--i': i }}><Mark i={i} /><span>{c}</span>{s.counts && <><b>{s.counts[i]}</b><i style={{ width: `${(s.counts[i] / best) * 100}%` }} /></>}</div>)}</div>)}
      <div className="floor"><div className="side a"><b>{s.score.a.toLocaleString()}</b><span>ทีม{card.a}</span></div><Couple close={s.close} />{s.phase === 'ask' && wait <= 0 ? <div className="clock" style={{ '--p': left / (s.endsAt - s.startsAt) }}><b>{Math.ceil(left / 1000)}</b></div> : null}<div className="side b"><b>{s.score.b.toLocaleString()}</b><span>ทีม{card.b}</span></div></div>
      {s.phase === 'ask' && <p className="count">ตอบแล้ว {s.answered} จาก {s.players} คน</p>}
    </section>);
}
const Score = ({ s, card, max }) => <div className="score">{['a', 'b'].map((k) => <div key={k} className={k}><span>ทีม{card[k]}</span><i style={{ width: `${Math.max(4, (s.score[k] / max) * 100)}%` }} /><b>{s.score[k].toLocaleString()}</b></div>)}</div>;

function Draw({ s, card, now, boom }) {
  const names = useMemo(() => s.pool, [s.run]); const done = s.phase === 'show'; // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="draw"><Storm key={s.run} skin={card.skin} names={names} revealAt={s.revealAt} now={now} done={done} />
      {done ? <><Sky skin={card.skin} boom={boom} petals={40} /><div className="winner"><p>ผู้โชคดีคือ</p><h1>{s.winner.name}</h1></div></> : <p className="count">กำลังสุ่มจาก {s.poolSize} ชื่อ</p>}
      {s.past.length > (done ? 1 : 0) && <p className="past">ผู้โชคดีก่อนหน้า: {s.past.slice(0, done ? -1 : undefined).slice(-6).map((p) => p.name).join(' · ')}</p>}
    </section>);
}
function Bingo({ s, join }) {
  const last = s.called.at(-1);
  return (
    <section className="bingo"><div className="now"><p>ใบที่ {s.called.length}</p><h1 key={last}>{s.items[last]}</h1>{s.winners.length ? <ol className="top">{s.winners.map((w, i) => <li key={w.id}><b>{i + 1}</b><span>{w.name}</span><i>บิงโก</i></li>)}</ol> : join}</div>
      <ul className="words">{s.items.map((w, i) => <li key={w} className={s.called.includes(i) ? (i === last ? 'on last' : 'on') : ''}>{w}</li>)}</ul></section>);
}
