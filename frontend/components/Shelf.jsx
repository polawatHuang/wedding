import Script from 'next/script';
import { notFound } from 'next/navigation';
import { shelf, picture, thaiDay } from '../lib/articles.js';
import { api } from '../lib/page.js';
import { SITE, shop } from '../lib/site.js';
import Pager from './Pager.jsx';
import Seek from './Seek.jsx';
import { Bar, Foot, Ld } from './Site.jsx';

export const pageUrl = (n) => (n > 1 ? `/articles/page/${n}` : '/articles');
/** หน้ารวมบทความ ใช้ร่วมกันทุกเลขหน้า */
export default async function Shelf({ page }) {
  const [{ list, pages, find }, { line, social, news }] = await Promise.all([shelf(page), shop()]); if (page > 1 && !list.length) notFound();
  const cards = <><ul>{list.map((a, i) => <li key={a.slug}><a href={`/articles/${a.slug}`}>{a.cover ? <img src={picture(a.cover)} alt="" loading={i ? 'lazy' : 'eager'} /> : <span className="blank" aria-hidden="true">JQ</span>}<div><h2>{a.title}</h2><p>{a.summary}</p><time dateTime={a.published_at}>{thaiDay(a.published_at)}</time></div></a></li>)}</ul><Pager page={page} pages={pages} to={pageUrl} /></>;
  return (<div className="lp">
    {list.length > 0 && <Ld data={{ '@context': 'https://schema.org', '@type': 'Blog', name: 'บทความงานแต่ง JQ Wedding', url: `${SITE}${pageUrl(page)}`, inLanguage: 'th', publisher: { '@id': `${SITE}/#org` }, blogPost: list.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: `${SITE}/articles/${a.slug}`, datePublished: a.published_at })) }} />}
    <Bar at="/articles" news={news} />
    <main><section className="shelf"><h1>บทความงานแต่ง{page > 1 && ` หน้า ${page}`}</h1><p className="lead">เรื่องการ์ด การเชิญแขก และวันงาน อ่านจบแล้วใช้ได้เลย</p>
      {list.length === 0 && <p className="none">กำลังเตรียมบทความแรก ระหว่างนี้ลอง<a href="/create#themes">เลือกธีมการ์ด</a>ดูก่อนได้</p>}
      {find && list.length > 0 ? <Seek base={api()}>{cards}</Seek> : cards}</section></main>
    <Foot line={line} social={social} news={news} /><Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
