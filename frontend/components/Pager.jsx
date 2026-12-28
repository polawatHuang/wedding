import { steps } from '../lib/pages.js';

/** เป็นลิงก์จริงทุกหน้า Google จึงตามไปเก็บบทความเก่าได้ onGo ใช้ตอนเปลี่ยนหน้าในผลค้นหา */
export default function Pager({ page, pages, to, onGo }) {
  if (pages < 2) return null; const link = (n, text, more) => <a href={to(n)} onClick={onGo && ((e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onGo(n); })} {...more}>{text}</a>;
  return (<nav className="pager" aria-label="เลือกหน้า">
    {page > 1 ? link(page - 1, 'ก่อนหน้า', { rel: 'prev', className: 'way' }) : <span className="way" />}
    <ol>{steps(page, pages).map((n, i) => <li key={n || `gap-${i}`}>{n ? link(n, n, { 'aria-label': `หน้า ${n}`, ...(n === page && { 'aria-current': 'page' }) }) : <span aria-hidden="true">…</span>}</li>)}</ol>
    {page < pages ? link(page + 1, 'ถัดไป', { rel: 'next', className: 'way' }) : <span className="way" />}
  </nav>);
}
