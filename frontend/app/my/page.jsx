import '../landing.css';
import '../pages.css';
import '../my.css';
import Script from 'next/script';
import My from '../../components/My.jsx';
import { OwnerScripts } from '../../components/OwnerScripts.jsx';
import { Bar, Foot } from '../../components/Site.jsx';
import { api } from '../../lib/page.js';
import { shop } from '../../lib/site.js';

export const revalidate = 300;
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
export const metadata = { title: 'งานของฉัน | JQ Wedding สมุทรปราการ', robots: { index: false } };
export default async function Page() {
  const { line, social, news } = await shop();
  return <div className="lp"><OwnerScripts api={api()} /><Bar at="/my" news={news} /><main><My /></main><Foot line={line} social={social} news={news} /><Script src="/studio/chat.js" strategy="lazyOnload" /></div>;
}
