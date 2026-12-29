/** หน้าที่เปิดไม่ได้: แขกบางคนเห็นหน้านี้เป็นหน้าแรกของร้าน จึงต้องสวยและบอกทางไปต่อเหมือนหน้าอื่น */
export default function Lost({ title, text, children }) {
  return (<main className="lost"><i aria-hidden="true" /><img src="/studio/assets/gift-front.webp" width="1040" height="750" alt="" /><h1>{title}</h1><p>{text}</p><div>{children}<a className="alt" href="/">ไปหน้าแรก</a></div></main>);
}
