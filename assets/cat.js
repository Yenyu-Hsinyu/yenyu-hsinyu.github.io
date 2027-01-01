// 橘貓 Aslan 和銀灰色的 Pamuk：雲端照片去背後的真實照片（assets/cat/）。這裡只把照片輕輕推一點點：呼吸、歪頭、抖耳朵、搖尾巴、晃腳，不改長相。
// 做法：WebGL 一張貼圖，在照片上放幾個「把手」（橢圓範圍），範圍內的毛跟著轉一點，邊緣自然收回去。
// 手機不支援 WebGL 或開啟「減少動態」時，直接顯示去背照片。
// 用法：<canvas data-pose="spring">，預設寬高比 740:680，坐的那條線在上緣往下 460/680；有寫 box 的姿勢用自己的 [寬, 高, 坐的線]。
window.Cat = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const BOX = [740, 680, 460];
  // src：去背照片；w：圖片寬（單位）；size：留邊後圖片像素；sill：坐的那條線離圖頂多少（以圖寬為 1）
  const P = {
    spring: {src:'assets/cat/spring.webp?v=14', w:362, size:[882,1080], sill:.805, dx:-142},      // Aslan 雙手掛在窗台
    pamuk:  {src:'assets/cat/pamuk.webp?v=14', w:440, size:[1080,996], sill:.812, dx:110},      // Pamuk 坐在旁邊
    drape:  {src:'assets/cat/drape.webp?v=14', w:620, size:[1080,1075], sill:.446, box:[640,640,285]},   // Pamuk 趴著，尾巴垂下來
    pair:   {src:'assets/cat/pair.webp?v=14', w:680, size:[980,657], sill:.4883, box:[700,480,340]},  // 兩隻並肩的背影
    summer: {src:'assets/cat/summer.webp?v=14', w:691, size:[1080,646], sill:.4432, dx:-6},     // 側躺
    autumn: {src:'assets/cat/autumn.webp?v=14', w:508, size:[1080,882], sill:.7685},            // 睡在紙箱裡
    winter: {src:'assets/cat/winter.webp?v=14', w:436, size:[980,896], sill:.8443},             // 農民揣打瞌睡
    lookout:{src:'assets/cat/lookout.webp?v=14', w:344, size:[800,800], sill:.700, box:[310,222,222], dx:-25},  // 倒數區從左邊探頭
    side:   {src:'assets/cat/side.webp?v=14', w:700, size:[1080,591], sill:.3209},              // 側睡
  };
  let last = 0, raf = 0;
  let t = 0, look = 0, poke = -9, flick = -9, flicks = 0; // 正在畫的那一隻
  const cats = [...document.querySelectorAll('canvas[data-pose]')].map((cv, n) => ({cv, id:cv.dataset.pose, t:n * 1.7, look:0, aim:0, poke:-9, flick:n * 1.3, flicks:n, on:false, gl:null}));

  // 把手：在圖片裡的位置用 0~1 寫（不含留邊），c 中心、r 半徑、p 轉軸
  const H = (i, c, r, p, a = 0, s = 0, tx = 0, ty = 0) => { const [w, h] = P[i].size, x = v => (40 + v * (w - 80)) / w, y = v => (40 + v * (h - 80)) / w; return [x(c[0]), y(c[1]), r[0], r[1], x(p[0]), y(p[1]), a, s, tx, ty] };
  const pulse = (x, n, d) => x < 0 || x > d ? 0 : Math.sin(x / d * Math.PI) * Math.sin(x / d * n * Math.PI * 2);
  const MOVE = {
    spring() { const br = Math.sin(t * 1.9), k = pulse(t - flick, 2.5, .55), pk = t - poke, paw = pk < 1.5 ? pulse(pk, 3, 1.5) * .16 : Math.sin(t * 1.1) * .022; return [
      H('spring', [.16,.07], [.13,.12], [.22,.14], flicks % 2 ? k * .3 : 0), H('spring', [.68,.05], [.13,.12], [.60,.13], flicks % 2 ? 0 : k * .3),
      H('spring', [.45,.24], [.52,.44], [.46,.44], look),
      H('spring', [.27,.86], [.24,.34], [.30,.60], paw), H('spring', [.67,.86], [.24,.34], [.66,.60], pk < 1.5 ? 0 : Math.sin(t * 1.1 + 2) * .022),
      H('spring', [.48,.50], [.62,.42], [.48,.66], 0, .017 * br)] },
    pamuk() { const br = Math.sin(t * 1.75 + 1), k = pulse(t - flick, 2.5, .55), pk = t - poke; return [
      H('pamuk', [.32,.05], [.075,.09], [.36,.13], flicks % 2 ? 0 : k * .3), H('pamuk', [.645,.05], [.075,.09], [.61,.13], flicks % 2 ? k * .3 : 0),
      H('pamuk', [.48,.24], [.29,.29], [.48,.46], look * .85),
      H('pamuk', [.49,.86], [.10,.17], [.49,.70], pk < 1.5 ? pulse(pk, 3, 1.5) * .2 : 0),
      H('pamuk', [.88,.76], [.22,.16], [.72,.80], Math.sin(t * 1.3) * .07 + Math.sin(t * .6) * .04),
      H('pamuk', [.42,.56], [.46,.40], [.42,.93], 0, .015 * br)] },
    drape() { const br = Math.sin(t * 1.6), k = pulse(t - flick, 2.5, .55); return [
      H('drape', [.07,.06], [.07,.09], [.10,.12], flicks % 2 ? k * .3 : 0), H('drape', [.31,.05], [.07,.09], [.28,.12], flicks % 2 ? 0 : k * .3),
      H('drape', [.18,.17], [.23,.22], [.22,.34], Math.sin(t * .7) * .035),
      H('drape', [.78,.82], [.34,.42], [.90,.46], Math.sin(t * 1.3) * .06 + Math.sin(t * .55) * .04), H('drape', [.57,.66], [.13,.15], [.70,.57], Math.sin(t * 1.1 + 1) * .05),
      H('drape', [.58,.30], [.42,.30], [.58,.50], 0, .02 * br)] },
    pair() { const k = pulse(t - flick, 2.5, .55), n = Math.max(0, Math.sin(t * .55)) ** 3; return [ // 尾巴慢慢搖，偶爾把頭靠在一起
      H('pair', [.345,.03], [.05,.06], [.35,.09], flicks % 2 ? k * .3 : 0), H('pair', [.555,.06], [.05,.06], [.57,.12], flicks % 2 ? 0 : k * .3),
      H('pair', [.35,.16], [.17,.17], [.35,.34], n * .09), H('pair', [.62,.15], [.17,.17], [.64,.34], n * -.09),
      H('pair', [.10,.74], [.20,.15], [.30,.80], Math.sin(t * 1.2) * .07), H('pair', [.78,.90], [.19,.17], [.88,.68], Math.sin(t * 1.05 + 2) * .07),
      H('pair', [.35,.52], [.25,.24], [.35,.80], 0, .02 * Math.sin(t * 1.7)), H('pair', [.72,.48], [.25,.24], [.72,.76], 0, .02 * Math.sin(t * 1.5 + 2))] },
    summer() { const br = Math.sin(t * 1.7), k = pulse(t - flick, 2.5, .55), sw = Math.sin(t * 1.5) * .11 + Math.sin(t * .67) * .06, pk = t - poke; return [
      H('summer', [.805,.05], [.055,.07], [.82,.13], flicks % 2 ? k * .35 : 0), H('summer', [.98,.12], [.055,.07], [.95,.16], flicks % 2 ? 0 : k * .35),
      H('summer', [.88,.20], [.17,.20], [.84,.36], look * .8),
      H('summer', [.06,.66], [.20,.34], [.22,.30], sw), H('summer', [.835,.88], [.13,.20], [.80,.64], pk < 1.5 ? pulse(pk, 3, 1.5) * .2 : Math.sin(t * 1.3) * .04),
      H('summer', [.20,.18], [.09,.12], [.24,.28], Math.sin(t * .9) * .05), H('summer', [.47,.45], [.33,.30], [.47,.72], 0, .022 * br)] },
    autumn() { const br = Math.sin(t * 1.45), k = pulse(t - flick, 3, .6); return [
      H('autumn', [.64,.04], [.07,.09], [.66,.11], k * .32), H('autumn', [.94,.09], [.07,.09], [.91,.14], pulse(t - flick - .12, 3, .6) * .32),
      H('autumn', [.78,.17], [.20,.22], [.80,.36], look * .4), H('autumn', [.32,.22], [.34,.215], [.32,.46], 0, .035 * br)] },
    winter() { const br = Math.sin(t * 1.3), k = pulse(t - flick, 2.5, .55), c = t % 7, nod = c < 4.6 ? c / 4.6 : c < 5 ? 1 - (c - 4.6) / .4 * 1.15 : c < 5.5 ? -.15 * (1 - (c - 5) / .5) : 0; return [ // 打瞌睡：頭慢慢沉下去，再抬回來
      H('winter', [.10,.18], [.12,.15], [.17,.32], k * .28),
      H('winter', [.48,.58], [.44,.42], [.48,.9], look * .3, 0, 0, nod * nod * Math.sign(nod) * .022),
      H('winter', [.5,.42], [.62,.62], [.5,.97], 0, .017 * br)] },
    lookout() { const k = pulse(t - flick, 2.5, .55); return [
      H('lookout', [.215,.10], [.10,.12], [.25,.20], flicks % 2 ? k * .25 : 0), H('lookout', [.77,.07], [.10,.12], [.73,.18], flicks % 2 ? 0 : k * .25),
      H('lookout', [.50,.34], [.46,.40], [.50,.66], Math.sin(t * .8) * .04),
      H('lookout', [.50,.62], [.62,.44], [.50,1], 0, .014 * Math.sin(t * 1.6))] },
    side() { const br = Math.sin(t * 1.5), k = pulse(t - flick, 2.5, .55), pk = t - poke; return [
      H('side', [.98,.57], [.05,.07], [.95,.58], k * .4),
      H('side', [.72,.90], [.13,.20], [.72,.62], pk < 1.5 ? pulse(pk, 3, 1.5) * .22 : pulse(t % 6.5 - 3, 3, 1.1) * .08), // 睡夢中手抽動一下
      H('side', [.10,.28], [.17,.26], [.24,.30], Math.sin(t * 1.1) * .05), H('side', [.45,.32], [.36,.26], [.45,.58], 0, .025 * br)] },
  };

  const VS = '#version 300 es\nin vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec4 B;uniform vec3 V;uniform vec2 S;uniform float asp,al;uniform vec3 tint;uniform vec4 A[8],M[8];uniform vec2 D[8];
void main(){vec2 u=v*V.xy;u.y=V.z+(u.y-V.z)/S.y;u.x=V.x*.5+(u.x-V.x*.5)/S.x;vec2 p=(u-B.xy)/B.z;
for(int i=7;i>=0;i--){vec2 e=(p-A[i].xy)/A[i].zw;float w=max(0.,1.-dot(e,e));w=w*w*(3.-2.*w);if(w>0.){vec2 r=p-M[i].xy;float a=-M[i].z*w,c=cos(a),s=sin(a);p=M[i].xy+vec2(c*r.x-s*r.y,s*r.x+c*r.y)/vec2(1.+M[i].w*w*.35,1.+M[i].w*w)-D[i]*w;}}
if(p.x<0.||p.y<0.||p.x>1.||p.y>asp){o=vec4(0);return;}vec4 k=texture(T,vec2(p.x,p.y/asp),-.6);o=vec4(k.rgb*tint,k.a)*al;}`;
  // 每隻貓自己一個 WebGL 畫布，快捲到時才建立
  function start(k) {
    const gl = !calm && k.cv.getContext('webgl2', {premultipliedAlpha:true, alpha:true, antialias:false}); if (!gl) return;
    const pr = gl.createProgram();
    for (const [n, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(n); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o) }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr); k.L = {}; for (const n of ['B','V','S','asp','al','tint','A','M','D']) k.L[n] = gl.getUniformLocation(pr, n); const L = k.L;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0,1,0,0,1,1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'q'), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.uniform2f(L.S, 1, 1); gl.uniform1f(L.al, 1); gl.uniform3f(L.tint, 1, 1, 1); gl.clearColor(0, 0, 0, 0);
    try { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k.im) } catch { return }
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    k.cv.addEventListener('webglcontextlost', () => { if (k.gl !== gl) return; k.gl = null; still(k) }); k.gl = gl;
  }
  function size(k) { const d = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(k.cv.offsetWidth * d), h = Math.round(k.cv.offsetHeight * d); if (k.cv.width !== w || k.cv.height !== h) { k.cv.width = w; k.cv.height = h } }
  function still(k) { // 不會動的版本
    let c = k.cv.getContext('2d'); if (!c) { const n = k.cv.cloneNode(); k.cv.replaceWith(n); k.cv = n; c = n.getContext('2d') }
    const p = P[k.id], [VW, , FEET] = p.box || BOX; k.cv.width = 0; size(k); const z = k.cv.width / VW, h = p.w * p.size[1] / p.size[0]; c.drawImage(k.im, (VW / 2 + (p.dx || 0) - p.w / 2) * z, (FEET - p.sill * p.w) * z, p.w * z, h * z);
  }
  // 手機同時能開的 WebGL 畫布有限（約 8 個）：快滿時先收掉離畫面最遠的那隻，捲回去會再建立
  function spare() {
    const on = cats.filter(k => k.gl); if (on.length < 7) return;
    const far = k => { const b = k.cv.getBoundingClientRect(); return Math.max(b.top - innerHeight, -b.bottom) }, k = on.sort((a, b) => far(b) - far(a))[0]; if (far(k) < 900) return;
    const gl = k.gl, n = k.cv.cloneNode(); k.gl = k.im = null; k.ready = k.on = false; near.unobserve(k.cv); seen.unobserve(k.cv); k.cv.replaceWith(n); k.cv = n; gl.getExtension('WEBGL_lose_context')?.loseContext(); near.observe(n); seen.observe(n);
  }
  function load(k) {
    if (k.im) return; const im = k.im = new Image(); im.src = P[k.id].src;
    im.decode().then(() => { k.ready = true; spare(); start(k); if (k.gl) { draw(k, 0); wake() } else still(k) }).catch(() => {});
  }
  function draw(k, dt) {
    k.t += dt; k.look += (k.aim - k.look) * Math.min(1, dt * 7); if (k.t - k.flick > 4.2 + (k.flicks * 37 % 30) / 10) { k.flick = k.t; k.flicks++ }
    ({t, look, poke, flick, flicks} = k); size(k); const {width:w, height:h} = k.cv; if (!w) return;
    const {gl, L} = k; gl.viewport(0, 0, w, h);
    const p = P[k.id], [VW, VH, FEET] = p.box || BOX, hs = MOVE[k.id](), a = new Float32Array(32), m = new Float32Array(32), d = new Float32Array(16);
    hs.forEach((h, n) => { a.set(h.slice(0, 4), n * 4); m.set(h.slice(4, 8), n * 4); d.set(h.slice(8, 10), n * 2) }); for (let n = hs.length; n < 8; n++) a.set([-9, -9, .1, .1], n * 4);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(L.V, VW, VH, FEET); gl.uniform4f(L.B, VW / 2 + (p.dx || 0) - p.w / 2, FEET - p.sill * p.w, p.w, 0); gl.uniform1f(L.asp, p.size[1] / p.size[0]);
    gl.uniform4fv(L.A, a); gl.uniform4fv(L.M, m); gl.uniform2fv(L.D, d); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function frame(ms) {
    raf = 0; const live = cats.filter(k => k.on && k.gl); if (document.hidden || !live.length) { last = 0; return }
    const now = ms / 1000, dt = last ? Math.min(.05, now - last) : .016; last = now; for (const k of live) draw(k, dt); raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }, find = id => cats.find(k => k.id === id);
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) load(cats.find(k => k.cv === e.target)) }), {rootMargin:'900px 300px'});
  const seen = new IntersectionObserver(es => { es.forEach(e => { const k = cats.find(k => k.cv === e.target); if (k) k.on = e.isIntersecting }); wake() });
  cats.forEach(k => { near.observe(k.cv); seen.observe(k.cv); k.cv.closest('figure,.peek')?.addEventListener('click', () => { k.poke = k.flick = k.t; k.flicks++ }) });
  addEventListener('resize', () => cats.forEach(k => { if (k.ready && !k.gl) still(k) })); document.addEventListener('visibilitychange', wake);
  return {
    look(id, deg) { find(id).aim = deg * Math.PI / 180 }, ear(id) { const k = find(id); k.flick = k.t; k.flicks++ }, poke(id) { const k = find(id); k.poke = k.flick = k.t; k.flicks++ },
  };
})();
