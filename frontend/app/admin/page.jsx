import '../articles.css';
import './admin.css';
import Admin from '../../components/Admin.jsx';
import { api } from '../../lib/page.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ผู้ดูแลระบบ', robots: { index: false } };
export default function Page() { return <Admin api={api()} />; }
