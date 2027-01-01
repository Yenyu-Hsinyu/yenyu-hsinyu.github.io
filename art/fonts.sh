#!/bin/sh
# 改了網頁文字後重跑：只保留用到的字，字型檔才會小。需要 pip install fonttools brotli，字型原檔來自 google/fonts（OFL）。
# 用法：art/fonts.sh <放 Iansui-Regular.ttf 與 Huninn-Regular.ttf 的資料夾>
cd "$(dirname "$0")/.."
cat index.html assets/app.js assets/below.js > /tmp/chars.txt; printf '0123456789０１２３４５６７８９，。、！？：（）～「」' >> /tmp/chars.txt
for f in Iansui Huninn; do pyftsubset "$1/$f-Regular.ttf" --text-file=/tmp/chars.txt --unicodes=U+20-7E --flavor=woff2 --output-file=assets/fonts/$(echo $f | tr A-Z a-z).woff2; done
