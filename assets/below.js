// 窗景以下的動畫：飄落物、進場、交通地圖、座位查詢
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PAW = 'M20 17c6 0 10 4 10 8s-4 7-10 7-10-3-10-7 4-8 10-8zM6 11a4 5 0 1 0 .1 0zM15 2a4 5.500 0 1 0 .1 0zM25 2a4 5.500 0 1 0 .1 0zM34 11a4 5 0 1 0 .1 0z';

// 飄落物：只在該段進入畫面時才動
const KIND = {petal:[12,9,17,['#f7b9c6','#fde0e4','#f090a8']], leaf:[11,15,26,['#c8401c','#e06a22','#f3a92f','#8f2a1c']], snow:[20,4,10,['#fff']], spark:[16,10,24,['#fff']], star:[26,2,5,['#fff']], glow:[10,5,8,['#fff']]};
if (!calm) $$('[data-fall]').forEach(el => {
  const k = el.dataset.fall, [n, a, b, cols] = KIND[k], d = document.createElement('div'); d.className = 'fall ' + k; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = Array.from({length:n}, (_, i) => { const t = rnd(9, 17); return `<i style="--x:${((i + Math.random()) / n * 100).toFixed(1)}%;--y:${rnd(4, 92).toFixed(0)}%;--s:${rnd(a, b).toFixed(0)}px;--t:${t.toFixed(1)}s;--w:-${rnd(0, t).toFixed(1)}s;--k:${cols[i % cols.length]}"></i>` }).join('');
  el.prepend(d);
});
const size = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--h', e.target.offsetHeight + 40 + 'px')));
$$('.fall').forEach(f => size.observe(f));
const live = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('live', e.isIntersecting); if (e.target.id === 'go') e.isIntersecting || (seen = 0) }), {rootMargin:'80px'});
$$('main>section,.set,footer').forEach(s => live.observe(s));

// 樹圖比較大，快捲到才載入
const grow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('[data-src]').forEach(i => i.src = i.dataset.src); grow.unobserve(e.target) } }), {rootMargin:'1200px'});
$$('.set').forEach(s => grow.observe(s));

// 進場
if (!calm) {
  document.documentElement.classList.add('js');
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in2'); show.unobserve(e.target) } }), {rootMargin:'0px 0px -8% 0px'});
  [['.photos .top h2'],['.photos .top p',.1],['.say h2'],['.say p',.1],['.date .big',0,-6],['.date p+p',.15],['.times li:first-child',0],['.times li:last-child',.15],['.venue h2'],['.map',0,5],['.how h2'],['.tabs',.1],['.letter',0,2],['.tag',0,-2],['.soon img',0,-5],['.soon h2',.1]].forEach(([s, d = 0, ro = 0]) => { const e = $(s); if (!e) return; e.classList.add('rv'); e.style.setProperty('--dl', d + 's'); e.style.setProperty('--ro', ro + 'deg'); show.observe(e) });
}

// 花瓣噴出來
function burst(el) {
  if (calm) return; const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = Math.min(innerHeight - 40, Math.max(60, b.top + b.height / 2)), cols = ['#f7b9c6','#f090a8','#ffd76a','#8fd0dc','#ea8f35','#fff'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i'), s = rnd(8, 16), a = rnd(-2.9, -.24), v = rnd(110, 330), dx = Math.cos(a) * v, dy = Math.sin(a) * v; c.className = 'conf'; c.style.cssText = `width:${s}px;height:${s}px;background:${cols[i % 6]}`; document.body.append(c);
    c.animate([{transform:`translate(${x}px,${y}px) rotate(0)`}, {transform:`translate(${x + dx}px,${y + dy}px) rotate(${rnd(90, 400)}deg)`, offset:.35, easing:'ease-in'}, {transform:`translate(${x + dx * 1.3}px,${y + dy + 420}px) rotate(${rnd(400, 900)}deg)`, opacity:0}], {duration:rnd(1700, 2800), easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish = () => c.remove();
  }
}
window.Scene = {burst};

// 交通：選一種方式，車子就沿著中正路開過去
const BY = {
  bus: '<ol><li><div><b>捷運淡水站</b><br>搭淡水信義線到終點站，從 2 號出口出站。</div></li><li><div><b>轉乘紅26 或 836 公車</b><br>在「獸醫研究所」站下車。</div></li><li><div><b>沿中正路走一小段</b><br>門牌是 382 號。</div></li></ol>',
  taxi: '<ol><li><div><b>捷運淡水站</b><br>出站後在站前搭計程車。</div></li><li><div><b>跟司機說「中正路 382 號，淡水嘉廬」</b><br>車資約 150 元。</div></li></ol>',
  car: '<ol><li><div><b>導航到淡水嘉廬</b><br>新北市淡水區中正路 382 號。</div></li><li><div><b>停車</b><br>停車安排還在跟場地確認，好了會更新在這裡。</div></li></ol>'
};
const go = $('#go'), ride = $('#ride'), veh = $('#car'), paws = $('#paws'), LEN = ride.getTotalLength(); let raf = 0, seen = 0, pawT = [];
ride.style.strokeDasharray = LEN + ' ' + LEN;
function place(t) {
  const p = ride.getPointAtLength(LEN * t), q = ride.getPointAtLength(Math.min(LEN, LEN * t + 6)), svg = ride.ownerSVGElement, k = svg.clientWidth / 900, w = veh.offsetWidth;
  ride.style.strokeDashoffset = LEN * (1 - t); veh._f = q.x - p.x < -.8 ? -1 : q.x - p.x > .8 ? 1 : veh._f || -1;
  veh.style.transform = `translate(${p.x * k + 10 - w / 2}px,${p.y * k + 10 - w * .52}px) scaleX(${veh._f})`;
}
const endOf = by => by === 'bus' ? .862 : .965;
function drive() {
  cancelAnimationFrame(raf); pawT.forEach(clearTimeout); pawT = []; paws.innerHTML = ''; const by = go.dataset.by, end = endOf(by);
  const walk = () => { if (by !== 'bus') return; for (let i = 0; i < 4; i++) pawT.push(setTimeout(() => { const p = ride.getPointAtLength(LEN * (.9 + i * .027)); paws.insertAdjacentHTML('beforeend', `<path transform="translate(${p.x + (i % 2 ? 9 : -9) - 15} ${p.y - 13}) scale(.75)" d="${PAW}"/>`) }, calm ? 0 : i * 280)) };
  if (calm) { place(end); return walk() }
  const t0 = performance.now(), T = {bus:5200, taxi:3600, car:4200}[by];
  const step = n => { const x = Math.min(1, (n - t0) / T); place(end * (x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)); if (x < 1) raf = requestAnimationFrame(step); else walk() }; raf = requestAnimationFrame(step);
}
const tabs = $$('.tabs button');
function choose(b, run = true) { tabs.forEach(t => { const on = t === b; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1 }); go.dataset.by = b.dataset.by; veh.src = `assets/img/${b.dataset.by}.webp`; $('#by').innerHTML = BY[b.dataset.by]; $('#by').setAttribute('aria-labelledby', b.id); run && drive() }
tabs.forEach((b, i) => { b.onclick = () => choose(b); b.onkeydown = e => { const d = {ArrowRight:1, ArrowLeft:-1}[e.key]; if (d) { const n = tabs[(i + d + 3) % 3]; n.focus(); choose(n) } } });
choose(tabs[0], false); place(0);
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen) { seen = 1; drive() } }), {threshold:.45}).observe($('.map'));
addEventListener('resize', () => { if (!raf || seen) { cancelAnimationFrame(raf); place(endOf(go.dataset.by)) } });

// 燈串
const bulbs = []; let line = 'M0 8'; for (let i = 0; i < 6; i++) { line += `Q${i * 200 + 100} 90 ${i * 200 + 200} 8`; for (const t of [.14, .32, .5, .68, .86]) bulbs.push(`<circle cx="${i * 200 + 200 * t}" cy="${8 + 164 * t * (1 - t) + 9}" r="7"/>`) }
$('.bulbs').innerHTML = `<path d="${line}"/>` + bulbs.join('');

// 座位查詢。現在是假資料：拿到正式名單後再換，並拿掉 index.html 裡「示範畫面」那兩行。
// 網站是公開的，正式名單請先討論放哪裡，不要直接把真實賓客名字寫進這個檔案。
const GUESTS = [
  {name:'王大明', rel:'新郎同事', table:5, seats:2, chair:0, veg:0, mates:['陳小明','李阿寶']},
  {name:'陳小明', rel:'新郎同事', table:5, seats:1, chair:0, veg:0, mates:['王大明','李阿寶']},
  {name:'林小明', rel:'新娘大學朋友', table:8, seats:3, chair:1, veg:0, mates:['林美美','周圓圓']},
  {name:'林美美', rel:'新娘大學朋友', table:8, seats:1, chair:0, veg:1, mates:['林小明','周圓圓']},
  {name:'李阿寶', rel:'新郎同事', table:5, seats:1, chair:0, veg:0, mates:['王大明','陳小明']},
  {name:'周圓圓', rel:'新娘大學朋友', table:12, seats:2, chair:0, veg:0, mates:['吳果果']},
  {name:'吳果果', rel:'新娘國小朋友', table:1, seats:4, chair:2, veg:0, mates:['周圓圓']}
];
// 桌子在平面圖上的位置（示範用，左右各兩排、中間走道）
const XS = [13, 34, 66, 87], spot = n => [XS[(n - 1) % 4], 47 + Math.floor((n - 1) / 4) * 23.5]; // y 以寬度的百分比計
const out = $('#seatout'), who = $('#who'), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), clean = s => s.replace(/\s/g, '');
function plan(n) {
  const [tx, ty] = spot(n), Y = y => y / 118 * 100, box = $('.plan');
  box.innerHTML = `<b class="st" style="font-weight:400">舞台</b><span class="t main" style="left:50%;top:${Y(25)}%">主桌</span>` + Array.from({length:12}, (_, i) => { const [x, y] = spot(i + 1); return `<span class="t${i + 1 === n ? ' me' : ''}" style="left:${x}%;top:${Y(y)}%">${i + 1}</span>` }).join('') + '<span class="en">入口</span>';
  const pts = [[50, 108], [50, ty + 12.5], [tx, ty + 12.5], [tx, ty + 12]], path = []; 
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], L = Math.hypot(c - a, d - b); for (let s = 0; s < L; s += 5) path.push([a + (c - a) * s / L, b + (d - b) * s / L, Math.atan2(d - b, c - a)]) }
  const g = document.createElement('span'); g.className = 'guide'; box.append(g); const [ex, ey] = pts[3]; g.style.left = ex + '%'; g.style.top = Y(ey) + '%';
  const T = calm ? 0 : path.length * 190; if (T) g.animate([...path, [ex, ey]].map(p => ({left:p[0] + '%', top:Y(p[1]) + '%'})), {duration:T, easing:'linear'});
  path.forEach((p, i) => { const o = i % 2 ? 1.5 : -1.5; box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 40 36" style="left:${p[0] - Math.sin(p[2]) * o}%;top:${Y(p[1] + Math.cos(p[2]) * o)}%;rotate:${p[2] + 1.571}rad;animation-delay:${calm ? 0 : i * 190 + 120}ms"><path d="${PAW}"/></svg>`) });
}
function ticket(g) {
  const nums = Array.from({length:12}, (_, i) => i % 12 + 1).concat(g.table);
  out.innerHTML = `<div class="tick"><div><h3>${esc(g.name)}</h3><p>${g.seats} 個位子${g.chair ? `<br>兒童座椅 ${g.chair} 張` : ''}${g.veg ? `<br>素食 ${g.veg} 份` : ''}</p><p>同桌有${g.mates.map(esc).join('、')}</p></div><div>第<div class="roll"><div>${nums.map(n => `<span>${n}</span>`).join('')}</div></div>桌</div></div><div class="plan" role="img" aria-label="平面圖：第 ${g.table} 桌"></div><p class="btns" style="margin-top:16px"><button class="btn" type="button" id="again">Pamuk 再帶一次路</button><button class="btn" type="button" id="redo">查另一位</button></p>`;
  const r = $('.roll>div'); r.getBoundingClientRect(); requestAnimationFrame(() => r.style.transform = `translateY(-${12 * 84}px)`);
  setTimeout(() => burst($('.tick') || out), calm ? 0 : 1700); plan(g.table);
  $('#again').onclick = () => plan(g.table); $('#redo').onclick = () => { out.innerHTML = ''; who.value = ''; who.focus() };
  out.scrollIntoView({block:'start', behavior:calm ? 'instant' : 'smooth'});
}
function find() {
  const q = clean(who.value); if (!q) { out.innerHTML = '<p>請先輸入名字。</p>'; return who.focus() }
  const same = GUESTS.filter(g => g.name === q), hit = same.length ? same : q.length > 1 ? GUESTS.filter(g => g.name.includes(q)) : [];
  if (hit.length === 1) return ticket(hit[0]);
  if (!hit.length) { out.innerHTML = '<p>找不到這個名字。請試試填回覆時用的全名，或直接問現場的招待。</p>'; return }
  out.innerHTML = `<div class="pick"><p>是哪一位呢？</p>${hit.map((g, i) => `<button type="button" data-i="${i}">${esc(g.name)}（${esc(g.rel)}）</button>`).join('')}</div>`;
  out.querySelectorAll('button').forEach(b => b.onclick = () => ticket(hit[b.dataset.i]));
}
$('#find').addEventListener('submit', e => { e.preventDefault(); who.blur(); find() });
$$('.try button').forEach(b => b.onclick = () => { who.value = b.textContent; find() });
}
