'use client';
import { useEffect, useState } from 'react';
import { oops, toast } from '../lib/toast.js';

const cardNow = () => { const { Cloud, Draft } = window; const d = Draft.data; const me = Cloud.me; if (!d && !me) return null; const t = d?.text?.th ?? {}; return { id: me?.id, slug: me?.slug || null, paid: Boolean(me?.paid), saved: Boolean(me), a: t.name1 || 'เจ้าบ่าว', b: t.name2 || 'เจ้าสาว', en: [d?.text?.en?.name1, d?.text?.en?.name2], skin: d?.skin || 'rose' }; };

/** ลูกค้าคนนี้คือใคร มีการ์ดใบไหน null = ยังไม่รู้ */
export function useOwner() {
  const [o, set] = useState(null);
  useEffect(() => {
    let dead = false; const { Cloud, Draft } = window;
    const go = async () => {
      const say = await Cloud.boot(); await Cloud.ready; if (dead) return;
      try { const m = sessionStorage['wedding-say']; if (m) { sessionStorage.removeItem('wedding-say'); toast.ok(m); } } catch { /* แค่ไม่ได้บอกผล */ }
      if (say) toast[/^เข้าสู่ระบบแล้ว/.test(say) ? 'ok' : 'bad'](say);
      let list = [];
      if (Cloud.user) {
        // การ์ดที่ยังอยู่ในเครื่องอย่างเดียว เก็บเข้าบัญชีให้เลย
        if (Draft.data && !Cloud.me) await Cloud.save().catch(oops);
        list = await Cloud.myCards().then((r) => r.list).catch((e) => { oops(e); return []; });
        // เครื่องใหม่ มีการ์ดใบเดียวในบัญชี เปิดใบนั้นให้เลย
        if (!Draft.data && !Cloud.me && list.length === 1) await Cloud.openCard(list[0].id);
      }
      if (!dead) set({ card: cardNow(), user: Cloud.user, config: Cloud.config, list });
    };
    go(); return () => { dead = true; };
  }, []);
  return o;
}
export async function signIn(back) { try { await window.Cloud.signIn(back); } catch (e) { oops(e); } }

const guess = (names) => { const s = names.map((x) => (x || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '')).filter(Boolean).join('-').slice(0, 40); return /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s) ? s : ''; };
const spare = () => `wedding-${Math.random().toString(36).slice(2, 6).padEnd(4, 'x')}`;

/** เปิดห้องเกมหรือเช็กอินในขั้นเดียว: มีการ์ดแล้วใช้ใบเดิม ยังไม่มีก็สร้างให้จากชื่อสองคน */
const ROOM = { open: 'เปิดห้องเกม', wait: 'กำลังเปิดห้องเกม', to: '/live', note: 'แขกใช้ลิงก์นี้ทั้งเปิดการ์ดและเข้าเล่นเกม', lock: 'เปิดห้องแล้วขอคืนเงินไม่ได้' };
export function RoomForm({ o, host, start, as = ROOM }) {
  const has = o?.card; const [a, setA] = useState(''); const [b, setB] = useState(''); const [slug, setSlug] = useState(null); const [mix] = useState(spare); const [busy, setBusy] = useState(false); const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); try { const s = JSON.parse(localStorage['wedding-start'] || 'null'); if (s?.a) setA(s.a); if (s?.b) setB(s.b); } catch { /* ใส่ชื่อเองได้ */ } }, []);
  const value = slug ?? (guess(has ? has.en : [a, b]) || (ready ? mix : '')); const free = !o || o.config.free || has?.paid;
  const open = async (e) => {
    e.preventDefault(); if (!o || busy) return; const { Cloud, Draft } = window; setBusy(true); const t = toast.wait(as.wait);
    try {
      if (!Draft.data) { Draft.data = Draft.named(a.trim(), b.trim()); if (!Draft.write()) throw new Error('เบราว์เซอร์นี้เก็บข้อมูลไม่ได้ ปิดโหมดส่วนตัวแล้วลองใหม่'); try { localStorage.removeItem('wedding-start'); } catch { /* ไม่กระทบการเปิดห้อง */ } }
      if (!free) { await Cloud.save(); location.href = '/create#share'; return; }
      await Cloud.publish(value, true); if (as.say) try { sessionStorage['wedding-say'] = as.say; } catch { /* แค่ไม่ได้บอกผล */ }
      location.href = as.to; if (location.pathname === as.to.split('#')[0]) location.reload();
    } catch (x) { if (x.code === 'unpaid') { location.href = '/create#share'; return; } // ชื่อคู่ซ้ำกันได้บ่อย เติมท้ายให้เลย ลูกค้ากดปุ่มเดิมอีกครั้งก็ผ่าน
      if (x.code === 'slug_taken') setSlug(`${value.slice(0, 35).replace(/-+$/, '')}-${spare().slice(-4)}`); t.bad(x.code === 'slug_taken' ? 'ชื่อลิงก์นี้มีคนใช้แล้ว ตั้งชื่อใหม่ให้แล้ว กดปุ่มเดิมอีกครั้ง' : x.message); setBusy(false); }
  };
  return (<form className="roomform" onSubmit={open}>
    {has ? <p className="for">ใช้กับการ์ดของ <b>{has.a} &amp; {has.b}</b></p> : <div className="duo wear"><label htmlFor="rm-a">ชื่อคุณ</label><input id="rm-a" className="n1" value={a} onChange={(e) => setA(e.target.value)} maxLength={40} required placeholder="ภูมิ" autoComplete="off" /><b className="amp" aria-hidden="true">&amp;</b><label htmlFor="rm-b">ชื่อแฟน</label><input id="rm-b" className="n2" value={b} onChange={(e) => setB(e.target.value)} maxLength={40} required placeholder="มะลิ" autoComplete="off" /></div>}
    <label htmlFor="rm-slug">ชื่อลิงก์ของงาน <small>ตั้งแล้วเปลี่ยนไม่ได้</small></label>
    <div className="slug"><span>{host}/w/</span><input id="rm-slug" value={value} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} required minLength={3} maxLength={40} autoCapitalize="none" autoComplete="off" spellCheck={false} /></div>
    <button className="go big main" disabled={busy || !o}>{!free ? as.pay || `ไปจ่ายเงินแล้ว${as.open}` : o?.config.free ? `${as.open}ฟรี` : as.open}</button>
    {start || <p className="small">{has ? as.note : 'ไม่ต้องทำการ์ดก่อน แต่งการ์ดเชิญทีหลังได้'}{o && !o.config.free && ` ${as.lock}`}</p>}
  </form>);
}
