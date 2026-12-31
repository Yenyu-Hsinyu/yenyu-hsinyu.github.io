{
// 四季照片：填檔名就會掛上樹枝，例如 'assets/photos/spring.jpg'。沒有照片的季節會自動不掛。
const PHOTOS = {spring:'', summer:'', autumn:'', winter:''};
// 預覽期間，沒照片的季節先顯示「照片待放」。正式寄出前改成 false。
const PREVIEW = true;
// 出席回覆要送去的網址（rsvp/Code.gs 部署後的網址，結尾是 /exec）。沒填之前，表單只是示範，不會送出。
const RSVP_URL = 'https://script.google.com/macros/s/AKfycbxg2XItuIYIqtu1YqMK90nJsqocx4iudAsz5VbcleVgbAfMpYT0MDeIPAVwnEpBa-Mznw/exec';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const body = document.body, story = $('#story'), stage = $('.stage'), cats = $$('.cat');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const paw = '<svg viewBox="0 0 40 36" fill="#fff" aria-hidden="true"><ellipse cx="20" cy="25" rx="10" ry="8.5"/><ellipse cx="6" cy="16" rx="4" ry="5.4"/><ellipse cx="15" cy="7.5" rx="4.2" ry="5.8"/><ellipse cx="25.5" cy="7.5" rx="4.2" ry="5.8"/><ellipse cx="34" cy="16" rx="4" ry="5.4"/></svg>';
const names = {spring:['春','#e58aa2'], summer:['夏','#1c7f86'], autumn:['秋','#b0522c'], winter:['冬','#4b5a92']};
$('#hang').innerHTML = Object.entries(names).map(([k,[n,c]], i) => PHOTOS[k] || PREVIEW ?
  `<div class="pic" data-cap="${i}"><figure>${PHOTOS[k] ? `<img src="${PHOTOS[k]}" alt="${n}天的婚紗照">` : `<div class="ph" style="--p:${c}"><span>${paw}照片待放</span></div>`}</figure></div>` : '').join('');
$('.fall').innerHTML = Array.from({length:9}, (_, i) => `<i style="left:${35 + i*7.3%62}%;--dx:${-90 - i*37%120}px;--dy:${46 + i*13%30}svh;animation-delay:${-i*1.13}s;animation-duration:${7 + i%4}s"></i>`).join('');

const scenes = $$('.scene'), caps = $$('[data-cap]'), links = $$('[data-go]');
const step = () => (story.offsetHeight - innerHeight) / 4.3;
let now = -1, timers = {};
const face = (cat, on) => { if (cat.classList.contains('look') === on) return; cat.classList.toggle('look', on); cat.classList.remove('turn'); void cat.offsetWidth; cat.classList.add('turn') };
const resting = () => body.classList.contains('closed') || now === 4;
function draw() {
  const p = Math.max(0, scrollY) / step(); let s = 0;
  for (let i = 1; i < 5; i++) {
    const t = Math.min(1, Math.max(0, (p - i + .45) / .45));
    scenes[i].style.visibility = t > 0 && !(i < 4 && p > i + 1) ? 'visible' : 'hidden';
    scenes[i].style.clipPath = t < 1 ? `circle(${(calm ? (t > .5 ? 1 : 0) : t*t) * 125}% at 50% 78%)` : 'none';
    if (t > .55) s = i;
  }
  body.classList.toggle('moved', p > .12);
  if (s === now) return; now = s;
  for (let i = 0; i < 5; i++) stage.classList.toggle('s' + i, i === s);
  caps.forEach(c => c.classList.toggle('on', +c.dataset.cap === s));
  links.forEach(a => a.classList.toggle('on', +a.dataset.go === s));
  cats.forEach((c, i) => setTimeout(() => face(c, resting()), i * 130));
}
let queued = 0;
const ask = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; draw() }) };
addEventListener('scroll', ask, {passive:true}); addEventListener('resize', ask);

history.scrollRestoration = 'manual';
function open(fast) {
  if (!body.classList.contains('closed')) return;
  body.classList.add('opening'); body.classList.remove('closed');
  cats.forEach((c, i) => setTimeout(() => face(c, resting()), fast ? 0 : 420 + i * 220));
  setTimeout(() => body.classList.remove('opening'), 2800);
}
$('#open').addEventListener('click', () => open());
links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({top: a.dataset.go * step(), behavior: calm ? 'auto' : 'smooth'}) }));

cats.forEach((c, i) => c.addEventListener('click', () => {
  const m = $('.meow'); m.style.left = i ? '66%' : '20%'; m.textContent = i ? '喵？' : '喵～'; m.classList.add('on'); face(c, true);
  clearTimeout(timers[i]); clearTimeout(timers.m);
  timers.m = setTimeout(() => m.classList.remove('on'), 1500); timers[i] = setTimeout(() => face(c, resting()), 1900);
}));

cats.forEach(c => c.classList.add('look'));
draw();
if (/^#(invite|venue|count|rsvp)$/.test(location.hash)) { open(true); requestAnimationFrame(() => $(location.hash).scrollIntoView({behavior:'instant'})) } else scrollTo(0, 0);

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
  $('#cd-d').textContent = Math.floor(t / 86400);
  $('#cd-h').textContent = two(Math.floor(t / 3600) % 24);
  $('#cd-m').textContent = two(Math.floor(t / 60) % 60);
  $('#cd-s').textContent = two(t % 60);
  setTimeout(tick, 1000 - Date.now() % 1000);
}
tick();

if (self !== top) $('#ics').hidden = true; // 內嵌預覽不能下載檔案
const FIELDS = ['name','phone','email','line','rel','lunch','vow','adult','child','chair','veg','card','post','msg'];
const form = $('#form'), NUM = ['adult','child','chair','veg'];
const chosen = n => form.querySelector(`[name=${n}]:checked`)?.value || '';
function sync() {
  const coming = $('#lunch1').checked || $('#vow1').checked || $('#vow2').checked;
  $('#nums').hidden = !coming; NUM.forEach(n => $('#' + n).disabled = !coming);
  $('#postbox').hidden = !($('#card2').checked || $('#card3').checked);
}
function answers() {
  const out = {};
  for (const k of FIELDS) out[k] = NUM.includes(k) ? ($('#nums').hidden ? 0 : +$('#' + k).value)
    : k === 'post' && $('#postbox').hidden ? '' : $('#' + k) ? $('#' + k).value.trim() : chosen(k);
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
    form.reset(); sync(); out.textContent = '謝謝您的填寫和祝福 ❤️ 我們 2027.3.20 婚禮見';
  } catch { out.textContent = '沒有送出成功，請檢查網路後再按一次。' } finally { btn.disabled = false }
});
}
