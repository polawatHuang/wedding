import crypto from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../errors.js';
import * as repo from '../repositories/game.js';
import * as checkins from '../repositories/checkins.js';

/* ห้องเกมของการ์ดหนึ่งใบ เล่นได้ทีละเกม
   สถานะทั้งหมดอยู่ในฐานข้อมูล เพราะโฮสต์ปิดแอปเมื่อว่างไม่กี่วินาทีและอาจเปิดหลายโปรเซส
   หน้าจอทุกเครื่องถามสถานะซ้ำ ๆ จึงพักคำตอบไว้สั้น ๆ ในหน่วยความจำเพื่อลดภาระฐานข้อมูล */
const MAX_PLAYERS = 1000; const GRACE = 1200; const SPIN = 7500; const SIZE = 4; const BINGO_WINS = 5;
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const newRun = () => crypto.randomBytes(4).toString('hex');
const parse = (schema, v, message) => { const r = schema.safeParse(v); if (!r.success) throw new AppError(400, 'invalid', message); return r.data; };
const norm = (s) => s.replace(/^(คุณ|นาย|นางสาว|นาง|น\.ส\.)\s*/, '').replace(/\s+/g, '').toLowerCase();

const setupSchema = z.strictObject({
  quiz: z.array(z.strictObject({ q: z.string().trim().min(1).max(120), choices: z.array(z.string().trim().min(1).max(50)).min(2).max(4), answer: z.number().int().min(0).max(3) }).refine((x) => x.answer < x.choices.length)).min(1).max(20),
  seconds: z.number().int().min(8).max(60),
  bingo: z.array(z.string().trim().min(1).max(24)).min(16).max(40).refine((a) => new Set(a).size === a.length),
});
export const DEFAULT = {
  seconds: 20,
  quiz: [
    { q: 'เราเจอกันครั้งแรกที่ไหน', choices: ['ที่ทำงาน', 'มหาวิทยาลัย', 'ผ่านเพื่อน', 'ร้านกาแฟ'], answer: 0 },
    { q: 'ใครบอกรักก่อน', choices: ['เจ้าบ่าว', 'เจ้าสาว', 'พูดพร้อมกัน', 'ยังไม่มีใครพูด'], answer: 0 },
    { q: 'เดตแรกเราไปทำอะไรกัน', choices: ['ดูหนัง', 'กินข้าว', 'เดินเล่น', 'เที่ยวทะเล'], answer: 1 },
    { q: 'ใครทำอาหารอร่อยกว่า', choices: ['เจ้าบ่าว', 'เจ้าสาว', 'สั่งมากินดีกว่า', 'แม่ทำให้'], answer: 2 },
    { q: 'ใครขี้งอนกว่ากัน', choices: ['เจ้าบ่าว', 'เจ้าสาว', 'งอนเท่ากัน', 'ไม่เคยงอน'], answer: 1 },
  ],
  bingo: ['แหวน', 'ช่อดอกไม้', 'จูบแรก', 'เค้ก', 'ชุดเจ้าสาว', 'เดตแรก', 'ขันหมาก', 'รดน้ำสังข์', 'เพลงของเรา', 'ทะเล', 'กาแฟ', 'ข้อความแรก', 'คำสัญญา', 'น้ำตาแห่งความสุข', 'เพื่อนเจ้าสาว', 'เพื่อนเจ้าบ่าว', 'ชนแก้ว', 'เต้นรำ', 'ถ่ายรูป', 'พ่อแม่', 'ฮันนีมูน', 'บ้านของเรา', 'กุหลาบ', 'ตลอดไป'],
};

/* ---------- แคชสถานะ ---------- */
const cache = new Map(); const TTL = 500;
const forget = (id) => cache.delete(id);
async function load(id) {
  const c = cache.get(id); if (c && Date.now() - c.at < TTL) return c.value;
  const value = (async () => {
    let r = await repo.room(id); if (!r) { await repo.createRoom(id, JSON.stringify(DEFAULT), JSON.stringify({ kind: null })); r = await repo.room(id); }
    const live = JSON.parse(r.live); const teams = { a: 0, b: 0 }; for (const t of await repo.teamCounts(id)) teams[t.team] = t.n;
    const arrived = await checkins.count(id);
    const answered = live.kind === 'quiz' && live.phase === 'ask' ? await repo.answered(id, live.run, live.i) : 0;
    return { setup: JSON.parse(r.setup), live, rev: r.rev, teams, answered, arrived };
  })();
  cache.set(id, { at: Date.now(), value }); value.catch(() => forget(id));
  if (cache.size > 500) for (const [k, v] of cache) if (Date.now() - v.at > 60e3) cache.delete(k);
  return value;
}
async function change(id, fn) {
  for (let i = 0; i < 6; i += 1) {
    forget(id); const s = await load(id); const next = await fn(structuredClone(s.live), s); if (!next) return s.live; // ไม่มีอะไรต้องเปลี่ยน
    if (await repo.saveLive(id, s.rev, JSON.stringify(next))) { forget(id); return next; }
  }
  throw new AppError(409, 'busy', 'มีคนกดพร้อมกัน ลองอีกครั้ง');
}

/* ---------- สิ่งที่ทุกคนเห็นได้: ห้ามหลุดเฉลยหรือชื่อผู้โชคดีก่อนเวลา ---------- */
function view(s, now = Date.now()) {
  const L = s.live; const base = { now, kind: L.kind, run: L.run, phase: L.phase, players: s.teams.a + s.teams.b, teams: s.teams, arrived: s.arrived };
  if (L.kind === 'quiz') {
    const q = L.i >= 0 ? L.quiz[L.i] : null; const show = L.phase === 'show' || L.phase === 'end';
    return { ...base, i: L.i, n: L.quiz.length, q: q?.q, choices: q?.choices, startsAt: L.startsAt, endsAt: L.endsAt, answered: s.answered, answer: show ? q?.answer : undefined, counts: show ? L.counts : undefined, score: L.score, close: L.close, top: L.phase === 'end' ? L.top : undefined };
  }
  if (L.kind === 'draw') { const open = L.phase === 'spin' && now >= L.revealAt; return { ...base, phase: open ? 'show' : L.phase, pool: L.pool, poolSize: L.poolSize, revealAt: L.revealAt, winner: open ? L.winner : undefined, past: open ? L.past : L.past.slice(0, L.phase === 'spin' ? -1 : undefined) }; }
  if (L.kind === 'bingo') return { ...base, items: L.items, called: L.called, winners: L.winners, size: SIZE };
  return base;
}

/* ---------- เจ้าของงาน ---------- */
export async function owner(c) { const s = await load(c.id); return { setup: s.setup, live: view(s) }; }
export async function saveSetup(c, body) { const setup = parse(setupSchema, body?.setup, 'กรอกคำถามและตัวเลือกให้ครบ บิงโกต้องมี 16 คำขึ้นไปและไม่ซ้ำกัน'); await load(c.id); await repo.saveSetup(c.id, JSON.stringify(setup)); forget(c.id); return { ok: true }; }

const actions = {
  'quiz.open': (L, s) => ({ kind: 'quiz', run: newRun(), phase: 'lobby', i: -1, quiz: s.setup.quiz, seconds: s.setup.seconds, score: { a: 0, b: 0 }, close: 0 }),
  'quiz.next': (L) => { need(L, 'quiz', ['lobby', 'show']); if (L.i + 1 >= L.quiz.length) return null; const t = Date.now() + 3500; return { ...L, phase: 'ask', i: L.i + 1, startsAt: t, endsAt: t + L.seconds * 1000, counts: undefined }; },
  'quiz.show': async (L, s, id) => {
    need(L, 'quiz', ['ask']);
    const counts = L.quiz[L.i].choices.map(() => 0); for (const r of await repo.choices(id, L.run, L.i)) counts[r.choice] = r.n;
    const score = { a: 0, b: 0 }; let ok = 0; let all = 0;
    // คะแนนทีมเป็นค่าเฉลี่ยต่อคน ทีมที่คนน้อยกว่าจึงไม่เสียเปรียบ
    for (const r of await repo.teamPoints(id, L.run)) { score[r.team] = Math.round(Number(r.total) / Math.max(1, s.teams[r.team])); ok += Number(r.correct); all += r.n; }
    const last = L.i + 1 >= L.quiz.length;
    return { ...L, phase: last ? 'end' : 'show', counts, score, close: last ? 1 : Math.min(0.92, ((L.i + 1) / L.quiz.length) * (0.45 + 0.55 * (all ? ok / all : 0))), top: last ? (await repo.top(id, L.run)).map((r) => ({ id: r.id, name: r.name, team: r.team, points: Number(r.points) })) : undefined };
  },
  'draw.open': (L) => ({ kind: 'draw', run: newRun(), phase: 'idle', pool: [], past: L.kind === 'draw' ? L.past : [] }),
  'draw.spin': async (L, s, id, body) => {
    need(L, 'draw', ['idle', 'spin']); if (L.phase === 'spin' && Date.now() < L.revealAt) return null;
    const people = (await repo.names(id)).map((p) => ({ id: p.id, name: p.name })); const seen = new Set(people.map((p) => norm(p.name)));
    // คนที่เช็กอินหน้างานได้ลุ้นเสมอ ไม่ต้องเข้าห้องเกม และไม่ซ้ำกับคนที่เข้าห้องแล้ว
    for (const k of await checkins.names(id)) if (!seen.has(norm(k.name))) { seen.add(norm(k.name)); people.push({ id: null, kid: k.id, name: k.name.slice(0, 40) }); }
    if (body.everyone) for (const r of await repo.rsvpNames(id)) if (!seen.has(norm(r.name))) { seen.add(norm(r.name)); people.push({ id: null, name: r.name.slice(0, 40) }); }
    const won = new Set(L.past.map((p) => norm(p.name))); const left = people.filter((p) => !won.has(norm(p.name)));
    if (!left.length) throw new AppError(409, 'empty', L.past.length ? 'ทุกคนได้รางวัลครบแล้ว รอแขกเช็กอินเพิ่มก่อน' : 'ยังไม่มีชื่อให้สุ่ม ให้แขกเช็กอินหรือเข้าห้องเกมก่อน');
    const winner = left[crypto.randomInt(left.length)];
    // จอใหญ่แสดงชื่อปลิวได้ราว 90 ชื่อ ต้องมีผู้โชคดีรวมอยู่ด้วยเสมอ
    const pool = [winner, ...shuffle(left.filter((p) => p !== winner), crypto.randomBytes(8).toString('hex')).slice(0, 89)].map((p) => p.name).sort();
    return { ...L, run: newRun(), phase: 'spin', pool, poolSize: left.length, revealAt: Date.now() + SPIN, winner, past: [...L.past, winner].slice(-50) };
  },
  'bingo.open': (L, s) => ({ kind: 'bingo', run: newRun(), phase: 'play', items: s.setup.bingo, called: [], winners: [] }),
  'bingo.call': (L) => { need(L, 'bingo', ['play']); const left = L.items.map((_, i) => i).filter((i) => !L.called.includes(i)); return left.length ? { ...L, called: [...L.called, left[crypto.randomInt(left.length)]] } : null; },
  'bingo.end': (L) => { need(L, 'bingo', ['play']); return { ...L, phase: 'end' }; },
  close: () => ({ kind: null }),
};
function need(L, kind, phases) { if (L.kind !== kind || !phases.includes(L.phase)) throw new AppError(409, 'wrong_step', 'หน้าจอนี้เก่าแล้ว รอสักครู่ให้อัปเดต'); }
export async function act(c, body) {
  if (!c.published_at) throw new AppError(409, 'not_published', 'สร้างลิงก์ให้แขกก่อน แล้วค่อยเปิดห้องเกม');
  if (body?.a === 'players.clear') { await change(c.id, () => ({ kind: null })); await repo.clearPlayers(c.id); forget(c.id); return owner(c); }
  const fn = Object.hasOwn(actions, body?.a ?? '') ? actions[body.a] : null; if (!fn) throw new AppError(400, 'invalid', 'ไม่รู้จักคำสั่งนี้');
  // กดซ้ำจากจอค้าง: คำสั่งต้องตรงกับข้อที่เห็นอยู่
  await change(c.id, (L, s) => { if (body.a === 'quiz.next' && Number.isInteger(body.i) && body.i !== L.i) return null; return fn(L, s, c.id, body); }); return owner(c);
}

/* ---------- แขก ---------- */
export const open = async (c) => view(await load(c.id));
export async function join(c, body) {
  const b = parse(z.object({ name: z.string().trim().min(1).max(40), team: z.enum(['a', 'b']) }), body, 'ใส่ชื่อและเลือกทีมก่อนเข้าห้อง');
  const s = await load(c.id); if (s.teams.a + s.teams.b >= MAX_PLAYERS) throw new AppError(409, 'full', 'ห้องเต็มแล้ว ดูบนจอใหญ่ได้เลย');
  const token = crypto.randomBytes(18).toString('base64url'); const id = await repo.addPlayer({ id: c.id, hash: hash(token), ...b }); return { token, id, ...b };
}
async function who(c, token) { const p = token ? await repo.player(c.id, hash(token)) : null; if (!p) throw new AppError(403, 'rejoin', 'เข้าห้องใหม่อีกครั้ง'); return p; }
function shuffle(list, seed) { // สุ่มแบบทำซ้ำได้ กระดานของแต่ละคนจึงไม่ต้องเก็บในฐานข้อมูล
  const a = [...list]; let h = crypto.createHash('sha256').update(seed).digest(); let k = 0;
  for (let i = a.length - 1; i > 0; i -= 1) { if (k > 28) { h = crypto.createHash('sha256').update(h).digest(); k = 0; } const j = h.readUInt32BE(k) % (i + 1); k += 4; [a[i], a[j]] = [a[j], a[i]]; } return a;
}
const board = (L, p) => shuffle(L.items.map((_, i) => i), `${L.run}:${p.id}`).slice(0, SIZE * SIZE);
const LINES = [...Array(SIZE).keys()].flatMap((r) => [[...Array(SIZE).keys()].map((c) => r * SIZE + c), [...Array(SIZE).keys()].map((c) => c * SIZE + r)]).concat([[...Array(SIZE).keys()].map((i) => i * (SIZE + 1)), [...Array(SIZE).keys()].map((i) => (i + 1) * (SIZE - 1))]);
export async function me(c, token) {
  const p = await who(c, token); const { live: L } = await load(c.id); const out = { ...p };
  if (L.kind === 'quiz') { const open = L.phase === 'ask'; const list = await repo.mine(c.id, L.run, p.id); const done = open ? list.filter((r) => r.q !== L.i) : list; const points = done.reduce((n, r) => n + r.points, 0); const cur = list.find((r) => r.q === L.i); Object.assign(out, { points, rank: list.length ? await repo.ahead(c.id, L.run, points) + 1 : null, choice: cur?.choice ?? null, gained: open ? null : cur?.points ?? 0 }); if (open) out.rank = null; }
  if (L.kind === 'bingo') out.board = board(L, p); return out;
}
export async function answer(c, token, body) {
  const p = await who(c, token); const { live: L } = await load(c.id); const now = Date.now();
  if (L.kind !== 'quiz' || L.phase !== 'ask' || body?.i !== L.i || now > L.endsAt + GRACE) throw new AppError(409, 'late', 'หมดเวลาแล้ว รอข้อต่อไปนะ');
  if (now < L.startsAt - 300) throw new AppError(409, 'early', 'รอคำถามขึ้นก่อนนะ');
  const { choice } = parse(z.object({ choice: z.number().int().min(0).max(L.quiz[L.i].choices.length - 1) }), body, 'เลือกคำตอบอีกครั้ง');
  const left = Math.max(0, Math.min(1, (L.endsAt - now) / (L.seconds * 1000)));
  if (!await repo.answer({ id: c.id, run: L.run, q: L.i, player: p.id, choice, points: choice === L.quiz[L.i].answer ? Math.round(500 + 500 * left) : 0 })) throw new AppError(409, 'answered', 'ข้อนี้ตอบไปแล้ว');
  return { ok: true };
}
export async function bingo(c, token) {
  const p = await who(c, token); let place = 0;
  await change(c.id, (L) => {
    need(L, 'bingo', ['play']); const at = L.winners.findIndex((w) => w.id === p.id); if (at >= 0) { place = at + 1; return null; }
    const on = board(L, p).map((i) => L.called.includes(i)); if (!LINES.some((l) => l.every((i) => on[i]))) throw new AppError(409, 'not_yet', 'ยังไม่ครบแถว รอใบต่อไปนะ');
    if (L.winners.length >= BINGO_WINS) throw new AppError(409, 'prizes_gone', 'ครบแถวแล้ว แต่รางวัลหมดก่อนนิดเดียว');
    place = L.winners.length + 1; return { ...L, winners: [...L.winners, { id: p.id, name: p.name }] };
  });
  return { place };
}
