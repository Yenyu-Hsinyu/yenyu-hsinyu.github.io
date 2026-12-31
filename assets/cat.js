// 橘貓 Aslan（另一隻白灰色 Pamuk 還沒有照片）：雲端照片去背後的真實照片（assets/cat/）。這裡只把照片輕輕推一點點：呼吸、歪頭、抖耳朵、搖尾巴、晃腳，不改長相。
// 做法：WebGL 一張貼圖，在照片上放幾個「把手」（橢圓範圍），範圍內的毛跟著轉一點，邊緣自然收回去。
// 手機不支援或開啟「減少動態」時，直接顯示去背照片。
window.Cat = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = document.querySelector('#cat'), btn = document.querySelector('.cat'), imgs = [...document.querySelectorAll('.pose')];
  const VW = 740, VH = 680, FEET = 460;           // 畫布範圍（單位同插畫，FEET 是窗台線）
  // w：圖片寬（單位）；size：留邊後圖片像素；sill：窗台線離圖頂多少（以圖寬為 1）
  const P = [
    {w:484, size:[882,1080], sill:.805},            // 春：雙手掛在窗台
    {w:691, size:[1080,646], sill:.4432, dx:-6},    // 夏：側躺
    {w:508, size:[1080,882], sill:.7685},           // 秋：睡在紙箱裡
    {w:436, size:[980,896], sill:.8443},            // 冬：農民揣打瞌睡
  ];
  const poseOf = s => s === 4 ? 0 : s;
  imgs.forEach((im, i) => { const p = P[i], h = p.w * p.size[1] / p.size[0]; im.style.cssText = `width:${p.w / 5.6}%;left:${50 + ((p.dx || 0) - p.w / 2) / 5.6}%;top:${(440 - p.sill * p.w) / 4.4}%`; p.h = h });
  let season = 0, shown = 0, want = 0, sw = 0, look = 0, aim = 0, poke = -9, flick = -9, flicks = 0, t = 0, last = 0, raf = 0, gl, U, tex = [], ready = false;

  // 把手：在圖片裡的位置用 0~1 寫（不含留邊），c 中心、r 半徑、p 轉軸
  const H = (i, c, r, p, a = 0, s = 0, tx = 0, ty = 0) => { const [w, h] = P[i].size, x = v => (40 + v * (w - 80)) / w, y = v => (40 + v * (h - 80)) / w; return [x(c[0]), y(c[1]), r[0], r[1], x(p[0]), y(p[1]), a, s, tx, ty] };
  const pulse = (x, n, d) => x < 0 || x > d ? 0 : Math.sin(x / d * Math.PI) * Math.sin(x / d * n * Math.PI * 2);
  const MOVE = [
    () => { const br = Math.sin(t * 1.9), k = pulse(t - flick, 2.5, .55), pk = t - poke, paw = pk < 1.5 ? pulse(pk, 3, 1.5) * .16 : Math.sin(t * 1.1) * .022; return [
      H(0, [.16,.07], [.13,.12], [.22,.14], flicks % 2 ? k * .3 : 0), H(0, [.68,.05], [.13,.12], [.60,.13], flicks % 2 ? 0 : k * .3),
      H(0, [.45,.24], [.52,.44], [.46,.44], look),
      H(0, [.27,.86], [.24,.34], [.30,.60], paw), H(0, [.67,.86], [.24,.34], [.66,.60], pk < 1.5 ? 0 : Math.sin(t * 1.1 + 2) * .022),
      H(0, [.48,.50], [.62,.42], [.48,.66], 0, .017 * br)] },
    () => { const br = Math.sin(t * 1.7), k = pulse(t - flick, 2.5, .55), sw = Math.sin(t * 1.5) * .11 + Math.sin(t * .67) * .06, pk = t - poke; return [
      H(1, [.805,.05], [.055,.07], [.82,.13], flicks % 2 ? k * .35 : 0), H(1, [.98,.12], [.055,.07], [.95,.16], flicks % 2 ? 0 : k * .35),
      H(1, [.88,.20], [.17,.20], [.84,.36], look * .8),
      H(1, [.06,.66], [.20,.34], [.22,.30], sw), H(1, [.835,.88], [.13,.20], [.80,.64], pk < 1.5 ? pulse(pk, 3, 1.5) * .2 : Math.sin(t * 1.3) * .04),
      H(1, [.20,.18], [.09,.12], [.24,.28], Math.sin(t * .9) * .05), H(1, [.47,.45], [.33,.30], [.47,.72], 0, .022 * br)] },
    () => { const br = Math.sin(t * 1.45), k = pulse(t - flick, 3, .6); return [
      H(2, [.64,.04], [.07,.09], [.66,.11], k * .32), H(2, [.94,.09], [.07,.09], [.91,.14], pulse(t - flick - .12, 3, .6) * .32),
      H(2, [.78,.17], [.20,.22], [.80,.36], look * .4), H(2, [.32,.22], [.34,.215], [.32,.46], 0, .035 * br)] },
    () => { const br = Math.sin(t * 1.3), k = pulse(t - flick, 2.5, .55), c = t % 7, nod = c < 4.6 ? c / 4.6 : c < 5 ? 1 - (c - 4.6) / .4 * 1.15 : c < 5.5 ? -.15 * (1 - (c - 5) / .5) : 0; return [ // 打瞌睡：頭慢慢沉下去，再抬回來
      H(3, [.10,.18], [.12,.15], [.17,.32], k * .28),
      H(3, [.48,.58], [.44,.42], [.48,.9], look * .3, 0, 0, nod * nod * Math.sign(nod) * .022),
      H(3, [.5,.42], [.62,.62], [.5,.97], 0, .017 * br)] },
  ];

  const VS = '#version 300 es\nin vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec4 B;uniform vec2 S;uniform float asp,al;uniform vec3 tint;uniform vec4 A[8],M[8];uniform vec2 D[8];
void main(){vec2 u=v*vec2(${VW}.,${VH}.);u.y=${FEET}.+(u.y-${FEET}.)/S.y;u.x=${VW / 2}.+(u.x-${VW / 2}.)/S.x;vec2 p=(u-B.xy)/B.z;
for(int i=7;i>=0;i--){vec2 e=(p-A[i].xy)/A[i].zw;float w=max(0.,1.-dot(e,e));w=w*w*(3.-2.*w);if(w>0.){vec2 r=p-M[i].xy;float a=-M[i].z*w,c=cos(a),s=sin(a);p=M[i].xy+vec2(c*r.x-s*r.y,s*r.x+c*r.y)/vec2(1.+M[i].w*w*.35,1.+M[i].w*w)-D[i]*w;}}
if(p.x<0.||p.y<0.||p.x>1.||p.y>asp){o=vec4(0);return;}vec4 k=texture(T,vec2(p.x,p.y/asp),-.6);o=vec4(k.rgb*tint,k.a)*al;}`;
  function init() {
    if (calm) return;
    gl = cv.getContext('webgl2', {premultipliedAlpha:true, alpha:true, antialias:false}); if (!gl) return;
    const pr = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o) }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return }
    gl.useProgram(pr); U = n => gl.getUniformLocation(pr, n); const L = {}; for (const n of ['B','S','asp','al','tint','A','M','D']) L[n] = U(n); U = L;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0,1,0,0,1,1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'q'), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    size(); tex = [];
    Promise.all(imgs.map((im, i) => im.decode().then(() => {
      if (!gl) return;
      const x = tex[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }))).then(() => { ready = true; btn.classList.add('gl'); wake() }).catch(() => {});
  }
  function size() { const d = Math.min(devicePixelRatio || 1, 2.5); cv.width = Math.round(cv.offsetWidth * d); cv.height = Math.round(cv.offsetHeight * d); gl?.viewport(0, 0, cv.width, cv.height) }
  function frame(ms) {
    raf = 0; if (!ready || document.hidden || cv.getBoundingClientRect().bottom < 0) { last = 0; return }
    const now = ms / 1000, dt = last ? Math.min(.05, now - last) : .016; last = now; t += dt; sw += dt;
    if (shown !== want && sw > .16) { shown = want; sw = .16 }
    look += (aim - look) * Math.min(1, dt * 7);
    if (t - flick > 4.2 + (flicks * 37 % 30) / 10) ear();
    // 換季：壓扁一下、換姿勢、彈回來
    let sy = 1, al = 1; if (sw < .16) { sy = 1 - sw * 2; al = 1 - sw / .16 } else if (sw < .85) { const e = sw - .16; sy = 1 - .32 * Math.exp(-e * 7.5) * Math.cos(e * 15); al = Math.min(1, e / .12) }
    const i = shown, p = P[i], hs = MOVE[i](), a = new Float32Array(32), m = new Float32Array(32), d = new Float32Array(16);
    hs.forEach((h, n) => { a.set(h.slice(0, 4), n * 4); m.set(h.slice(4, 8), n * 4); d.set(h.slice(8, 10), n * 2) }); for (let n = hs.length; n < 8; n++) a.set([-9, -9, .1, .1], n * 4);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.uniform4f(U.B, VW / 2 + (p.dx || 0) - p.w / 2, FEET - p.sill * p.w, p.w, 0); gl.uniform2f(U.S, 1 + (1 - sy) * .3, sy); gl.uniform1f(U.asp, p.size[1] / p.size[0]); gl.uniform1f(U.al, al);
    gl.uniform3fv(U.tint, i === 3 ? [.80, .84, .98] : [1, 1, 1]); gl.uniform4fv(U.A, a); gl.uniform4fv(U.M, m); gl.uniform2fv(U.D, d); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (ready && !raf) raf = requestAnimationFrame(frame) };
  const ear = () => { flick = t; flicks++ };
  cv.addEventListener('webglcontextlost', () => { ready = false; gl = null; btn.classList.remove('gl') });
  addEventListener('resize', () => { if (gl) size() }); addEventListener('scroll', wake, {passive:true}); document.addEventListener('visibilitychange', wake);
  imgs[0].classList.add('on'); init();
  return {
    go(s) { season = s; const n = poseOf(s); if (n !== want) { want = n; sw = 0; look = aim = 0 } imgs.forEach((im, i) => im.classList.toggle('on', i === n)) },
    look(deg) { aim = deg * Math.PI / 180 }, ear, poke() { poke = t; ear() },
  };
})();
