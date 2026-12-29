import '../../landing.css';
import '../../articles.css';
import Script from 'next/script';
import { notFound } from 'next/navigation';
import Prose from '../../../components/Prose.jsx';
import { Bar, Foot, Ld } from '../../../components/Site.jsx';
import { article, articles, picture, thaiDay } from '../../../lib/articles.js';
import { blocks, inline, minutes } from '../../../lib/markup.js';
import { api } from '../../../lib/page.js';
import { NAME, SITE, org, shop } from '../../../lib/site.js';

export const revalidate = 60;
export const generateStaticParams = async () => (await articles()).map(({ slug }) => ({ slug }));
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
const pick = async (params) => (await article((await params).slug)) || notFound();
const image = (a) => new URL(a.cover ? picture(a.cover) : '/home.jpg', SITE).href;

export async function generateMetadata({ params }) {
  const a = await pick(params); const url = `/articles/${a.slug}`; const title = `${a.title} | JQ Wedding`; const images = [{ url: image(a), alt: a.title }];
  return { metadataBase: new URL(SITE), title, description: a.summary, robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 }, alternates: { canonical: url }, openGraph: { type: 'article', locale: 'th_TH', siteName: NAME, title: a.title, description: a.summary, url, images, publishedTime: a.published_at, modifiedTime: a.updated_at }, twitter: { card: 'summary_large_image', title: a.title, description: a.summary, images } };
}

export default async function Page({ params }) {
  const a = await pick(params); const [all, s] = await Promise.all([articles(), shop()]); const url = `${SITE}/articles/${a.slug}`; const i = all.findIndex((x) => x.slug === a.slug); const more = [...all.slice(i + 1), ...all.slice(0, Math.max(i, 0))].slice(0, 3); // ต่อจากเรื่องนี้ไปเรื่อย ๆ ทุกบทความจึงมีคนลิงก์ถึง
  const heads = blocks(a.body).filter((b) => b.kind === 'h2'); const plain = (t) => inline(t).map((x) => (typeof x === 'string' ? x : x.b || x.a)).join('');
  return (<div className="lp">
    <Ld data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: a.title, description: a.summary, image: [image(a)], datePublished: a.published_at, dateModified: a.updated_at, inLanguage: 'th', mainEntityOfPage: url, author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'BreadcrumbList', itemListElement: [['หน้าแรก', `${SITE}/`], ['บทความ', `${SITE}/articles`], [a.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }, org(s)] }} />
    <Bar at="/articles" news={s.news} />
    <main><article className="story">
      <header><p><a href="/articles">บทความทั้งหมด</a></p><h1>{a.title}</h1><p className="lead">{a.summary}</p><p className="by"><time dateTime={a.published_at}>{thaiDay(a.published_at)}</time> <span>อ่าน {minutes(a.body)} นาที</span></p></header>
      {a.cover && <img className="cover" src={picture(a.cover)} alt={a.title} fetchPriority="high" />}
      <div className="cols">{heads.length > 2 && <nav className="toc" aria-label="ในบทความนี้"><b>ในบทความนี้</b><ol>{heads.map((h) => <li key={h.id}><a href={`#${h.id}`}>{plain(h.text)}</a></li>)}</ol></nav>}<Prose text={a.body} pic={picture} /></div></article>
      <section className="invite"><img src="/studio/assets/gift-front-s.webp" width="520" height="375" alt="" loading="lazy" /><h2>ใส่ชื่อสองคน แล้วเปิดซองดู</h2><p>เลือกธีมที่เข้ากับงานของคุณ ลองทำได้ฟรี ไม่ต้องสมัครสมาชิก</p><a className="go big" href="/create#themes">เลือกธีมการ์ด</a></section>
      {more.length > 0 && <section className="shelf next"><h2>อ่านต่อ</h2><ul>{more.map((x) => <li key={x.slug}><a href={`/articles/${x.slug}`}>{x.cover ? <img src={picture(x.cover)} alt="" loading="lazy" /> : <span className="blank" aria-hidden="true">JQ</span>}<div><h3>{x.title}</h3><time dateTime={x.published_at}>{thaiDay(x.published_at)}</time></div></a></li>)}</ul></section>}
    </main>
    <Foot line={s.line} social={s.social} news={s.news} /><Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
