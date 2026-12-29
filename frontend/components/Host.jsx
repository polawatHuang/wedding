'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { oops, toast } from '../lib/toast.js';
import { RoomForm, useOwner } from './Owner.jsx';
import { useRoom, useTick } from './useRoom.js';

/** รีโมตของเจ้าของงาน: ใช้มือเดียวกลางงานได้ จึงมีปุ่มหลักเพียงปุ่มเดียวต่อหนึ่งจังหวะ */
export default function Host({ api, host }) {
  const o = useOwner();
  if (!o) return <main className="host"><p>กำลังเปิดห้องเกม</p></main>;
  if (!o.card?.slug) return <main className="host"><header><a href="/my">งานของฉัน</a><b>เกมวันงาน</b></header><h1>เปิดห้องเกม</h1><p>ทำครั้งเดียว แล้วใช้ได้ทั้งสามเกม</p><RoomForm o={o} host={host} /></main>;
  return <Panel api={api} own={o.card} />;
}
const GAMES = [['quiz', 'ตอบคำถาม', 'ทีมบ่าวแข่งทีมสาว'], ['draw', 'สุ่มผู้โชคดี', 'ชื่อแขกในพายุกลีบกุหลาบ'], ['bingo', 'บิงโก', 'กระดานรูปของคุณสองคน']];

const ICON = {
  quiz: <path d="M4 5h16v11h-8l-5 4v-4H4zM9.500 9a2.500 2.500 0 114 2c-1 .6-1.500 1-1.500 2M12 14.200h.01" />,
  draw: <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 6 7 4.600 7 2.600 11 3 12 7c1-4 5-4.400 5-2.400C17 6 15 7 12 7z" />,
  bingo: <path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16" />,
};

function Panel({ api, own }) {
  const { state: s, lost, now, refresh } = useRoom(`${api}/api/public/${own.slug}/game`, 900); const [tab, setTab] = useState('live'); const [setup, setSetup] = useState(null); const [busy, setBusy] = useState(false); const [everyone, setEveryone] = useState(false); const [sure, setSure] = useState('');
  useTick(300, s?.phase === 'ask' || s?.phase === 'spin');
  const own_ = useCallback((method, body) => window.Cloud.game(method, body), []);
  useEffect(() => { own_('GET').then((r) => setSetup(r.setup)).catch(oops); }, [own_]);
  const lock = useRef(false);
  const act = useCallback(async (a, more) => { if (lock.current) return; lock.current = true; setBusy(true); setSure(''); try { await own_('POST', { a, ...more }); } catch (e) { oops(e); } lock.current = false; setBusy(false); refresh(); }, [own_, refresh]);
  // หมดเวลาหรือทุกคนตอบแล้ว เปิดเฉลยให้เอง เจ้าของงานไม่ต้องจ้องนาฬิกา
  const due = s?.kind === 'quiz' && s.phase === 'ask' && now() > s.startsAt && (now() > s.endsAt + 1300 || (s.players > 0 && s.answered >= s.players));
  const auto = useRef(''); useEffect(() => { const k = s && `${s.run}:${s.i}`; if (due && auto.current !== k) { auto.current = k; act('quiz.show'); } }, [due, s, act]);
  const Btn = ({ a, more, children, ...p }) => <button type="button" className="main" disabled={busy} onClick={() => act(a, more)} {...p}>{children}</button>;
  return (
    <main className="host">
      <div className="stagetop"><header><a href="/my">งานของฉัน</a><span>คุมเกม</span></header><h1>เกมของ <b>{own.a} &amp; {own.b}</b></h1>{s && <p className="stat"><b>{s.players}</b> คนในห้อง <span>ทีม{own.a} {s.teams.a} · ทีม{own.b} {s.teams.b}</span>{s.arrived > 0 && <span>เช็กอินหน้างาน {s.arrived} ชื่อ</span>}</p>}</div>
      <nav>{[['live', 'คุมเกม'], ['quiz', 'คำถาม'], ['bingo', 'คำบิงโก']].map(([k, n]) => <button type="button" key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{n}</button>)}</nav>
      {tab === 'live' && s && <>
        {!s.kind && <><Guide slug={own.slug} go={setTab} open={!s.players} /><h2>เลือกเกมที่จะเล่น</h2><div className="games">{GAMES.map(([k, n, d]) => <button type="button" key={k} disabled={busy} onClick={() => act(`${k}.open`)}><svg viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg><b>{n}</b><small>{d}</small></button>)}</div></>}
        {s.kind === 'quiz' && <div className="step">
          {s.phase === 'lobby' && <><h2>รอแขกเข้าห้อง</h2><p>พร้อมแล้วกดเริ่มข้อแรก มี {s.n} ข้อ</p><Btn a="quiz.next" more={{ i: s.i }}>เริ่มข้อแรก</Btn></>}
          {s.phase === 'ask' && <><h2>ข้อ {s.i + 1}: {s.q}</h2><p>ตอบแล้ว {s.answered} จาก {s.players} คน เหลือ {Math.max(0, Math.ceil((s.endsAt - now()) / 1000))} วินาที</p><Btn a="quiz.show">เปิดเฉลยเลย</Btn></>}
          {s.phase === 'show' && <><h2>เฉลยข้อ {s.i + 1}: {s.choices[s.answer]}</h2><p>ตอบถูก {s.counts[s.answer]} คน</p><Btn a="quiz.next" more={{ i: s.i }}>{s.i + 2 === s.n ? 'ไปข้อสุดท้าย' : 'ไปข้อต่อไป'}</Btn></>}
          {s.phase === 'end' && <><h2>จบเกมแล้ว</h2><ol>{(s.top || []).map((t) => <li key={t.id}>{t.name} <b>{t.points.toLocaleString()}</b></li>)}</ol></>}</div>}
        {s.kind === 'draw' && <div className="step"><h2>{s.phase === 'show' ? s.winner.name : s.phase === 'spin' ? 'กำลังสุ่ม' : 'สุ่มผู้โชคดี'}</h2>{s.past.length > 0 && <p>ได้ไปแล้ว: {s.past.map((p) => p.name).join(', ')}</p>}
          {s.arrived > 0 && <p>รวมชื่อที่เช็กอินหน้างาน {s.arrived} ชื่อให้แล้ว</p>}<label className="tick"><input type="checkbox" checked={everyone} onChange={(e) => setEveryone(e.target.checked)} />รวมคนที่ตอบรับในการ์ดด้วย</label><Btn a="draw.spin" more={{ everyone }} disabled={busy || s.phase === 'spin'}>{s.past.length ? 'สุ่มคนต่อไป' : 'เริ่มสุ่ม'}</Btn></div>}
        {s.kind === 'bingo' && <div className="step"><h2>{s.called.length ? s.items[s.called.at(-1)] : 'พร้อมเรียกใบแรก'}</h2><p>เรียกแล้ว {s.called.length} จาก {s.items.length} ใบ{s.winners.length ? ` · บิงโก: ${s.winners.map((w) => w.name).join(', ')}` : ''}</p>{s.phase === 'play' && <><Btn a="bingo.call" disabled={busy || s.called.length === s.items.length}>เรียกใบต่อไป</Btn><button type="button" className="soft" onClick={() => act('bingo.end')}>จบเกมบิงโก</button></>}</div>}
        {s.kind && (sure === 'close' ? <button type="button" className="soft warn" onClick={() => act('close')}>แตะอีกครั้งเพื่อปิดเกมนี้</button> : <button type="button" className="soft" onClick={() => (['end', 'idle', 'lobby'].includes(s.phase) ? act('close') : setSure('close'))}>กลับไปเลือกเกม</button>)}
        {!s.kind && s.players > 0 && (sure === 'clear' ? <button type="button" className="soft warn" onClick={() => act('players.clear')}>แตะอีกครั้ง ทุกคนต้องเข้าห้องใหม่</button> : <button type="button" className="soft" onClick={() => setSure('clear')}>ซ้อมเสร็จแล้ว ล้างห้อง</button>)}
      </>}
      {tab !== 'live' && setup && <Setup key={tab} kind={tab} setup={setup} save={async (v) => { await own_('PUT', { setup: v }); setSetup(v); }} />}
      
    </main>
  );
}

/** ครั้งแรกไม่รู้จะเริ่มตรงไหน: เรียงตามวันจริง พอมีคนเข้าห้องแล้วพับเก็บ */
function Guide({ slug, go, open }) {
  const copy = async () => { const u = `${location.origin}/w/${slug}/screen`; try { await navigator.clipboard.writeText(u); toast.ok('คัดลอกแล้ว ส่งไปเปิดบนโน้ตบุ๊กที่ต่อจอ'); } catch { toast.bad(`คัดลอกไม่ได้ พิมพ์ ${u} บนโน้ตบุ๊กแทน`); } };
  return (<details className="guide" open={open}><summary>วิธีใช้ 3 ขั้น</summary><ol>
    <li><h3>ก่อนวันงาน ใส่เรื่องของคุณ</h3><p>มีคำถามและคำบิงโกตัวอย่างให้แล้ว แก้เป็นเรื่องของคุณสองคน</p><div className="links"><button type="button" onClick={() => go('quiz')}>แก้คำถาม</button><button type="button" onClick={() => go('bingo')}>แก้คำบิงโก</button></div></li>
    <li><h3>ลองซ้อมหนึ่งรอบ</h3><p>เปิดจอใหญ่ แล้วใช้อีกเครื่องลองเป็นแขก</p><div className="links"><a href={`/w/${slug}/screen`} target="_blank" rel="noopener">เปิดจอใหญ่</a><a href={`/w/${slug}/play`} target="_blank" rel="noopener">ลองเป็นแขก</a></div></li>
    <li><h3>วันงาน เปิดจอแล้วกดเลือกเกม</h3><p>เปิดลิงก์จอใหญ่บนโน้ตบุ๊กที่ต่อโปรเจกเตอร์ แขกสแกนคิวอาร์บนจอ คุณคุมจากหน้านี้ ส่วนคนที่เช็กอินหน้างานได้ลุ้นรางวัลอยู่แล้ว ไม่ต้องเข้าห้องก็ได้</p><button type="button" className="soft" onClick={copy}>คัดลอกลิงก์จอใหญ่</button></li></ol></details>);
}

function Setup({ kind, setup, save }) {
  const [v, setV] = useState(() => structuredClone(setup)); const [words, setWords] = useState(setup.bingo.join('\n'));
  const edit = (fn) => { setV((o) => { const n = structuredClone(o); fn(n); return n; }); };
  const list = [...new Set(words.split('\n').map((w) => w.trim()).filter(Boolean))];
  const done = async (e) => { e.preventDefault(); const t = toast.wait('กำลังบันทึก'); try { await save(kind === 'bingo' ? { ...v, bingo: list } : v); t.ok('บันทึกแล้ว ใช้กับเกมรอบต่อไป'); } catch (x) { t.bad(x.message); } };
  return (
    <form onSubmit={done} className="setup">
      {kind === 'bingo' ? <><label htmlFor="words">คำในบิงโก บรรทัดละคำ 16 ถึง 40 คำ</label><textarea id="words" rows={14} value={words} onChange={(e) => { setWords(e.target.value); }} /><p className="tip">ตอนนี้มี {list.length} คำ</p></> : <>
        <label htmlFor="sec">เวลาตอบต่อข้อ</label><select id="sec" value={v.seconds} onChange={(e) => edit((n) => { n.seconds = Number(e.target.value); })}>{[...new Set([10, 15, 20, 30, 45, v.seconds])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} วินาที</option>)}</select>
        {v.quiz.map((q, i) => <fieldset key={i}><legend>ข้อ {i + 1}</legend><input aria-label={`คำถามข้อ ${i + 1}`} value={q.q} maxLength={120} required onChange={(e) => edit((n) => { n.quiz[i].q = e.target.value; })} placeholder="คำถาม" />
          {q.choices.map((c, j) => <div className="opt" key={j}><input type="radio" name={`r${i}`} aria-label={`เฉลยข้อ ${i + 1} คือตัวเลือก ${j + 1}`} checked={q.answer === j} onChange={() => edit((n) => { n.quiz[i].answer = j; })} /><input aria-label={`ตัวเลือก ${j + 1}`} value={c} maxLength={50} required onChange={(e) => edit((n) => { n.quiz[i].choices[j] = e.target.value; })} />{q.choices.length > 2 && <button type="button" aria-label={`ลบตัวเลือก ${j + 1}`} onClick={() => edit((n) => { n.quiz[i].choices.splice(j, 1); if (n.quiz[i].answer > j || n.quiz[i].answer >= n.quiz[i].choices.length) n.quiz[i].answer -= 1; })}>ลบ</button>}</div>)}
          <div className="row">{q.choices.length < 4 && <button type="button" onClick={() => edit((n) => n.quiz[i].choices.push(''))}>เพิ่มตัวเลือก</button>}{v.quiz.length > 1 && <button type="button" onClick={() => edit((n) => n.quiz.splice(i, 1))}>ลบข้อนี้</button>}</div></fieldset>)}
        <p className="tip">แตะวงกลมหน้าตัวเลือกที่ถูก</p>{v.quiz.length < 20 && <button type="button" className="soft" onClick={() => edit((n) => n.quiz.push({ q: '', choices: ['', ''], answer: 0 }))}>เพิ่มคำถาม</button>}</>}
      <button className="main">บันทึก</button>
    </form>);
}
