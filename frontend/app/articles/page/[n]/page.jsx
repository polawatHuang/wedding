import '../../../landing.css';
import '../../../articles.css';
import { notFound, permanentRedirect } from 'next/navigation';
import Shelf from '../../../../components/Shelf.jsx';
import { meta } from '../../../../components/Site.jsx';
import { SITE } from '../../../../lib/site.js';

export const revalidate = 60;
export const generateStaticParams = () => [];
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f6d3c7' };
// หน้า 1 มีที่อยู่เดียวคือ /articles ไม่ให้ Google เห็นเป็นหน้าซ้ำ
const pick = async (params) => { const { n } = await params; if (n === '1') permanentRedirect('/articles'); return /^[1-9]\d{0,3}$/.test(n) ? Number(n) : notFound(); };
export async function generateMetadata({ params }) { const n = await pick(params); return meta(SITE, `/articles/page/${n}`, `บทความงานแต่ง หน้า ${n} | JQ Wedding`, `บทความเรื่องการ์ดแต่งงาน การเชิญแขก และไอเดียวันงาน หน้า ${n}`); }
export default async function Page({ params }) { return <Shelf page={await pick(params)} />; }
