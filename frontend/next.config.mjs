/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  // หน้า HTML ของการ์ดอยู่ใน public ต้องบอก Vercel ให้ส่งไปกับฟังก์ชันด้วย
  outputFileTracingIncludes: { '/create': ['./public/studio/index.html'], '/demo/[theme]': ['./public/studio/index.html'], '/w/[slug]': ['./public/studio/index.html'] },
  async redirects() { return [{ source: '/about', destination: '/#price', permanent: true }]; },
  async headers() {
    return [
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
      // ห้ามเว็บอื่นเอาหน้าแก้การ์ดไปซ้อนในกรอบ
      { source: '/create', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      { source: '/', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      { source: '/demo/:path*', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      { source: '/preview/:path*', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      { source: '/admin', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] },
      { source: '/live', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      { source: '/studio/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
    ];
  },
};
