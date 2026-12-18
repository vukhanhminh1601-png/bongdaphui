import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { AppStateProvider } from "@/lib/auth-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "PHỦI7 — Nền tảng Bóng Đá Sân 7 Việt Nam",
  description:
    "Thẻ cầu thủ chuẩn FIFA, Leo Rank CLB, ghép đối chống bùng kèo, chia tiền VietQR sau trận và quét sân GPS 2-10km.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className="min-h-screen antialiased">
        <AppStateProvider>
          <AppShell>{children}</AppShell>
        </AppStateProvider>
      </body>
    </html>
  );
}
