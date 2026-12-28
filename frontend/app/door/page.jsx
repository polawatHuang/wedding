import '../my.css';
import '../door.css';
import Door from '../../components/Door.jsx';
import { OwnerScripts } from '../../components/OwnerScripts.jsx';
import { api } from '../../lib/page.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'จอต้อนรับหน้างาน | JQ Wedding', robots: { index: false } };
export default function Page() { return <><OwnerScripts api={api()} /><Door /></>; }
