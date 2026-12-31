// 四季小劇情：一張畫布畫花瓣、蝴蝶、魚、落葉、流星；貓的頭會跟著看。
// 座標以貓為準：x=0 是兩隻貓中間，y=0 是貓腳，往上是負的，單位和 art/paint.js 相同。
window.Seasons = (() => {
  const $ = s => document.querySelector(s);
  const cv = $('#fx'), g = cv.getContext('2d'), stage = $('.stage'), cats = $('.cats');
  const heads = [$('.cat.a .head'), $('.cat.b .head')], HX = [-130, 130], HY = -310;
  const fish = new Image(); fish.src = 'assets/img/fish.webp';
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
  let W, H, k, cx, fy, top, half, tree, wide, season = 0, t0 = 0, last = 0, on = false, raf = 0, parts = [], look = [0, 0], seen = {};

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), box = cats.offsetWidth, world = $('.world').offsetHeight;
    W = stage.clientWidth; H = stage.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    wide = W >= H; k = box / 560; cx = W / 2; fy = H - world * (wide ? .188 : .15714);
    top = -fy / k; half = W / 2 / k; tree = wide ? 857 : 405;
  }
  const X = x => cx + x * k, Y = y => fy + y * k;
  const wind = t => .25 + Math.pow(Math.max(0, Math.sin(t * .95)), 5);

  // 葉子與花瓣
  const COLORS = [['#f7b9c6','#fde0e4','#f090a8'], ['#8ed15c'], ['#c8401c','#e06a22','#f3a92f','#f6bf45'], [], ['#f7b9c6','#ffffff','#f6bf45','#f090a8']];
  function leaf(first) {
    parts.push({s:season, kind:'leaf', x:tree + R(-560, wide ? 420 : 120), y:first ? R(top, -150) : R(-1450, -950), vx:0, vy:R(60, 120), r:R(0, 6), vr:R(-3, 3), f:R(0, 6), z:season === 2 ? R(13, 22) : R(10, 18), c:pick(COLORS[season]), a:1});
  }
  function drops(x, y, n) { for (let i = 0; i < n; i++) parts.push({s:season, kind:'drop', x:x + R(-14, 14), y, vx:R(-130, 130), vy:R(-420, -140), z:R(4, 9), c:pick(['#ffffff','#c9eef0']), a:1, life:.9}) }
  function heart(x, y) { parts.push({s:season, kind:'heart', x, y, vx:R(-16, 16), vy:R(-95, -65), z:R(13, 22), f:R(0, 6), c:pick(['#e8506a','#f090a8','#d8412f']), a:1, life:1.3}) }
  function burst() { for (let i = 0; i < 54; i++) { const a = R(-2.7, -.44), v = R(380, 1050); parts.push({s:season, kind:'leaf', x:R(-90, 90), y:-300, vx:Math.cos(a) * v, vy:Math.sin(a) * v, r:R(0, 6), vr:R(-7, 7), f:R(0, 6), z:R(7, 13), c:pick(COLORS[4]), a:1, pop:1}) } }

  function drawPart(p, dt, t) {
    if (p.s !== season) p.a -= dt * 2.2;
    if (p.life !== undefined && (p.life -= dt) < .4) p.a = Math.min(p.a, p.life / .4);
    if (p.a <= 0) return false;
    if (p.kind === 'leaf') {
      if (p.pop) { p.vx *= 1 - 1.7 * dt; p.vy += (110 - p.vy) * 1.9 * dt; if (Math.abs(p.vx) < 40 && p.vy > 60) p.pop = 0 }
      else p.vx += (-60 - wind(t) * 330 - p.vx) * dt * 2.2;
      p.x += (p.vx + Math.sin(t * 2 + p.f) * 46) * dt; p.y += (p.vy - (p.pop ? 0 : wind(t) * 26)) * dt; p.r += p.vr * dt;
      if (p.y > 260 || p.x < -half - 60) return false;
    } else { if (p.kind === 'drop') p.vy += 1150 * dt; p.x += (p.vx + (p.f ? Math.sin(t * 3 + p.f) * 24 : 0)) * dt; p.y += p.vy * dt }
    g.save(); g.globalAlpha = clamp(p.a, 0, 1); g.fillStyle = p.c; g.translate(X(p.x), Y(p.y)); const z = p.z * k;
    g.beginPath();
    if (p.kind === 'leaf') { g.rotate(p.r); g.scale(1, .25 + .55 * Math.abs(Math.cos(t * 2.4 + p.f))); g.moveTo(-z, 0); g.quadraticCurveTo(0, -z, z, 0); g.quadraticCurveTo(0, z, -z, 0) }
    else if (p.kind === 'drop') g.arc(0, 0, z * .7, 0, 7);
    else { g.moveTo(0, z * .9); g.bezierCurveTo(-z * 1.5, -z * .2, -z * .7, -z * 1.2, 0, -z * .4); g.bezierCurveTo(z * .7, -z * 1.2, z * 1.5, -z * .2, 0, z * .9) }
    g.fill(); g.restore(); return true;
  }
  // 每個循環只觸發一次
  const once = (name, n, f) => { if (seen[name] !== n) { seen[name] = n; f() } };
  const watch = (x, y, i, max = 17) => clamp((x - HX[i]) / 24, -max, max) * clamp((HY + 160 - y) / 260, .35, 1);
  function bird(x, y, s, flap, c, w) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = 'round'; g.lineJoin = 'round'; const u = Math.sin(flap) * .55; g.beginPath(); g.moveTo(X(x - s), Y(y - s * (.35 + u) + s * .2)); g.quadraticCurveTo(X(x - s * .45), Y(y - s * (.5 + u * .4)), X(x), Y(y)); g.quadraticCurveTo(X(x + s * .45), Y(y - s * (.5 + u * .4)), X(x + s), Y(y - s * (.35 + u) + s * .2)); g.stroke() }

  const ACT = [
    // 春：蝴蝶飛來停在橘貓耳朵上
    t => {
      const c = t % 12, ex = HX[0] - 80, ey = -432; let x, y, sit = 0;
      if (c < 5) { const e = ease(c / 5); x = -half * .7 + (ex + half * .7) * e + Math.sin(c * 2.6) * 95 * (1 - e); y = -900 + (ey + 900) * e + Math.sin(c * 4.3) * 60 * (1 - e) }
      else if (c < 8) { x = ex; y = ey; sit = 1 }
      else { const e = (c - 8) / 4; x = ex + e * half * 1.5 + Math.sin(c * 3) * 60 * e; y = ey - e * 900 + Math.sin(c * 5) * 50 * e }
      const open = sit ? .55 + .4 * Math.sin(t * 3) : .25 + .75 * Math.abs(Math.sin(t * 13)), z = 31 * k;
      g.save(); g.translate(X(x), Y(y)); g.rotate(sit ? -.25 : Math.sin(t * 3) * .35);
      for (const s of [-1, 1]) { g.save(); g.scale(s * open, 1); g.fillStyle = '#fff6d8'; g.strokeStyle = '#e8a52c'; g.lineWidth = 2.4 * k; g.beginPath(); g.ellipse(z * .75, -z * .5, z * .85, z * .62, -.6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f6bf45'; g.beginPath(); g.ellipse(z * .55, z * .45, z * .55, z * .42, .6, 0, 7); g.fill(); g.stroke(); g.restore() }
      g.fillStyle = '#4c302b'; g.beginPath(); g.ellipse(0, 0, 3 * k, z * .72, 0, 0, 7); g.fill(); g.restore();
      return sit ? [Math.sin(t * 9) * (c > 7 ? 5 : 1) - 5, -13] : [watch(x, y, 0), watch(x, y, 1)];
    },
    // 夏：魚從河裡跳過貓的頭頂
    t => {
      for (let i = 0; i < 30; i++) { // 水面亮光
        const x = (((i * 137.5) % 200) / 100 - 1) * half, y = -30 - (i * 61) % 270, a = Math.sin(t * 2.2 + i * 1.9);
        if (a > .1 && (x < -262 || (x > 262 && Math.abs(x - tree) > 45))) { g.globalAlpha = a * .9; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X(x), Y(y), 19 * a * k, 2.6 * k, 0, 0, 7); g.fill() }
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const p = ((t * 70 + i * 330 + 500) % (half * 2 + 900)) - half - 200; bird(p, -930 - i * 75 + Math.sin(t * .8 + i) * 34, 36 - i * 5, Math.sin(t * .7 + i) > .1 ? t * 8 + i : 1, '#ffffff', 6) }
      const n = Math.floor((t + 5) / 6.4), c = (t + 5) % 6.4, x0 = -Math.min(half - 30, 385), x1 = 318, T = 1.75;
      if (c < T) {
        const e = c / T, x = x0 + (x1 - x0) * e, y = -95 - 610 * 4 * e * (1 - e), w = 190 * k;
        once('up', n, () => drops(x0, -95, 18));
        if (fish.complete) { g.save(); g.translate(X(x), Y(y)); g.rotate(Math.atan2(-610 * 4 * (1 - 2 * e), x1 - x0) * .85 + Math.sin(t * 20) * .07); g.scale(-1, 1); g.drawImage(fish, -w / 2, -w * .22, w, w * .44); g.restore() }
        return [watch(x, y, 0, 21), watch(x, y, 1, 21)];
      }
      once('down', n, () => drops(x1, -95, 24));
      return c < T + .9 ? [15, 17] : [Math.sin(t * .8) * 3, Math.sin(t * .7) * 3];
    },
    // 秋：一片葉子落在灰貓頭上，被牠甩掉
    t => {
      for (let i = 0; i < 7; i++) { const lead = half + 260 - ((t * 105) % (half * 2 + 900)), d = Math.ceil(i / 2); bird(lead + d * 62, -960 - d * (i % 2 ? 34 : -34), 24, t * 7 + i, '#5a2418', 5) }
      const c = t % 9, hx = HX[1], hy = -398; let x, y, r;
      if (c < 3.6) { const e = c / 3.6; x = hx + Math.sin(c * 3) * 130 * (1 - e) + 60 * (1 - e); y = -1050 + (hy + 1050) * e; r = Math.sin(c * 3 + 1) * .9 * (1 - e) }
      else if (c < 5.9) { x = hx + (c > 5.2 ? Math.sin(t * 34) * 9 : 0); y = hy; r = 0 }
      else { const e = c - 5.9; x = hx - e * 420; y = hy - 190 * e + 260 * e * e; r = -e * 6 }
      const z = 34 * k; g.save(); g.translate(X(x), Y(y)); g.rotate(r); g.fillStyle = '#d9431c'; g.beginPath(); g.moveTo(-z, 0); g.quadraticCurveTo(-z * .1, -z * .95, z, 0); g.quadraticCurveTo(-z * .1, z * .75, -z, 0); g.fill(); g.strokeStyle = '#8f2a1c'; g.lineWidth = 3 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(-z * .8, 0); g.lineTo(z * 1.35, -z * .06); g.stroke(); g.restore();
      if (c < 3.6) return [watch(x, y, 0), watch(x, y, 1)];
      if (c < 5.2) return [13, Math.sin(t * 2) * 2];
      if (c < 5.9) return [13, Math.sin(t * 34) * 13];
      return [watch(x, y, 0), watch(x, y, 1)];
    },
    // 冬：星星、流星，兩隻貓靠在一起
    t => {
      for (let i = 0; i < 34; i++) {
        const x = (((i * 79.3) % 200) / 100 - 1) * half, y = -720 - (i * 97.7) % Math.max(200, -top - 700), a = .5 + .5 * Math.sin(t * (1.4 + i % 4 * .5) + i * 2.1), s = (4 + i % 3 * 3) * a * k;
        g.globalAlpha = a; g.fillStyle = '#fff6d8'; g.beginPath(); g.moveTo(X(x), Y(y) - s * 2); g.quadraticCurveTo(X(x), Y(y), X(x) + s * 2, Y(y)); g.quadraticCurveTo(X(x), Y(y), X(x), Y(y) + s * 2); g.quadraticCurveTo(X(x), Y(y), X(x) - s * 2, Y(y)); g.quadraticCurveTo(X(x), Y(y), X(x), Y(y) - s * 2); g.fill();
      }
      g.globalAlpha = 1;
      const c = (t + 3.4) % 5, dir = Math.floor((t + 3.4) / 5) % 2;
      if (c < 1.15) {
        const e = c / 1.15, x = half * (.75 - 1.5 * e) - (dir ? 60 : 0), y = Math.max(top + 130, -1500) + e * 430, L = 260 * Math.sin(e * Math.PI), q = 1 / Math.hypot(half * 1.5, 430), dx = half * 1.5 * q, dy = -430 * q;
        const gr = g.createLinearGradient(X(x), Y(y), X(x + dx * L), Y(y + dy * L)); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(1, 'rgba(255,251,232,0)');
        g.strokeStyle = gr; g.lineWidth = 7 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + dx * L), Y(y + dy * L)); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(x), Y(y), 7 * k, 0, 7); g.fill();
        return [8 + watch(x, y, 0, 9), -8 + watch(x, y, 1, 9)];
      }
      return [9 + Math.sin(t * .9) * 1.5, -9 + Math.sin(t * .9) * 1.5];
    },
    // 又到春天：花瓣灑開，愛心飄上來
    t => { once('party', 1, burst); once('heart', Math.floor(t / .55), () => heart(R(-70, 70), -400)); return [0, 0] },
  ];

  function frame(ms) {
    raf = 0; if (!on) return;
    if (document.hidden || stage.getBoundingClientRect().bottom < 40) { last = 0; return }
    const now = ms / 1000, dt = last ? Math.min(.05, now - last) : .016; last = now; if (!t0) t0 = now;
    const t = now - t0; g.clearRect(0, 0, W, H);
    const want = [30, 0, 30, 0, 20][season], n = parts.filter(p => p.s === season && p.kind === 'leaf').length;
    if (n < want && Math.random() < dt * 12) leaf();
    parts = parts.filter(p => drawPart(p, dt, now));
    const goal = ACT[season](t); g.globalAlpha = 1;
    heads.forEach((h, i) => { look[i] += (goal[i] - look[i]) * Math.min(1, dt * (season === 2 ? 22 : 10)); h.style.transform = `translateX(${(look[i] * .22).toFixed(2)}%) rotate(${look[i].toFixed(2)}deg)` });
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(frame) };
  addEventListener('resize', () => { if (on) size() }); addEventListener('scroll', wake, {passive:true}); document.addEventListener('visibilitychange', wake);
  return {
    start() { if (on) return; on = true; size(); if (season === 0) for (let i = 0; i < 16; i++) leaf(true); wake() },
    go(s) { season = s; t0 = 0; seen = {}; if (on) wake() },
  };
})();
