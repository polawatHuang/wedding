import { art } from './fx.jsx';

export const Stars = ({ n }) => <p className="stars" role="img" aria-label={`${n} จาก 5 ดาว`}>{[1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="0 0 24 24" className={i <= n ? 'on' : ''} aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.500l6.600-.9z" /></svg>)}</p>;
/** รีวิวตัวอย่างต้องบอกว่าเป็นตัวอย่างเสมอ และหลังบ้านหยุดส่งมาเองเมื่อมีรีวิวจริง */
export default function Reviews({ list, sample }) {
  if (!list?.length) return null;
  return (<section className="praise" id="reviews"><div className="head"><h2>{sample ? 'รีวิวจากคู่บ่าวสาวจะอยู่ตรงนี้' : 'คู่บ่าวสาวพูดถึงเรา'}</h2><p>{sample ? 'ด้านล่างเป็นข้อความตัวอย่าง ยังไม่ใช่รีวิวจากลูกค้าจริง ใช้แล้วชอบหรืออยากให้ปรับตรงไหน มาเขียนเป็นคู่แรกได้เลย' : 'จากคู่ที่ส่งการ์ดให้แขกจริง'}</p><a href="/my#review">เขียนรีวิวของคุณ</a></div>
    <ul className={list.length < 3 ? 'few' : ''} tabIndex={0} aria-label={sample ? 'รีวิวตัวอย่าง' : 'รีวิวจากลูกค้า'}>{list.map((r) => <li key={r.id}><img src={art(r.skin, 'palms')} alt="" loading="lazy" /><figure>{r.sample && <span className="eg">ตัวอย่าง</span>}<Stars n={r.rating} /><blockquote>{r.body}</blockquote><figcaption>{r.name}</figcaption></figure></li>)}</ul></section>);
}
