import { api, esc, html, notice, origin } from '../../../lib/page.js';
import { THEMES } from '../../../lib/themes.js';

export const dynamic = 'force-dynamic';

/** ตัวอย่างธีมเต็มจอในแท็บใหม่: การ์ดจริงอยู่ในกรอบ ปุ่มเลือกอยู่นอกกรอบ จึงไม่บังการ์ด */
export async function GET(req, { params }) {
  const { theme } = await params; const t = THEMES.find((x) => x.id === theme); if (!t) return notice('ไม่พบธีมนี้', 'ปิดหน้านี้แล้วเลือกธีมอื่น', 404);
  const q = new URL(req.url).searchParams; const [a, b] = ['a', 'b'].map((k) => (q.get(k) || '').trim().slice(0, 40)); const names = a && b ? `?${new URLSearchParams({ a, b })}` : '';
  return html(`<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="theme-color" content="#5c1420"><title>ตัวอย่างธีม${esc(t.name)} | JQ Wedding</title><meta property="og:title" content="${a && b ? `การ์ดแต่งงานของ ${esc(a)} & ${esc(b)}` : `การ์ดแต่งงานธีม${esc(t.name)}`}"><meta property="og:description" content="แตะเพื่อเปิดซอง ธีม${esc(t.name)}"><meta property="og:image" content="${esc(origin(req))}/studio/og/${esc(t.id)}.jpg?v=7"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600&display=swap"><link rel="stylesheet" href="/studio/preview.css"></head>
<body data-id="${esc(t.id)}" data-a="${esc(a)}" data-b="${esc(b)}"><div id="view"><iframe src="/demo/${esc(t.id)}${esc(names)}" title="ตัวอย่างการ์ดธีม${esc(t.name)}" allow="autoplay"></iframe></div>
<footer><h1><small>ตัวอย่างธีม</small>${esc(t.name)}</h1><button type="button" id="back">ดูธีมอื่น</button><button type="button" id="use">เลือกธีมนี้</button></footer><script src="/studio/track.js?v=2" data-api="${esc(api())}"></script><script src="/studio/toast.js"></script><script src="/studio/preview.js?v=2"></script></body></html>`);
}
