import './fonts.css';
import './room.css';

export const metadata = { title: 'ห้องเกมงานแต่ง', robots: { index: false } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1a0a1f' };
export default function Layout({ children }) {
  return (
    <html lang="th">
      <head>
        {/* ฟอนต์ตัวเนื้อความโหลดพร้อมหน้า ตัวหนังสือจึงไม่กระพริบเปลี่ยนแบบ */}
        <link rel="preload" href="/fonts/anuphan-400-thai-v1.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}<script src="/studio/toast.js" defer /></body>
    </html>
  );
}
