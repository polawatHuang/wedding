/** ตรวจสลิปด้วยรูป https://slip2go.com/guide/api-documentation/rest-api/image
    คืน { code, data } เสมอ เครือข่ายล่มหรือคำตอบผิดรูปคืน code ว่าง ให้คนตรวจแทน */
export async function verify({ url, secret, image, type, receiver, amount, since }) {
  const f = new FormData(); f.set('file', new Blob([image], { type }), type === 'image/png' ? 'slip.png' : 'slip.jpg');
  f.set('payload', JSON.stringify({ checkDuplicate: true, checkReceiver: [receiver], checkAmount: { type: 'eq', amount: String(amount) }, checkDate: { type: 'gte', date: since } }));
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/api/verify-slip/qr-image/info`, { method: 'POST', headers: { Authorization: `Bearer ${secret}` }, body: f, signal: AbortSignal.timeout(25e3) });
    const j = await r.json(); return { code: String(j.code ?? ''), data: j.data ?? {} };
  } catch { return { code: '', data: {} }; }
}
