import '../my.css';
import Host from '../../components/Host.jsx';
import { OwnerScripts } from '../../components/OwnerScripts.jsx';
import { api } from '../../lib/page.js';
import { SITE } from '../../lib/site.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ห้องเกม | JQ Wedding', robots: { index: false } };
export default function Page() { return <><OwnerScripts api={api()} /><Host api={api()} host={SITE.replace(/^https?:\/\//, '')} /></>; }
