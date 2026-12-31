// 電子喜帖出席回覆：收到一份回覆，就在這份試算表最下面加一列。
// 安裝：在回覆試算表選「擴充功能 > Apps Script」，貼上全部內容並儲存，
// 再選「部署 > 新增部署作業 > 網頁應用程式」，執行身分選「我」，存取權選「所有人」。
const FIELDS = ['name','phone','email','line','rel','lunch','vow','adult','child','chair','veg','card','post','msg'];
const NUMBERS = ['adult','child','chair','veg'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse(e.postData.contents);
    if (!data.name || !data.phone) return reply({ok: false});
    const row = [new Date()].concat(FIELDS.map(function (k) {
      if (NUMBERS.indexOf(k) >= 0) return Math.max(0, Math.min(99, Math.floor(Number(data[k]) || 0)));
      const text = String(data[k] || '').slice(0, 1000);
      return text ? "'" + text : ''; // 開頭加 ' 當成純文字：電話的 0 不會不見，也不會變成公式
    }));
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(row);
    return reply({ok: true});
  } catch (err) {
    return reply({ok: false});
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
