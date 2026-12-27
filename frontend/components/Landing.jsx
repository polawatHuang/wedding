'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { doll } from '../lib/doll-client.js';
import { NAME, lineUrl } from '../lib/site.js';
import { A, THEMES, art } from '../lib/themes.js';
import CardFrame from './CardFrame.jsx';
import { Storm } from './fx.jsx';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** คู่บ่าวสาว 3D จากแผ่นภาพ โหลดและเล่นเฉพาะตอนอยู่ในจอ มือถือจะได้ไม่ร้อน
    to = เลขภาพปลายทาง (เดินไปหาแล้วหยุด) ไม่ใส่ = เล่นไปกลับวนเรื่อย ๆ */
function Couple({ t, to, className, dolls }) {
  const ref = useRef(null); const goal = useRef(to); goal.current = to; const wear = useRef(null); const paint = useRef(null);
  useEffect(() => {
    const cv = ref.current; const c = cv.getContext('2d'); let im = null; let timer = 0; let i = 0; let dir = 1;
    const draw = paint.current = () => { if (wear.current && wear.current.D.draw(t.id, wear.current.o, i, cv)) return; if (im?.naturalWidth) c.clearRect(0, 0, t.w, t.h); if (im?.naturalWidth) c.drawImage(im, (i % t.cols) * t.w, Math.floor(i / t.cols) * t.h, t.w, t.h, 0, 0, t.w, t.h); };
    const tick = () => { if (document.hidden) return; if (goal.current !== undefined) { if (i === goal.current) return; i += Math.sign(goal.current - i); } else { if (i + dir < 0 || i + dir >= t.n) dir = -dir; i += dir; } draw(); };
    const ob = new IntersectionObserver(([e]) => {
      clearInterval(timer); if (!e.isIntersecting) return;
      const run = () => { if (calm()) { i = goal.current ?? (t.n === 12 ? 0 : t.n - 1); draw(); timer = setInterval(() => { if (goal.current !== undefined && i !== goal.current) { i = goal.current; draw(); } }, 300); return; } draw(); timer = setInterval(tick, 1000 / t.fps); };
      if (im) { if (im.naturalWidth) run(); return; } im = new Image(); im.onload = run; im.src = art(t.id, 'couple');
    }, { rootMargin: '200px' });
    ob.observe(cv); return () => { ob.disconnect(); clearInterval(timer); };
  }, [t]);
  // ลุคใหม่ขึ้นเมื่อภาพครบแล้วเท่านั้น ระหว่างรอยังเห็นลุคเดิม
  useEffect(() => {
    if (!dolls) return undefined; let on = true;
    doll().then(async (D) => { await D.load(t.id, dolls); if (on) { wear.current = { D, o: dolls }; paint.current?.(); } }).catch(() => {}); return () => { on = false; };
  }, [t, dolls]);
  return <canvas ref={ref} width={t.w} height={t.h} className={className} role="img" aria-label={`ตุ๊กตาคู่บ่าวสาว 3D ธีม${t.name}`} />;
}

export default function Landing({ price, free, contact, line, signin, qa }) {
  const [a, setA] = useState(''); const [b, setB] = useState(''); const [live, setLive] = useState(''); const [ready, setReady] = useState(false);
  const [show, setShow] = useState(null); const [back, setBack] = useState(false); const [member, setMember] = useState(false); const dlg = useRef(null); const phone = useRef(null);
  const [n1, n2] = [a.trim() || 'ภูมิ', b.trim() || 'มะลิ']; const both = Boolean(a.trim() && b.trim());
  useEffect(() => { try { setBack(Boolean(localStorage['wedding-draft'])); setMember(Boolean(localStorage['wedding-user'])); } catch { /* เบราว์เซอร์ปิดที่เก็บข้อมูล */ } }, []);
  const demo = (skin) => `/demo/${skin}?open&${new URLSearchParams({ a: n1, b: n2 })}`;
  // จอใหญ่เล่นในโทรศัพท์บนหน้าเลย จอเล็กเปิดเต็มจอเหมือนที่แขกจะเห็น
  const openCard = () => { if (matchMedia('(min-width:900px)').matches) { setReady(false); setLive(demo('rose')); } else see('rose'); };
  const see = (skin) => { setShow({ skin, url: demo(skin) }); dlg.current.showModal(); };
  const [dolls, setDolls] = useState(null);
  // มาจากลิงก์พาร์ตเนอร์: บอกส่วนลดตั้งแต่จอแรก
  const [deal, setDeal] = useState(null);
  useEffect(() => { const on = () => setDeal(window.Track?.deal ?? null); on(); addEventListener('ww-deal', on); return () => removeEventListener('ww-deal', on); }, []);
  // ไม่ระบุธีม = หน้าทำการ์ดให้เลือกธีมก่อน ชื่อที่ใส่ไว้ตามไปด้วย
  const go = useCallback((skin) => { try { localStorage['wedding-start'] = JSON.stringify({ a: a.trim(), b: b.trim(), skin, ...(dolls && { dolls }) }); } catch { /* ไปต่อได้ แค่ต้องใส่ชื่ออีกครั้ง */ } location.href = '/create'; }, [a, b, both, dolls]);
  // ผู้ช่วยมุมขวาล่างพามา ใช้ปุ่มเดียวกับหน้านี้ ชื่อและตุ๊กตาที่เลือกไว้จึงไม่หาย
  useEffect(() => { const on = (e) => { e.preventDefault(); if (e.detail === 'create') go(); else see(e.detail.slice(5)); }; addEventListener('ww-go', on); return () => removeEventListener('ww-go', on); });
  const rename = (f) => (e) => { f(e.target.value); setLive(''); };
  const cta = back ? 'ทำการ์ดต่อ' : 'ทำการ์ดฟรี';

  return (<div className="lp">
    <header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ"><a href="#themes">ธีม</a><a href="#edit">แก้การ์ด</a><a href="#games">เกมวันงาน</a><a href="#price">ราคา</a></nav>{signin && <a className="login" href="/create#line">{member ? 'การ์ดของฉัน' : 'เข้าด้วย LINE'}</a>}<button type="button" className="go" onClick={() => go()}>{cta}</button></header>
    <main>
      <section className="hero">
        <i className="vine l" aria-hidden="true" /><i className="vine r" aria-hidden="true" />
        <div className="say">{free && <p className="beta">ช่วงทดลอง ฟรีทุกอย่าง</p>}<h1><span>การ์ดแต่งงานออนไลน์</span> <span>ที่แขกเปิดแล้วอยากเปิดอีก</span></h1><p>การ์ดเชิญงานแต่งแบบ 3D ใส่ชื่อสองคน แล้วดูซองของคุณคลี่ออกเป็นสวนทั้งใบ</p>
          <form onSubmit={(e) => { e.preventDefault(); document.activeElement?.blur(); openCard(); }}><div className="duo wear"><label htmlFor="lp-a">ชื่อคุณ</label><input id="lp-a" value={a} onChange={rename(setA)} maxLength={40} placeholder="ภูมิ" autoComplete="off" /><b className="amp" aria-hidden="true">&amp;</b><label htmlFor="lp-b">ชื่อแฟน</label><input id="lp-b" value={b} onChange={rename(setB)} maxLength={40} placeholder="มะลิ" autoComplete="off" /></div>
            <button className="go big">เปิดซองดูการ์ดของเรา</button></form>
          <p className="small">{free ? `ได้ทั้งการ์ดและ 3 เกมวันงาน ไม่ต้องจ่ายเงิน จากปกติ ${baht(price)} บาท` : `${baht(deal?.price ?? price)} บาท ได้ทั้งการ์ดและ 3 เกมวันงาน ลองทำฟรีก่อนจ่าย`}</p>
          {signin && <p className="small again">{member ? <a href="/create#line">เปิดการ์ดของฉัน</a> : <>เคยทำการ์ดไว้แล้ว <a href="/create#line">เข้าด้วย LINE</a></>}</p>}
          {deal && !free && <p className="deal" role="status">โค้ด <b>{deal.code}</b> ลด {deal.discount.toLocaleString('en-US')} บาท ใส่ให้แล้วตอนจ่าย</p>}</div>
        <div className="stage"><div className="holder"><div className={live && ready ? 'phone on' : 'phone'} ref={phone}>
          <button type="button" className="cover" onClick={openCard} aria-label={`เปิดซองการ์ดของ ${n1} และ ${n2}`}><img src={`${A}envelope.webp`} width="1080" height="2340" alt="" fetchPriority="high" /><span className="flap"><em>{n1} &amp; {n2}</em><small>ขอเชิญร่วมงานแต่งงานของเรา</small></span><i className="seal" /><span className="tap">{live ? 'กำลังเปิดซอง' : 'แตะตราครั่ง'}</span></button>
          {live && <CardFrame key={live} src={live} title="ตัวอย่างการ์ดของคุณ" onLoad={() => setReady(true)} />}
        </div>
          {live && ready && <button type="button" className="go float" onClick={() => go()}>{both ? 'แก้การ์ดใบนี้ต่อ' : 'ทำการ์ดของฉัน'}</button>}</div></div>
      </section>

      <section className="themes" id="themes"><div className="head"><h2>หกธีม หกโลก ไม่มีฉากไหนซ้ำกัน</h2><p>แต่ละธีมมีวิธีเปิด นาฬิกานับถอยหลัง และลูกเล่นตอบรับเป็นของตัวเอง เปลี่ยนธีมทีหลังได้ ข้อความกับรูปไม่หาย</p></div>
        {[0, 3].map((k) => <div className="worlds" key={k}>{THEMES.slice(k, k + 3).map((t) => (<article key={t.id} className={`t-${t.id}`}><img src={art(t.id, 'palms')} alt="" loading="lazy" /><Couple t={t} className="pair" />
          <div><h3><a href={`/themes/${t.id}`}>ธีม{t.name}</a></h3><p>{t.line}</p><button type="button" onClick={() => see(t.id)}>{t.open}</button></div></article>))}</div>)}
      </section>

      <Editor n1={n1} n2={n2} setA={rename(setA)} setB={rename(setB)} a={a} b={b} go={go} dolls={dolls} setDolls={setDolls} />
      <Game n1={n1} n2={n2} free={free} pay={deal?.price ?? price} go={go} cta={cta} />
      <Trip n1={n1} n2={n2} />
      <Price price={price} deal={free ? null : deal} free={free} go={go} cta={cta} />

      <section className="faq" id="faq"><h2>ก่อนตัดสินใจ</h2><div>{qa.map(([q, x]) => <details key={q}><summary>{q}</summary><p>{x}</p></details>)}</div></section>
      <section className="end"><i className="moonlit" aria-hidden="true" />{[n1, n2].map((n, i) => <span key={i} className={`lamp l${i}`} aria-hidden="true"><img src={`${A}night/lantern.webp`} alt="" loading="lazy" /><em>{n}</em></span>)}
        <h2>การ์ดของ {n1} กับ {n2} รออยู่ในซอง</h2><p>เริ่มฟรี เก็บงานไว้แก้ต่อวันหลังได้</p><button type="button" className="go big" onClick={() => go()}>{cta}</button></section>
    </main>
    <footer><p className="brand"><img src="/brand/header-white.svg" width="165" height="52" alt={NAME} loading="lazy" />การ์ดแต่งงานออนไลน์</p><nav aria-label="ธีมการ์ดแต่งงาน">{THEMES.slice(0, 6).map((t) => <a key={t.id} href={`/themes/${t.id}`}>ธีม{t.name}</a>)}</nav><nav aria-label="ท้ายหน้า"><a href="#faq">คำถามที่พบบ่อย</a><a href="/terms">ข้อตกลง</a><a href="/refund">เงื่อนไขคืนเงิน</a><a href="/privacy">ข้อมูลส่วนตัว</a></nav>{line ? <p><a href={lineUrl(line)} target="_blank" rel="noopener">ทัก LINE {line}</a></p> : contact && <p>ติดต่อ {contact}</p>}</footer>
    <dialog ref={dlg} className="full" onClose={() => setShow(null)} aria-label="ตัวอย่างการ์ด">{show && <><div className="view"><CardFrame src={show.url} title="ตัวอย่างการ์ด" /></div><div className="bar"><button type="button" className="shut" onClick={() => dlg.current.close()}>ปิด</button><button type="button" className="go" onClick={() => go(show.skin)}>ใช้ธีมนี้ ทำฟรี</button></div></>}</dialog>
  </div>);
}

const SKINS = [['rose', 'กุหลาบ', '#d98b84'], ['lavender', 'ลาเวนเดอร์', '#a88bd0'], ['blue', 'ฟ้าคราม', '#7ba6d1'], ['sage', 'ใบเสจ', '#a9ab84']];
const FONTS = [['script', 'ลายมือ'], ['classic', 'คลาสสิก'], ['modern', 'โมเดิร์น']];
const HAIRS = [['bun', 'มวยต่ำ'], ['long', 'ผมยาว'], ['pony', 'หางม้า'], ['bob', 'บ๊อบ']];
const TONES = [['#f1c9b2', 'ขาวเหลือง'], ['#dfab88', 'น้ำผึ้งอ่อน'], ['#c58a63', 'น้ำผึ้ง'], ['#9a6544', 'แทน']];
const SUITS = [['#2e292a', 'ดำ'], ['#24365f', 'กรมท่า'], ['#8b8e97', 'เทา'], ['#e9dfcd', 'ครีม']];
function Editor({ n1, n2, setA, setB, a, b, go, dolls, setDolls }) {
  const wear = (who, k, v) => setDolls((o) => ({ ...o, [who]: { ...o?.[who], [k]: v } })); const f = { hair: 'bun', skin: TONES[0][0], ...dolls?.f }; const suit = dolls?.g?.cloth ?? SUITS[0][0];
  const dots = (name, list, now, put) => <fieldset className="dots"><legend>{name}</legend>{list.map(([c, n]) => <button type="button" key={c} aria-label={n} title={n} aria-pressed={now === c} onClick={() => put(c)}><i style={{ background: c }} /></button>)}</fieldset>;
  const [skin, setSkin] = useState('rose'); const [font, setFont] = useState('script'); const [next, setNext] = useState(null); const box = useRef(null); const busy = useRef(false);
  // สีใหม่แผ่จากปุ่มที่แตะ แบบเดียวกับหน้าทำการ์ดจริง รอรูปครบก่อนจึงไม่สะดุด
  const paint = async (id, e) => {
    if (busy.current || id === skin) return; busy.current = true; const q = e.currentTarget.getBoundingClientRect(); const r = box.current.getBoundingClientRect();
    await Promise.all(['palms', 'frame-bottom'].map((n) => { const im = new Image(); im.src = art(id, n); return im.decode().catch(() => {}); }));
    if (calm()) { setSkin(id); busy.current = false; return; }
    setNext({ id, x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top }); setTimeout(() => { setSkin(id); setNext(null); busy.current = false; }, 900);
  };
  const Scene = (id, s, k) => <div className={`scene ${k}`} style={s} aria-hidden="true"><img src={art(id, 'palms')} alt="" loading="lazy" /><img className="fr" src={art(id, 'frame-bottom')} alt="" loading="lazy" /></div>;
  return (<section className="edit" id="edit"><div className="say"><h2>แตะตรงไหน แก้ตรงนั้น</h2><p>ลองเลย แตะชื่อบนการ์ดแล้วพิมพ์ เปลี่ยนสีทั้งสวน แล้วแต่งตุ๊กตาให้เหมือนคุณสองคน</p>
    <fieldset><legend>ชุดสี</legend>{SKINS.map(([id, n, c]) => <button type="button" key={id} aria-pressed={(next?.id ?? skin) === id} onClick={(e) => paint(id, e)}><i style={{ background: c }} />{n}</button>)}</fieldset>
    <fieldset><legend>ตัวอักษร</legend>{FONTS.map(([id, n]) => <button type="button" key={id} aria-pressed={font === id} onClick={() => setFont(id)} className={`f-${id}`}>{n}</button>)}</fieldset>
    <fieldset className="wear"><legend>ทรงผมเจ้าสาว</legend>{HAIRS.map(([id, n]) => <button type="button" key={id} aria-pressed={f.hair === id} onClick={() => wear('f', 'hair', id)}>{n}</button>)}</fieldset>
    <div className="duo wear">{dots('สีผิวเจ้าสาว', TONES, f.skin, (v) => wear('f', 'skin', v))}{dots('สีสูทเจ้าบ่าว', SUITS, suit, (v) => wear('g', 'cloth', v))}</div>
    <p>ในหน้าทำการ์ดจริง คุณแต่งผมและชุดได้ทั้งคู่ เปลี่ยนรูป วันเวลา แผนที่ กำหนดการ สีชุดแขก และสลับลำดับส่วนได้ด้วย กดย้อนกลับได้ทุกขั้น</p>
    <button type="button" className="go big" onClick={() => go(skin)}>แก้การ์ดจริงต่อ</button></div>
    <div className={`ecard f-${font} s-${next?.id ?? skin}`} ref={box}>{Scene(skin, undefined, 'now')}{next && Scene(next.id, { '--x': `${next.x}px`, '--y': `${next.y}px` }, 'new')}
      <div className="txt"><input aria-label="ชื่อบนการ์ด คนแรก" value={a} placeholder={n1} onChange={setA} maxLength={40} autoComplete="off" /><b>&amp;</b><input aria-label="ชื่อบนการ์ด คนที่สอง" value={b} placeholder={n2} onChange={setB} maxLength={40} autoComplete="off" /><p>ขอเรียนเชิญร่วมงาน<br />ฉลองมงคลสมรส</p></div>
      <Couple t={THEMES[0]} to={THEMES[0].n - 1} className="pair" dolls={dolls} /></div></section>);
}

const baht = (n) => n.toLocaleString('en-US');
const PLAY = [
  ['quiz', 'เกมคำถาม', 'รู้จักบ่าวสาวแค่ไหน', 'ทีมบ่าวแข่งทีมสาว ตั้งคำถามเรื่องของคุณเองได้ถึง 20 ข้อ ยิ่งแขกตอบ ทั้งคู่ยิ่งเดินเข้าใกล้กันบนจอ'],
  ['draw', 'สุ่มชื่อแขก', 'ใครได้ของรางวัล', 'รวมชื่อแขกที่เข้าห้องและคนที่ตอบรับในการ์ดให้เอง ไม่ต้องเขียนฉลาก มือถือของคนที่ได้สว่างเป็นสีทอง'],
  ['bingo', 'บิงโก', 'กระดานรูปคู่ของคุณ', 'ใส่คำที่เป็นเรื่องของคุณสองคน กระดานของแขกแต่ละคนสลับช่องกัน ใครบิงโก กระดานกลายเป็นรูปคู่'],
];
function Game({ n1, n2, free, pay, go, cta }) {
  const [on, setOn] = useState('quiz'); const now = PLAY.find(([id]) => id === on); const Demo = { quiz: Quiz, draw: Draw, bingo: Bingo }[on]; const box = useRef(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('playing', e.isIntersecting), { rootMargin: '-45% 0px' }); io.observe(box.current); return () => io.disconnect(); }, []);
  return (<section className="party" id="games" ref={box}><div className="head"><h2>เกมงานแต่ง 3 เกม อยู่ในการ์ดใบเดียวกัน</h2><p>จอในงานกลายเป็นเวที แขกเล่นด้วยมือถือตัวเอง ลองได้เลยตรงนี้</p></div>
    <div className="pick" role="group" aria-label="เลือกเกมที่จะลอง">{PLAY.map(([id, n, sub]) => <button type="button" key={id} aria-pressed={on === id} onClick={() => setOn(id)}><b>{n}</b><span>{sub}</span></button>)}</div>
    <Demo n1={n1} n2={n2} /><p className="how">{now[3]}</p>
    <div className="allin"><p><b>{free ? 'ช่วงทดลอง เล่นครบทั้งสามเกมฟรี' : `ทั้งสามเกมรวมใน ${baht(pay)} บาทแล้ว`}</b>ไม่มีค่าเกมเพิ่ม เล่นซ้ำกี่รอบก็ได้ และไม่คิดเงินตามจำนวนคนเล่น</p><button type="button" className="go big" onClick={() => go()}>{cta}</button></div></section>);
}

function Quiz({ n1, n2 }) {
  const [pick, setPick] = useState(-1); const votes = [58, 41]; const v = votes.map((x, i) => x + (pick === i ? 1 : 0)); const [near, setNear] = useState(0);
  return (<div className="arena"><div className="bigscr"><p className="ask">ใครเป็นคนบอกรักก่อน</p><Couple t={THEMES[0]} to={near} className="pair" />
    <div className="votes" aria-live="polite">{[n1, n2].map((n, i) => <div key={i} className={`c${i}`}><i style={{ transform: `scaleX(${pick < 0 ? 0 : v[i] / 100})` }} /><span>{n}</span><b>{pick < 0 ? '' : `${v[i]} คน`}</b></div>)}</div></div>
    <div className="hand"><p>{pick < 0 ? 'คุณเป็นแขก กดตอบเลย' : 'ทุกคำตอบพาทั้งคู่เข้าใกล้กัน'}</p>{[n1, n2].map((n, i) => <button type="button" key={i} className={`c${i}`} disabled={pick >= 0} onClick={() => { setPick(i); setNear(THEMES[0].n - 1); }}>{n}</button>)}{pick >= 0 && <button type="button" className="redo" onClick={() => { setPick(-1); setNear(0); }}>เล่นอีกครั้ง</button>}<small>ตัวอย่าง จำนวนคนเป็นตัวเลขสมมติ</small></div></div>);
}

const GUESTS = ['คุณป้าสมศรี', 'แก๊งมัธยม', 'พี่ต้นและครอบครัว', 'อาจารย์วิภา'];
const POOL = ['ป้าสมศรี', 'พี่ต้น', 'น้องแนน', 'อาจารย์วิภา', 'ลุงชัย', 'มิ้นท์', 'โอ๊ต', 'น้าอ้อย', 'เจน', 'บอส', 'ฝน', 'พี่แจ็ค'];
function Draw() {
  const [mine, setMine] = useState(''); const [names, setNames] = useState(POOL); const [run, setRun] = useState(0); const [st, setSt] = useState('idle'); const [who, setWho] = useState(''); const at = useRef(Infinity); const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const spin = (e) => {
    e.preventDefault(); const me = mine.trim(); const list = me && !POOL.includes(me) ? [me, ...POOL] : POOL; const ms = calm() ? 300 : 4200;
    setNames(list); setRun((x) => x + 1); setWho(list[Math.floor(Math.random() * list.length)]); at.current = Date.now() + ms; setSt('spin'); wait.current = setTimeout(() => setSt('done'), ms);
  };
  return (<div className="arena"><div className="bigscr storm"><Storm key={run} skin="rose" names={names} revealAt={at.current} now={Date.now} done={st === 'done'} />
    <div aria-live="polite">{st === 'done' ? <div className="won"><p>ผู้โชคดีคือ</p><b>{who}</b></div> : st === 'idle' && <p className="ask">ใครคือผู้โชคดี</p>}</div></div>
    <form className={`hand ${st === 'done' ? 'gold' : ''}`} onSubmit={spin}>{st === 'done' ? <><p>มือถือของ {who} สว่างเป็นสีทอง</p><b className="big">คุณคือผู้โชคดี</b></> : <><p>ใส่ชื่อเพื่อนสักคน แล้วลุ้นบนจอ</p><input aria-label="ชื่อเพื่อนที่จะร่วมสุ่ม" value={mine} onChange={(e) => setMine(e.target.value)} maxLength={20} placeholder="ชื่อเพื่อน" autoComplete="off" disabled={st === 'spin'} /></>}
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

function Trip({ n1, n2 }) {
  const [g, setG] = useState(0); useEffect(() => { if (calm()) return undefined; const t = setInterval(() => setG((x) => (x + 1) % GUESTS.length), 2600); return () => clearInterval(t); }, []);
  return (<section className="trip"><h2>ลิงก์เดียว ดูแลแขกให้ตั้งแต่เชิญจนหลังงาน</h2><div>
    <article className="chat"><div className="bubble"><img src="/studio/og/rose.jpg" width="1200" height="630" alt="ภาพพรีวิวการ์ดในแชต" loading="lazy" /><b>{n1} &amp; {n2} ขอเชิญร่วมงานแต่งงาน</b><span>แตะเพื่อเปิดการ์ดเชิญ</span></div><h3>ส่งใน LINE แล้วขึ้นชื่อคู่ของคุณ</h3><p>แขกรู้ทันทีว่าเป็นการ์ดของใคร ไม่ใช่ลิงก์แปลกหน้า</p></article>
    <article className="named"><div><img src={`${A}envelope.webp`} width="1080" height="2340" alt="" loading="lazy" /><p>เรียน<b key={g}>{GUESTS[g]}</b></p></div><h3>จ่าหน้าซองให้แขกทีละคน</h3><p>ใส่ชื่อแล้วคัดลอกลิงก์ แขกทุกคนได้ซองของตัวเอง</p></article>
    <article className="rsvp"><div><p><b>แก๊งมัธยม</b> มา 4 คน</p><q>เตรียมทิชชู่ไปแล้วสองห่อ</q><p><b>คุณป้าสมศรี</b> มา 2 คน</p><q>ขอให้รักกันนาน ๆ นะลูก</q><strong>รวมมา 6 คน</strong></div><h3>รู้จำนวนแขกโดยไม่ต้องไล่ถาม</h3><p>แขกตอบรับในการ์ด ระบบนับคนให้ คำอวยพรเก็บไว้อ่าน (ตัวอย่าง)</p></article>
    <article className="gift"><div><img src={`${A}gift-back.webp`} alt="" loading="lazy" /><img src={`${A}gift-front.webp`} alt="ซองของขวัญ 3D" loading="lazy" /></div><h3>แผนที่ กำหนดการ และซองของขวัญ</h3><p>กดนำทางได้ ดูสีชุดได้ คนมาไม่ได้ส่งของขวัญผ่านคิวอาร์ของคุณ เปิดดูการ์ดได้ถึง 1 ปีหลังงาน</p></article>
  </div></section>);
}

const GETS = [
  ['การ์ดเชิญ 3D', ['ครบ 6 ธีม เปลี่ยนธีมได้ ข้อความไม่หาย', 'แก้ได้ทุกจุด ทั้งก่อนและหลังส่งแขก', 'ตุ๊กตาแต่งผม สีผิว และชุดให้เหมือนคุณ', 'รูปของคุณเอง ไทยและอังกฤษในใบเดียว']],
  ['ระบบดูแลแขก', ['ลิงก์ชื่อของคุณ และชื่อแขกบนซอง', 'ตอบรับในการ์ด นับจำนวนคนให้', 'แผนที่ กำหนดการ สีชุด คิวอาร์ของขวัญ', 'เปิดดูได้ถึง 1 ปีหลังวันงาน']],
  ['เกมวันงาน 3 เกม', ['เกมคำถาม ทีมบ่าวแข่งทีมสาว', 'สุ่มชื่อแขกแจกของรางวัล', 'บิงโกรูปคู่ของคุณ']],
];
function Price({ price, deal, free, go, cta }) {
  const [n, setN] = useState(200); const pay = deal?.price ?? price; const per = pay / n;
  return (<section className="price" id="price"><div className="ticket"><div className="cost"><h2>{free ? 'ช่วงทดลอง ใช้ฟรีตั้งแต่การ์ดจนถึงเกมวันงาน' : 'จ่ายครั้งเดียว ได้ตั้งแต่การ์ดจนถึงเกมวันงาน'}</h2>{free ? <p className="num"><s>{baht(price)} บาท</s><b className="zero">ฟรี</b></p> : <p className="num">{deal && <s>{price.toLocaleString('en-US')}</s>}<b>{pay.toLocaleString('en-US')}</b> บาทต่องาน</p>}{deal && <p className="deal">โค้ด <b>{deal.code}</b> ลด {deal.discount.toLocaleString('en-US')} บาท</p>}<p>{free ? 'สร้างลิงก์ส่งแขกได้เลย ไม่ต้องจ่ายเงิน การ์ดที่สร้างลิงก์ช่วงนี้ใช้ต่อได้ฟรีจนครบอายุ' : 'ไม่มีรายเดือน ไม่มีค่าเกมเพิ่ม ไม่คิดตามจำนวนแขก'}</p>
    {!free && <><label htmlFor="lp-n">เชิญแขก <b>{n}</b> คน ตกคนละ <b>{per < 10 ? per.toFixed(2).replace(/\.?0+$/, '') : Math.round(per)}</b> บาท</label><input id="lp-n" type="range" min="50" max="600" step="10" value={n} onChange={(e) => setN(Number(e.target.value))} /></>}
    <button type="button" className="go big" onClick={() => go()}>{cta}</button>{!free && <p className="small">ยังไม่ต้องจ่ายตอนนี้ ทำจนพอใจก่อน</p>}{!free && <p className="refund"><a href="/refund">คืนเงินเต็มจำนวนใน 7 วัน</a> ถ้ายังไม่ได้สร้างลิงก์ให้แขก</p>}</div>
    <div className="gets">{GETS.map(([h, list]) => <div key={h}><h3>{h}</h3><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div></div>
    <ol><li><b>ทำการ์ดฟรี</b>ใส่ชื่อ รูป และรายละเอียดงาน</li>{free ? <><li><b>ดูแบบแขก</b>เปิดซองดูเหมือนแขก แล้วแก้จนพอใจ</li><li><b>ส่งลิงก์ให้แขก</b>กดสร้างลิงก์ แล้วส่งใน LINE ได้เลย ไม่ต้องจ่ายเงิน</li></> : <><li><b>สแกนจ่ายพร้อมเพย์</b>ส่งรูปสลิปในหน้าเดียวกัน</li><li><b>ส่งลิงก์ให้แขก</b>ยืนยันยอดแล้ว กดสร้างลิงก์เมื่อพร้อม ส่งใน LINE ได้เลย</li></>}</ol></section>);
}
