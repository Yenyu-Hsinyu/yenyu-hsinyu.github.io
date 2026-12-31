// 春天窗景的動畫：花瓣、停在貓耳朵上的蝴蝶，喜帖卡出現時灑花和愛心。
// 座標以貓為準：x=0 是窗台正中間，y=0 是貓腳，往上是負的，單位和 art/paint.js 相同。
window.Spring = (() => {
  const $ = s => document.querySelector(s);
  const cv = $('#fx'), g = cv.getContext('2d'), stage = $('.stage'), cats = $('.cats');
  const HX = -20, HY = -270;
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
  let W, H, k, cx, fy, top, half, tree, wide, season = 0, t0 = 0, last = 0, on = false, raf = 0, parts = [], seen = {};

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), box = cats.offsetWidth, world = $('.world').offsetHeight;
    W = stage.clientWidth; H = stage.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    wide = W >= H; k = box / 560; cx = W / 2; fy = H - world * (wide ? .188 : .15714);
    top = -fy / k; half = W / 2 / k; tree = wide ? 857 : 405;
  }
  const X = x => cx + x * k, Y = y => fy + y * k;
  const wind = t => .25 + Math.pow(Math.max(0, Math.sin(t * .95)), 5);

  // 葉子與花瓣
  const COLORS = [['#f7b9c6','#fde0e4','#f090a8'], ['#f7b9c6','#ffffff','#f6bf45','#f090a8']];
  function leaf(first) {
    parts.push({s:season, kind:'leaf', x:tree + R(-560, wide ? 420 : 120), y:first ? R(top, -150) : R(-1450, -950), vx:0, vy:R(60, 120), r:R(0, 6), vr:R(-3, 3), f:R(0, 6), z:R(10, 18), c:pick(COLORS[season]), a:1});
  }
  function heart(x, y) { parts.push({s:season, kind:'heart', x, y, vx:R(-16, 16), vy:R(-95, -65), z:R(13, 22), f:R(0, 6), c:pick(['#e8506a','#f090a8','#d8412f']), a:1, life:1.3}) }
  function burst() { for (let i = 0; i < 54; i++) { const a = R(-2.7, -.44), v = R(380, 1050); parts.push({s:season, kind:'leaf', x:R(-90, 90), y:-300, vx:Math.cos(a) * v, vy:Math.sin(a) * v, r:R(0, 6), vr:R(-7, 7), f:R(0, 6), z:R(7, 13), c:pick(COLORS[1]), a:1, pop:1}) } }

  function drawPart(p, dt, t) {
    if (p.s !== season) p.a -= dt * 2.2;
    if (p.life !== undefined && (p.life -= dt) < .4) p.a = Math.min(p.a, p.life / .4);
    if (p.a <= 0) return false;
    if (p.kind === 'leaf') {
      if (p.pop) { p.vx *= 1 - 1.7 * dt; p.vy += (110 - p.vy) * 1.9 * dt; if (Math.abs(p.vx) < 40 && p.vy > 60) p.pop = 0 }
      else p.vx += (-60 - wind(t) * 330 - p.vx) * dt * 2.2;
      p.x += (p.vx + Math.sin(t * 2 + p.f) * 46) * dt; p.y += (p.vy - (p.pop ? 0 : wind(t) * 26)) * dt; p.r += p.vr * dt;
      if (p.y > 260 || p.x < -half - 60) return false;
    } else { p.x += (p.vx + (p.f ? Math.sin(t * 3 + p.f) * 24 : 0)) * dt; p.y += p.vy * dt }
    g.save(); g.globalAlpha = clamp(p.a, 0, 1); g.fillStyle = p.c; g.translate(X(p.x), Y(p.y)); const z = p.z * k;
    g.beginPath();
    if (p.kind === 'leaf') { g.rotate(p.r); g.scale(1, .25 + .55 * Math.abs(Math.cos(t * 2.4 + p.f))); g.moveTo(-z, 0); g.quadraticCurveTo(0, -z, z, 0); g.quadraticCurveTo(0, z, -z, 0) }
    else { g.moveTo(0, z * .9); g.bezierCurveTo(-z * 1.5, -z * .2, -z * .7, -z * 1.2, 0, -z * .4); g.bezierCurveTo(z * .7, -z * 1.2, z * 1.5, -z * .2, 0, z * .9) }
    g.fill(); g.restore(); return true;
  }
  // 每個循環只觸發一次
  const once = (name, n, f) => { if (seen[name] !== n) { seen[name] = n; f() } };
  const watch = (x, y, max = 8) => clamp((x - HX) / 48, -max, max) * clamp((HY + 160 - y) / 260, .35, 1);

  const ACT = [
    // 春：蝴蝶飛來停在 Pamuk 耳朵上
    t => {
      const c = t % 12, ex = -164, ey = -346; let x, y, sit = 0;
      if (c < 5) { const e = ease(c / 5); x = -half * .7 + (ex + half * .7) * e + Math.sin(c * 2.6) * 95 * (1 - e); y = -900 + (ey + 900) * e + Math.sin(c * 4.3) * 60 * (1 - e) }
      else if (c < 8) { x = ex; y = ey; sit = 1 }
      else { const e = (c - 8) / 4; x = ex + e * half * 1.5 + Math.sin(c * 3) * 60 * e; y = ey - e * 900 + Math.sin(c * 5) * 50 * e }
      const open = sit ? .55 + .4 * Math.sin(t * 3) : .25 + .75 * Math.abs(Math.sin(t * 13)), z = 31 * k;
      g.save(); g.translate(X(x), Y(y)); g.rotate(sit ? -.25 : Math.sin(t * 3) * .35);
      for (const s of [-1, 1]) { g.save(); g.scale(s * open, 1); g.fillStyle = '#fff6d8'; g.strokeStyle = '#e8a52c'; g.lineWidth = 2.4 * k; g.beginPath(); g.ellipse(z * .75, -z * .5, z * .85, z * .62, -.6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f6bf45'; g.beginPath(); g.ellipse(z * .55, z * .45, z * .55, z * .42, .6, 0, 7); g.fill(); g.stroke(); g.restore() }
      g.fillStyle = '#4c302b'; g.beginPath(); g.ellipse(0, 0, 3 * k, z * .72, 0, 0, 7); g.fill(); g.restore();
      if (sit && c > 7.2) once('tickle', Math.floor(t / 12), () => window.Cat?.ear('pamuk'));
      return sit ? -2 : watch(x, y);
    },
    // 喜帖卡：花瓣灑開，愛心飄上來
    t => { once('party', 1, burst); once('heart', Math.floor(t / .55), () => heart(R(-110, 110), -330)); return Math.sin(t * 2.2) * 4 },
  ];

  function frame(ms) {
    raf = 0; if (!on) return;
    if (document.hidden || stage.getBoundingClientRect().bottom < 40) { last = 0; return }
    const now = ms / 1000, dt = last ? Math.min(.05, now - last) : .016; last = now; if (!t0) t0 = now;
    const t = now - t0; g.clearRect(0, 0, W, H);
    const want = [30, 20][season], n = parts.filter(p => p.s === season && p.kind === 'leaf').length;
    if (n < want && Math.random() < dt * 12) leaf();
    parts = parts.filter(p => drawPart(p, dt, now));
    const deg = ACT[season](t); window.Cat?.look('spring', deg); window.Cat?.look('pamuk', season ? -deg : deg); g.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(frame) };
  addEventListener('resize', () => { if (on) size() }); addEventListener('scroll', wake, {passive:true}); document.addEventListener('visibilitychange', wake);
  return {
    start() { if (on) return; on = true; size(); if (season === 0) for (let i = 0; i < 16; i++) leaf(true); wake() },
    go(s) { season = s; t0 = 0; seen = {}; if (on) wake() },
  };
})();
