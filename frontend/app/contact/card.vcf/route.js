import { OWNER, SITE } from '../../../lib/site.js';

export const dynamic = 'force-static';
/** นามบัตรสำหรับกด "บันทึกลงรายชื่อ" */
export function GET() {
  const [first, last] = OWNER.name.split(' ');
  return new Response(['BEGIN:VCARD', 'VERSION:3.0', `N:${last};${first};;;`, `FN:${OWNER.name}`, 'ORG:JQ Wedding สมุทรปราการ', `TEL;TYPE=CELL:+66${OWNER.phone.slice(1)}`, `EMAIL:${OWNER.email}`, `URL:${SITE}`, 'END:VCARD', ''].join('\r\n'), { headers: { 'Content-Type': 'text/vcard; charset=utf-8', 'Content-Disposition': 'attachment; filename="jq-wedding.vcf"' } });
}
