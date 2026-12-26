import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { DemoNote } from "@/components/demo/DemoNote";

/** 法務系ページ(PP / 利用規約)の共通レイアウト。本文は children で差し込む。 */
export function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="relative z-10 border-b border-line/70 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-5 h-16 flex items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="text-sm font-medium text-mute border border-line rounded-full px-4 py-1.5 hover:text-ice hover:border-cyan transition"
          >
            トップへ
          </Link>
        </div>
      </header>
      <main className="relative z-10 max-w-3xl mx-auto px-5 py-14">
        <h1 className="font-display text-3xl font-bold tracking-tight mb-3">{title}</h1>
        <DemoNote className="mt-6">
          実サービスで掲載する文面の見本です。このデモでは、入力した内容を送信も保存もしません。
        </DemoNote>
        <div className="space-y-6 text-mute text-sm leading-relaxed mt-8">{children}</div>
      </main>
      <footer className="relative z-10 max-w-3xl mx-auto px-5 pb-12">
        <p className="text-center text-xs text-mute/60 font-display tracking-wide">
          NEXUS.path
        </p>
      </footer>
    </>
  );
}
