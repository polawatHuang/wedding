import './landing.css';
import Script from 'next/script';
import Landing from '../components/Landing.jsx';
import { api } from '../lib/page.js';
import { NAME, SITE, faq, shop } from '../lib/site.js';

export const revalidate = 300;
const title = 'การ์ดแต่งงานออนไลน์ 3D ลองทำฟรี | วันวิวาห์ WanWiwa';
const description = 'ใส่ชื่อสองคน แล้วเปิดซองดูการ์ดแต่งงานออนไลน์ของคุณทันที แก้ได้ทุกจุด ส่งทาง LINE แขกตอบรับในการ์ด พร้อมเกมวันงาน จ่ายครั้งเดียวต่องาน';
export const metadata = {
  metadataBase: new URL(SITE), title, description, robots: { index: true, follow: true }, alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, title, description, url: '/', images: [{ url: '/home.jpg', width: 1200, height: 630, alt: 'การ์ดแต่งงานออนไลน์สามธีม สวนกุหลาบ บัวหลวง และคืนดาว' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/home.jpg'] },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };

export default async function Page() {
  const s = await shop(); const qa = faq(s);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: NAME, alternateName: ['วันวิวาห์', 'WanWiwa'], url: `${SITE}/`, inLanguage: 'th' },
    { '@type': 'Product', name: 'การ์ดแต่งงานออนไลน์ 1 งาน', brand: { '@type': 'Brand', name: NAME }, description, image: `${SITE}/home.jpg`, offers: { '@type': 'Offer', price: s.price, priceCurrency: 'THB', availability: 'https://schema.org/InStock', url: `${SITE}/#price` } },
    { '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'Organization', name: NAME, url: `${SITE}/`, logo: `${SITE}/brand/avatar.png` },
  ] };
  return (<>
    {/* ลิงก์แก้ไขและขากลับจาก LINE Login รุ่นเดิมชี้มาหน้าแรก ต้องส่งต่อก่อนหน้านี้วาด */}
    <script dangerouslySetInnerHTML={{ __html: "if(/^#(edit|login)=/.test(location.hash))location.replace('/create'+location.hash)" }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <Landing {...s} qa={qa} />
    <Script src="/studio/track.js" data-api={api()} strategy="afterInteractive" />
    <Script src="/studio/chat.js" strategy="lazyOnload" />
  </>);
}
