import Lost from '../../../../components/Lost.jsx';
import Screen from '../../../../components/Screen.jsx';
import { Dolls } from '../../../../components/fx.jsx';
import { roomCard } from '../../../../lib/card.js';

export const dynamic = 'force-dynamic';
export default async function Page({ params }) {
  const card = await roomCard((await params).slug);
  return card ? <Dolls value={card.dolls || null}><Screen card={card} /></Dolls> : <Lost title="เปิดห้องเกมไม่ได้" text="ตรวจลิงก์กับคู่บ่าวสาว หรือรอสักครู่แล้วลองใหม่"><a href="">ลองใหม่</a></Lost>;
}
