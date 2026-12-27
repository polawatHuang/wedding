import '../landing.css';
import '../pages.css';
import '../my.css';
import Script from 'next/script';
import { OwnerScripts } from '../../components/OwnerScripts.jsx';
import Party from '../../components/Party.jsx';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import { api } from '../../lib/page.js';
import { NAME, SITE, shop } from '../../lib/site.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = meta(SITE, '/games', 'เกมในงานแต่ง ตอบคำถาม สุ่มผู้โชคดี บิงโก | JQ Wedding', 'เปิดห้องเกมงานแต่งได้ในนาทีเดียว แขกสแกนคิวอาร์แล้วเล่นด้วยมือถือ ไม่ต้องโหลดแอป มีเกมตอบคำถามแบ่งทีม สุ่มชื่อแขก และบิงโกบนจอใหญ่');
export default async function Page() {
  const { price, free, line, social, news } = await shop();
  return (<div className="lp"><Ld data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'เกมในงานแต่งงาน', url: `${SITE}/games`, provider: { '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME }, areaServed: 'TH' }} />
    <OwnerScripts api={api()} /><Bar at="/games" news={news} /><main><Party price={price} free={free} host={SITE.replace(/^https?:\/\//, '')} /></main><Foot line={line} social={social} news={news} /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
