import './room.css';

export const metadata = { title: 'ห้องเกมงานแต่ง', robots: { index: false } };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1a0a1f' };
export default function Layout({ children }) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&family=Charmonman:wght@400;700&family=Noto+Serif+Thai:wght@300&family=Pinyon+Script&family=Trirong:wght@700&display=swap" />
      </head>
      <body>{children}<script src="/studio/toast.js" defer /></body>
    </html>
  );
}
