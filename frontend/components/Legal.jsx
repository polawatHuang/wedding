import '../app/landing.css';
import '../app/pages.css';
import Script from 'next/script';
import { api } from '../lib/page.js';
import { shop } from '../lib/site.js';
import { Bar, Foot } from './Site.jsx';

/** โครงของหน้าข้อกำหนด ความเป็นส่วนตัว และคืนเงิน มีเมนูกับท้ายเว็บเหมือนหน้าอื่น คนที่เปิดจาก LINE หรือ Google จึงไปต่อได้ทุกหน้า */
export default async function Legal({ at, title, lead, children }) {
  const { line, social, news } = await shop();
  return (<div className="lp"><Bar at={at} news={news} />
    <main><article className="doc"><h1>{title}</h1><p className="lead">{lead}</p>{children}</article></main>
    <Foot line={line} social={social} news={news} /><Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
