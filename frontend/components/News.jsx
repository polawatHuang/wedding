'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { oops, toast } from '../lib/toast.js';
import { Badge } from './Desk.jsx';
import Prose from './Prose.jsx';

const NEW = { title: '', slug: '', summary: '', cover: '', body: '' }; const KEEP = 'ww-news';
const store = { get() { try { return JSON.parse(sessionStorage[KEEP] || 'null'); } catch { return null; } }, set(v) { try { if (v) sessionStorage[KEEP] = JSON.stringify(v); else sessionStorage.removeItem(KEEP); } catch { /* พื้นที่เต็ม ไม่เป็นไร */ } } };
const when = (d) => new Date(d).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: '2-digit' });
/** รูปจากมือถือใหญ่เกินจำเป็น ย่อก่อนส่ง หน้าเว็บจึงเปิดเร็ว */
async function shrink(file) {
  let im; try { im = await createImageBitmap(file); } catch { throw new Error('เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG หรือ PNG'); }
  const k = Math.min(1, 1600 / Math.max(im.width, im.height)); const c = Object.assign(document.createElement('canvas'), { width: Math.round(im.width * k), height: Math.round(im.height * k) }); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); im.close();
  return new Promise((ok) => { c.toBlob(ok, 'image/jpeg', 0.84); });
}

export default function News({ ask, api, token }) {
  const [list, setList] = useState(null); const [now, setNow] = useState(() => store.get()); const [old, setOld] = useState(false);
  const load = useCallback(() => ask('/articles').then((r) => setList(r.list)).catch((e) => { if (e.code === 'not_found') setOld(true); else oops(e); }), [ask]); useEffect(() => { load(); }, [load]);
  if (old) return <section><p className="note">อัปเดตหลังบ้านบน Plesk ก่อน (Pull แล้วรัน db:migrate และ Restart App) แล้วระบบบทความจะใช้ได้</p></section>;
  if (now) return <Editor key={now.id ?? 'new'} first={now} ask={ask} api={api} token={token} shut={() => { store.set(null); setNow(null); load(); }} />;
  const open = async (id) => { try { setNow({ ...await ask(`/articles/${id}`), saved: true }); } catch (e) { oops(e); } };
  return (<section className="news"><button type="button" className="main" onClick={() => setNow({ ...NEW })}>เขียนบทความใหม่</button>
    {list?.length === 0 && <p className="tip">ยังไม่มีบทความ</p>}
    {(list || []).map((a) => <article key={a.id}><h2>{a.title}<Badge kind={a.status === 'live' ? 'ok' : ''}>{a.status === 'live' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}</Badge></h2><p className="tip">{a.status === 'live' ? `เผยแพร่ ${when(a.published_at)}` : 'ยังไม่ขึ้นเว็บ'}</p><div className="links"><button type="button" className="soft" onClick={() => open(a.id)}>แก้ไข</button>{a.status === 'live' && <a href={`/articles/${a.slug}`} target="_blank" rel="noopener">ดูบนเว็บ</a>}</div></article>)}</section>);
}

function Editor({ first, ask, api, token, shut }) {
  const { saved, ...init } = first; const [a, setA] = useState(init); const [dirty, setDirty] = useState(!saved && Boolean(init.title || init.body)); const [view, setView] = useState(false); const [busy, setBusy] = useState(false); const [sure, setSure] = useState('');
  const area = useRef(null); const file = useRef(null); const target = useRef('body'); const live = a.status === 'live';
  const pic = (p) => (p.startsWith('/files/') ? api + p : p);
  const put = (k) => (e) => change({ [k]: e.target.value }); const change = (x) => { setDirty(true); setSure(''); setA((o) => ({ ...o, ...x })); };
  // เก็บในเครื่องทุกครั้งที่พิมพ์ สลับแท็บหรือหมดเวลาเข้าสู่ระบบแล้วงานไม่หาย
  useEffect(() => { store.set(dirty ? a : { ...a, saved: true }); }, [a, dirty]);
  useEffect(() => { if (!dirty) return undefined; const f = (e) => e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [dirty]);
  /** ครอบหรือแทรกข้อความตรงที่เคอร์เซอร์อยู่ line = ต้องขึ้นบรรทัดใหม่ */
  function mark(pre, post = '', fill = '', line = false) {
    const t = area.current; const { selectionStart: s, selectionEnd: e, value: v } = t; const pick = v.slice(s, e) || fill; const gap = line && s > 0 ? (v.slice(0, s).endsWith('\n\n') ? '' : v[s - 1] === '\n' ? '\n' : '\n\n') : '';
    // วาดให้เสร็จก่อนเลือกข้อความ คนที่พิมพ์ต่อทันทีตัวอักษรจะได้ไม่ไปผิดที่
    flushSync(() => change({ body: v.slice(0, s) + gap + pre + pick + post + v.slice(e) })); const from = s + gap.length + pre.length; t.focus(); t.setSelectionRange(from, from + pick.length);
  }
  async function upload(e) {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; const t = toast.wait('กำลังอัปโหลดรูป');
    try {
      const r = await fetch(`${api}/api/admin/articles/images`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' }, body: await shrink(f) }); const j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.error?.message || 'อัปโหลดไม่สำเร็จ ลองใหม่');
      if (target.current === 'cover') change({ cover: j.path }); else mark('![', `](${j.path})\n\n`, 'คำบรรยายรูป', true); t.ok('ใส่รูปแล้ว');
    } catch (x) { t.bad(x instanceof TypeError ? 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' : x.message); }
  }
  const choose = (k) => { target.current = k; file.current.click(); };
  /** go: true = เผยแพร่ false = เอาลง undefined = บันทึกอย่างเดียว */
  async function save(go) {
    setBusy(true); const t = toast.wait('กำลังบันทึก'); const body = Object.fromEntries(Object.keys(NEW).map((k) => [k, a[k] ?? '']));
    try {
      let r = await ask(a.id ? `/articles/${a.id}` : '/articles', { method: a.id ? 'PUT' : 'POST', body }); setA(r); setDirty(false);
      if (go !== undefined) { r = await ask(`/articles/${r.id}/live`, { method: 'POST', body: { live: go } }); setA(r); }
      t.ok(go ? 'เผยแพร่แล้ว ขึ้นเว็บภายใน 2 นาที' : go === false ? 'เอาลงจากเว็บแล้ว หายจากหน้าเว็บภายใน 2 นาที' : live ? 'บันทึกแล้ว หน้าเว็บเปลี่ยนตามภายใน 2 นาที' : 'บันทึกฉบับร่างแล้ว');
    } catch (e) { t.bad(e.message); } setBusy(false); setSure('');
  }
  const drop = async () => { if (sure !== 'drop') { setSure('drop'); return; } try { await ask(`/articles/${a.id}`, { method: 'DELETE' }); toast.ok('ลบบทความแล้ว'); shut(); } catch (e) { oops(e); } };
  const back = () => { if (dirty && sure !== 'back') setSure('back'); else shut(); };
  const n = a.summary?.length || 0;
  return (<section className="setup news"><button type="button" className="soft" onClick={back}>{sure === 'back' ? 'ยังไม่ได้บันทึก กดอีกครั้งเพื่อทิ้งที่แก้' : 'กลับไปรายการบทความ'}</button>
    <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
    <label htmlFor="n-t">ชื่อบทความ</label><input id="n-t" value={a.title} onChange={put('title')} maxLength={160} placeholder="เช่น 5 วิธีเชิญแขกให้ตอบรับเร็ว" />
    <label htmlFor="n-s">คำโปรย</label><textarea id="n-s" rows={3} value={a.summary} onChange={put('summary')} maxLength={300} aria-describedby="n-st" /><p className="tip" id="n-st">แสดงใน Google และตอนส่งลิงก์ใน LINE ควรยาว 80–160 ตัวอักษร ตอนนี้ {n}</p>
    <label htmlFor="n-u">ชื่อลิงก์ภาษาอังกฤษ</label><input id="n-u" value={a.slug} onChange={(e) => change({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })} maxLength={80} disabled={Boolean(a.published_at)} placeholder="wedding-rsvp-tips" autoCapitalize="none" spellCheck={false} aria-describedby="n-ut" /><p className="tip" id="n-ut">{a.published_at ? 'เผยแพร่แล้ว ลิงก์เปลี่ยนไม่ได้ ลิงก์ที่ส่งไปแล้วจะได้ไม่เสีย' : 'เว้นว่างให้ระบบตั้งให้ก็ได้ หลังเผยแพร่แล้วเปลี่ยนไม่ได้'}</p>
    <span className="lab">รูปหน้าปก</span>{a.cover && <img className="cov" src={pic(a.cover)} alt="รูปหน้าปก" />}<button type="button" className="soft" onClick={() => choose('cover')}>{a.cover ? 'เปลี่ยนรูปหน้าปก' : 'เลือกรูปหน้าปก'}</button><p className="tip">รูปแนวนอนสวยที่สุด ใช้เป็นภาพพรีวิวใน LINE และ Facebook ด้วย</p>
    <div className="seg" role="group" aria-label="โหมดเนื้อหา"><button type="button" aria-pressed={!view} onClick={() => setView(false)}>เขียน</button><button type="button" aria-pressed={view} onClick={() => setView(true)}>ดูตัวอย่าง</button></div>
    {view ? <div className="pv"><h1>{a.title || 'ยังไม่ใส่ชื่อบทความ'}</h1><Prose text={a.body} pic={pic} /></div> : <>
      <div className="tools" role="toolbar" aria-label="จัดรูปแบบ"><button type="button" onClick={() => mark('## ', '', 'หัวข้อ', true)}>หัวข้อ</button><button type="button" onClick={() => mark('**', '**', 'ข้อความ')}>ตัวหนา</button><button type="button" onClick={() => mark('- ', '', 'รายการ', true)}>รายการ</button><button type="button" onClick={() => mark('> ', '', 'ข้อความเด่น', true)}>ข้อความเด่น</button><button type="button" onClick={() => mark('[', '](https://)', 'คำที่กดได้')}>ลิงก์</button><button type="button" onClick={() => choose('body')}>รูป</button></div>
      <label htmlFor="n-b" className="lab">เนื้อหา</label><textarea id="n-b" ref={area} rows={18} value={a.body} onChange={put('body')} maxLength={40000} aria-describedby="n-bt" /><p className="tip" id="n-bt">เว้นหนึ่งบรรทัดเพื่อขึ้นย่อหน้าใหม่ กดดูตัวอย่างเพื่อเห็นแบบที่คนอ่านเห็น</p></>}
    <div className="links"><button type="button" className="main" disabled={busy} onClick={() => save(live ? undefined : true)}>{live ? 'บันทึกขึ้นเว็บ' : 'เผยแพร่'}</button><button type="button" className="soft" disabled={busy} onClick={() => save(live ? false : undefined)}>{live ? 'เอาลงจากเว็บ' : 'บันทึกร่าง'}</button></div>
    {a.id && <div className="links">{live && <a href={`/articles/${a.slug}`} target="_blank" rel="noopener">ดูบนเว็บ</a>}<button type="button" className="soft warn" disabled={busy} onClick={drop}>{sure === 'drop' ? 'กดอีกครั้งเพื่อลบถาวร' : 'ลบบทความ'}</button></div>}
  </section>);
}
