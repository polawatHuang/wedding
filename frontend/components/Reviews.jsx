import { art } from '../lib/themes.js';

export const Stars = ({ n }) => <p className="stars" role="img" aria-label={`${n} จาก 5 ดาว`}>{[1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="0 0 24 24" className={i <= n ? 'on' : ''} aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.500l6.600-.9z" /></svg>)}</p>;
/** แสดงเฉพาะรีวิวจริงที่ร้านอนุมัติแล้ว น้อยกว่านี้ดูเหงากว่าไม่มี จึงรอให้ครบก่อน */
export const ENOUGH = 3;
export const Cards = ({ list }) => list.map((r) => <li key={r.id}><img src={art(r.skin, 'palms')} alt="" loading="lazy" /><figure><Stars n={r.rating} /><blockquote>{r.body}</blockquote><figcaption>{r.name}{r.trial && <small>ใช้ฟรีช่วงทดลอง</small>}</figcaption></figure></li>);
export default function Reviews({ list = [], sample }) {
  if (sample || list.length < ENOUGH) return null;
  return (<section className="praise" id="reviews"><div className="head"><h2>คู่บ่าวสาวพูดถึงเรา</h2><p>จากคู่ที่ทำการ์ดกับเราจริง</p><a href="/reviews">อ่านรีวิวทั้งหมด</a></div>
    <ul tabIndex={0} aria-label="รีวิวจากลูกค้า"><Cards list={list} /></ul></section>);
}
