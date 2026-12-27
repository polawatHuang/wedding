import '../landing.css';
import '../articles.css';
import Script from 'next/script';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import { articles, picture, thaiDay } from '../../lib/articles.js';
import { api } from '../../lib/page.js';
import { SITE, shop } from '../../lib/site.js';

export const revalidate = 60;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export async function generateMetadata() {
  const m = meta(SITE, '/articles', 'บทความงานแต่ง การ์ดเชิญ และไอเดียวันงาน | JQ Wedding', 'เคล็ดลับทำการ์ดแต่งงานออนไลน์ ข้อความเชิญแขก การตอบรับ และไอเดียสนุก ๆ ในงานแต่ง อ่านจบแล้วใช้ได้เลย');
  return (await articles()).length ? m : { ...m, robots: { index: false, follow: true } }; // หน้าว่างไม่ควรไปอยู่ใน Google
}

export default async function Page() {
  const [list, { line, social, news }] = await Promise.all([articles(), shop()]);
  return (<div className="lp">
    {list.length > 0 && <Ld data={{ '@context': 'https://schema.org', '@type': 'Blog', name: 'บทความงานแต่ง JQ Wedding', url: `${SITE}/articles`, inLanguage: 'th', publisher: { '@id': `${SITE}/#org` }, blogPost: list.slice(0, 20).map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: `${SITE}/articles/${a.slug}`, datePublished: a.published_at })) }} />}
    <Bar at="/articles" news={news} />
    <main><section className="shelf"><h1>บทความงานแต่ง</h1><p className="lead">เรื่องการ์ด การเชิญแขก และวันงาน อ่านจบแล้วใช้ได้เลย</p>
      {list.length === 0 && <p className="none">กำลังเตรียมบทความแรก ระหว่างนี้ลอง<a href="/create#themes">เลือกธีมการ์ด</a>ดูก่อนได้</p>}
      <ul>{list.map((a, i) => <li key={a.slug}><a href={`/articles/${a.slug}`}>{a.cover ? <img src={picture(a.cover)} alt="" loading={i ? 'lazy' : 'eager'} /> : <span className="blank" aria-hidden="true">JQ</span>}<div><h2>{a.title}</h2><p>{a.summary}</p><time dateTime={a.published_at}>{thaiDay(a.published_at)}</time></div></a></li>)}</ul></section></main>
    <Foot line={line} social={social} news={news} /><Script src="/studio/track.js" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
