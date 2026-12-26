/* จำลองแขกทั้งงานเล่นตอบคำถามพร้อมกัน ใช้กับ API ในเครื่องหรือเครื่องทดสอบเท่านั้น
   node scripts/load-test.js [จำนวนแขก] [ที่อยู่ API] */
const N = Number(process.argv[2] || 300); const API = `${process.argv[3] || 'http://localhost:4000'}/api`; const nap = (t) => new Promise((r) => { setTimeout(r, t); });
const times = []; let bad = 0;
async function call(p, method = 'GET', body, headers = {}) { const t = performance.now(); const r = await fetch(API + p, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body && JSON.stringify(body) }); const j = await r.json(); times.push(performance.now() - t); if (!r.ok) { bad += 1; if (bad < 4) console.log(r.status, p, j.error); } return j; }
const text = { name1: 'ก', name2: 'ข' }; const c = await call('/cards', 'POST', { draft: { v: 1, text: { th: text, en: text } } }); const slug = `load-${Date.now().toString(36)}`; const key = { 'X-Edit-Key': c.key };
await call(`/cards/${c.id}/publish`, 'POST', { slug }, key); const G = `/public/${slug}/game`; const act = (a) => call(`/cards/${c.id}/game`, 'POST', { a }, key);
const guests = await Promise.all(Array.from({ length: N }, async (_, i) => { await nap(Math.random() * 3000); return call(`${G}/join`, 'POST', { name: `แขก ${i}`, team: i % 2 ? 'a' : 'b' }); }));
await act('quiz.open'); let stop = false; let answers = 0;
const loops = guests.map(async (g) => { const done = new Set(); await nap(Math.random() * 1000); while (!stop) { const s = await call(G); if (s.phase === 'ask' && s.now > s.startsAt && !done.has(s.i)) { done.add(s.i); await nap(Math.random() * 2500); await call(`${G}/answer`, 'POST', { i: s.i, choice: Math.floor(Math.random() * 4) }, { 'X-Player': g.token }); answers += 1; await call(`${G}/me`, 'GET', undefined, { 'X-Player': g.token }); } await nap(850 + Math.random() * 300); } });
for (let i = 0; i < 3; i += 1) { await act('quiz.next'); await nap(8500); await act('quiz.show'); await nap(800); }
const s = await call(G); stop = true; await Promise.all(loops); times.sort((a, b) => a - b); const p = (q) => Math.round(times[Math.floor(times.length * q)]);
console.log(`แขก ${N} คน · ${times.length} คำขอ · ผิดพลาด ${bad} · ตอบ ${answers}/${N * 3} · p50 ${p(0.5)} ms · p95 ${p(0.95)} ms · p99 ${p(0.99)} ms · นับข้อสุดท้าย ${s.counts.reduce((a, b) => a + b)}/${N}`); process.exit(bad ? 1 : 0);
