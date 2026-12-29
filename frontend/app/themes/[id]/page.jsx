import '../../landing.css';
import Script from 'next/script';
import { notFound } from 'next/navigation';
import { Bar, Foot } from '../../../components/Site.jsx';
import ThemeTry from '../../../components/ThemeTry.jsx';
import { api } from '../../../lib/page.js';
import { NAME, SITE, shop } from '../../../lib/site.js';
import { related } from '../../../lib/catalog.js';
import { STORY, THEMES } from '../../../lib/themes.js';

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => THEMES.map(({ id }) => ({ id }));
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
const pick = async (params) => { const { id } = await params; const t = THEMES.find((x) => x.id === id); if (!t) notFound(); return { ...t, ...STORY[id] }; };

export async function generateMetadata({ params }) {
  const t = await pick(params); const title = `การ์ดแต่งงานออนไลน์ ธีม${t.name} | JQ Wedding`; const description = `${t.line} ใส่ชื่อสองคนแล้วเปิดซองดูได้ทันที เหมาะกับ${t.fit}`; const url = `/themes/${t.id}`;
  const images = [{ url: `/studio/og/${t.id}.jpg?v=5`, width: 1200, height: 630, alt: `การ์ดแต่งงานออนไลน์ธีม${t.name}` }];
  return { metadataBase: new URL(SITE), title, description, robots: { index: true, follow: true, 'max-image-preview': 'large' }, alternates: { canonical: url }, openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, title, description, url, images }, twitter: { card: 'summary_large_image', title, description, images } };
}

/** หน้ารายละเอียดธีม: ภาพจากการ์ดจริงทุกภาพ คนที่ค้นหาธีมเจอสิ่งที่จะได้จริง */
export default async function Page({ params }) {
  const t = await pick(params); const { price, free, line, social, news } = await shop(); const shot = (n) => `/shots/${t.id}-${n}.webp?v=5`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'การ์ดแต่งงานออนไลน์', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: `ธีม${t.name}`, item: `${SITE}/themes/${t.id}` }] };
  return (<div className="lp">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <Bar news={news} />
    <main>
      <ThemeTry id={t.id} name={t.name} shot={shot('hero')}><h1><span>การ์ดแต่งงานออนไลน์</span> <span>ธีม{t.name}</span></h1><p>{t.scene}</p></ThemeTry>
      <section className="tell"><h2>สิ่งที่แขกจะเจอในธีมนี้</h2><div>
        <article><img src={shot('count')} width="640" height="900" alt={`นับถอยหลังวันแต่งงาน ธีม${t.name}`} loading="lazy" /><h3>นับถอยหลังถึงวันงาน</h3><p>{t.count}</p></article>
        <article><img src={shot('place')} width="640" height="900" alt={`สถานที่จัดงานในการ์ด ธีม${t.name}`} loading="lazy" /><h3>สถานที่และแผนที่</h3><p>แขกกดนำทางด้วย Google Maps ได้จากในการ์ด</p></article>
        <article><img src={shot('rsvp')} width="640" height="900" alt={`ตอบรับคำเชิญในการ์ด ธีม${t.name}`} loading="lazy" /><h3>ตอบรับคำเชิญ</h3><p>{t.reply} ระบบนับจำนวนคนให้</p></article></div>
        <dl><dt>โทนสี</dt><dd>{t.tone}</dd><dt>เหมาะกับ</dt><dd>{t.fit}</dd><dt>มีครบในใบเดียว</dt><dd>แกลเลอรีรูป กำหนดการ สีชุดแขก เมนูอาหาร คิวอาร์ของขวัญ และเกมวันงาน สลับไทยและอังกฤษได้</dd><dt>ราคา</dt><dd>{free ? `ใช้ฟรีช่วงทดลอง ปกติ ${price.toLocaleString('en-US')} บาทต่องาน` : `${price.toLocaleString('en-US')} บาทต่องาน จ่ายครั้งเดียว`} เปลี่ยนเป็นธีมอื่นได้ <a href="/#price">ดูสิ่งที่ได้ทั้งหมด</a></dd></dl></section>
      <section className="more"><h2>ดูธีมอื่น</h2><ul>{related(t).map((x) => <li key={x.id}><a href={`/themes/${x.id}`}><img src={`/shots/${x.id}-hero.webp?v=5`} width="585" height="1266" alt="" loading="lazy" /><span>ธีม{x.name}</span></a></li>)}</ul></section>
    </main>
    <Foot line={line} social={social} news={news} />
    <Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" />
  </div>);
}
