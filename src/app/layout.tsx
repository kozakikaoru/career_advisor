import type { Metadata } from "next";
import { Space_Grotesk, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { HoroscopeWheel } from "@/components/ui/HoroscopeWheel";
import { DemoBanner } from "@/components/demo/DemoBanner";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "【デモ】NEXUS.path — AI進路相談",
    template: "【デモ】%s｜NEXUS.path",
  },
  description:
    "進路提案Webアプリ NEXUS.path のデモサイトです。AI には接続せず、定型の文章で結果を表示します。",
  // 実サービスと誤解されないよう、デモサイトは検索結果に出さない。
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${spaceGrotesk.variable} ${notoSansJp.variable}`}>
      <body className="font-sans text-ice bg-bg min-h-screen overflow-x-hidden">
        {/* 2026-06-03 サイト全体の背景: ホロスコープ盤 + 微小星(B 案)。
            全ページ共通で 1 回だけレンダリング。z-10 のコンテンツの背後 (-z-10) に固定配置。 */}
        <HoroscopeWheel />
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
