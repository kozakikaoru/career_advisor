#!/usr/bin/env bash
# デモサイトをビルドし、生成物だけを gh-pages ブランチへ push する。
# 作業中のブランチや作業ツリーには触らない(一時 index でコミットを組み立てる)。
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

if [ -n "$(git status --porcelain)" ]; then
  echo "未コミットの変更があります。コミットしてから実行してください。" >&2
  exit 1
fi

rm -rf out
npm run build
# これが無いと GitHub Pages の Jekyll が _next/ を配信対象から外してしまう。
touch out/.nojekyll

GIT_INDEX_FILE="$(mktemp -d)/index"
export GIT_INDEX_FILE
git --work-tree=out add --all .
tree="$(git write-tree)"

parent=()
if git fetch --quiet origin gh-pages 2>/dev/null; then
  parent=(-p "$(git rev-parse FETCH_HEAD)")
fi

commit="$(git commit-tree "$tree" ${parent[@]+"${parent[@]}"} -m "deploy: demo $(git rev-parse --short HEAD)")"
git push origin "$commit:refs/heads/gh-pages"
