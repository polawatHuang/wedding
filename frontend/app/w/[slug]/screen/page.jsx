import Screen from '../../../../components/Screen.jsx';
import { Dolls } from '../../../../components/fx.jsx';
import { roomCard } from '../../../../lib/card.js';

export const dynamic = 'force-dynamic';
export default async function Page({ params }) {
  const card = await roomCard((await params).slug);
  return card ? <Dolls value={card.dolls || null}><Screen card={card} /></Dolls> : <main className="room center"><h1>เปิดห้องเกมไม่ได้</h1><p>ตรวจลิงก์ หรือรอสักครู่แล้วโหลดหน้าใหม่</p></main>;
}
