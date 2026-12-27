/** คุยกับ MiniMax ผ่านช่องทางที่เข้ากันได้กับ OpenAI https://platform.minimax.io/docs/api-reference/text-openai-api
    คืน { text } หรือ { fail } เหตุผลสั้น ๆ ให้ผู้ดูแลอ่าน ไม่โยน error และไม่ส่ง key หรือข้อความลูกค้าลง log */
const WHY = { 1002: 'busy', 1004: 'key', 1008: 'money', 1039: 'busy', 2013: 'model', 2049: 'key', 2056: 'money' };
const clean = (s) => String(s ?? '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
export async function chat({ url, key, model, messages }) {
  // คำตอบขายสั้น ๆ ไม่ต้องคิดยาว ปิดการคิดเพื่อให้ตอบไวและถูก รุ่นที่ไม่รู้จักตัวเลือกนี้จะตอบ 400 จึงลองใหม่แบบธรรมดา
  for (const extra of [{ thinking: { type: 'disabled' }, reasoning_split: true }, {}]) {
    let r; let j;
    try {
      r = await fetch(`${url}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages, max_tokens: 1500, temperature: 0.3, ...extra }), signal: AbortSignal.timeout(25e3) });
      j = await r.json().catch(() => ({}));
    } catch { return { fail: 'offline' }; }
    if (r.status === 400 && extra.thinking) continue;
    if (r.status === 401 || r.status === 403) return { fail: 'key' };
    if (r.status === 402) return { fail: 'money' };
    if (r.status === 404 || r.status === 400) return { fail: 'model' };
    if (r.status === 429) return { fail: 'busy' };
    const code = j.base_resp?.status_code; if (code) { if (code === 2013 && extra.thinking) continue; return { fail: WHY[code] || 'offline' }; }
    const text = clean(j.choices?.[0]?.message?.content); return r.ok && text ? { text } : { fail: 'offline' };
  }
  return { fail: 'model' };
}
