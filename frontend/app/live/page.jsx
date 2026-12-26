import Host from '../../components/Host.jsx';
import { api } from '../../lib/page.js';

export const dynamic = 'force-dynamic';
export default function Page() { return <Host api={api()} />; }
