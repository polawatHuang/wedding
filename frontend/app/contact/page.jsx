import '../landing.css';
import '../pages.css';
import Script from 'next/script';
import QRCode from 'qrcode';
import { Copy, Letter } from '../../components/Letter.jsx';
import { Bar, Foot, Ld, meta } from '../../components/Site.jsx';
import { api } from '../../lib/page.js';
import { OWNER, SITE, lineUrl, org, shop, tel } from '../../lib/site.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = meta(SITE, '/contact', 'ติดต่อเรา ทำการ์ดแต่งงานออนไลน์ | JQ Wedding สมุทรปราการ', `ทัก LINE ${OWNER.line} โทร ${tel(OWNER.phone)} หรืออีเมล สอบถามเรื่องการ์ดแต่งงานออนไลน์ ธีม และเกมวันงาน`);

export default async function Page() {
  const s = await shop(); const { line, social, news } = s; const url = lineUrl(line); const qr = await QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#5c1420', light: '#0000' } });
  return (<div className="lp">
    <Ld data={{ '@context': 'https://schema.org', '@type': 'ContactPage', url: `${SITE}/contact`, mainEntity: org(s) }} />
    <Bar at="/contact" news={news} />
    <main><section className="reach"><Letter name={OWNER.name} />
      <div className="ways"><h1>ติดต่อเรา</h1><p className="lead">เลือกทางที่สะดวก ทาง LINE ส่งรูปหรือลิงก์การ์ดมาให้ดูได้เลย</p>
        <a className="chatus" href={url} target="_blank" rel="noopener"><span><small>LINE</small><b>{line}</b><em>ทักแชต</em></span><i className="qr" role="img" aria-label={`คิวอาร์ LINE ${line}`} dangerouslySetInnerHTML={{ __html: qr }} /></a>
        <ul><li><a href={`tel:${OWNER.phone}`}><small>โทร</small><b>{tel(OWNER.phone)}</b></a><Copy text={OWNER.phone} label="เบอร์โทร" /></li><li><a href={`mailto:${OWNER.email}`}><small>อีเมล</small><b>{OWNER.email}</b></a><Copy text={OWNER.email} label="อีเมล" /></li>{social.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener"><small>ติดตามร้าน</small><b>{n}</b></a></li>)}</ul>
        <p className="who">ผู้ติดต่อ <b>{OWNER.name}</b> <a href="/contact/card.vcf">บันทึกลงรายชื่อ</a></p></div></section>
      <section className="quick"><h2>อาจตอบได้เร็วกว่ารอเรา</h2><nav aria-label="เรื่องที่ถามบ่อย"><a href="/#faq">คำถามที่พบบ่อย</a><a href="/create#themes">เลือกธีมแล้วลองทำ</a><a href="/#price">ราคาและสิ่งที่ได้</a><a href="/refund">ขอคืนเงิน</a></nav></section></main>
    <Foot line={line} social={social} news={news} /><Script src="/studio/track.js?v=2" data-api={api()} strategy="afterInteractive" /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>);
}
