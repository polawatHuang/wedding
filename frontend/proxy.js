import { NextResponse } from 'next/server';

/* หน้าผู้ดูแล: รันได้เฉพาะสคริปต์ของเราที่มีรหัสสุ่มของรอบนั้น โค้ดที่ถูกแอบฝังจึงไม่ทำงาน และส่งข้อมูลออกได้แค่ API ของเรา */
export function proxy(req) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64'); const dev = process.env.NODE_ENV !== 'production';
  let to = ''; try { to = new URL(process.env.API_URL).origin; } catch { /* ยังไม่ได้ตั้ง API_URL */ }
  const csp = [
    "default-src 'none'", `script-src 'self' 'nonce-${nonce}'${dev ? " 'unsafe-eval'" : ''}`, "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com', "img-src 'self' data: blob:",
    `connect-src 'self' ${to}${dev ? ' ws:' : ''}`, "manifest-src 'self'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
  const headers = new Headers(req.headers); headers.set('Content-Security-Policy', csp); const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', csp); res.headers.set('Cache-Control', 'no-store'); res.headers.set('X-Robots-Tag', 'noindex, nofollow'); return res;
}
export const config = { matcher: ['/admin', '/admin/:path*'] };
