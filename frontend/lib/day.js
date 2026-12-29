/* วันจบช่วงทดลอง เก็บเป็น 2027-01-30 ใช้ฟรีได้ถึงสิ้นวันนั้นตามเวลาไทย ไม่ว่าเครื่องลูกค้าหรือเซิร์ฟเวอร์อยู่โซนไหน */
export const isOver = (day, now = Date.now()) => Boolean(day) && now > Date.parse(`${day}T23:59:59.999+07:00`);
export const thaiDay = (day) => new Intl.DateTimeFormat('th-TH-u-ca-buddhist', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' }).format(new Date(`${day}T12:00:00+07:00`)).replace('พ.ศ. ', '');
/** ต่อท้ายคำว่าช่วงทดลอง ยังไม่กำหนดวันก็ไม่พูดถึงวัน เว้นวรรคแบบไม่ตัดบรรทัด วันกับปีจะได้ไม่ขาดจากกัน */
export const till = (day) => (day ? ` ถึง ${thaiDay(day)}`.replace(/(?<=.) /g, '\u00a0') : '');
