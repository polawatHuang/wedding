import { CATALOG, browse } from '../../lib/catalog.js';

export const dynamic = 'force-dynamic';
/** หน้าเลือกธีมเรียกทีละหน้า: ?q=คำค้น&cat=หมวด&page=หน้า */
export function GET(req) {
  const q = new URL(req.url).searchParams;
  return Response.json(browse(CATALOG, { q: q.get('q') ?? '', cat: q.get('cat') ?? '', page: q.get('page') ?? 1 }), { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600' } });
}
