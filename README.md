# Yenyu & Hsinyu 的電子喜帖

靜態網頁，`main` 分支根目錄就是網站內容。

- 婚紗照：春夏秋冬是四組不同風格的婚紗照。照片放進 `assets/photos/`，在 `assets/app.js` 最上面的 `PHOTOS` 依序填檔名，張數不限。`PREVIEW = false` 時，沒照片的那組不會出現。
- 出席回覆：把 `rsvp/Code.gs` 貼進回覆試算表的 Apps Script 並部署成網頁應用程式，再把網址填進 `assets/app.js` 的 `RSVP_URL`。網址已接上（2026-12-31）。試算表時區要設為台北，填寫時間才會對。
- 春天窗景動畫：`assets/spring.js`（花瓣、蝴蝶、喜帖卡的愛心）。
- 插畫：由 `art/paint.js` 畫出，改完執行 `node art/render.js` 重新輸出到 `assets/img/`。
- 窗景以下的動畫、交通地圖和座位查詢：`assets/below.js`。交通文字在 `BY`；座位目前是假名單（`GUESTS`），網站和這個 repo 都是公開的，正式名單不要直接寫進檔案。
- 貓：`assets/cat/` 是新人的貓（橘色 Aslan、銀灰色 Pamuk）的照片去背（原照在雲端「貓貓」資料夾，不放進這裡）；`assets/cat.js` 讓照片呼吸、歪頭、抖耳朵、搖尾巴。換照片時要一起改該姿勢的 `P`（尺寸、窗台線）和 `MOVE`（耳朵、頭、尾巴的位置）。
- 貓的光線和色調：`art/cats.py` 依每個場景調過，讓照片跟手繪背景合在一起，長相不變。沒調過的去背檔在 `art/cats/`。
- 改網頁文字後要重跑 `art/fonts.sh`，不然新字會用系統字型。字型為 Iansui 與 Huninn（SIL OFL 1.1）。

## 照片質感的背景（試看，還沒用在正式網站）

- `assets/photo/` 是照片質感版的背景，檔名和 `assets/img/` 的手繪版一樣；`index.html`、`app.css`、`app.js` 目前仍指向手繪版。
- 重畫：`python art/photo.py assets/photo '<名稱的正規式>'`（需要 numpy、opencv-python、pillow；樹、燈和船以 `assets/img/` 的圖為底）。
- 換上：`python3 art/use_photo.py .`，會改上面三個檔的圖片路徑並加上 `assets/photo/photo.css`。退回：還原那三個檔。
