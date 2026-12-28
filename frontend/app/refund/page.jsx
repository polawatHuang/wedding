import Legal from '../../components/Legal.jsx';
import { NAME, SITE, lineUrl, shop } from '../../lib/site.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = { metadataBase: new URL(SITE), title: 'เงื่อนไขคืนเงิน | JQ Wedding สมุทรปราการ', description: 'คืนเงินเต็มจำนวนภายใน 7 วันหลังจ่าย ถ้ายังไม่ได้สร้างลิงก์ให้แขก แจ้งแอดมินทาง LINE', robots: { index: true }, alternates: { canonical: '/refund' }, openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, url: '/refund', images: ['/home.jpg'] } };
export default async function Page() {
  const { free, contact, line } = await shop();
  return (
    <Legal at="/refund" title="เงื่อนไขคืนเงิน" lead="เปลี่ยนใจได้ คืนเต็มจำนวน เมื่อครบทั้งสองข้อ">{free && <p><b>ช่วงทดลอง ใช้ฟรี ไม่มีการเก็บเงิน</b> เงื่อนไขนี้ใช้กับรายการที่จ่ายเงินแล้ว</p>}
      <ul><li>แจ้งภายใน 7 วันหลังจ่ายเงิน</li><li>ยังไม่ได้สร้างลิงก์การ์ดให้แขก</li></ul>
      <p>จ่ายเงินแล้วลิงก์จะยังไม่ถูกสร้างจนกว่าคุณกดเอง จึงมีเวลาตรวจการ์ดให้พอใจก่อน</p>
      <h2>วิธีขอคืนเงิน</h2><p>ทักแอดมินทาง LINE ของร้าน แจ้งชื่อคู่บ่าวสาวบนการ์ด พร้อมสลิปที่จ่าย แอดมินจะตรวจและโอนคืนภายใน 15 วันหลังได้รับแจ้ง</p>
      <h2>ถ้าการ์ดใช้งานไม่ได้</h2><p>ถ้าเราแก้ไม่ทันในเวลาที่เหมาะสม คุณขอคืนเงินได้แม้สร้างลิงก์แล้ว เงื่อนไขนี้ไม่ตัดสิทธิ์ที่กฎหมายให้คุณไว้ <a href="/terms">อ่านข้อกำหนดทั้งหมด</a></p>
      {line ? <p><a className="go big" href={lineUrl(line)} target="_blank" rel="noopener">ทัก LINE {line}</a></p> : contact && <p>ติดต่อ {contact}</p>}</Legal>);
}
