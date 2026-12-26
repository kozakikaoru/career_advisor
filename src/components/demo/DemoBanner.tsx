import { DEMO_REPO_URL } from "@/demo/config";

/** 全ページ共通・常に画面上端に残るデモ表示。 */
export function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="デモサイトの案内"
      className="sticky top-0 z-40 border-b border-lime/30 bg-bg/90 backdrop-blur-md"
    >
      <div className="max-w-5xl mx-auto px-5 py-2 flex items-center gap-3 text-xs">
        <span className="shrink-0 rounded-md bg-lime text-bg font-display font-bold tracking-[0.15em] px-2 py-0.5">
          DEMO
        </span>
        <p className="flex-1 min-w-0 text-ice/85 leading-snug">
          開発事例のデモです。
          <span className="text-mute">
            AI には接続せず、定型の文章で結果を表示します。
          </span>
        </p>
        <a
          href={DEMO_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-cyan underline underline-offset-4 hover:text-pink transition"
        >
          GitHub
        </a>
      </div>
    </div>
  );
}
