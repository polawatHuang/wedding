import type { Metadata } from "next";
import "./globals.css";
import "./components/WeddingRenderer.css";

export const metadata: Metadata = {
  title: "Wedding Celebration",
  description: "Premium digital wedding experiences",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
