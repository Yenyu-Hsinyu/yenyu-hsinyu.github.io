# Yenyu & Hsinyu 的電子喜帖

靜態網頁，`main` 分支根目錄就是網站內容。

- 換照片：把照片放進 `assets/photos/`，在 `assets/app.js` 最上面的 `PHOTOS` 填檔名。沒照片的季節在 `PREVIEW = false` 時不會顯示相框。
- 出席回覆：把 `rsvp/Code.gs` 貼進回覆試算表的 Apps Script 並部署成網頁應用程式，再把網址填進 `assets/app.js` 的 `RSVP_URL`。網址已接上（2026-12-31）。試算表時區要設為台北，填寫時間才會對。
- 四季動畫：`assets/seasons.js`，每季一段小劇情。
- 插畫：由 `art/paint.js` 畫出，改完執行 `node art/render.js` 重新輸出到 `assets/img/`。
- 貓：`assets/cat/` 是新人的貓的照片去背（原照在雲端「貓貓」資料夾，不放進這裡）；`assets/cat.js` 讓照片呼吸、歪頭、抖耳朵、搖尾巴。換照片時要一起改該季的 `P`（尺寸、窗台線）和 `MOVE`（耳朵、頭、尾巴的位置）。
- 改網頁文字後要重跑 `art/fonts.sh`，不然新字會用系統字型。字型為 Iansui 與 Huninn（SIL OFL 1.1）。
