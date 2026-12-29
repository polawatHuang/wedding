/* หน้าที่ต้องรู้ว่าลูกค้าเป็นใครและมีการ์ดใบไหน ใช้ตัวจัดการชุดเดียวกับหน้าแก้การ์ด
   แท็กเรียงตามลำดับและไม่ async เพราะแต่ละไฟล์ใช้ของจากไฟล์ก่อนหน้า */
export const OwnerScripts = ({ api }) => <>
  <script dangerouslySetInnerHTML={{ __html: `window.CARD=${JSON.stringify({ mode: 'my', api }).replace(/</g, '\\u003c')}` }} />
  <script src="/studio/track.js?v=2" /><script src="/studio/draft.js" /><script src="/studio/cloud.js" />
  <script dangerouslySetInnerHTML={{ __html: 'window.Cloud=Cloud;window.Draft=Draft' }} />
</>;
