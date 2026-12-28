import { NAME, OWNER, lineUrl, tel } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';

/* แถบบน เมนูมือถือ และท้ายเว็บ ใช้ร่วมกันทุกหน้าที่ขายของ */
export const PAGES = [['/services', 'บริการ'], ['/about', 'เกี่ยวกับเรา'], ['/contact', 'ติดต่อเรา']];
// ปุ่ม "เลือกธีมการ์ด" อยู่ข้างเมนูเสมอ เมนูจึงไม่ต้องมี "ธีม" ซ้ำ ใช้ที่ว่างให้เสียงจากลูกค้าแทน
const SALE = [['/reviews', 'รีวิวจากลูกค้า'], ['/games', 'เกม'], ['/#price', 'ราคา']];

/** เมนูบทความขึ้นเองเมื่อมีบทความแรก */
export const pages = (news) => (news ? [PAGES[0], ['/articles', 'บทความ'], ...PAGES.slice(1)] : PAGES);
export function Menu({ at, news }) {
  return (<details className="menu"><summary aria-label="เมนู"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg></summary>
    <nav aria-label="เมนู">{[...SALE, ...pages(news)].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}>{n}</a>)}<a href="/my" aria-current={at === '/my' ? 'page' : undefined}>งานของฉัน</a></nav></details>);
}
export function Bar({ at, news }) {
  return (<header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ">{[...SALE, ...pages(news)].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}>{n}</a>)}</nav><a className="login plain" href="/my" aria-current={at === '/my' ? 'page' : undefined}>งานของฉัน</a><a className="go" href="/create#themes">เลือกธีมการ์ด</a><Menu at={at} news={news} /></header>);
}
/** ปีเปลี่ยนเองตามเวลาไทย */
export const Copyright = () => <p className="copyright" suppressHydrationWarning>© {new Date(Date.now() + 7 * 36e5).getUTCFullYear()} {NAME} สงวนลิขสิทธิ์</p>;
const Col = ({ name, items }) => <nav aria-label={name}><h2>{name}</h2><ul>{items.map(([u, n]) => <li key={u}><a href={u}>{n}</a></li>)}</ul></nav>;
export function Foot({ line, social = [], news }) {
  return (<footer><div className="cols">
    <div className="who"><a href="/" className="brand"><img src="/brand/header-white.svg" width="165" height="52" alt={NAME} loading="lazy" /></a><p>การ์ดแต่งงานออนไลน์ 3D พร้อมเกมในงาน อยู่ในลิงก์เดียว</p><a className="line" href={lineUrl(line)} target="_blank" rel="noopener">ทัก LINE {line}</a>{social.length > 0 && <ul className="social">{social.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener">{n}</a></li>)}</ul>}</div>
    <Col name="ธีมการ์ด" items={THEMES.slice(0, 6).map((t) => [`/themes/${t.id}`, t.name])} />
    <Col name="บริการ" items={[['/services', 'บริการทั้งหมด'], ['/games', 'เกมในงาน'], ['/#price', 'ราคา'], ...(news ? [['/articles', 'บทความ']] : []), ['/reviews', 'รีวิวจากลูกค้า'], ['/about', 'เกี่ยวกับเรา']]} />
    <Col name="ช่วยเหลือ" items={[['/#faq', 'คำถามที่พบบ่อย'], ['/refund', 'เงื่อนไขคืนเงิน']]} />
    <Col name="ติดต่อ" items={[[`tel:${OWNER.phone}`, tel(OWNER.phone)], [`mailto:${OWNER.email}`, OWNER.email], ['/contact', 'ช่องทางทั้งหมด']]} />
  </div><div className="legal"><Copyright /><nav aria-label="ข้อกำหนดและความเป็นส่วนตัว"><a href="/terms">ข้อกำหนดการใช้บริการ (Terms)</a><a href="/privacy">นโยบายความเป็นส่วนตัว (Privacy)</a></nav></div></footer>);
}
export const meta = (site, path, title, description) => ({ metadataBase: new URL(site), title, description, robots: { index: true, follow: true, 'max-image-preview': 'large' }, alternates: { canonical: path }, openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, title, description, url: path, images: [{ url: '/home.jpg', width: 1200, height: 630, alt: 'การ์ดแต่งงานออนไลน์ 3D ของ JQ Wedding สมุทรปราการ' }] }, twitter: { card: 'summary_large_image', title, description, images: ['/home.jpg'] } });
export const Ld = ({ data }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
