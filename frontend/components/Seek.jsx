'use client';
import { useEffect, useRef, useState } from 'react';
import { split } from '../lib/pages.js';
import Pager from './Pager.jsx';

const Lit = ({ text, hits }) => split(text, hits).map((x, i) => (x.on ? <mark key={i}>{x.s}</mark> : x.s));
const url = (q, page) => `/articles${q ? `?q=${encodeURIComponent(q)}${page > 1 ? `&page=${page}` : ''}` : ''}`;
/** ช่องค้นหา พิมพ์แล้วขึ้นผลทันที children คือรายการปกติที่มากับหน้า จึงเห็นบทความครบแม้สคริปต์ยังไม่มา */
export default function Seek({ base, children }) {
  const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [got, setGot] = useState(null); const [bad, setBad] = useState(false); const [again, setAgain] = useState(0); const ready = useRef(false); const top = useRef(null); const word = q.trim();
  useEffect(() => { const read = () => { const p = new URLSearchParams(location.search); setQ((p.get('q') || '').slice(0, 80)); setPage(Math.max(1, Number(p.get('page')) || 1)); }; read(); addEventListener('popstate', read); return () => removeEventListener('popstate', read); }, []);
  useEffect(() => {
    if (!ready.current) { ready.current = true; return undefined; } if (!word) { setGot(null); setBad(false); return undefined; }
    const c = new AbortController(); const t = setTimeout(async () => {
      try {
        const r = await fetch(`${base}/api/articles?q=${encodeURIComponent(word)}&page=${page}`, { signal: c.signal }); if (!r.ok) throw new Error(r.status); const d = await r.json(); setGot({ ...d, q: word }); setBad(false);
      } catch (e) { if (e.name !== 'AbortError') setBad(true); }
    }, 220);
    return () => { clearTimeout(t); c.abort(); };
  }, [word, page, again, base]);
  const type = (v) => { setQ(v); setPage(1); history.replaceState(null, '', v.trim() ? url(v.trim(), 1) : '/articles'); };
  const go = (n) => { setPage(n); history.pushState(null, '', url(word, n)); top.current.scrollIntoView({ block: 'start' }); };
  const say = bad ? '' : !word ? '' : !got ? 'กำลังค้นหา' : got.total === 0 ? `ไม่พบบทความเรื่อง “${got.q}” ลองใช้คำสั้นลง หรือดูบทความทั้งหมดด้านล่าง` : got.near ? `ไม่พบ “${got.q}” ตรง ๆ นี่คือเรื่องที่ใกล้เคียง ${got.total} เรื่อง` : `พบ ${got.total} เรื่อง`;
  return (<div className="seek" ref={top}>
    <form role="search" action="/articles" onSubmit={(e) => { e.preventDefault(); document.activeElement?.blur(); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.500" /><path d="M15.500 15.500 20.500 20.500" /></svg>
      <input type="search" name="q" value={q} onChange={(e) => type(e.target.value)} maxLength={80} placeholder="ค้นหา เช่น สินสอด" aria-label="ค้นหาบทความ" autoComplete="off" enterKeyHint="search" />
      {q && <button type="button" onClick={(e) => { type(''); e.currentTarget.form.q.focus(); }}>ล้าง</button>}
    </form>
    <p className="say" role="status">{say}</p>
    {bad && word && <p className="say">ค้นหาไม่สำเร็จ <button type="button" className="retry" onClick={() => { setBad(false); setAgain(again + 1); }}>ลองอีกครั้ง</button></p>}
    {word && got?.total > 0 && !bad ? <><ul className="hits">{got.list.map((a) => <li key={a.slug}><a href={`/articles/${a.slug}`}>{a.cover ? <img src={a.cover.startsWith('/files/') ? base + a.cover : a.cover} alt="" /> : <span className="blank" aria-hidden="true">JQ</span>}<div><h2><Lit text={a.title} hits={a.hits} /></h2><p><Lit text={a.bit || a.summary} hits={a.hits} /></p></div></a></li>)}</ul>
      <Pager page={got.page} pages={got.pages} to={(n) => url(word, n)} onGo={go} /></> : children}
  </div>);
}
