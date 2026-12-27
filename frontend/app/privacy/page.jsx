import { SITE, shop } from '../../lib/site.js';

export const revalidate = 300;
export const metadata = { metadataBase: new URL(SITE), title: 'ข้อมูลส่วนตัว | การ์ดแต่งงานออนไลน์', description: 'เราเก็บข้อมูลอะไร ใช้ทำอะไร และขอลบได้อย่างไร', robots: { index: true }, alternates: { canonical: '/privacy' } };
export default async function Page() {
  const { contact } = await shop();
  return (
    <main className="host about"><h1>ข้อมูลส่วนตัว</h1><p>เราเก็บข้อความ รูป คำตอบของแขก และชื่อบัญชี LINE ของผู้ที่เข้าสู่ระบบ เพื่อแสดงการ์ดและให้คู่บ่าวสาวจัดงานเท่านั้น สลิปถูกเข้ารหัสและใช้ตรวจการชำระเงินผ่านผู้ให้บริการตรวจสลิป คำตอบของแขกเห็นได้เฉพาะเจ้าของการ์ด</p>
      <p>ใครมีลิงก์การ์ดเปิดดูการ์ดได้ จึงไม่ควรใส่ข้อมูลที่ไม่อยากให้คนอื่นเห็น{contact ? ` ต้องการลบการ์ดหรือข้อมูล ติดต่อ ${contact}` : ''}</p><p><a href="/">กลับหน้าแรก</a></p></main>);
}
