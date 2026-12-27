import './landing.css';
import Script from 'next/script';
import Landing from '../components/Landing.jsx';
import { api } from '../lib/page.js';
import { NAME, OWNER, SITE, faq, shop } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';

export const revalidate = 300;
const title = 'การ์ดแต่งงานออนไลน์ การ์ดเชิญงานแต่ง 3D ลองฟรี | JQ Wedding';
const about = ({ price, free }) => `ทำการ์ดเชิญงานแต่งออนไลน์ 3D เอง เลือกได้หลายธีม ใส่ชื่อแล้วเปิดซองดูได้ทันที ส่งทาง LINE แขกตอบรับในการ์ด พร้อมเกมคำถาม สุ่มชื่อแขก และบิงโก ${free ? 'ใช้ฟรีช่วงทดลอง' : `รวม ${price.toLocaleString('en-US')} บาท`}`;
export async function generateMetadata() {
  const description = about(await shop()); const images = [{ url: '/home.jpg', width: 1200, height: 630, alt: 'การ์ดแต่งงานออนไลน์ 3D บนมือถือสามธีม ของ JQ Wedding สมุทรปราการ' }];
  return {
    metadataBase: new URL(SITE), title, description, applicationName: NAME, robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 }, alternates: { canonical: '/' },
    openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, title, description, url: '/', images }, twitter: { card: 'summary_large_image', title, description, images },
    // รหัสยืนยันจาก Google Search Console แบบ HTML tag ใส่ใน Vercel ไม่ต้องแก้โค้ด
    ...(process.env.GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }),
  };
}
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };

export default async function Page() {
  const s = await shop(); const qa = faq(s); const description = about(s);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', name: NAME, alternateName: 'JQ Wedding', url: `${SITE}/`, inLanguage: 'th' },
    { '@type': 'Product', name: 'การ์ดแต่งงานออนไลน์ 1 งาน', brand: { '@type': 'Brand', name: NAME }, description, image: [`${SITE}/home.jpg`, ...THEMES.slice(0, 6).map((t) => `${SITE}/studio/og/${t.id}.jpg`)], offers: { '@type': 'Offer', price: s.free ? 0 : s.price, priceCurrency: 'THB', availability: 'https://schema.org/InStock', url: `${SITE}/#price`, seller: { '@id': `${SITE}/#org` } } },
    { '@type': 'FAQPage', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME, url: `${SITE}/`, logo: `${SITE}/brand/avatar.png`, email: OWNER.email, contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+66${OWNER.phone.slice(1)}`, email: OWNER.email, availableLanguage: 'th' } },
  ] };
  return (<>
    {/* ลิงก์แก้ไขและขากลับจาก LINE Login รุ่นเดิมชี้มาหน้าแรก ต้องส่งต่อก่อนหน้านี้วาด */}
    <script dangerouslySetInnerHTML={{ __html: "(function(h){if(/^#edit=/.test(h))location.replace('/create'+h);else if(/^#login=/.test(h)){var b='';try{b=localStorage['wedding-back']||''}catch(e){}location.replace((/^\\/(create|games|live|my)$/.test(b)?b:'/my')+h)}})(location.hash)" }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <Landing {...s} qa={qa} />
    <Script src="/studio/track.js" data-api={api()} strategy="afterInteractive" />
    <Script src="/studio/chat.js" strategy="lazyOnload" />
  </>);
}
