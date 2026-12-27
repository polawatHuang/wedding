import '../landing.css';
import '../pages.css';
import Script from 'next/script';
import Fan from '../../components/Fan.jsx';
import Names from '../../components/Names.jsx';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import { api } from '../../lib/page.js';
import { NAME, SITE, shop } from '../../lib/site.js';
import { A } from '../../lib/themes.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = meta(SITE, '/services', 'บริการของเรา การ์ดแต่งงาน ตอบรับแขก และเกมในงาน | JQ Wedding', 'การ์ดแต่งงานออนไลน์ 3D ระบบตอบรับและนับจำนวนแขก เกมคำถาม สุ่มชื่อแขก และบิงโกในงานแต่ง ครบในลิงก์เดียว');
const Shot = ({ id, alt }) => <img className="ph" src={`/shots/${id}.webp`} width="640" height="900" alt={alt} loading="lazy" />;

export default async function Page() {
  const { price, free, line, contact } = await shop(); const baht = price.toLocaleString('en-US');
  const List = ({ items }) => <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>;
  const names = ['การ์ดแต่งงานออนไลน์ 3D', 'ระบบตอบรับและดูแลแขก', 'เกมในงานแต่ง'];
  return (<div className="lp">
    <Ld data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'การ์ดแต่งงานออนไลน์', url: `${SITE}/services`, provider: { '@type': 'Organization', '@id': `${SITE}/#org`, name: NAME }, areaServed: 'TH', hasOfferCatalog: { '@type': 'OfferCatalog', name: 'บริการของเรา', itemListElement: names.map((n) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n } })) } }} />
    <Bar at="/services" />
    <main><section className="offer"><div><h1><span>ดูแลงานแต่งให้</span> <span>ตั้งแต่ส่งซอง</span> <span>จนถึงเกมสุดท้าย</span></h1><p className="lead">สามบริการอยู่ในการ์ดใบเดียว แขกจำแค่ลิงก์เดียว</p><div className="acts"><a className="go big" href="/create">เลือกธีม</a><a className="go big ghost" href="#card">ดูบริการ</a></div></div><Fan /></section>
      <div className="acts3">
        <section className="act dawn" id="card"><img className="bg" src={`${A}lotus/palms.webp`} alt="" loading="lazy" /><div className="tx"><p className="when">ก่อนวันงาน</p><h2>การ์ดเชิญ 3D</h2><p>แต่ละธีมมีวิธีเปิดซองและของนับถอยหลังเป็นของตัวเอง</p><List items={['แก้ข้อความ รูป และแผนที่ได้ทุกจุด', 'ตุ๊กตาเลือกทรงผม สีผิว และสีชุดให้เหมือนคุณ', 'แขกสลับไทยและอังกฤษได้', 'ใส่ชื่อแขกบนซองได้ทีละคน']} /><a className="go" href="/create">เลือกธีม</a></div>
          <div className="art trio"><Shot id="rose-count" alt="นาฬิกาพกนับถอยหลัง ธีมสวนกุหลาบ" /><Shot id="lotus-count" alt="ดอกบัวนับถอยหลัง ธีมบัวหลวงยามเช้า" /><Shot id="palace-count" alt="โคมระย้านับถอยหลัง ธีมวังทองยามเย็น" /></div></section>
        <section className="act eve"><img className="bg" src={`${A}palace/palms.webp`} alt="" loading="lazy" /><div className="tx"><p className="when">ระหว่างรอวันงาน</p><h2>ตอบรับและดูแลแขก</h2><p>แขกตอบในการ์ด คุณเปิดดูยอดได้ทุกเมื่อ ไม่ต้องไล่ถามทีละคน</p><List items={['นับจำนวนคนที่มาให้', 'เก็บคำอวยพรไว้ในที่เดียว', 'กดนำทาง ดูกำหนดการและสีชุดได้', 'รับของขวัญผ่านคิวอาร์ของคุณ']} /><a className="go" href="/create">ลองทำการ์ด</a></div>
          <div className="art tally"><Shot id="palace-rsvp" alt="แขกตอบรับคำเชิญ ธีมวังทองยามเย็น" /><ul aria-label="ตัวอย่างคำตอบของแขก"><li><b>แก๊งมัธยม</b> มา 4 คน</li><li><b>คุณป้าสมศรี</b> มา 2 คน</li><li><b>พี่บอล</b> มา 1 คน</li><li className="sum">รวมมา <b>7</b> คน</li></ul><small>ตัวอย่าง</small></div></section>
        <section className="act dark"><img className="bg" src={`${A}night/palms.webp`} alt="" loading="lazy" /><Names /><div className="tx"><p className="when">ในวันงาน</p><h2>เกมบนจอใหญ่ 3 เกม</h2><p>แขกสแกนแล้วเล่นด้วยมือถือตัวเอง คุณกดคุมจากมือถือ</p><List items={['เกมคำถาม ทีมบ่าวแข่งทีมสาว', 'สุ่มชื่อแขกแจกของรางวัล', 'บิงโกรูปคู่ของคุณ']} /><a className="go" href="/#games">ลองเล่นเกม</a></div><small className="eg">ชื่อแขกเป็นชื่อสมมติ</small></section></div>
      <section className="sum1"><h2>{free ? 'ช่วงทดลอง ใช้ได้ฟรีทั้งสามบริการ' : `ครบทั้งสามบริการ ${baht} บาทต่องาน`}</h2><p>{free ? `ไม่ต้องจ่ายเงิน จากปกติ ${baht} บาทต่องาน` : 'จ่ายครั้งเดียว ทำการ์ดให้เสร็จก่อนแล้วค่อยจ่ายตอนส่งแขก'}</p><div className="acts"><a className="go big" href="/create">ทำการ์ดฟรี</a><a className="go big ghost" href="/contact">ถามเราก่อน</a></div></section></main>
    <Foot line={line} contact={contact} /><Script src="/studio/track.js" data-api={api()} strategy="afterInteractive" /></div>);
}
