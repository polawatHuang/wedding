/* ตุ๊กตาที่แต่งได้ใช้โค้ดชุดเดียวกับการ์ด (public/studio/doll.js) โหลดเฉพาะหน้าที่ต้องใช้ */
let ready;
const script = (src) => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => { e.remove(); no(new Error(src)); }; document.head.append(e); });
export function doll() {
  ready ||= (window.Doll ? Promise.resolve() : script('/studio/doll-map.js').then(() => script('/studio/doll.js'))).then(() => window.Doll);
  ready.catch(() => { ready = undefined; }); return ready;
}
