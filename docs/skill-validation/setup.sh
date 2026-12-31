#!/bin/bash
# 固定コミットから、適用前（before）と適用後（after）の作業コピーを作る。対象リポジトリは変更しない。
# 使い方: bash setup.sh <poc-lab のクローン> <proxypac のクローン> <作業フォルダー>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); poc=$(cd "$1" && pwd); pac=$(cd "$2" && pwd)
mkdir -p "$3/shots"; cd "$3"
version=$(node -p "require('playwright/package.json').version")
npm install --prefix deps --no-audit --no-fund --ignore-scripts \
  "@playwright/test@$version" fflate@0.8.4 exifr@7.1.3 pdfjs-dist@4.10.38
for v in before after; do
  mkdir -p $v/poc-lab $v/proxypac
  git -C "$poc" archive 9e18f3f6acedcfd146c12d478d6c15b27964b3fb playwright.config.js package.json scripts \
    tests/chronology.spec.js tests/publish-check.spec.js chronology publish-check | tar -x -C $v/poc-lab
  git -C "$pac" archive 17548124b36a218f31869f8f2397b5cadbecd242 iProxypac.html | tar -x -C $v/proxypac
  if [ $v = after ]; then
    (cd $v/poc-lab && patch -sp1 < "$here/publish-check.patch" && patch -sp1 < "$here/chronology.patch")
    (cd $v/proxypac && patch -sp1 < "$here/iproxypac.patch")
  fi
  # 対象の2画面だけを、scripts/build.mjs と同じ配置で dist に置く
  r=$v/poc-lab; m=deps/node_modules; ln -sfn "$PWD/$m" $r/node_modules
  mkdir -p $r/dist/{chronology/vendor,publish-check/vendor/pdfjs/cmaps}; echo '<!doctype html>' > $r/dist/index.html
  for a in chronology publish-check; do
    for f in index.html style.css app src samples; do cp -r $r/$a/$f $r/dist/$a/; done
    cp $m/fflate/esm/browser.js $r/dist/$a/vendor/fflate.js
  done
  p=$r/dist/publish-check/vendor; cp $m/exifr/dist/full.esm.js $p/exifr.js
  for f in pdf pdf.worker; do cp $m/pdfjs-dist/legacy/build/$f.min.mjs $p/pdfjs/$f.min.js; done
  for f in $m/pdfjs-dist/cmaps/*.bcmap; do cp $f $p/pdfjs/cmaps/$(basename $f).bin; done
done
