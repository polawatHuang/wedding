import { createHash } from 'node:crypto';
import fs from 'node:fs';

// เลขรุ่นของโค้ดการ์ด เปลี่ยนเองเมื่อไฟล์ไหนเปลี่ยน
const dir = new URL('./public/studio/', import.meta.url); const sum = createHash('sha1');
for (const f of fs.readdirSync(dir).filter((n) => /\.(css|js)$/.test(n)).sort()) sum.update(fs.readFileSync(new URL(f, dir)));

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  env: { STUDIO_V: process.env.NODE_ENV === 'production' ? sum.digest('hex').slice(0, 10) : '' },
  // หน้า HTML ของการ์ดอยู่ใน public ต้องบอก Vercel ให้ส่งไปกับฟังก์ชันด้วย
  outputFileTracingIncludes: { '/create': ['./public/studio/index.html'], '/demo/[theme]': ['./public/studio/index.html'], '/w/[slug]': ['./public/studio/index.html'] },
  async headers() {
    return [
      // ห้ามเว็บอื่นเอาหน้าเราไปซ้อนในกรอบหลอกให้กด ห้ามเปลี่ยนที่อยู่ฐานของลิงก์ และปิดกล้อง ไมค์ ตำแหน่งที่เราไม่ได้ใช้
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' }] },
      { source: '/((?!admin).*)', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" }] },
      { source: '/admin', headers: [{ key: 'X-Frame-Options', value: 'DENY' }, { key: 'Referrer-Policy', value: 'no-referrer' }] },
      { source: '/studio/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }] },
      { source: '/:dir(brand|shots|film)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }] },
      { source: '/studio/og/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=31536000' }] },
      { source: '/:file(icon.svg|apple-icon.png|home.jpg)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
      // ชื่อไฟล์ฟอนต์มีเลขรุ่น จึงจำได้ยาวหนึ่งปี
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/studio/:file([\\w-]+\\.(?:css|js))', has: [{ type: 'query', key: 'v' }], headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/studio/:file(toast|track).js', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
};
