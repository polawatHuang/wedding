import Lost from '../components/Lost.jsx';

export const metadata = { title: 'ไม่พบหน้านี้ | JQ Wedding สมุทรปราการ', robots: { index: false } };
export default function NotFound() { return <Lost title="ไม่พบหน้านี้" text="ลิงก์อาจพิมพ์ไม่ครบ ถ้าได้ลิงก์มาจากคู่บ่าวสาว ลองขอลิงก์ใหม่อีกครั้ง"><a href="/create#themes">ดูธีมการ์ด</a></Lost>; }
