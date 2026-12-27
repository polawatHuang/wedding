'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { doll } from '../lib/doll-client.js';
import { lineUrl } from '../lib/site.js';

const NAME = 'JQ Wedding สมุทรปราการ';

const A = '/studio/assets/';
const art = (skin, n) => `${A}${skin === 'rose' ? '' : `${skin}/`}${n}.webp`;
const THEMES = [
  { id: 'rose', name: 'สวนกุหลาบ', open: 'แตะตราครั่งให้ซองคลี่', line: 'กุหลาบกระดาษในสวนปาล์ม นาฬิกาพกเปิดฝานับถอยหลัง แล้วชนแก้วกันตอนตอบรับ', n: 51, cols: 8, w: 400, h: 480, fps: 10 },
  { id: 'lotus', name: 'บัวหลวงยามเช้า', open: 'แตะดอกบัวให้บาน', line: 'บ่าวสาวชุดไทยที่ศาลาริมน้ำ ดอกบัวบานขึ้นทุกวันจนถึงวันงาน แขกรินน้ำสังข์อวยพร', n: 40, cols: 8, w: 400, h: 480, fps: 10 },
  { id: 'night', name: 'คืนดาวเต็มฟ้า', open: 'ลากต่อดาวเป็นรูปหัวใจ', line: 'นั่งแกว่งขาบนพระจันทร์เหนือทะเลเมฆ แขกปล่อยโคมชื่อตัวเองขึ้นไปเป็นดาว', n: 12, cols: 6, w: 560, h: 560, fps: 7 },
  { id: 'sky', name: 'ประตูสู่ฟ้า', open: 'แกะโบว์เปิดประตู', line: 'การ์ดขาวปั๊มนูนผูกโบว์ เปิดออกเป็นท้องฟ้า แขกปัดเมฆหาดวงอาทิตย์ แล้วให้นกพิราบคาบคำตอบไปส่ง', n: 51, cols: 8, w: 400, h: 480, fps: 10 },
  { id: 'villa', name: 'วิลล่าหลังม่าน', open: 'เปิดบานผ้าดูหลังม่าน', line: 'ม่านรวบขึ้นเห็นวิลล่ากลางสวน วิสทีเรียบานเพิ่มทุกวัน หงส์คู่ว่ายมาต่อคอเป็นรูปหัวใจ', n: 12, cols: 6, w: 520, h: 520, fps: 8 },
  { id: 'palace', name: 'วังทองยามเย็น', open: 'บินผ่านซุ้มทองเข้าไป', line: 'กล้องลอดซุ้มทองไปหยุดริมทะเลสาบตอนตะวันตก แขกจุดเทียนบนโคมระย้า แล้วยิงพลุรูปหัวใจ', n: 12, cols: 6, w: 520, h: 520, fps: 7 },
];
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
  const go = useCallback((skin) => { try { if (both) localStorage['wedding-start'] = JSON.stringify({ a: a.trim(), b: b.trim(), skin, ...(dolls && { dolls }) }); } catch { /* ไปต่อได้ แค่ต้องใส่ชื่ออีกครั้ง */ } location.href = '/create'; }, [a, b, both, dolls]);
  // ผู้ช่วยมุมขวาล่างพามา ใช้ปุ่มเดียวกับหน้านี้ ชื่อและตุ๊กตาที่เลือกไว้จึงไม่หาย
  useEffect(() => { const on = (e) => { e.preventDefault(); if (e.detail === 'create') go('rose'); else see(e.detail.slice(5)); }; addEventListener('ww-go', on); return () => removeEventListener('ww-go', on); });
  const rename = (f) => (e) => { f(e.target.value); setLive(''); };
  const cta = back ? 'ทำการ์ดต่อ' : 'ทำการ์ดฟรี';

  return (<div className="lp">
    <header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ"><a href="#themes">ธีม</a><a href="#edit">แก้การ์ด</a><a href="#games">เกมวันงาน</a><a href="#price">ราคา</a></nav>{signin && <a className="login" href="/create#line">{member ? 'การ์ดของฉัน' : 'เข้าด้วย LINE'}</a>}<button type="button" className="go" onClick={() => go('rose')}>{cta}</button></header>
    <main>
      <section className="hero">
        <i className="vine l" aria-hidden="true" /><i className="vine r" aria-hidden="true" />
        <div className="say"><h1><span>การ์ดแต่งงานออนไลน์</span> <span>ที่แขกเปิดแล้วอยากเปิดอีก</span></h1><p>ใส่ชื่อสองคน แล้วดูซองของคุณคลี่ออกเป็นสวน 3D ทั้งใบ</p>
          <form onSubmit={(e) => { e.preventDefault(); document.activeElement?.blur(); openCard(); }}><div className="duo wear"><label htmlFor="lp-a">ชื่อคุณ</label><input id="lp-a" value={a} onChange={rename(setA)} maxLength={40} placeholder="ภูมิ" autoComplete="off" /><b className="amp" aria-hidden="true">&amp;</b><label htmlFor="lp-b">ชื่อแฟน</label><input id="lp-b" value={b} onChange={rename(setB)} maxLength={40} placeholder="มะลิ" autoComplete="off" /></div>
            <button className="go big">เปิดซองดูการ์ดของเรา</button></form>
          <p className="small">ลองและแก้ได้ฟรี ไม่ต้องสมัคร จ่าย {(deal?.price ?? price).toLocaleString('en-US')} บาทเมื่อพร้อมส่งให้แขก</p>
          {signin && <p className="small again">{member ? <a href="/create#line">เปิดการ์ดของฉัน</a> : <>เคยทำการ์ดไว้แล้ว <a href="/create#line">เข้าด้วย LINE</a></>}</p>}
          {deal && !free && <p className="deal" role="status">โค้ด <b>{deal.code}</b> ลด {deal.discount.toLocaleString('en-US')} บาท ใส่ให้แล้วตอนจ่าย</p>}</div>
        <div className="stage"><div className={live && ready ? 'phone on' : 'phone'} ref={phone}>
          <button type="button" className="cover" onClick={openCard} aria-label={`เปิดซองการ์ดของ ${n1} และ ${n2}`}><img src={`${A}envelope.webp`} width="1080" height="2340" alt="" fetchPriority="high" /><span className="flap"><em>{n1} &amp; {n2}</em><small>ขอเชิญร่วมงานแต่งงานของเรา</small></span><i className="seal" /><span className="tap">{live ? 'กำลังเปิดซอง' : 'แตะตราครั่ง'}</span></button>
          {live && <iframe key={live} src={live} title="ตัวอย่างการ์ดของคุณ" onLoad={() => setReady(true)} allow="autoplay" />}
        </div>
          {live && ready && <button type="button" className="go float" onClick={() => go('rose')}>{both ? 'แก้การ์ดใบนี้ต่อ' : 'ทำการ์ดของฉัน'}</button>}</div>
      </section>

      <section className="themes" id="themes"><div className="head"><h2>หกธีม หกโลก ไม่มีฉากไหนซ้ำกัน</h2><p>แต่ละธีมมีวิธีเปิด นาฬิกานับถอยหลัง และลูกเล่นตอบรับเป็นของตัวเอง เปลี่ยนธีมทีหลังได้ ข้อความกับรูปไม่หาย</p></div>
        {[0, 3].map((k) => <div className="worlds" key={k}>{THEMES.slice(k, k + 3).map((t) => (<article key={t.id} className={`t-${t.id}`}><img src={art(t.id, 'palms')} alt="" loading="lazy" /><Couple t={t} className="pair" />
          <div><h3>{t.name}</h3><p>{t.line}</p><button type="button" onClick={() => see(t.id)}>{t.open}</button></div></article>))}</div>)}
      </section>

      <Editor n1={n1} n2={n2} setA={rename(setA)} setB={rename(setB)} a={a} b={b} go={go} dolls={dolls} setDolls={setDolls} />
      <Game n1={n1} n2={n2} />
      <Trip n1={n1} n2={n2} />
      <Price price={price} deal={free ? null : deal} free={free} go={go} cta={cta} />

      <section className="faq" id="faq"><h2>ก่อนตัดสินใจ</h2><div>{qa.map(([q, x]) => <details key={q}><summary>{q}</summary><p>{x}</p></details>)}</div></section>
      <section className="end"><i className="moonlit" aria-hidden="true" />{[n1, n2].map((n, i) => <span key={i} className={`lamp l${i}`} aria-hidden="true"><img src={`${A}night/lantern.webp`} alt="" loading="lazy" /><em>{n}</em></span>)}
        <h2>การ์ดของ {n1} กับ {n2} รออยู่ในซอง</h2><p>เริ่มฟรี เก็บงานไว้แก้ต่อวันหลังได้</p><button type="button" className="go big" onClick={() => go('rose')}>{cta}</button></section>
    </main>
    <footer><p className="brand"><img src="/brand/header-white.svg" width="165" height="52" alt={NAME} loading="lazy" />การ์ดแต่งงานออนไลน์</p><nav aria-label="ท้ายหน้า"><a href="#faq">คำถามที่พบบ่อย</a><a href="/terms">ข้อตกลง</a><a href="/refund">เงื่อนไขคืนเงิน</a><a href="/privacy">ข้อมูลส่วนตัว</a></nav>{line ? <p><a href={lineUrl(line)} target="_blank" rel="noopener">ทัก LINE {line}</a></p> : contact && <p>ติดต่อ {contact}</p>}</footer>
    <dialog ref={dlg} className="full" onClose={() => setShow(null)} aria-label="ตัวอย่างการ์ด">{show && <><iframe src={show.url} title="ตัวอย่างการ์ด" allow="autoplay" /><div className="bar"><button type="button" className="shut" onClick={() => dlg.current.close()}>ปิด</button><button type="button" className="go" onClick={() => go(show.skin)}>ใช้ธีมนี้ ทำฟรี</button></div></>}</dialog>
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

function Game({ n1, n2 }) {
  const [pick, setPick] = useState(-1); const votes = [58, 41]; const v = votes.map((x, i) => x + (pick === i ? 1 : 0)); const [near, setNear] = useState(0);
  return (<section className="party" id="games"><div className="head"><h2>วันงาน การ์ดใบเดิมกลายเป็นห้องเกม</h2><p>แขกเปิดลิงก์เดิม มือถือกลายเป็นปุ่มตอบ จอในงานกลายเป็นเวที คุณคุมเกมจากมือถือเครื่องเดียว</p></div>
    <div className="arena"><div className="bigscr"><p className="ask">ใครเป็นคนบอกรักก่อน</p><Couple t={THEMES[0]} to={near} className="pair" />
      <div className="votes" aria-live="polite">{[n1, n2].map((n, i) => <div key={i} className={`c${i}`}><i style={{ transform: `scaleX(${pick < 0 ? 0 : v[i] / 100})` }} /><span>{n}</span><b>{pick < 0 ? '' : `${v[i]} คน`}</b></div>)}</div></div>
      <div className="hand"><p>{pick < 0 ? 'คุณเป็นแขก กดตอบเลย' : 'ทุกคำตอบพาทั้งคู่เข้าใกล้กัน'}</p>{[n1, n2].map((n, i) => <button type="button" key={i} className={`c${i}`} disabled={pick >= 0} onClick={() => { setPick(i); setNear(THEMES[0].n - 1); }}>{n}</button>)}{pick >= 0 && <button type="button" className="redo" onClick={() => { setPick(-1); setNear(0); }}>เล่นอีกครั้ง</button>}<small>ตัวอย่าง จำนวนคนเป็นตัวเลขสมมติ</small></div></div>
    <ul><li><h3>ตอบคำถาม</h3><p>ทีมบ่าวแข่งทีมสาว ใครรู้จักบ่าวสาวดีกว่ากัน ข้อสุดท้ายทั้งคู่จูบกันบนจอ</p></li><li><h3>สุ่มผู้โชคดี</h3><p>ชื่อแขกหมุนเป็นพายุกลีบกุหลาบ มือถือของคนที่ได้สว่างเป็นสีทอง</p></li><li><h3>บิงโกรูปคู่</h3><p>แต่ละช่องคือรูปและเรื่องของคุณสองคน กระดานของแขกไม่ซ้ำกัน</p></li></ul></section>);
}

const GUESTS = ['คุณป้าสมศรี', 'แก๊งมัธยม', 'พี่ต้นและครอบครัว', 'อาจารย์วิภา'];
function Trip({ n1, n2 }) {
  const [g, setG] = useState(0); useEffect(() => { if (calm()) return undefined; const t = setInterval(() => setG((x) => (x + 1) % GUESTS.length), 2600); return () => clearInterval(t); }, []);
  return (<section className="trip"><h2>ลิงก์เดียว ดูแลแขกให้ตั้งแต่เชิญจนหลังงาน</h2><div>
    <article className="chat"><div className="bubble"><img src="/studio/og/rose.jpg" width="1200" height="630" alt="ภาพพรีวิวการ์ดในแชต" loading="lazy" /><b>{n1} &amp; {n2} ขอเชิญร่วมงานแต่งงาน</b><span>แตะเพื่อเปิดการ์ดเชิญ</span></div><h3>ส่งใน LINE แล้วขึ้นชื่อคู่ของคุณ</h3><p>แขกรู้ทันทีว่าเป็นการ์ดของใคร ไม่ใช่ลิงก์แปลกหน้า</p></article>
    <article className="named"><div><img src={`${A}envelope.webp`} width="1080" height="2340" alt="" loading="lazy" /><p>เรียน<b key={g}>{GUESTS[g]}</b></p></div><h3>จ่าหน้าซองให้แขกทีละคน</h3><p>ใส่ชื่อแล้วคัดลอกลิงก์ แขกทุกคนได้ซองของตัวเอง</p></article>
    <article className="rsvp"><div><p><b>แก๊งมัธยม</b> มา 4 คน</p><q>เตรียมทิชชู่ไปแล้วสองห่อ</q><p><b>คุณป้าสมศรี</b> มา 2 คน</p><q>ขอให้รักกันนาน ๆ นะลูก</q><strong>รวมมา 6 คน</strong></div><h3>รู้จำนวนแขกโดยไม่ต้องไล่ถาม</h3><p>แขกตอบรับในการ์ด ระบบนับคนให้ คำอวยพรเก็บไว้อ่าน (ตัวอย่าง)</p></article>
    <article className="gift"><div><img src={`${A}gift-back.webp`} alt="" loading="lazy" /><img src={`${A}gift-front.webp`} alt="ซองของขวัญ 3D" loading="lazy" /></div><h3>แผนที่ กำหนดการ และซองของขวัญ</h3><p>กดนำทางได้ ดูสีชุดได้ คนมาไม่ได้ส่งของขวัญผ่านคิวอาร์ของคุณ เปิดดูการ์ดได้ถึง 1 ปีหลังงาน</p></article>
  </div></section>);
}

function Price({ price, deal, free, go, cta }) {
  const [n, setN] = useState(200); const pay = deal?.price ?? price; const per = pay / n;
  return (<section className="price" id="price"><div className="ticket"><div className="cost"><h2>แพ็กเกจเดียว ได้ครบทุกอย่าง</h2><p className="num">{deal && <s>{price.toLocaleString('en-US')}</s>}<b>{pay.toLocaleString('en-US')}</b> บาทต่องาน</p>{deal && <p className="deal">โค้ด <b>{deal.code}</b> ลด {deal.discount.toLocaleString('en-US')} บาท</p>}<p>จ่ายครั้งเดียว ไม่มีรายเดือน ไม่คิดตามจำนวนแขก</p>
    <label htmlFor="lp-n">เชิญแขก <b>{n}</b> คน ตกคนละ <b>{per < 10 ? per.toFixed(2).replace(/\.?0+$/, '') : Math.round(per)}</b> บาท</label><input id="lp-n" type="range" min="50" max="600" step="10" value={n} onChange={(e) => setN(Number(e.target.value))} />
    <button type="button" className="go big" onClick={() => go('rose')}>{cta}</button><p className="small">{free ? 'ช่วงนี้เปิดให้ส่งการ์ดได้ฟรี' : 'ยังไม่ต้องจ่ายตอนนี้ ทำจนพอใจก่อน'}</p>{!free && <p className="refund"><a href="/refund">คืนเงินเต็มจำนวนใน 7 วัน</a> ถ้ายังไม่ได้สร้างลิงก์ให้แขก</p>}</div>
    <ul>{['ทั้ง 6 ธีม และ 4 ชุดสีของสวนกุหลาบ', 'แก้ได้ทุกจุด ทั้งก่อนและหลังส่งแขก', 'ตุ๊กตา 3D แต่งผม สีผิว และชุดให้เหมือนคุณ', 'รูปของคุณเองในแกลเลอรี', 'ภาษาไทยและอังกฤษในใบเดียว', 'ลิงก์ชื่อของคุณ และชื่อแขกบนซอง', 'ระบบตอบรับและนับจำนวนแขก', 'แผนที่ กำหนดการ สีชุด คิวอาร์ของขวัญ', 'เกมวันงานครบ 3 เกม', 'เปิดดูได้ถึง 1 ปีหลังวันงาน'].map((x) => <li key={x}>{x}</li>)}</ul></div>
    <ol><li><b>ทำการ์ดฟรี</b>ใส่ชื่อ รูป และรายละเอียดงาน</li><li><b>สแกนจ่ายพร้อมเพย์</b>ส่งรูปสลิปในหน้าเดียวกัน</li><li><b>ส่งลิงก์ให้แขก</b>ยืนยันยอดแล้ว กดสร้างลิงก์เมื่อพร้อม ส่งใน LINE ได้เลย</li></ol></section>);
}
