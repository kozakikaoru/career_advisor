import { CareerPlanSchema, type CareerPlan } from "@/lib/schema/result";

/**
 * 結果を URL に載せるための変換。
 *
 * デモ版は DB を持たないので、結果そのものを圧縮して URL の # 以降に入れる。
 * これで本体と同じく「URL を控えれば後から・別の端末でも開ける」。
 * # 以降はブラウザの中だけで使われ、サーバーには送られない。
 */
export async function encodePlan(plan: CareerPlan): Promise<string> {
  const bytes = await pipe(
    new TextEncoder().encode(JSON.stringify(plan)),
    new CompressionStream("deflate-raw"),
  );
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** 壊れた URL や形の合わないデータは null(=結果が見つからない扱い)。 */
export async function decodePlan(code: string): Promise<CareerPlan | null> {
  try {
    const binary = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = await pipe(
      Uint8Array.from(binary, (c) => c.charCodeAt(0)),
      new DecompressionStream("deflate-raw"),
    );
    const plan = CareerPlanSchema.parse(
      JSON.parse(new TextDecoder().decode(bytes)),
    );
    // URL は誰でも書き換えられるので、任意のリンク先を持てる広告枠だけは固定値に戻す。
    for (const p of plan.plans) p.adSlot = { kind: "ad_recruitment" };
    return plan;
  } catch {
    return null;
  }
}

async function pipe(
  input: Uint8Array<ArrayBuffer>,
  transform: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const stream = new Blob([input]).stream().pipeThrough(transform);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
