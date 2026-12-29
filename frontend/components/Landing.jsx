'use client';
import Reel, { FILMS } from './Reel.jsx';
import Tale from './Tale.jsx';
import Reviews from './Reviews.jsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { doll } from '../lib/doll-client.js';
import { BEST, GETS } from '../lib/sell.js';
import { isOver, thaiDay, till } from '../lib/day.js';
import { NAME } from '../lib/site.js';
import { A, THEMES, art } from '../lib/themes.js';
import { toPartner } from '../lib/partner.js';
import CardFrame from './CardFrame.jsx';
import Couple from './Couple.jsx';
import Editor from './Editor.jsx';
import { Foot, Icon, Menu, pages } from './Site.jsx';
import { Sky, Storm } from './fx.jsx';

// หน้าขายโชว์ 18 ใบ: ห้าใบจากจอแรกขึ้นก่อน คนที่เพิ่งชอบใบไหนจะได้เจอทันที ตามด้วยใบรูปถ่าย แล้วฉาก 3D ที่เหลือดูในหน้าเลือกธีม
const WALL = [...FILMS.map((f) => f.id), 'emerald', 'ivy', 'podere', 'euca', 'autumn', 'jade', 'night', 'palace', 'lotus', 'coast', 'fair', 'rose', 'seal'].map((id) => THEMES.find((t) => t.id === id));
const ask = ([q, x]) => <details key={q}><summary>{q}</summary><p>{x}</p></details>;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** ภาพสองขนาด จอธรรมดาโหลดใบเล็ก จอคมชัดได้ใบเต็ม สร้างใบเล็กด้วย tools/render3d/small.sh */
const pic = (p, a, b, sizes) => ({ src: `${p}.webp`, srcSet: `${p}-s.webp ${a}w, ${p}.webp ${b}w`, sizes });
export default function Landing({ price, free: trial, until, ask: first, contact, line, signin, qa, social, news, praise, tones }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [film, setFilm] = useState(0);
  // หน้านี้ถูกจำไว้ คนแรกหลังหมดช่วงทดลองอาจได้หน้าเก่า จึงเทียบวันซ้ำในเครื่องลูกค้า ไม่บอกว่าฟรีทั้งที่หมดแล้ว
  const [free, setFree] = useState(trial); useEffect(() => setFree(trial && !isOver(until)), [trial, until]);
  const [show, setShow] = useState(null); const [member, setMember] = useState(false); const dlg = useRef(null);
  const [n1, n2] = [a.trim() || 'ภูมิ', b.trim() || 'มะลิ'];
  useEffect(() => { try { setMember(Boolean(localStorage['wedding-user'])); } catch { /* เบราว์เซอร์ปิดที่เก็บข้อมูล */ } }, []);
  const demo = (skin) => `/demo/${skin}?open&${new URLSearchParams({ a: n1, b: n2 })}`;
  const see = (skin) => { setShow({ skin, url: demo(skin) }); dlg.current.showModal(); window.Track?.hit('demo'); window.Track?.view?.('demo'); };
  // คนที่เคยเริ่มไว้แล้วกลับมา ต้องเจอการ์ดของตัวเองก่อน ไม่ใช่เริ่มใหม่จากศูนย์
  const [mine, setMine] = useState(null);
  useEffect(() => { try { const t = JSON.parse(localStorage['wedding-draft'] || 'null')?.text?.th; if (t?.name1 && t?.name2) setMine([t.name1, t.name2]); } catch { /* ฉบับร่างอ่านไม่ได้ ก็แสดงหน้าปกติ */ } }, []);
  // จอแรกบนมือถือมีปุ่มเดียวเด่น ๆ ผู้ช่วยค่อยโผล่เมื่อเลื่อนลงมา จะได้ไม่ทับปุ่ม
  useEffect(() => { const h = document.documentElement; const on = () => h.classList.toggle('atop', scrollY < innerHeight * 0.4); on(); addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); h.classList.remove('atop'); }; }, []);
  // มาจากลิงก์พาร์ตเนอร์: บอกส่วนลดตั้งแต่จอแรก
  const [deal, setDeal] = useState(null);
  useEffect(() => { const on = () => setDeal(window.Track?.deal ?? null); on(); addEventListener('ww-deal', on); return () => removeEventListener('ww-deal', on); }, []);
  // ไม่ระบุธีม = หน้าทำการ์ดให้เลือกธีมก่อน ชื่อที่ใส่ไว้ตามไปด้วย
  const go = useCallback((skin) => { try { localStorage['wedding-start'] = JSON.stringify({ a: a.trim(), b: b.trim(), skin }); } catch { /* ไปต่อได้ แค่ต้องใส่ชื่ออีกครั้ง */ } location.href = '/create#themes'; }, [a, b]);
  // ผู้ช่วยมุมขวาล่างพามา ใช้ปุ่มเดียวกับหน้านี้ ชื่อที่ใส่ไว้จึงไม่หาย
  useEffect(() => { const on = (e) => { e.preventDefault(); if (e.detail === 'create') go(); else see(e.detail.slice(5)); }; addEventListener('ww-go', on); return () => removeEventListener('ww-go', on); });
  const rename = (f) => (e) => f(e.target.value); const world = FILMS[film].id;
  const cta = 'ทำการ์ดฟรี'; // ทั้งหน้ามีสองคำ: เปิดการ์ดดู กับ ทำการ์ดฟรี คนใหม่จะได้ไม่ต้องเดาว่าปุ่มไหนต่างกัน

  return (<div className="lp">
    <header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ"><a href="/reviews">รีวิวจากลูกค้า</a><a href="/games">เกม</a><a href="#price">ราคา</a>{pages(news).map(([u, n]) => <a key={u} href={u}>{n}</a>)}</nav><a className={signin && !member ? 'login' : 'login plain'} href={signin && !member ? '/my#line' : '/my'}>{signin && !member ? 'เข้าด้วย LINE' : <><Icon to="/my" />งานของฉัน</>}</a><button type="button" className="go" onClick={() => go()}>{cta}</button><Menu news={news} /></header>
    <main>
      <section className={`hero first w-${world}`}><i className="world" aria-hidden="true">{FILMS.map((f, k) => (k === film || k === (film + FILMS.length - 1) % FILMS.length) && <img key={f.id} className={k === film ? 'on' : ''} src={`/film/${f.id}-wide.webp`} alt="" />)}</i>
        <Reel i={film} set={setFilm} n1={n1} n2={n2} open={see} hush={Boolean(show)} />
        <div className="say"><div className="front">{mine && <a className="resume" href="/create"><span>การ์ดของ {mine[0]} &amp; {mine[1]}</span><b>ทำต่อ</b></a>}{free && <p className="beta">ช่วงทดลอง ฟรีทุกอย่าง{till(until)}</p>}<h1><span>การ์ดแต่งงานออนไลน์</span> <span>ที่แขกเปิดแล้วอยากเปิดอีก</span></h1>{!mine && <button type="button" className="go big now" onClick={() => see(world)}>เปิดการ์ดดู</button>}</div><p>ใส่ชื่อสองคน แล้วดูชื่อคุณขึ้นไปอยู่ในฉาก 3D ทันที</p>
          <form onSubmit={(e) => { e.preventDefault(); document.activeElement?.blur(); see(world); }}><div className="duo wear"><label htmlFor="lp-a">ชื่อคุณ</label><input id="lp-a" value={a} onChange={rename(setA)} maxLength={40} placeholder="ภูมิ" autoComplete="off" /><b className="amp" aria-hidden="true">&amp;</b><label htmlFor="lp-b">ชื่อแฟน</label><input id="lp-b" value={b} onChange={rename(setB)} maxLength={40} placeholder="มะลิ" autoComplete="off" /></div>
            <button className="go big">เปิดการ์ดดู</button></form>
          <p className="small ease">ไม่ใส่ชื่อก็เปิดดูได้ ไม่ต้องสมัครสมาชิก</p>
          <p className="small">{free ? `การ์ด เช็กอิน และ 3 เกม ปกติ ${baht(price)} บาท ตอนนี้ฟรี` : `การ์ด เช็กอิน และ 3 เกม รวม ${baht(deal?.price ?? price)} บาท ลองทำฟรีก่อนจ่าย`}</p>
          {signin && <p className="small again">{member ? <a href="/my">เปิดงานของฉัน</a> : <>เคยทำการ์ดไว้แล้ว <a href="/my#line">เข้าด้วย LINE</a></>}</p>}
          {deal && !free && <p className="deal" role="status">โค้ด <b>{deal.code}</b> ลด {deal.discount.toLocaleString('en-US')} บาท ใส่ให้แล้วตอนจ่าย</p>}</div>
      </section>

      <section className="themes" id="themes"><div className="head"><h2>ธีมการ์ดแต่งงาน 3D ไม่มีฉากไหนซ้ำกัน</h2><p>แตะเปิดได้ทุกใบ <span>เปลี่ยนธีมทีหลังได้ ข้อความกับรูปไม่หาย</span></p></div>
        <div className="worldrow">{[0, 6, 12].map((k) => <div className="worlds" key={k}>{WALL.slice(k, k + 6).map((t) => (<article key={t.id} className={`t-${t.id}`}><img src={`/shots/${t.id}-hero.webp?v=5`} width="585" height="1266" alt={`การ์ดแต่งงาน ธีม${t.name}`} loading="lazy" />
          <h3><a href={`/themes/${t.id}`}>ธีม{t.name}</a></h3><p>{tones[t.id]}</p><button type="button" onClick={() => see(t.id)} aria-label={`เปิดการ์ด ธีม${t.name}`}>เปิดการ์ดดู</button></article>))}</div>)}</div>
        <a className="all" href="/create#themes"><i aria-hidden="true">{FILMS.map((f) => <img key={f.id} src={`/film/${f.id}-dot.webp`} width="144" height="144" alt="" loading="lazy" />)}</i><b>ดูทั้ง {THEMES.length} ธีม</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></a>
      </section>

      <Editor n1={n1} n2={n2} setA={rename(setA)} setB={rename(setB)} a={a} b={b} go={go} cta={cta} />
      <Tale n1={n1} n2={n2} />
      <Game door n1={n1} n2={n2} free={free} pay={deal?.price ?? price} go={() => { try { localStorage['wedding-start'] = JSON.stringify({ a: a.trim(), b: b.trim() }); } catch { /* ใส่ชื่ออีกครั้งในหน้าเกม */ } location.href = '/games'; }} cta="ดูเรื่องเกมเพิ่ม" />
      <Price until={until} price={price} deal={free ? null : deal} free={free} first={first} go={go} cta={cta} />

      <Reviews {...praise} />
      <section className="faq" id="faq"><h2>คำถามเรื่องการ์ดแต่งงานออนไลน์</h2><div>{qa.slice(0, 4).map(ask)}<details className="rest"><summary>คำถามอื่นอีก {qa.length - 4} ข้อ</summary>{qa.slice(4).map(ask)}</details></div></section>
      <Ending n1={n1} n2={n2} go={() => go()} cta={cta} />
    </main>
    <Foot line={line} social={social} news={news} />
    <dialog ref={dlg} className="full" onClose={() => { setShow(null); window.Track?.back?.(); }} aria-label="ตัวอย่างการ์ด">{show && <><div className="view"><CardFrame src={show.url} title="ตัวอย่างการ์ด" /></div><div className="bar"><button type="button" className="shut" onClick={() => dlg.current.close()}>ปิด</button><button type="button" className="shut" onClick={() => toPartner(show.skin, a, b)}>ส่งให้แฟนดู</button><button type="button" className="go" onClick={() => go(show.skin)}>{cta}</button></div></>}</dialog>
  </div>);
}

/** ปิดท้าย: การ์ดที่มีชื่อสองคนเลื่อนขึ้นจากซองเมื่อเลื่อนมาถึง แตะซองเพื่อเก็บแล้วเปิดใหม่ได้ */
function Ending({ n1, n2, go, cta }) {
  const box = useRef(null); const [up, setUp] = useState(false);
  // ชื่อยาวต้องเล็กลงให้พอดีการ์ด นับเฉพาะตัวที่กินความกว้าง ไม่นับสระบนล่างกับวรรณยุกต์
  const wide = Math.min(15, Math.max(4, ...[n1, n2].map((n) => n.replace(/\p{M}/gu, '').length)));
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setUp(true); o.disconnect(); } }, { threshold: 0.55 }); o.observe(box.current); return () => o.disconnect(); }, []);
  return (<section className="end"><i className="garden" aria-hidden="true" /><Sky skin="rose" petals={22} />
    <div className={up ? 'gift-env up' : 'gift-env'} ref={box}><img className="inner" {...pic(`${A}gift-back`, 450, 900, "350px")} width="900" height="1071" alt="ซองการ์ดในสวนกุหลาบ" loading="lazy" />
      <div className="names" aria-hidden="true"><img {...pic(`${A}gift-card`, 420, 840, "272px")} alt="การ์ดแต่งงานที่มีชื่อคู่บ่าวสาว" loading="lazy" /><p style={{ '--n': wide }}><b>{n1}</b><i>&amp;</i><b>{n2}</b></p></div>
      <img className="front" {...pic(`${A}gift-front`, 520, 1040, "400px")} width="1040" height="750" alt="ปากซองกุหลาบ" loading="lazy" /><button type="button" onClick={() => setUp(!up)} aria-label={up ? 'เก็บการ์ดเข้าซอง' : 'เปิดซอง'} /></div>
    <h2>การ์ดของ {n1} กับ {n2} รออยู่ในซอง</h2><p>เริ่มฟรี ไม่ต้องสมัครสมาชิก เก็บงานไว้แก้ต่อวันหลังได้</p><button type="button" className="go big" onClick={go}>{cta}</button></section>);
}

const baht = (n) => n.toLocaleString('en-US');
const DOOR = ['door', 'เช็กอิน', 'สแกนแทนสมุดเซ็นชื่อ', 'แขกสแกนคิวอาร์ ใส่แค่ชื่อ ไม่ต้องโหลดแอป คุณได้รายชื่อคนที่มาจริงพร้อมเวลา ดาวน์โหลดเปิดใน Excel ได้'];
const PLAY = [
  ['quiz', 'เกมคำถาม', 'รู้จักบ่าวสาวแค่ไหน', 'ทีมบ่าวแข่งทีมสาว ตั้งคำถามเรื่องของคุณเองได้ถึง 20 ข้อ ยิ่งแขกตอบ ทั้งคู่ยิ่งเดินเข้าใกล้กันบนจอ'],
  ['draw', 'สุ่มชื่อแขก', 'ใครได้ของรางวัล', 'รวมชื่อแขกที่เช็กอินหน้างานและคนที่ตอบรับในการ์ดให้เอง ไม่ต้องเขียนฉลาก มือถือของคนที่ได้สว่างเป็นสีทอง'],
  ['bingo', 'บิงโก', 'กระดานรูปคู่ของคุณ', 'ใส่คำที่เป็นเรื่องของคุณสองคน กระดานของแขกแต่ละคนสลับช่องกัน ใครบิงโก กระดานกลายเป็นรูปคู่'],
];
export function Game({ n1, n2, free, pay, go, cta, door }) {
  const list = door ? [PLAY[1], PLAY[0], PLAY[2], DOOR] : PLAY; // หน้าแรกเปิดด้วยจอที่กำลังสุ่มชื่อ คนเห็นความสนุกก่อนอ่าน
  const [on, setOn] = useState(list[0][0]); const [guest, setGuest] = useState(''); const now = list.find(([id]) => id === on); const Demo = { door: Door, quiz: Quiz, draw: Draw, bingo: Bingo }[on]; const box = useRef(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('playing', e.isIntersecting), { rootMargin: '-45% 0px' }); io.observe(box.current); return () => io.disconnect(); }, []);
  return (<section className="party" id="games" ref={box}><div className="head">{door ? <><h2><span>วันงานจริง</span> <span>แขกทั้งห้องได้เล่นด้วยกัน</span></h2><p>แขกเล่นด้วยมือถือตัวเอง ไม่ต้องโหลดแอป ลองเล่นตรงนี้ได้เลย</p></> : <><h2>เกมงานแต่ง 3 เกม อยู่ในการ์ดใบเดียวกัน</h2><p>จอในงานกลายเป็นเวที แขกเล่นด้วยมือถือตัวเอง ลองได้เลยตรงนี้</p></>}</div>
    <div className={door ? 'pick four' : 'pick'} role="group" aria-label="เลือกเกมที่จะลอง">{list.map(([id, n, sub]) => <button type="button" key={id} aria-pressed={on === id} onClick={() => setOn(id)}><b>{n}</b><span>{sub}</span></button>)}</div>
    <Demo auto={door} n1={n1} n2={n2} guest={guest} setGuest={setGuest} next={() => setOn('draw')} /><p className="how">{now[3]}</p>
    <div className="allin"><p><b>{free ? door ? 'ช่วงทดลอง ใช้ฟรีทั้งเช็กอินและ 3 เกม' : 'ช่วงทดลอง เล่นครบทั้งสามเกมฟรี' : `${door ? 'เช็กอินและทั้งสามเกม' : 'ทั้งสามเกม'}รวมใน ${baht(pay)} บาทแล้ว`}</b>ไม่มีค่าเกมเพิ่ม เล่นซ้ำกี่รอบก็ได้ และไม่คิดเงินตามจำนวนคนเล่น</p><button type="button" className="go big" onClick={() => go()}>{cta}</button></div></section>);
}

/** ลองเช็กอิน: ชื่อที่พิมพ์ตรงนี้ตามไปอยู่ในเกมสุ่มจริง ๆ */
function Door({ guest, setGuest, next }) {
  const [v, setV] = useState(''); const [boom, setBoom] = useState(0);
  return (<div className="arena"><div className="bigscr hall"><Sky skin="rose" boom={boom} petals={12} /><p className="ask" aria-live="polite" key={guest}><small>ยินดีต้อนรับ</small>{guest || 'แขกคนสำคัญ'}</p><Couple t={THEMES[0]} to={THEMES[0].n - 1} className="pair" /></div>
    {guest ? <div className="hand signed"><div className="stamp"><small>ลำดับที่</small><b>48</b><small>มาถึงแล้ว</small></div><p>{guest} เช็กอินแล้ว และอยู่ในเกมสุ่มผู้โชคดีให้เอง</p><button type="button" className="c1" onClick={next}>ไปลุ้นรางวัลต่อ</button><button type="button" className="redo" onClick={() => setGuest('')}>ลองชื่ออื่น</button><small>ตัวอย่าง ลำดับเป็นเลขสมมติ</small></div>
      : <form className="hand signing" onSubmit={(e) => { e.preventDefault(); setGuest(v.trim() || 'เพื่อนสนิท'); setBoom((n) => n + 1); document.activeElement?.blur(); }}><p>คุณเป็นแขก เพิ่งสแกนคิวอาร์หน้างาน</p><input aria-label="ชื่อแขก" value={v} onChange={(e) => setV(e.target.value)} maxLength={20} placeholder="เพื่อนสนิท" autoComplete="off" /><button className="c1">เช็กอิน</button><small>ไม่ต้องสมัคร ไม่ต้องโหลดแอป</small></form>}</div>);
}

function Quiz({ n1, n2 }) {
  const [pick, setPick] = useState(-1); const votes = [58, 41]; const v = votes.map((x, i) => x + (pick === i ? 1 : 0)); const [near, setNear] = useState(0);
  return (<div className="arena"><div className="bigscr"><p className="ask">ใครเป็นคนบอกรักก่อน</p><Couple t={THEMES[0]} to={near} className="pair" />
    <div className="votes" aria-live="polite">{[n1, n2].map((n, i) => <div key={i} className={`c${i}`}><i style={{ transform: `scaleX(${pick < 0 ? 0 : v[i] / 100})` }} /><span>{n}</span><b>{pick < 0 ? '' : `${v[i]} คน`}</b></div>)}</div></div>
    <div className="hand"><p>{pick < 0 ? 'คุณเป็นแขก กดตอบเลย' : 'ทุกคำตอบพาทั้งคู่เข้าใกล้กัน'}</p>{[n1, n2].map((n, i) => <button type="button" key={i} className={`c${i}`} disabled={pick >= 0} onClick={() => { setPick(i); setNear(THEMES[0].n - 1); }}>{n}</button>)}{pick >= 0 && <button type="button" className="redo" onClick={() => { setPick(-1); setNear(0); }}>เล่นอีกครั้ง</button>}<small>ตัวอย่าง จำนวนคนเป็นตัวเลขสมมติ</small></div></div>);
}

const POOL = ['ป้าสมศรี', 'พี่ต้น', 'น้องแนน', 'อาจารย์วิภา', 'ลุงชัย', 'มิ้นท์', 'โอ๊ต', 'น้าอ้อย', 'เจน', 'บอส', 'ฝน', 'พี่แจ็ค'];
function Draw({ guest = '', auto }) {
  const [mine, setMine] = useState(guest); const [names, setNames] = useState(POOL); const [run, setRun] = useState(0); const [st, setSt] = useState('idle'); const [who, setWho] = useState(''); const at = useRef(Infinity); const wait = useRef(0);
  const stage = useRef(null); const first = useRef(null);
  useEffect(() => () => clearTimeout(wait.current), []);
  // เลื่อนมาถึงแล้วสุ่มให้ดูหนึ่งรอบ ไม่ต้องรอให้กด
  useEffect(() => { if (!auto || guest || calm()) return undefined; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); first.current?.(); } }, { threshold: 0.7 }); io.observe(stage.current); return () => io.disconnect(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const spin = (e) => {
    e?.preventDefault(); if (st === 'spin') return; const me = mine.trim(); const list = me && !POOL.includes(me) ? [me, ...POOL] : POOL; const ms = calm() ? 300 : 4200;
    setNames(list); setRun((x) => x + 1); setWho(list[Math.floor(Math.random() * list.length)]); at.current = Date.now() + ms; setSt('spin'); wait.current = setTimeout(() => setSt('done'), ms);
  }; first.current = () => st === 'idle' && spin();
  return (<div className="arena"><div className="bigscr storm" ref={stage}><Storm key={run} skin="rose" names={names} revealAt={at.current} now={Date.now} done={st === 'done'} />
    <div aria-live="polite">{st === 'done' ? <div className="won"><p>ผู้โชคดีคือ</p><b>{who}</b></div> : st === 'idle' && <p className="ask">ใครคือผู้โชคดี</p>}</div></div>
    <form className={`hand ${st === 'done' ? 'gold' : ''}`} onSubmit={spin}>{st === 'done' ? <><p>มือถือของ {who} สว่างเป็นสีทอง</p><b className="big">คุณคือผู้โชคดี</b></> : <><p>{guest ? 'ชื่อที่เช็กอินมารออยู่แล้ว กดสุ่มได้เลย' : 'ใส่ชื่อเพื่อนสักคน แล้วลุ้นบนจอ'}</p><input aria-label="ชื่อเพื่อนที่จะร่วมสุ่ม" value={mine} onChange={(e) => setMine(e.target.value)} maxLength={20} placeholder="ชื่อเพื่อน" autoComplete="off" disabled={st === 'spin'} /></>}
      <button className="c1" disabled={st === 'spin'}>{st === 'done' ? 'สุ่มคนต่อไป' : st === 'spin' ? 'มองจอใหญ่ไว้' : 'เริ่มสุ่ม'}</button><small>ตัวอย่าง ชื่อแขกเป็นชื่อสมมติ</small></form></div>);
}

// กระดานตัวอย่าง: แถวที่สองจะเต็มในสี่ครั้งเสมอ คนลองได้เห็นตอนบิงโกโดยไม่ต้องเล่นนาน
const BOARD = ['แหวน', 'ทะเล', 'กาแฟ', 'เค้ก', 'จูบแรก', 'ขันหมาก', 'เต้นรำ', 'ช่อดอกไม้', 'บ้านของเรา', 'ชนแก้ว', 'พ่อแม่', 'กุหลาบ', 'เดตแรก', 'ถ่ายรูป', 'ฮันนีมูน', 'ตลอดไป']; const CALLS = [6, 4, 7, 5];
function Bingo() {
  const [n, setN] = useState(0); const won = n === CALLS.length; const last = BOARD[CALLS[Math.min(n, CALLS.length - 1)]];
  return (<div className="arena"><div className={`bigscr call ${won ? 'boom' : ''}`} aria-live="polite">{won ? <div className="won"><p>คนแรกของงาน</p><b>บิงโก</b></div> : <><p>ใบที่ {n + 1}</p><b className="ask" key={last}>{last}</b></>}
    <ul aria-label="คำที่เรียกแล้ว">{CALLS.slice(0, Math.min(n + 1, CALLS.length)).map((c) => <li key={c}>{BOARD[c]}</li>)}</ul></div>
    <div className="hand bingo"><p>{won ? 'กระดานเต็มแถว กลายเป็นรูปคู่' : `จอเรียก “${last}” แตะช่องนั้นเลย`}</p>
      <div className={`grid ${won ? 'whole' : ''}`}>{BOARD.map((w, i) => { const hit = CALLS.indexOf(i) >= 0 && CALLS.indexOf(i) < n; return <button type="button" key={w} className={hit ? 'on' : i === CALLS[n] ? 'hint' : ''} aria-pressed={hit} disabled={won} style={{ '--x': i % 4, '--y': Math.floor(i / 4) }} onClick={() => i === CALLS[n] && setN(n + 1)}><span>{w}</span></button>; })}</div>
      {won ? <button type="button" className="redo" onClick={() => setN(0)}>เล่นอีกครั้ง</button> : <small>ตัวอย่าง ใช้รูปและคำของคุณเองได้</small>}</div></div>);
}

function Price({ until, price, deal, free, first, go, cta }) {
  const [n, setN] = useState(200); const [each, setEach] = useState(20); const pay = free ? 0 : deal?.price ?? price; const print = n * each; const left = print - pay;
  return (<section className="price" id="price"><div className="head"><h2>ทั้งงาน ใช้แค่ลิงก์เดียว</h2></div>
    <div className="ticket"><div className="cost"><h3>{free ? `ช่วงทดลอง ได้ครบทุกอย่าง${till(until)}` : 'จ่ายครั้งเดียว ได้ครบทุกอย่าง'}</h3>{free ? <p className="num"><del>{baht(price)} บาท</del><b className="zero">ฟรี</b></p> : <p className="num">{deal && <del>{baht(price)}</del>}<b>{baht(pay)}</b> บาทต่องาน</p>}{deal && <p className="deal">โค้ด <b>{deal.code}</b> ลด {baht(deal.discount)} บาท</p>}
    <p>{free ? <><b>สร้างลิงก์ตอนนี้ ใช้ฟรีจนครบ 1 ปีหลังวันงาน</b> {until ? `หลังวันที่ ${thaiDay(until)} ใบใหม่คิดราคาปกติ` : 'แม้หลังช่วงทดลองจะกลับมาคิดราคาปกติ'}{first && ' ขอแค่รีวิวสั้น ๆ ก่อนรับลิงก์'}</> : 'ไม่มีรายเดือน ไม่มีค่าเกมเพิ่ม ไม่คิดตามจำนวนแขก'}</p>
    <button type="button" className="go big" onClick={() => go()}>{cta}</button>{!free && <p className="refund"><a href="/refund">คืนเงินเต็มจำนวนใน 7 วัน</a> ถ้ายังไม่ได้สร้างลิงก์ให้แขก</p>}
    <details className="versus"><summary>ลองเทียบกับพิมพ์การ์ดกระดาษ</summary><label htmlFor="lp-n">พิมพ์ <b>{n}</b> ใบ</label><input id="lp-n" type="range" min="50" max="600" step="10" value={n} onChange={(e) => setN(Number(e.target.value))} /><label htmlFor="lp-e">ใบละ <b>{each}</b> บาท</label><input id="lp-e" type="range" min="5" max="80" value={each} onChange={(e) => setEach(Number(e.target.value))} />
      <p className="sum" aria-live="polite"><span>ค่าพิมพ์อย่างเดียว <b>{baht(print)}</b> บาท</span>{left > 0 && <strong>เหลือไปใช้ในงาน {baht(left)} บาท</strong>}</p><small>ราคาต่อใบเป็นค่าเริ่มต้นให้ลอง เลื่อนเป็นราคาที่ร้านเสนอคุณได้เลย</small></details></div>
    <div className="gets"><ul>{BEST.map((x) => <li key={x}>{x}</li>)}</ul><details><summary>ดูทั้งหมด {GETS.reduce((n, [, l]) => n + l.length, 0)} อย่างที่ได้</summary>{GETS.map(([h, list]) => <div key={h}><h3>{h}</h3><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</details></div></div>
    <ol><li><b>ทำการ์ดฟรี</b>ใส่ชื่อ รูป และรายละเอียดงาน</li>{free ? <><li><b>ดูแบบแขก</b>เปิดซองดูเหมือนแขก แล้วแก้จนพอใจ</li><li><b>ส่งลิงก์ให้แขก</b>กดสร้างลิงก์ แล้วส่งใน LINE ได้เลย ไม่ต้องจ่ายเงิน</li></> : <><li><b>สแกนจ่ายพร้อมเพย์</b>ส่งรูปสลิปในหน้าเดียวกัน</li><li><b>ส่งลิงก์ให้แขก</b>ยืนยันยอดแล้ว กดสร้างลิงก์เมื่อพร้อม ส่งใน LINE ได้เลย</li></>}</ol></section>);
}
