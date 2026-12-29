import Shut from './Shut.jsx';
import { NAME, OWNER, lineUrl, tel } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';

/* แถบบน เมนูมือถือ และท้ายเว็บ ใช้ร่วมกันทุกหน้าที่ขายของ */
export const PAGES = [['/services', 'บริการ'], ['/about', 'เกี่ยวกับเรา'], ['/contact', 'ติดต่อเรา']];
// ปุ่ม "ทำการ์ดฟรี" อยู่ข้างเมนูเสมอ เมนูจึงไม่ต้องมี "ธีม" ซ้ำ ใช้ที่ว่างให้เสียงจากลูกค้าแทน
const SALE = [['/reviews', 'รีวิวจากลูกค้า'], ['/games', 'เกม'], ['/#price', 'ราคา']];

// ไอคอนลายเส้นน้ำหนักเดียวกันทุกอัน กวาดตาหาเมนูบนจอเล็กได้เร็วกว่าอ่านทีละบรรทัด
const ICONS = {
  '/reviews': <path d="M12 4l2.400 4.900 5.400.8-3.900 3.800.9 5.400L12 16.400 7.200 18.900l.9-5.400L4.200 9.700l5.400-.8z" />,
  '/games': <><rect x="4.500" y="4.500" width="15" height="15" rx="4" /><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" strokeWidth="2.400" /></>,
  '/#price': <><path d="M12.300 4H19a1 1 0 011 1v6.700a2 2 0 01-.6 1.400l-6.300 6.300a2 2 0 01-2.800 0l-5.700-5.700a2 2 0 010-2.800l6.300-6.300A2 2 0 0112.300 4z" /><path d="M15.700 8.300h.01" strokeWidth="2.400" /></>,
  '/services': <><path d="M4 10.500h16V19a1 1 0 01-1 1H5a1 1 0 01-1-1zM3.500 7h17v3.500h-17zM12 7v13" /><path d="M12 7C9 7 7 6 7 4.600 7 2.600 11 3 12 7c1-4 5-4.400 5-2.400C17 6 15 7 12 7z" /></>,
  '/articles': <path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zm0 0v14" />,
  '/about': <path d="M12 20C5 15 3 11.800 3 8.700A4.600 4.600 0 0112 7a4.600 4.600 0 019 1.700c0 3.100-2 6.300-9 11.300z" />,
  '/contact': <path d="M4 5.500h16a1 1 0 011 1v9.500a1 1 0 01-1 1h-8l-5 4v-4H4a1 1 0 01-1-1V6.500a1 1 0 011-1zM8 10h8M8 13h5" />,
  '/my': <><path d="M5.500 5.500h13A1.500 1.500 0 0120 7v12a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 014 19V7a1.500 1.500 0 011.500-1.500zM8 3.200v4M16 3.200v4" /><path d="M12 17.800c-2.900-2-3.900-3.300-3.900-4.700a2 2 0 013.900-.6 2 2 0 013.900.6c0 1.400-1 2.700-3.900 4.700z" fill="currentColor" /></>,
};
export const Icon = ({ to }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{ICONS[to]}</svg>;

/** เมนูบทความขึ้นเองเมื่อมีบทความแรก */
export const pages = (news) => (news ? [PAGES[0], ['/articles', 'บทความ'], ...PAGES.slice(1)] : PAGES);
export function Menu({ at, news }) {
  return (<details className="menu"><summary aria-label="เมนู"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16" /><path d="M4 16h16" /></svg><Shut /></summary>
    <nav aria-label="เมนู">{[...SALE, ...pages(news)].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}><Icon to={u} />{n}</a>)}<a className="mine" href="/my" aria-current={at === '/my' ? 'page' : undefined}><Icon to="/my" />งานของฉัน</a></nav></details>);
}
export function Bar({ at, news }) {
  return (<header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ">{[...SALE, ...pages(news)].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}>{n}</a>)}</nav><a className="login plain" href="/my" aria-current={at === '/my' ? 'page' : undefined}><Icon to="/my" />งานของฉัน</a><a className="go" href="/create#themes">ทำการ์ดฟรี</a><Menu at={at} news={news} /></header>);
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
