import { SITE } from '../lib/site.js';
// หน้าแขกกันการค้นหาด้วย noindex ในหน้าเอง ห้ามปิดที่นี่ ไม่งั้นบอตอ่าน noindex ไม่ได้และ LINE ดึงภาพพรีวิวไม่ได้
export default function robots() { return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/live', '/door', '/my'] }, sitemap: `${SITE}/sitemap.xml` }; }
