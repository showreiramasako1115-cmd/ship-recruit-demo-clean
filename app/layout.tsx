import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShipWorks Catalog",
  description: "船会社の採用動画をスマホで探せるカタログアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
