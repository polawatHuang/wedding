import { NAME, lineUrl } from '../lib/site.js';
import { THEMES } from '../lib/themes.js';

/* แถบบน เมนูมือถือ และท้ายเว็บ ใช้ร่วมกันทุกหน้าที่ขายของ */
export const PAGES = [['/services', 'บริการ'], ['/about', 'เกี่ยวกับเรา'], ['/contact', 'ติดต่อเรา']];
const SALE = [['/#themes', 'ธีม'], ['/#games', 'เกม'], ['/#price', 'ราคา']];

/** เมนูของจอแคบ ใช้ details จึงเปิดได้แม้สคริปต์ยังโหลดไม่เสร็จ */
export function Menu({ signin, at }) {
  return (<details className="menu"><summary aria-label="เมนู"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg></summary>
    <nav aria-label="เมนู">{[...SALE, ...PAGES].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}>{n}</a>)}{signin && <a href="/create#line">การ์ดของฉัน</a>}</nav></details>);
}
export function Bar({ at }) {
  return (<header className="topbar"><a className="brand" href="/"><img src="/brand/header-wine.svg" width="165" height="52" alt={NAME} /></a><nav aria-label="หัวข้อ">{[...SALE, ...PAGES].map(([u, n]) => <a key={u} href={u} aria-current={u === at ? 'page' : undefined}>{n}</a>)}</nav><a className="go" href="/create">ทำการ์ดฟรี</a><Menu at={at} /></header>);
}
/** ปีเปลี่ยนเองตามเวลาไทย */
export const Copyright = () => <p className="copyright" suppressHydrationWarning>© {new Date(Date.now() + 7 * 36e5).getUTCFullYear()} {NAME} สงวนลิขสิทธิ์</p>;
export function Foot({ line, contact }) {
  return (<footer><p className="brand"><img src="/brand/header-white.svg" width="165" height="52" alt={NAME} loading="lazy" />การ์ดแต่งงานออนไลน์</p><nav aria-label="ธีมการ์ดแต่งงาน">{THEMES.slice(0, 6).map((t) => <a key={t.id} href={`/themes/${t.id}`}>ธีม{t.name}</a>)}</nav><nav aria-label="ท้ายหน้า">{PAGES.map(([u, n]) => <a key={u} href={u}>{n}</a>)}<a href="/#faq">คำถามที่พบบ่อย</a><a href="/terms">ข้อตกลง</a><a href="/refund">เงื่อนไขคืนเงิน</a><a href="/privacy">ข้อมูลส่วนตัว</a></nav>{line ? <p><a href={lineUrl(line)} target="_blank" rel="noopener">ทัก LINE {line}</a></p> : contact && <p>{contact}</p>}<Copyright /></footer>);
}
export const meta = (site, path, title, description) => ({ metadataBase: new URL(site), title, description, robots: { index: true, follow: true, 'max-image-preview': 'large' }, alternates: { canonical: path }, openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, title, description, url: path, images: [{ url: '/home.jpg', width: 1200, height: 630, alt: 'การ์ดแต่งงานออนไลน์ 3D ของ JQ Wedding สมุทรปราการ' }] }, twitter: { card: 'summary_large_image', title, description, images: ['/home.jpg'] } });
export const Ld = ({ data }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
