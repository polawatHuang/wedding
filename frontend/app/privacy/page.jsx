import { Copyright } from '../../components/Site.jsx';
import { NAME, SITE, lineUrl, shop } from '../../lib/site.js';

export const revalidate = 300;
export const metadata = { metadataBase: new URL(SITE), title: 'ข้อมูลส่วนตัว | JQ Wedding สมุทรปราการ', description: 'เราเก็บข้อมูลอะไร ใช้ทำอะไร และขอลบได้อย่างไร', robots: { index: true }, alternates: { canonical: '/privacy' }, openGraph: { type: 'website', locale: 'th_TH', siteName: NAME, url: '/privacy', images: ['/home.jpg'] } };
export default async function Page() {
  const { contact, line } = await shop();
  return (
    <main className="host about"><h1>ข้อมูลส่วนตัว</h1><p>เราเก็บข้อความ รูป คำตอบของแขก และชื่อบัญชี LINE ของผู้ที่เข้าสู่ระบบ เพื่อแสดงการ์ดและให้คู่บ่าวสาวจัดงานเท่านั้น สลิปถูกเข้ารหัสและใช้ตรวจการชำระเงินผ่านผู้ให้บริการตรวจสลิป คำตอบของแขกเห็นได้เฉพาะเจ้าของการ์ด</p>
      <h2>ผู้ช่วย AI มุมขวาล่าง</h2><p>ข้อความที่คุณพิมพ์ถามถูกส่งให้ MiniMax ซึ่งเป็นผู้ให้บริการ AI ในต่างประเทศเพื่อสร้างคำตอบ เราไม่เก็บบทสนทนาไว้ในระบบ บทสนทนาอยู่ในเบราว์เซอร์ของคุณจนกว่าจะปิดแท็บ อย่าพิมพ์รหัสผ่าน เลขบัตร หรือข้อมูลส่วนตัวของแขก</p>
      <h2>สถิติหน้าเว็บ</h2><p>เรานับจำนวนคนที่เข้าหน้าขาย เริ่มทำการ์ด และเปิดหน้าจ่ายเงิน พร้อมช่องทางที่มา เช่น LINE หรือ TikTok เป็นยอดรวมต่อวัน ไม่เก็บชื่อ IP หรือรหัสเครื่อง ช่องทางที่มาและโค้ดส่วนลดจำไว้ในเบราว์เซอร์ของคุณ 30 วัน และบันทึกคู่กับการ์ดที่คุณสร้าง การ์ดที่แขกเปิดไม่ถูกนับ</p>
      <h2>การเปิดดูและขอลบ</h2>
      <p>ใครมีลิงก์การ์ดเปิดดูการ์ดได้ จึงไม่ควรใส่ข้อมูลที่ไม่อยากให้คนอื่นเห็น{!line && contact ? ` ต้องการลบการ์ดหรือข้อมูล ติดต่อ ${contact}` : ''}</p>{line && <p>ต้องการลบการ์ดหรือข้อมูล ทัก <a href={lineUrl(line)} target="_blank" rel="noopener">LINE {line}</a></p>}<p><a href="/">กลับหน้าแรก</a></p><Copyright /></main>);
}
