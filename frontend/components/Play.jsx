'use client';
import { useCallback, useEffect, useState } from 'react';
import { Couple, MARKS, Mark, Sky, art } from './fx.jsx';
import { oops, toast } from '../lib/toast.js';
import { call, useRoom, useTick } from './useRoom.js';

/** มือถือแขก: เห็นแค่สิ่งที่ต้องทำตอนนี้ */
export default function Play({ card }) {
  const base = `${card.api}/api/public/${card.slug}/game`; const key = `play-${card.slug}`;
  const { state: s, lost, now, refresh } = useRoom(base); const [me, setMe] = useState(undefined); const [info, setInfo] = useState(null); const [sent, setSent] = useState(null);
  useTick(250, s?.phase === 'ask');
  useEffect(() => { try { setMe(JSON.parse(localStorage[key] || 'null')); } catch { setMe(null); } }, [key]);
  const leave = useCallback((e) => { if (e.code === 'rejoin') { try { delete localStorage[key]; } catch { /* โหมดส่วนตัว */ } setMe(null); } else oops(e); }, [key]);
  const ask = useCallback((path, body, method = 'POST') => call(`${base}/${path}`, { method, body, headers: { 'X-Player': me?.token } }), [base, me]);
  const mark = s && `${s.kind}:${s.run}:${s.i}:${s.phase}`;
  useEffect(() => { if (!me || !s?.kind || s.kind === 'draw') return; let dead = false; setInfo(null); ask('me', undefined, 'GET').then((r) => !dead && setInfo(r)).catch((e) => !dead && leave(e)); return () => { dead = true; }; }, [mark, me]); // eslint-disable-line react-hooks/exhaustive-deps, consistent-return
  useEffect(() => setSent(null), [s?.run, s?.i]);
  if (me === undefined || !s) return <Shell card={card}><p className="center">{lost ? 'อินเทอร์เน็ตหลุด กำลังต่อใหม่' : 'กำลังเปิดห้องเกม'}</p></Shell>;
  if (!me) return <Shell card={card}><Join card={card} onJoin={async (b) => { const r = await call(`${base}/join`, { method: 'POST', body: b }); try { localStorage[key] = JSON.stringify(r); } catch { /* โหมดส่วนตัว */ } setMe(r); refresh(); }} /></Shell>;
  const pick = async (i) => { setSent(i); navigator.vibrate?.(20); try { await ask('answer', { i: s.i, choice: i }); } catch (e) { if (e.code !== 'answered') { setSent(null); leave(e); } } };
  const lucky = s.kind === 'draw' && s.phase === 'show' && s.winner?.id === me.id;
  return (
    <Shell card={card} me={me} gold={lucky}>
      {!s.kind || s.phase === 'lobby' || s.phase === 'idle' ? <Wait text={s.kind === 'draw' ? 'ชื่อคุณอยู่ในพายุกลีบกุหลาบแล้ว ลุ้นบนจอใหญ่ได้เลย' : 'เข้าห้องแล้ว รอบ่าวสาวเริ่มเกม'} close={0} /> : null}
      {s.kind === 'quiz' && s.phase === 'ask' && <Ask s={s} now={now} chosen={sent ?? info?.choice ?? null} pick={pick} />}
      {s.kind === 'quiz' && (s.phase === 'show' || s.phase === 'end') && <div className="center result">{info && s.phase === 'show' && <h1 className={info.gained ? 'good' : ''}>{info.gained ? `ถูกต้อง +${info.gained}` : info.choice === null ? 'ข้อนี้ไม่ทัน' : 'เกือบแล้ว'}</h1>}{s.phase === 'end' && <h1 className="good">จบเกมแล้ว</h1>}<Couple close={s.close} />{info && info.rank && <p className="rank">อันดับ <b>{info.rank}</b> คะแนน <b>{info.points.toLocaleString()}</b></p>}</div>}
      {s.kind === 'draw' && s.phase === 'spin' && <Wait text="กำลังสุ่ม มองจอใหญ่ไว้" close={0.4} />}
      {s.kind === 'draw' && s.phase === 'show' && (lucky ? <div className="lucky" role="alert"><Sky skin={card.skin} boom={s.past.length} petals={30} colors={['#fff3cf', '#ffd98a', '#fff']} /><p>คุณคือผู้โชคดี</p><h1>{me.name}</h1><p>ชูมือถือขึ้นสูง ๆ เลย</p></div> : <Wait text={`ยินดีกับ ${s.winner.name} รอบหน้าอาจเป็นคุณ`} close={0.7} />)}
      {s.kind === 'bingo' && info?.board && <Bingo s={s} board={info.board} me={me} card={card} claim={() => ask('bingo').catch((e) => { leave(e); throw e; })} refresh={refresh} />}
      
    </Shell>
  );
}
const Shell = ({ card, me, gold, children }) => <main className={`room play ${gold ? 'gold' : ''}`} data-skin={card.skin}><div className="back" style={{ backgroundImage: `url(${art(card.skin, 'palms')})` }} /><header><b className="script">{card.a} &amp; {card.b}</b>{me && <span>{me.name}</span>}</header>{children}</main>;
const Wait = ({ text, close }) => <div className="center"><Couple close={close} /><p className="say">{text}</p></div>;

function Ask({ s, now, chosen, pick }) {
  const wait = s.startsAt - now(); const left = s.endsAt - now();
  if (wait > 0) return <div className="center"><p>ข้อ {s.i + 1}</p><p className="ready" key={Math.ceil(wait / 1000)}>{Math.ceil(wait / 1000)}</p></div>;
  if (chosen !== null) return <div className="center"><div className={`sent m${chosen}`}><Mark i={chosen} /></div><h1>ส่งคำตอบแล้ว</h1><p>รอเฉลยบนจอใหญ่</p></div>;
  if (left <= 0) return <Wait text="หมดเวลาแล้ว รอดูเฉลยนะ" close={s.close} />;
  return <div className="answer"><p className="q">{s.q}</p><div className="bar"><i style={{ width: `${(left / (s.endsAt - s.startsAt)) * 100}%` }} /></div>{s.choices.map((c, i) => <button type="button" key={i} className={`choice m${i}`} onClick={() => pick(i)} aria-label={`${MARKS[i][0]}: ${c}`}><Mark i={i} /><span>{c}</span></button>)}</div>;
}

function Join({ card, onJoin }) {
  const [name, setName] = useState(''); const [team, setTeam] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { try { const d = JSON.parse(localStorage[`door-${card.slug}`] || '[]').at(-1); if (d) { setName(d.name.slice(0, 40)); return; } const r = JSON.parse(sessionStorage.rsvp || '{}'); if (r['f-name']) setName(r['f-name'].slice(0, 40)); } catch { /* ไม่มีชื่อเดิม */ } }, [card.slug]);
  return (
    <form className="join" onSubmit={async (e) => { e.preventDefault(); if (!team) { toast.bad('เลือกทีมก่อนนะ'); return; } setBusy(true); try { await onJoin({ name: name.trim(), team }); } catch (x) { oops(x); setBusy(false); } }}>
      <h1 className="script">เข้าห้องเกม</h1><label htmlFor="name">ชื่อที่จะขึ้นจอ</label><input id="name" value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} placeholder="เช่น สมชาย โต๊ะ 5" />
      <fieldset><legend>คุณอยู่ทีมไหน</legend>{['a', 'b'].map((k) => <button type="button" key={k} className={k} aria-pressed={team === k} onClick={() => setTeam(k)}>ทีม{card[k]}</button>)}</fieldset>
      <button className="main" disabled={busy}>เข้าห้อง</button>
      <p className="pdpa">ชื่อ ทีม และคะแนนจะขึ้นจอในงาน ใช้ชื่อเล่นได้ <a href="/privacy" target="_blank" rel="noopener">นโยบายความเป็นส่วนตัว</a></p>
    </form>);
}
function Bingo({ s, board, me, card, claim, refresh }) {
  const store = `bingo-${s.run}`; const [on, setOn] = useState([]); const [busy, setBusy] = useState(false);
  useEffect(() => { try { setOn(JSON.parse(localStorage[store] || '[]')); } catch { /* โหมดส่วนตัว */ } }, [store]);
  const n = s.size; const photo = card.photos[me.id % card.photos.length]; const hit = (c) => on.includes(c) && s.called.includes(c); const line = (f) => Array.from({ length: n }, (_, k) => board[f(k)]).every(hit);
  const full = Array.from({ length: n }, (_, r) => line((k) => r * n + k) || line((k) => k * n + r)).some(Boolean) || line((k) => k * (n + 1)) || line((k) => (k + 1) * (n - 1)); const place = s.winners.findIndex((w) => w.id === me.id) + 1;
  const tap = (c) => { if (!s.called.includes(c) || on.includes(c)) return; navigator.vibrate?.(15); const v = [...on, c]; setOn(v); try { localStorage[store] = JSON.stringify(v); } catch { /* โหมดส่วนตัว */ } };
  return (
    <div className="card">{place ? <><Sky skin={card.skin} boom={place} /><h1 className="good">บิงโก คุณได้ที่ {place}</h1></> : <p className="say">ใบล่าสุด <b>{s.called.length ? s.items[s.called.at(-1)] : 'รอใบแรก'}</b></p>}
      <div className={`board ${place ? 'whole' : ''}`} style={{ '--n': n, '--photo': `url("${photo}")` }}>{board.map((c, i) => <button type="button" key={c} className={hit(c) ? 'on' : s.called.includes(c) ? 'hint' : ''} style={{ '--x': i % n, '--y': Math.floor(i / n) }} onClick={() => tap(c)} aria-pressed={hit(c)}><span>{s.items[c]}</span></button>)}</div>
      {!place && (s.phase === 'end' ? <p className="say">จบเกมแล้ว ขอบคุณที่เล่นด้วยกัน</p> : full ? <button type="button" className="main shine" disabled={busy} onClick={async () => { setBusy(true); try { await claim(); refresh(); } catch { /* แสดงข้อความแล้ว */ } setBusy(false); }}>บิงโก!</button> : <p className="tip">แตะช่องที่ถูกเรียก ครบ 4 ช่องเป็นแถวแล้วกดบิงโก</p>)}</div>);
}
