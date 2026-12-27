'use client';
import { useState } from 'react';
import { Storm } from './fx.jsx';

const GUESTS = ['ป้าสมศรี', 'แก๊งมัธยม', 'น้องพลอย', 'ลุงวิชัย', 'พี่บอล', 'ฝ้าย', 'ทีมออฟฟิศ', 'ต้นกล้า'];
/** ชื่อแขกหมุนกับกลีบดอกไม้ แบบเดียวกับที่ขึ้นจอในงานจริง */
export default function Names() { const [at] = useState(() => Date.now() + 864e5); return <div className="storm"><Storm skin="rose" names={GUESTS} revealAt={at} now={Date.now} done={false} /></div>; }
