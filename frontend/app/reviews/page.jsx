import '../landing.css';
import '../pages.css';
import Script from 'next/script';
import { Cards, Stars } from '../../components/Reviews.jsx';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import { api } from '../../lib/page.js';
import { reviews } from '../../lib/reviews.js';
import { NAME, SITE, shop } from '../../lib/site.js';
import Fan from '../../components/Fan.jsx';

export const revalidate = 60;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = meta(SITE, '/reviews', 'รีวิวจากลูกค้า | JQ Wedding สมุทรปราการ การ์ดแต่งงานออนไลน์ 3D', 'เสียงจากคู่บ่าวสาวที่ทำการ์ดแต่งงานออนไลน์ 3D กับ JQ Wedding สมุทรปราการ เขียนโดยคู่ที่ใช้จริงเท่านั้น');

export default async function Page() {
  const [{ line, social, news, free }, got] = await Promise.all([shop(), reviews()]);
  // ข้อความตัวอย่างของร้านห้ามขึ้นหน้านี้ ผู้อ่านจะเข้าใจผิดว่าเป็นลูกค้าจริง
  const list = got && !got.sample ? got.list : []; const n = list.length, avg = n ? list.reduce((t, r) => t + r.rating, 0) / n : 0;
  return (<div className="lp">
    {n > 0 && <Ld data={{ '@context': 'https://schema.org', '@type': 'CollectionPage', url: `${SITE}/reviews`, name: `รีวิวจากลูกค้า ${NAME}` }} />}
    <Bar at="/reviews" news={news} />
    <main className="voices"><div className="head"><h1>รีวิวจากลูกค้า</h1><p>เขียนโดยคู่ที่ทำการ์ดกับเราจริงเท่านั้น</p>{n > 0 && <div className="avg"><b>{avg.toFixed(1)}</b><Stars n={Math.round(avg)} /><span>จาก {n} รีวิว</span></div>}</div>
      {n > 0 ? <section className="praise"><ul aria-label="รีวิวจากลูกค้า"><Cards list={list} /></ul></section>
        : <section className="first"><Fan /><h2>รีวิวแรกกำลังรอคู่ของคุณ</h2><p>{free ? <><span>ตอนนี้ทดลองฟรีทุกอย่าง</span> <span>ทำเสร็จแล้วเล่าให้คู่อื่นฟังได้เลย</span></> : 'ทำการ์ดเสร็จแล้วเล่าให้คู่อื่นฟังได้จากหน้างานของฉัน'}</p><p>ระหว่างนี้แตะการ์ดด้านบน เปิดดูของจริงได้เลย</p><div className="acts"><a className="go big" href="/create#themes">เลือกธีมการ์ด</a><a className="go big ghost" href="/my#review">เขียนรีวิว</a></div></section>}
      {n > 0 && <section className="dusk"><h2>มาทำการ์ดของคุณกัน</h2><p>เลือกธีม ใส่ชื่อสองคน แล้วเปิดซองดูได้เลย</p><div className="acts"><a className="go big" href="/create#themes">เลือกธีมการ์ด</a><a className="go big ghost" href="/my#review">เขียนรีวิว</a></div></section>}</main>
    <Foot line={line} social={social} news={news} /><Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
