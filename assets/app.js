{
// 四組婚紗照：把照片放進 assets/photos/，在這裡依序填檔名，例如 spring:['spring-1.jpg','spring-2.jpg']。張數不限，第一張上面會坐著 Aslan。
const PHOTOS = {spring:[], summer:[], autumn:[], winter:[]};
// 預覽期間，沒照片的那組先顯示「照片待放」。正式寄出前改成 false，沒照片的那組就不會出現。
const PREVIEW = true;
// 出席回覆要送去的網址（rsvp/Code.gs 部署後的網址，結尾是 /exec）。沒填之前，表單只是示範，不會送出。
const RSVP_URL = 'https://script.google.com/macros/s/AKfycbxg2XItuIYIqtu1YqMK90nJsqocx4iudAsz5VbcleVgbAfMpYT0MDeIPAVwnEpBa-Mznw/exec';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const body = document.body, story = $('#story'), stage = $('.stage');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const paw = '<svg viewBox="0 0 40 36" fill="#fff" aria-hidden="true"><ellipse cx="20" cy="25" rx="10" ry="8.5"/><ellipse cx="6" cy="16" rx="4" ry="5.4"/><ellipse cx="15" cy="7.5" rx="4.2" ry="5.8"/><ellipse cx="25.5" cy="7.5" rx="4.2" ry="5.8"/><ellipse cx="34" cy="16" rx="4" ry="5.4"/></svg>';
const names = {spring:['春','side'], summer:['夏','summer'], autumn:['秋','autumn'], winter:['冬','winter']};
$('#sets').innerHTML = Object.entries(names).map(([k,[n,pose]]) => {
  const list = PHOTOS[k].length ? PHOTOS[k].map((f, i) => `<img src="assets/photos/${f}" alt="${n}，婚紗照第 ${i + 1} 張" loading="lazy">`) : PREVIEW ? Array(3).fill(`<div class="ph"><span>${paw}照片待放</span></div>`) : [];
  return list.length ? `<section class="set ${k}" aria-label="${n}" data-fall="${{spring:'petal',summer:'spark',autumn:'leaf',winter:'snow'}[k]}"><div class="art edge"><div class="view"><img src="assets/img/${k}-l.webp" alt="" loading="lazy"></div><div class="woods"><img class="wood" data-src="assets/img/tree-${k}-p.webp" alt="">${k == 'winter' ? '<img class="wood lit" data-src="assets/img/light-l0-p.webp" alt=""><img class="wood lit b" data-src="assets/img/light-l1-p.webp" alt="">' : ''}</div></div><h3>${n}</h3><div class="strip" tabindex="0">${list.map((h, i) => `<figure>${h}${i ? '' : `<canvas data-pose="${pose}" aria-hidden="true"></canvas>`}</figure>`).join('')}</div></section>` : '';
}).join('');
const card = $('.card'); let now = -1;
function draw() {
  const far = Math.max(0, scrollY) / (story.offsetHeight - innerHeight), s = far > .4 ? 1 : 0;
  body.classList.toggle('moved', far > .1);
  if (s === now) return; now = s;
  window.Spring?.go(s); $('.cats').classList.toggle('hop', s === 1); card.classList.toggle('on', s === 1);
}
let queued = 0;
const ask = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; draw() }) };
addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask);

history.scrollRestoration = 'manual';
function open(fast) {
  if (!body.classList.contains('closed')) return;
  body.classList.add('opening'); body.classList.remove('closed');
  if (!calm) setTimeout(() => window.Spring?.start(), fast ? 0 : 1300);
  setTimeout(() => body.classList.remove('opening'), 2800);
}
$('#open').addEventListener('click', () => open());

$$('.pet').forEach(b => { let timer; b.addEventListener('click', () => {
  const m = b.firstElementChild; m.textContent = now ? '喵！' : '喵～'; m.classList.add('on'); window.Cat?.poke(b.dataset.cat);
  clearTimeout(timer); timer = setTimeout(() => m.classList.remove('on'), 1500);
}) });

draw();
if (/^#(photos|invite|venue|go|count|rsvp|seat)$/.test(location.hash)) { open(true); requestAnimationFrame(() => $(location.hash).scrollIntoView({behavior:'instant'})) } else scrollTo(0, 0);

// 倒數到證婚開始（台灣時間）
const goal = Date.parse('2027-03-20T11:00:00+08:00');
function tick() {
  const t = Math.floor((goal - Date.now()) / 1000);
  if (t <= 0) {
    const day = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Taipei'}).format(new Date());
    $('#count .in').innerHTML = `<p class="big">${day > '2027-03-20' ? '謝謝您來' : '就是今天'}</p>`;
    return;
  }
  const two = n => String(n).padStart(2, '0');
  const put = (id, v) => { const e = $(id); if (e.textContent === String(v)) return; e.textContent = v; if (!calm) e.animate([{transform:'translateY(-.22em) rotate(-4deg)'},{transform:'none'}], {duration:380, easing:'cubic-bezier(.3,1.6,.5,1)'}) };
  put('#cd-d', Math.floor(t / 86400)); put('#cd-h', two(Math.floor(t / 3600) % 24));
  put('#cd-m', two(Math.floor(t / 60) % 60)); put('#cd-s', two(t % 60));
  setTimeout(tick, 1000 - Date.now() % 1000);
}
tick();

if (self !== top) $('#ics').hidden = true; // 內嵌預覽不能下載檔案
// 試算表的「喜帖種類」「收件資料」兩欄已停用，會留空；欄位順序由 rsvp/Code.gs 決定，不要刪欄
const FIELDS = ['name','phone','email','line','rel','lunch','vow','adult','child','chair','veg','msg'];
const form = $('#form'), NUM = ['adult','child','chair','veg'];
const chosen = n => form.querySelector(`[name=${n}]:checked`)?.value || '';
function sync() {
  const coming = $('#lunch1').checked || $('#vow1').checked || $('#vow2').checked;
  $('#nums').hidden = !coming; NUM.forEach(n => $('#' + n).disabled = !coming);
}
function answers() {
  const out = {};
  for (const k of FIELDS) out[k] = NUM.includes(k) ? ($('#nums').hidden ? 0 : +$('#' + k).value)
    : $('#' + k) ? $('#' + k).value.trim() : chosen(k);
  return out;
}
form.addEventListener('change', sync); sync();
form.addEventListener('submit', async e => {
  e.preventDefault(); const out = $('#done');
  if (!RSVP_URL) { out.textContent = '這是預覽版，表單還沒啟用，剛剛填的內容沒有送出。'; return }
  const btn = form.querySelector('button'), data = JSON.stringify(answers()); btn.disabled = true; out.textContent = '送出中…';
  try {
    const r = await (await fetch(RSVP_URL, {method:'POST', body:data})).json();
    if (!r.ok) throw 0;
    form.reset(); sync(); out.textContent = '謝謝您的填寫和祝福 ❤️ 我們 2027.3.20 婚禮見'; window.Scene?.burst(btn);
  } catch { out.textContent = '沒有送出成功，請檢查網路後再按一次。' } finally { btn.disabled = false }
});
}
