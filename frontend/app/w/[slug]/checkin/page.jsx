import Lost from '../../../../components/Lost.jsx';
import '../../../door.css';
import Checkin from '../../../../components/Checkin.jsx';
import { Dolls } from '../../../../components/fx.jsx';
import { roomCard } from '../../../../lib/card.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'เช็กอินเข้างานแต่ง', robots: { index: false } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#fffaf3' };
export default async function Page({ params }) {
  const card = await roomCard((await params).slug);
  return card ? <Dolls value={card.dolls || null}><Checkin card={card} /></Dolls> : <Lost title="เปิดหน้าเช็กอินไม่ได้" text="ตรวจลิงก์กับคู่บ่าวสาว หรือรอสักครู่แล้วลองใหม่"><a href="">ลองใหม่</a></Lost>;
}
