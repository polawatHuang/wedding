import '../landing.css';
import '../articles.css';
import Shelf from '../../components/Shelf.jsx';
import { meta } from '../../components/Site.jsx';
import { shelf } from '../../lib/articles.js';
import { SITE } from '../../lib/site.js';

export const revalidate = 60;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export async function generateMetadata() {
  const m = meta(SITE, '/articles', 'บทความงานแต่ง การ์ดเชิญ และไอเดียวันงาน | JQ Wedding', 'เคล็ดลับทำการ์ดแต่งงานออนไลน์ ข้อความเชิญแขก การตอบรับ และไอเดียสนุก ๆ ในงานแต่ง อ่านจบแล้วใช้ได้เลย');
  return (await shelf(1)).list.length ? m : { ...m, robots: { index: false, follow: true } }; // หน้าว่างไม่ควรไปอยู่ใน Google
}
export default function Page() { return <Shelf page={1} />; }
