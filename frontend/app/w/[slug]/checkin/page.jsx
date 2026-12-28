import '../../../door.css';
import Checkin from '../../../../components/Checkin.jsx';
import { Dolls } from '../../../../components/fx.jsx';
import { roomCard } from '../../../../lib/card.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'เช็กอินเข้างานแต่ง', robots: { index: false } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#fffaf3' };
export default async function Page({ params }) {
  const card = await roomCard((await params).slug);
  return card ? <Dolls value={card.dolls || null}><Checkin card={card} /></Dolls> : <main className="room center"><h1>เปิดหน้าเช็กอินไม่ได้</h1><p>ตรวจลิงก์ หรือรอสักครู่แล้วโหลดหน้าใหม่</p></main>;
}
