import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { DEMO_BASE_PATH } from "./src/demo/config";

const nextConfig: NextConfig = {
  // GitHub Pages で配信するため、サーバー無しの静的ファイル(out/)に書き出す。
  output: "export",
  // プロジェクトサイトは https://<user>.github.io/<repo>/ の配下で配信される。
  basePath: DEMO_BASE_PATH,
  // /diagnosis/ → /diagnosis/index.html の形で出力し、直接アクセスでも開けるようにする。
  trailingSlash: true,
  // 親ディレクトリの別 lockfile を誤検出しないよう、このプロジェクトをルートに固定する。
  turbopack: {
    root: fileURLToPath(new URL(".", import.meta.url)),
  },
};

export default nextConfig;
