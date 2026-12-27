/* ฝั่ง React เรียกการแจ้งเตือนชุดเดียวกับหน้าการ์ด (public/studio/toast.js ซึ่ง layout โหลดไว้แล้ว) */
const none = { ok() {}, bad() {}, close() {} };
const call = (kind) => (text) => window.toast?.[kind](text) ?? none;
export const toast = { ok: call('ok'), bad: call('bad'), wait: call('wait') };
export const oops = (e) => { toast.bad(e.message); };
