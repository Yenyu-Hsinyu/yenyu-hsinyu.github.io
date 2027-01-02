# 照片質感的背景（試看版）：用雜訊、光線、倒影和景深算出來，構圖和 paint.js 的手繪版一樣，可以直接替換。
# 用法：python art/photo.py <輸出資料夾> [名稱的正規式]   需要 numpy、opencv-python、pillow
import sys, re, os, zlib, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); IMG = HERE + '/../assets/img/'
f32 = np.float32
C = lambda *v: np.array(v, f32) / 255
rs = np.random.default_rng(7)
def seed(s): global rs; rs = np.random.default_rng(zlib.crc32(s.encode()))
def fbm(h, w, beta=2.0, sx=1, sy=1, lo=0):  # 可無縫重複的雜訊，平均 0、標準差 1；sx、sy 越大紋理越往該方向拉長；lo 去掉太大的起伏
    fy, fx = np.fft.fftfreq(h)[:, None] * h * sy, np.fft.rfftfreq(w)[None] * w * sx * (h / w)
    r = np.hypot(fx, fy); r[0, 0] = 1; a = r ** (-beta / 2); a[r < lo] = 0; a[0, 0] = 0
    n = np.fft.irfft2(a * np.exp(2j * np.pi * rs.random(a.shape)), s=(h, w)); return (n / n.std()).astype(f32)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * (t[..., None] if np.ndim(t) else t)
gb = lambda x, s: cv2.GaussianBlur(x, (0, 0), s)
def lens(x, r):  # 鏡頭散景：亮點會變成圓
    k = np.zeros((2 * int(r) + 3,) * 2, f32); cv2.circle(k, (int(r) + 1,) * 2, int(r), 1, -1, cv2.LINE_AA); k = gb(k, .7); k /= k.sum()
    return np.clip(cv2.filter2D(np.clip(x, 0, None) ** 2.2, -1, k, borderType=cv2.BORDER_REFLECT), 0, None) ** (1 / 2.2)
def grad(stops, t): n = len(stops) - 1; i = np.clip((t * n).astype(int), 0, n - 1); s = np.array(stops); f = np.clip(t * n - i, 0, 1); f = f * f * (3 - 2 * f) * .5 + f * .5; return s[i] + (s[i + 1] - s[i]) * f[..., None]
grain = lambda x, a=.010: x + gb(rs.normal(size=x.shape[:2]).astype(f32), .7)[..., None] * a * 1.6
def save(name, x, al=None, q=82):
    x = np.clip(x, 0, 1); a = x if al is None else np.dstack([x, np.clip(al, 0, 1)]); Image.fromarray((a * 255 + .5).astype(np.uint8)).save(f'{OUT}/{name}.webp', quality=q, alpha_quality=88, method=5); print(name, os.path.getsize(f'{OUT}/{name}.webp') >> 10, 'KB')

S = {
 'spring': dict(sky=[C(122,172,194), C(190,214,216), C(244,226,214)], sun=(.15,.66), sc=C(255,244,214), m=C(74,108,80), ml=C(150,176,118), far=C(150,182,184), w=C(104,150,148), haze=.34, town=[C(244,190,202), C(112,142,104), C(236,228,218)], bank=C(190,188,176), cloud=.55, fall=C(246,190,204), g=.78),
 'summer': dict(sky=[C(104,166,210), C(160,206,226), C(226,238,234)], sun=(.15,.60), sc=C(255,250,226), m=C(34,80,52), ml=C(116,154,76), far=C(112,160,176), w=C(40,112,132), haze=.24, town=[C(62,112,66), C(240,238,230), C(44,90,58)], bank=C(200,194,176), cloud=.9, fall=None),
 'autumn': dict(sky=[C(196,122,70), C(236,178,108), C(252,226,172)], sun=(.17,.52), sc=C(255,242,196), m=C(96,58,46), ml=C(204,128,66), far=C(196,142,104), w=C(140,90,64), haze=.34, town=[C(160,82,44), C(232,206,170), C(106,64,42)], bank=C(182,158,132), cloud=.6, fall=C(206,104,44)),
 'winter': dict(sky=[C(13,20,50), C(33,45,90), C(82,92,138)], sun=(.45,.84), sc=C(250,246,232), m=C(17,23,46), ml=C(58,72,118), far=C(52,64,106), w=C(22,32,72), haze=.26, town=[C(28,36,64), C(40,48,80), C(22,28,54)], bank=C(92,100,134), cloud=.35, fall=None, night=1),
 'dusk': dict(sky=[C(72,86,142), C(206,134,148), C(252,204,150)], sun=(.5,.30), sc=C(255,238,190), m=C(54,48,80), ml=C(150,100,124), far=C(158,118,142), w=C(92,84,128), haze=.30, town=[C(84,70,104), C(150,112,130), C(66,56,92)], bank=C(120,112,142), cloud=.8, fall=C(238,180,196)),
}
DIM = dict(p=(900, 2100, 1, 330, .95), l=(2000, 1250, .7, 235, .80))
RID = [(-.1,0),(-.1,.14),(.06,.2),(.15,.34),(.22,.42),(.27,.62),(.31,.66),(.35,.84),(.385,.86),(.42,1.02),(.455,1),(.50,.86),(.54,.84),(.58,.68),(.64,.63),(.71,.46),(.79,.38),(.88,.22),(1.0,.13),(1.15,.06)]
FAR = [(0,.35),(.15,.55),(.3,.4),(.5,.62),(.7,.5),(.85,.7),(1,.45)]
def stone(h, w, col, px=1.0):  # 石材：細顆粒、水痕和坑洞，側光
    n = fbm(h, w, 1.5) * .45 + fbm(h, w, .9, lo=30) * .55; gy, gx = np.gradient(gb(n, 1 * px)); rel = np.clip(-(gx * .7 + gy * 1.0) * .16, -.16, .16)
    c = col * (1 + fbm(h, w, 2.6)[..., None] * .045 + rel[..., None]); pit = sm(1.9, 2.7, fbm(h, w, 1.0, lo=50)); stain = sm(.5, 2.2, fbm(h, w, 2.4, sx=.25))
    return c * (1 - .28 * pit[..., None]) * (1 - .10 * stain[..., None])
def scene(name, k):
    s = S[name]; W, H, u, b, tx = DIM[k]; seed(name + k); F = H - b; shore = F - 330 * u; cx = W / 2; night = s.get('night'); Y, X = np.mgrid[0:H, 0:W].astype(f32); top = 300 if k == 'p' else 0
    sky = grad(s['sky'], np.clip((Y - top) / (shore - top), 0, 1)).astype(f32); sx, sy = W * s['sun'][0], shore - s['sun'][1] * 880 * u; d = np.hypot(X - sx, Y - sy) / u
    # 雲：越靠近地平線越扁，靠太陽那側亮
    cl = sum(fbm(H, W, bt, sx=1.5, sy=.52) * a for bt, a in ((3.3, .8), (2.5, .32))); cl = cl - np.linspace(.25, -.1, H)[:, None]; m = sm(.15, 1.5, cl) * s['cloud']; und = np.clip(gb(cl, 6) - np.roll(gb(cl, 6), int(-16 * u), 0), -1, 1)
    lit = mix(s['sky'][2], C(255,255,255), .62) if not night else C(96,106,150); drk = mix(s['sky'][1], s['sky'][0], .35) * .97; sky = mix(sky, mix(lit, np.broadcast_to(drk, sky.shape), sm(-.25, .55, und)), m * .85)
    glow = np.exp(-d / 210) * (.55 if not night else .34) + np.exp(-d / 620) * (.28 if not night else .10); sky = 1 - (1 - np.clip(sky, 0, 1)) * (1 - glow[..., None] * s['sc']);
    if night:
        st = np.zeros((H, W), f32); n = 420; st[rs.integers(0, int(shore - 120 * u), n), rs.integers(0, W, n)] = rs.random(n) ** 3 * 9 + .6; sky += gb(st, 1.0)[..., None] * C(255,248,226) * (1 - m * .8)[..., None]
    sky = mix(sky, np.ones(3, f32) * s['sc'] * (1.06 if not night else 1 - .10 * sm(-.2, 1.2, gb(fbm(H, W, 2.2, lo=12), 3))[..., None]), (np.exp(-(d / 62) ** 2) * .95 + np.exp(-(d / 30) ** 2)).clip(0, 1) if not night else sm(64, 60, d))
    img = sky
    ridge = lambda P, hh, wd, ox: shore - np.interp(X[0], [cx + ox * u + (a - .5) * wd * u for a, _ in P], [q * hh * u for _, q in P])
    hz = s['sky'][2] * .7 + s['sky'][1] * .3
    fr = ridge(FAR, 230, 3000, 0) ; fr = gb(fr[None].astype(f32), 30 * u)[0] + fbm(8, W, 1.6)[0] * 2.2 * u; a = sm(-1.5, 1.5, Y - fr); img = mix(img, mix(s['far'] * (1 + .05 * fbm(H, W, 1.8)[..., None]), hz, .42), a * (Y < shore + 2))
    # 觀音山：山脊、溪谷、樹林，越往山腳霧越重
    r0 = gb(ridge(RID, 345, 1500, -30)[None].astype(f32), 7 * u)[0]; r0 = r0 + fbm(8, W, 1.9)[0] * 2.4 * u; dep = np.clip((Y - r0) / (345 * u), 0, 1); px = cx - 60 * u; side = np.tanh((X - px) / (120 * u))
    n = fbm(1024, 1024, 2.1); wp = gb(fbm(H, W, 2.6), 6 * u); xs = (X - side * (Y - r0) * .55 + wp * 34 * u) / u; ys = Y * .62 / u; val = cv2.remap(n, (xs * .95) % 1023, (ys * .95 + 60 * side) % 1023, cv2.INTER_LINEAR); gx = np.gradient(gb(val, 11 * u), axis=1)
    ld = -1 if s['sun'][0] < .7 else 1; lit = np.clip(.42 + gx * 7 * -ld + side * .20 * ld + .10 * wp, 0, 1); cn = gb(fbm(H, W, 1.5, lo=int(H / (46 * u))), 1.6 * u); tg = np.gradient(cn); trees = np.clip(-(tg[0] + tg[1] * .6 * ld) * 3.2 * u, -2, 2) + cn * .35; body = mix(s['m'] * .72, s['ml'], lit * .72) * (1 + .15 * trees[..., None] * (1 - .5 * dep)[..., None])
    if name == 'dusk': rim = np.exp(-(Y - r0) / (16 * u)) * np.exp(-np.abs(X - sx) / (230 * u)); body = body + rim[..., None] * C(255,190,120) * .55
    body = mix(body, hz, s['haze'] + .05 + .36 * sm(.35, 1.1, (Y - (shore - 300 * u)) / (300 * u)) + .08 * np.clip(fbm(H, W, 2.8), -1, 1) * dep); img = mix(img, body, sm(-1.2, 1.2, Y - r0) * (Y < shore + 2))
    # 對岸的樹和房子
    t = np.zeros((H, W, 3), f32); ta = np.zeros((H, W), f32)
    for _ in range(int(W / u / 4.2)):
        x = rs.uniform(-10, W); hh = rs.uniform(7, 24) * u; c = s['town'][rs.choice(3, p=(.42, .2, .38))] * rs.uniform(.85, 1.1)
        if rs.random() < .3: y0, x1 = int(shore - hh * 1.15), int(x + rs.uniform(7, 20) * u); cc = mix(s['town'][1], c, .3) * rs.uniform(.8, 1.02); cv2.rectangle(t, (int(x), y0), (x1, int(shore)), cc.tolist(), -1); cv2.rectangle(ta, (int(x), y0), (x1, int(shore)), 1, -1)
        else:
            for _ in range(5): p = (int(x + rs.uniform(-9, 9) * u), int(shore - hh * rs.uniform(.1, .7))); q = int(max(2, rs.uniform(4, 9) * u)); cv2.circle(t, p, q, (c * rs.uniform(.82, 1.12)).tolist(), -1); cv2.circle(ta, p, q, 1, -1)
    ta = gb(ta, .9 * u + .3); img = mix(img, mix(gb(t, .9 * u + .3) / np.maximum(ta, .05)[..., None], hz, .16), np.clip(ta, 0, 1) * (Y < shore + 1))
    lamps = []
    if night:
        L = np.zeros((H, W, 3), f32)
        for _ in range(int(60 / u ** .5)): x, y = rs.uniform(0, W), shore - rs.uniform(0, 22) * u; c = [C(255,206,120), C(255,232,180), C(255,170,96)][rs.integers(3)]; lamps.append((x, c)); cv2.circle(L, (int(x), int(y)), 2, (c * rs.uniform(2, 5)).tolist(), -1)
        img = img + L + gb(L, 12 * u) * 1.6
    # 水面：把上面的景倒過來，用透視的波紋打散
    wy = np.clip((Y - shore) / (F - shore), 0, 1.02); rows = Y >= shore; z = 1 / (wy + .06); rip = fbm(1024, 1024, 1.7, sx=.9); rip2 = fbm(1024, 1024, 1.2, lo=14)
    sm1 = cv2.remap(rip, ((X - cx) / u * z * .16 + 300) % 1023, (z * 190) % 1023, cv2.INTER_LINEAR); sm2 = cv2.remap(rip2, ((X - cx) / u * z * .55 + 90) % 1023, (z * 760) % 1023, cv2.INTER_LINEAR); wv = sm1 * .55 + sm2 * .6
    amp = (4 + 46 * wy) * u; ref = cv2.remap(gb(img, 1.5 * u), X + wv * amp * .14, np.clip(2 * shore - Y - (Y - shore) * .55 + wv * amp, 0, shore - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    wat = mix(ref, np.broadcast_to(s['w'], ref.shape), .20 + .34 * wy); wat = wat * (1 + .085 * np.clip(wv, -2.2, 2.2)[..., None] * (.45 + wy)[..., None])
    gl = np.exp(-((X - sx) / ((34 + 150 * wy) * u)) ** 2) * sm(.35, 1.5, wv) * (1.15 - .6 * wy); wat = wat + gl[..., None] * s['sc'] * (.95 if not night else .7)
    for x, c in lamps: q = np.exp(-((X - x - wv * 5 * u) / (5.5 * u)) ** 2) * np.exp(-wy * 3.4) * (.55 + .45 * np.clip(wv, -1, 1.5)); wat += q[..., None] * c * .55
    wat = mix(wat, hz, .25 * np.exp(-wy * 14)); img = mix(img, wat, rows.astype(f32)); sh = np.exp(-((Y - shore - 2 * u) / (3.2 * u)) ** 2); img *= (1 - .30 * sh)[..., None]
    img = lens(np.clip(img, 0, 2.2), 5.5 * (1 if k == 'p' else .8)) if not night else lens(np.clip(img, 0, 4), 7 * (1 if k == 'p' else .8))  # 遠景失焦
    # 前景石牆（合焦）
    w = stone(H, W, s['bank'], 1); g = np.ones((H, W), f32); q0 = F + 34 * u
    for q in range(5):
        y = q0 + q * 92 * u; g *= 1 - .34 * np.exp(-((Y - y - fbm(8, W, 2)[0] * 1.4) / (2.3 * u)) ** 2); g *= 1 + .10 * np.exp(-((Y - y - 6 * u) / (3 * u)) ** 2); x = (70 if q % 2 else -20) * u
        while x < W: x += rs.uniform(170, 240) * u; g *= 1 - .30 * np.exp(-((X - x) / (2.1 * u)) ** 2) * (Y > y) * (Y < y + 92 * u)
    w = w * g[..., None]; cap = sm(F + 30 * u, F + 26 * u, Y); w = mix(w, stone(H, W, mix(s['bank'], C(255,255,255), .30 if not night else .10), 1), cap); w *= (1 - .30 * np.exp(-((Y - q0) / (13 * u)) ** 2) * (Y > q0))[..., None]
    w *= (1 - .30 * sm(F + 60 * u, H, Y))[..., None]; w = w * mix(C(255,255,255), s['sc'] * 1.03, .35) * (1.05 - .12 * np.abs(X / W - s['sun'][0]))[..., None]
    if name == 'dusk': w = mix(w, w * C(255,196,160) * 1.35, .5 * np.exp(-((Y - F) / (26 * u)) ** 2))
    moss = sm(.8, 2.0, fbm(H, W, 1.9)) * np.exp(-((Y - q0) / (26 * u)) ** 2); w = mix(w, w * mix(C(150,170,110), s['bank'], .35) * 1.25, moss * .6)
    img = mix(img, w, sm(-.8, .8, Y - F))
    if s['fall'] is not None:
        for _ in range(46):
            x, y, r = rs.uniform(0, W), F + rs.random() * 24 * u + 3, rs.uniform(4, 9) * u; c = s['fall'] * rs.uniform(.86, 1.06); a = rs.uniform(-40, 40); o = np.zeros((H, W), f32)[max(0, int(y - 20)):int(y + 20), max(0, int(x - 20)):int(x + 20)]
            if o.size == 0: continue
            y0, x0 = max(0, int(y - 20)), max(0, int(x - 20)); e = o.copy(); cv2.ellipse(e, ((x - x0, y - y0 + 2.5), (r * 2, r), a), 1, -1); cv2.ellipse(o, ((x - x0, y - y0), (r * 2, r * 1.05), a), 1, -1); R = np.s_[y0:y0 + o.shape[0], x0:x0 + o.shape[1]]
            img[R] = img[R] * (1 - .3 * gb(e, 1.6))[..., None]; yy = np.linspace(.84, 1.08, o.shape[0])[:, None, None]; img[R] = mix(img[R], np.ones_like(img[R]) * c * yy, gb(o, .7))
    v = 1 - .10 * (((X - cx) / cx) ** 2 * .6 + ((Y - H * .55) / (H * .55)) ** 2 * .4); save(f'{name}-{k}', grain(np.clip(img * v[..., None], 0, 1) ** s.get('g', 1), .012), q=80)

def rgba(n): a = np.asarray(Image.open(IMG + n + '.webp').convert('RGBA'), f32) / 255; return a[..., :3], a[..., 3]
def tree(n, k):  # 樹：沿用原本的輪廓和枝幹，花葉改成一小簇一小簇疊出來，裡面暗、受光面亮，稍微失焦
    c, a = rgba(f'tree-{n}-{k}'); seed('tree' + n + k); H, W = a.shape; u = 1.1 if k == 'p' else .8; y = c.mean(-1); lum = gb(y * a, 3) / np.maximum(gb(a, 3), .05); grey = y[..., None] + (c - y[..., None]) * .7
    sat = c.max(-1) - c.min(-1); leaf = (a > .5) * ((lum > .46) if n != 'summer' else (c[..., 1] > c[..., 0] * 1.12)) * (sat > .08) if n != 'winter' else np.zeros_like(a)
    leaf = sm(.25, .5, gb(np.asarray(leaf, f32), 3 * u)) * (np.mgrid[0:H, 0:W][0] < H * .55); wd = a * (1 - leaf)
    hi = gb(wd, 5 * u); gx = np.gradient(hi, axis=1); bark = np.clip(fbm(H, W, 1.3, sx=.25, sy=1.0), -2, 2); D = grey * (.92 + np.clip(gx * 5 * u, -.3, .3) + bark * .09)[..., None] * a[..., None]; A = a.copy()
    if n != 'winter':
        D *= (1 - .45 * leaf)[..., None]; tone = {'spring': [C(255,206,220), C(252,188,208), C(255,230,236), C(244,168,194)], 'summer': [C(70,120,56), C(88,142,66), C(54,98,50), C(120,164,84)], 'autumn': [C(206,112,42), C(222,142,58), C(176,78,36), C(232,172,86)]}[n]
        if n == 'spring': sp = flowers(tone, 8, 40)
        else: sp = leafs(tone, 12, 40)
        ys, xs = np.nonzero(leaf > .5); cl = gb(fbm(H, W, 2.4), 5 * u); dn = gb(leaf, 30 * u); g = np.gradient(gb(leaf * (1 + .5 * cl), 16 * u)); lit = np.clip(.5 + (g[0] * 1.2 + g[1] * .9) * 26 * u + .10 * cl, 0, 1); area = len(ys) / (u * u)
        for br, den, a_, b_, sh, sc in ((.58, .010, 20, 32, .25, 10), (.84, .016, 15, 25, .30, 9), (1.06, .010, 12, 21, .22, 7)):
            for q in rs.integers(0, len(ys), int(area * den)): x, y_ = xs[q] + rs.normal(0, sc) * u, ys[q] + rs.normal(0, sc) * u; L = lit[ys[q], xs[q]]; stamp(D, A, sp[rs.integers(len(sp))], x, y_, rs.uniform(a_, b_) * u, rs.uniform(0, 6.3), sh, br * ((.84 if n == 'spring' else .64) + .46 * L) * rs.uniform(.92, 1.06), False)
    r = 2.0 * u; pm, al = gb(D, r), gb(A, r); save(f'tree-{n}-{k}', pm / np.maximum(al, .004)[..., None], al, 76)
def light(l, k):
    c, a = rgba(f'light-{l}-{k}'); core = gb((a > .8).astype(f32), 1.2); d = lens((core * 1.6)[..., None].repeat(3, 2), 7 if k == 'p' else 5)[..., 0]; al = np.clip(d * 1.25 + gb(core, 16) * 2.4, 0, .96); save(f'light-{l}-{k}', np.ones_like(c) * mix(C(255,186,92), C(255,240,206), np.clip(d * 1.5, 0, 1)), al, 80)
def bevel(x, w, h=.16): return h * (np.exp(-np.clip(x, 0, None) / 3.5) - np.exp(-np.clip(w - x, 0, None) / 3.5)) * (x > 0) * (x < w)
def wall(k):
    W, H, u, b, tx = DIM[k]; seed('wall' + k); F = H - b; w, h = 640 * u, 820 * u; x0, y0 = W / 2 - w / 2, F - h; Y, X = np.mgrid[0:H, 0:W].astype(f32); n = fbm(H, W, 1.5, lo=10); gy, gx = np.gradient(gb(n, 1.1)); c = C(243,242,236) * (1 + np.clip(-(gx * -.8 + gy), -2, 2) * .035 + fbm(H, W, 2.8) * .012)[..., None]
    sh = np.zeros((H, W), f32)
    for _ in range(38):  # 樹影
        gx_ = W - rs.random() ** 1.3 * W * .75; gy_ = H - (1950 if k == 'p' else 1250) + rs.random() ** 1.4 * (900 if k == 'p' else 620) - 60
        for _ in range(30): cv2.ellipse(sh, ((gx_ + rs.uniform(-90, 90) * u, gy_ + rs.uniform(-60, 60) * u), (rs.uniform(18, 42) * u, rs.uniform(9, 20) * u), rs.uniform(10, 60)), 1, -1)
    c = c * mix(np.ones(3, f32), C(196,212,214), gb(sh, 9 * u) * .62)
    fr = 44 * u; R = lambda a, t, r, q, s_: sm(a - s_, a + s_, X) * sm(r + s_, r - s_, X) * sm(t - s_, t + s_, Y) * sm(q + s_, q - s_, Y)
    c *= (1 - .36 * R(x0 - fr + 10 * u, y0 - fr + 14 * u, x0 + w + fr + 16 * u, F + 10 * u, 15 * u))[..., None]; wood = C(198,214,203) * (1 + np.clip(fbm(H, W, 1.5, sx=.10, sy=.9), -2, 2) * .018)[..., None]
    f = wood * (1 + bevel(X - (x0 - fr), fr) + bevel(X - (x0 + w), fr) + bevel(Y - (y0 - fr), fr) * (X > x0) * (X < x0 + w))[..., None]; c = mix(c, f, R(x0 - fr, y0 - fr, x0 + w + fr, F + 4, .8))
    s0, s1, sl, srr = F + 2 * u, F + 40 * u, x0 - fr * 1.7, x0 + w + fr * 1.7; c *= (1 - .42 * R(sl + 6 * u, s1 - 8 * u, srr + 10 * u, s1 + 24 * u, 11 * u))[..., None]; st = stone(H, W, C(214,218,208)) * (1 + .20 * sm(s0 + 9 * u, s0 + 4 * u, Y) - .16 * sm(s0 + 9 * u, s1, Y))[..., None]; c = mix(c, st, R(sl, s0, srr, s1, .9))
    al = 1 - (X > x0) * (X < x0 + w) * (Y > y0) * (Y < F + 2 * u); save(f'wall-{k}', grain(c, .008), al.astype(f32), 84)
def shutter():
    seed('sh'); w, h, s = 320, 820, 1.2; W, H = 384, 984; Y, X = np.mgrid[0:H, 0:W].astype(f32) / s; g = C(30,104,80); gr = np.clip(fbm(H, W, 1.4, sx=.07, sy=1.1), -2.5, 2.5); c = g * (1 + gr * .045)[..., None]; c *= (1 + bevel(X, w, .3) + bevel(Y, h, .2))[..., None]
    for a, b in ((46, 386), (430, 774)):
        m = (X > 42) * (X < w - 42) * (Y > a) * (Y < b); t = ((Y - a) % 23) / 23; lv = np.interp(t, [0, .08, .55, .74, .8, 1], [1.5, 1.28, .98, .74, .28, .22]); q = np.exp(-(X - 42) / 7) + .6 * np.exp(-(Y - a) / 8); sl = C(32,110,85) * (lv * (1 + gr * .05) * (1 - .55 * np.clip(q, 0, 1)))[..., None]; c = np.where(m[..., None], sl, c)
        e = (X > 38) * (X < w - 38) * (Y > a - 4) * (Y < b + 4) * ~m; c = np.where(e[..., None], g * np.where((Y > b) | (X > w - 42), 1.5, .5)[..., None], c)
    c *= (1 + .05 * fbm(H, W, 2.6))[..., None] * (1.08 - .16 * X / w)[..., None]; save('shutter', grain(c, .01), q=86)
def sky_air():
    seed('air'); H, W = 1400, 900; Y, X = np.mgrid[0:H, 0:W].astype(f32); c = grad([C(140,188,204), C(190,214,216), C(240,222,214), C(246,208,204)], Y / H).astype(f32); n = fbm(H, W, 3.1, sx=1.3, sy=.5); m = sm(-.1, 1.7, n); d = np.clip(gb(n, 5) - np.roll(gb(n, 5), -18, 0), -1, 1)
    save('air', lens(mix(c, mix(C(255,252,248), mix(c, C(190,196,210), .35), sm(-.2, .5, d)), m * .72), 3), q=80)
def cloud():
    seed('cloud'); H, W = 156, 408; Y, X = np.mgrid[0:H, 0:W].astype(f32); e = 1 - ((X - W / 2) / (W * .47)) ** 2 - ((Y - H * .56) / (H * .42)) ** 2; n = fbm(H, W, 2.3, sx=.7); save('cloud', mix(C(255,253,250), C(206,216,226), sm(H * .4, H * .85, Y + n * 7)), gb(sm(.05, 1.0, e * 1.1 + n * .24), 1.6) * sm(0, .25, e + .1) * .9, 84)
# 葉子和花：先做幾片有明暗的小圖，再一片片貼
def leafs(cols, n=10, L=64):
    o = []
    for i in range(n):
        Y, X = np.mgrid[0:L, 0:L].astype(f32) / L * 2 - 1; hw = .46 * np.clip(1 - np.abs(X) ** 1.7, 0, 1) * (1 - .28 * X); a = sm(.05, -.03, np.abs(Y) - hw) * (np.abs(X) < .96); c = cols[i % len(cols)] * rs.uniform(.85, 1.12); v = np.abs(np.sin((X * 9 + np.abs(Y) * 9))) ** 10 * .10; q = 1 + .26 * np.where(Y < 0, 1, -.7) * np.clip(np.abs(Y) * 3, 0, 1) + .35 * np.exp(-(Y / .035) ** 2) - v + .10 * X; spec = np.exp(-((Y + .17) / .10) ** 2 - ((X + .1) / .45) ** 2) * .16; o.append((c * q[..., None] + spec[..., None], a.astype(f32)))
    return o
def flowers(cols, n=8, L=96):
    o = []
    for i in range(n):
        Y, X = np.mgrid[0:L, 0:L].astype(f32) / L * 2 - 1; r, t = np.hypot(X, Y / rs.uniform(.78, 1)), np.arctan2(Y, X) + rs.uniform(0, 6); p = np.abs(((t / (2 * np.pi / 5)) % 1) - .5) * 2; ed = .52 + .42 * np.sqrt(np.clip(1 - p ** 2.6, 0, 1)) - .10 * np.exp(-(p / .10) ** 2); a = sm(.03, -.03, r - ed); c = cols[i % len(cols)]
        q = .80 + .30 * r - .22 * sm(.78, 1, p) + .05 * np.sin(p * 20); im = np.minimum(c * q[..., None], 1.05); im = mix(im, C(206,84,120), np.exp(-(r / .24) ** 2) * .75); an = np.zeros((L, L), f32)
        for _ in range(11): b_, q_ = rs.uniform(0, 6.3), rs.uniform(.16, .40); e = (int((1 + np.cos(b_) * q_) * L / 2), int((1 + np.sin(b_) * q_) * L / 2)); cv2.line(an, (L // 2, L // 2), e, .45, 1, cv2.LINE_AA); cv2.circle(an, e, 2, 1, -1, cv2.LINE_AA)
        o.append((mix(im, C(250,214,120), an), a))
    return o
def stamp(D, A, sp, x, y, sz, ang, sh=.45, br=1., wrap=True, blur=0):
    c, a = sp; L = a.shape[0]; n = int(sz * 1.5) + 8; M = cv2.getRotationMatrix2D((L / 2, L / 2), np.degrees(ang), sz / L); M[:, 2] += n / 2 - L / 2; fl = cv2.INTER_AREA if sz < L * .6 else cv2.INTER_LINEAR; cc = cv2.warpAffine(c * a[..., None], M, (n, n), flags=fl); aa = cv2.warpAffine(a, M, (n, n), flags=fl)
    if blur: cc, aa = gb(cc, blur), gb(aa, blur)
    sd = gb(np.roll(aa, (int(sz * .10) + 1, int(sz * .05) + 1), (0, 1)), sz * .07 + .6) * sh; H, W = A.shape; ys, xs = int(y - n / 2) + np.arange(n), int(x - n / 2) + np.arange(n)
    if wrap: ix = np.ix_(ys % H, xs % W)
    else:
        my, mx = (ys >= 0) & (ys < H), (xs >= 0) & (xs < W); ix = np.ix_(ys[my], xs[mx]); cc, aa, sd = (q[my][:, mx] for q in (cc, aa, sd))
        if not aa.size: return
    d, al = D[ix], A[ix]; d = d * (1 - sd)[..., None]; al = al + sd * .75 * (1 - al); D[ix] = d * (1 - aa)[..., None] + cc * br; A[ix] = al + aa * (1 - al)
GR = [C(40,104,66), C(52,122,72), C(30,86,60), C(74,138,78)]; PK = [C(250,206,216), C(246,186,202), C(252,226,230)]
def ivy():
    seed('ivy'); n = 700; D = np.ones((n, n, 3), f32) * C(8,34,26); A = np.ones((n, n), f32); L = leafs(GR, 12)
    for br, cnt, a, b, bl in ((.34, 620, 50, 76, 3.2), (.55, 520, 46, 72, 1.6), (.80, 330, 44, 68, .5)):
        for _ in range(cnt): stamp(D, A, L[rs.integers(12)], rs.uniform(0, n), rs.uniform(0, n), rs.uniform(a, b), rs.normal(-1.57, .75), .5, br * rs.uniform(.82, 1.1), True, bl)
    save('ivy', grain(D * .86, .008), q=74)
def ledge():
    seed('ledge'); s = 1.2; W, H = 1200, 228; D = np.zeros((H, W, 3), f32); A = np.zeros((H, W), f32); Y, X = np.mgrid[0:H, 0:W].astype(f32); t, b = 30, 96; st = stone(256, W, C(214,210,196))[:H]; st = st * np.interp(Y, [t, t + 5, t + 12, b - 8, b], [1.16, 1.12, 1.0, .84, .55])[..., None]
    x = 40
    while x < W - 60: st *= (1 - .42 * np.exp(-((X - x) / 1.8) ** 2))[..., None]; x += rs.uniform(185, 225)
    a = sm(t - 1, t + 1, Y) * sm(b + 1, b - 1, Y); D[:] = st * a[..., None]; A[:] = a; sd = np.exp(-np.clip(Y - b, 0, None) / 10) * (Y >= b) * .6; A = np.maximum(A, sd); L, Fl = leafs(GR + [C(96,156,88)], 12), flowers(PK)
    for g in range(15):
        x = g * W / 15 + rs.uniform(-18, 18); l = rs.uniform(26, 104)
        for i in range(int(l / 4.6)): stamp(D, A, L[rs.integers(12)], x + np.sin(i * .7) * 11 + rs.uniform(-7, 7), 90 + i * 5.4, rs.uniform(27, 42), rs.normal(-1.57, .8), .4, rs.uniform(.75, 1.1))
        if g % 2:
            for _ in range(4): stamp(D, A, Fl[rs.integers(8)], x + rs.uniform(-28, 28), 96 + rs.uniform(-8, l * .8), rs.uniform(28, 40), rs.uniform(0, 6), .45)
    D[:22] = 0; A[:22] = 0; save('ledge', D / np.maximum(A, .02)[..., None], A, 82)
def sprig():
    seed('sprig'); W, H = 960, 624; D = np.zeros((H, W, 3), f32); A = np.zeros((H, W), f32); pts = []; segs = []
    def limb(x, y, a, l, w, d):
        ex, ey = x + np.cos(a) * l, y + np.sin(a) * l; segs.append((x, y, ex, ey, w)); pts.extend((x + (ex - x) * i, y + (ey - y) * i, d) for i in np.arange(.35 if d else .55, 1.01, .17))
        if d < 4:
            limb(ex, ey, a + rs.uniform(-.3, .12), l * .74, w * .66, d + 1)
            if d < 3: limb(ex, ey, a + (-1 if d % 2 else 1) * rs.uniform(.5, .9), l * .62, w * .48, d + 2)
    limb(950, 24, 2.72, 250, 20, 0); limb(770, 84, 2.1, 156, 10, 1); limb(840, 48, 3.1, 180, 10, 1); B = np.zeros((H, W), f32)
    for x, y, X2, Y2, w in segs: cv2.line(B, (int(x), int(y)), (int(X2), int(Y2)), 1, max(2, int(w)), cv2.LINE_AA)
    B = gb(B, .8); gy, _ = np.gradient(gb(B, 2.5)); bk = C(92,66,58) * (1 + np.clip(gy * 2.6, -.5, .6) + .12 * fbm(H, W, 1.2, sx=.3))[..., None]; D[:] = bk * B[..., None]; A[:] = B; Fl, L = flowers(PK, 12), leafs([C(140,170,96), C(168,150,96), C(120,156,90)], 9)
    for blur, br, cnt, sz in ((3, .80, 2, (40, 56)), (0, 1, 2, (40, 62))):
        for x, y, d in pts:
            if rs.random() < .35: stamp(D, A, L[rs.integers(9)], x + rs.uniform(-24, 24), y + rs.uniform(-20, 24), rs.uniform(34, 52), rs.uniform(0, 6.3), .2, br, False, blur)
            for _ in range(cnt): a, q = rs.uniform(0, 6.3), rs.uniform(4, 40); stamp(D, A, Fl[rs.integers(12)], x + np.cos(a) * q, y + np.sin(a) * q, rs.uniform(*sz), rs.uniform(0, 6.3), .22, br * rs.uniform(.93, 1.04), False, blur)
    save('sprig', D / np.maximum(A, .02)[..., None], A, 82)
def linen():
    seed('linen'); n = 640; Y, X = np.mgrid[0:n, 0:n].astype(f32); a, b = fbm(n, n, 1.1, sx=.02, sy=2.2), fbm(n, n, 1.1, sx=2.2, sy=.02); th = np.sin(X * np.pi / 2 * 1.0) * .5 + np.sin(Y * np.pi / 2) * .5; c = C(235,237,228) * (1 + .010 * a + .010 * b + .008 * th + .010 * fbm(n, n, 2.8))[..., None]; save('linen', c, q=70)
def meadow():
    seed('meadow'); n = 700; D = np.ones((n, n, 3), f32) * C(52,84,44); cols = [C(104,146,70), C(132,170,86), C(82,124,62), C(160,186,104)]
    for br, cnt, w, bl in ((.6, 2600, 3, 2.6), (.85, 2300, 2, 1.0), (1.02, 1100, 2, .5)):
        for _ in range(cnt):
            x, y, l = rs.uniform(0, n), rs.uniform(0, n), rs.uniform(30, 74); dx = rs.normal(0, 12); q = np.linspace(0, 1, 7)[:, None]; P = np.hstack([x + dx * q ** 2, y - l * q]); c = (cols[rs.integers(4)] * br * rs.uniform(.8, 1.15)).tolist()
            for oy in ((0, n) if y - l < 0 else (0,)):
                for ox in ((0, n) if x < 30 else (0, -n) if x > n - 30 else (0,)): cv2.polylines(D, [np.int32((P + [ox, oy]) * 8)], False, c, w, cv2.LINE_AA, 3)
        t = np.tile(D, (1, 1, 1)); D = cv2.GaussianBlur(cv2.copyMakeBorder(t, 16, 16, 16, 16, cv2.BORDER_WRAP), (0, 0), bl)[16:-16, 16:-16]
    A = np.ones((n, n), f32); Fl = flowers([C(250,206,216), C(252,250,242), C(252,226,140)], 9)
    for i in range(30): stamp(D, A, Fl[rs.integers(9)], rs.uniform(0, n), rs.uniform(0, n), rs.uniform(16, 30), rs.uniform(0, 6.3), .4, 1, True, rs.choice([0, .8, 2.4]))
    save('meadow', D, q=74)
def drape():
    seed('drape'); W, H = 1080, 720; X = np.arange(W) / W * 2 * np.pi; p = X * 9 + .55 * np.sin(X * 2 + 1) + .35 * np.sin(X * 5); f = .5 + .5 * np.sin(p); g = np.clip(.5 + .42 * (f - .5) * 2 + .20 * np.cos(p), 0, 1) ** 1.25; c = mix(C(104,34,26), C(222,118,88), g.astype(f32)[None].repeat(H, 0)); c = c + (np.exp(-((f - .93) / .10) ** 2) * .07).astype(f32)[None, :, None]; c *= (1 + .016 * fbm(H, W, .8, lo=40) + .014 * fbm(H, W, 1.2, sx=.04, sy=2))[..., None]; save('drape', c, q=78)
def waves(n, a, b, top):
    seed('w%d' % n); W, H = 1200, 210; Y, X = np.mgrid[0:H, 0:W].astype(f32); e = (26 + np.sin(X / W * 2 * np.pi * 5) * 11 + np.sin(X / W * 2 * np.pi * 2 + n) * 9 + fbm(H, W, 2.2)[0] * 1.6); d = Y - e; wv = gb(fbm(H, W, 2.3, sx=1.9, sy=.34) * .8 + fbm(H, W, 1.7, sx=1.7, sy=.42, lo=5) * .5, 1.1); t = np.clip(d / 150, 0, 1)
    c = mix(a, b, t ** .7) * (1 + np.clip(wv, -2, 2) * .12)[..., None]; c = c + (sm(1.1, 2.4, wv) * .28 * (1 - t * .6))[..., None] * top; foam = np.exp(-np.clip(d, 0, None) / 7) * sm(-.9, .8, fbm(H, W, 1.3, sx=.7) + 1.1 * np.exp(-d / 5)); c = mix(c, np.broadcast_to(top, c.shape), np.clip(foam, 0, 1) * .8); save('wave%d' % n, grain(c, .008), sm(-1.2, 1.2, d), 80)
def floor():
    seed('floor'); n = 480; D = np.zeros((n, n, 3), f32); gr = fbm(n, n, 1.6, sx=1.6, sy=.05); Y, X = np.mgrid[0:n, 0:n].astype(f32); D[:] = C(198,150,98)
    for r in range(12):
        y = r * 40; off = (r % 3) * 72
        for x in range(0, n, 160): xx = (np.arange(160) + x + off) % n; D[y:y + 40, xx] *= rs.uniform(.86, 1.10)
        D[y:y + 1] *= .55; D[y + 1:y + 2] *= 1.10
        for x in range(0, n, 160): D[y:y + 40, (x + off) % n] *= .6
    save('floor', D * (1 + .07 * gr + .03 * fbm(n, n, 1, lo=20))[..., None], q=78)
def sand():  # 乾沙：沙粒、風吹的淺波和小石子，可無縫重複
    seed('sand'); n = 700; h = gb(fbm(n, n, 2.6, sx=1.5, sy=.55), 3) * 5 + fbm(n, n, 1.0, lo=40) * .55; gy, gx = np.gradient(h); gr = fbm(n, n, .5, lo=90); c = C(226,206,172) * (1 + np.clip(-(gx * .6 + gy) * .10, -.14, .12) + gr * .030 + fbm(n, n, 2.8) * .022)[..., None]
    sp = sm(2.3, 3.0, fbm(n, n, .6, lo=70)); c = mix(c, c * C(150,120,92) * 1.25, sp * .8); sp = sm(2.5, 3.1, fbm(n, n, .6, lo=70)); c = mix(c, np.broadcast_to(C(255,248,232), c.shape), sp * .7)
    c = np.ascontiguousarray(c.astype(f32))
    for _ in range(16):
        x, y, r = rs.uniform(14, n - 14), rs.uniform(14, n - 14), rs.uniform(1.6, 4.2); k = C(*[(168,150,128), (205,190,170), (122,108,98), (236,222,206)][rs.integers(4)]); a = rs.uniform(0, 180); q = np.zeros((n, n), f32); cv2.ellipse(q, ((x + 1.5, y + 2), (r * 2.4, r * 1.9), a), 1, -1); c *= (1 - .4 * gb(q, 1.5))[..., None]; q[:] = 0; cv2.ellipse(q, ((x, y), (r * 2.2, r * 1.6), a), 1, -1); q2 = np.roll(gb(q, 1.2), (-1, -1), (0, 1)); c = mix(c, k * (.8 + .35 * q2[..., None]), gb(q, .6))
    save('sand', c, q=72)
def shoreline():  # 海水打上沙灘：淺水、浪花、濕沙；上緣和下緣都淡出，左右可接
    seed('shore'); W, H = 1400, 420; Y, X = np.mgrid[0:H, 0:W].astype(f32); t = X / W * 2 * np.pi; n1 = fbm(H, W, 2.2, sx=1.2, sy=.8)
    e = 236 + np.sin(t * 2 + .8) * 20 + np.sin(t * 5 + 2) * 9 + np.sin(t * 9) * 4 + n1 * 5; d = Y - e  # d<0 是水
    cau = np.abs(fbm(H, W, 2.0, sx=1.1, sy=1.9, lo=5)); cau = np.exp(-cau / .16); t_ = np.clip((Y - 20) / 200, 0, 1); wat = grad([C(34,92,108), C(74,146,152), C(140,186,178), C(190,206,186)], np.clip((Y - 20) / (e - 20), 0, 1)).astype(f32); wat = wat * (1 + .05 * fbm(H, W, 1.8, sx=1.9, sy=.6))[..., None] + (gb(cau, .9) * .20 * sm(40, 170, Y))[..., None]
    lace = np.abs(fbm(H, W, 2.1, lo=7)); lace = np.exp(-lace / .20); bub = sm(.1, 1.5, fbm(H, W, 1.1, lo=28))
    def front(dd, w, amt): return np.clip(np.exp(-np.clip(-dd, 0, None) / 5) * 1.1 + np.exp(-np.clip(-dd, 0, None) / w) * (lace * .95 + bub * .35), 0, 1) * (dd < 0) * amt
    e2 = 150 + np.sin(t * 3 + 4) * 13 + np.sin(t * 4 + 1) * 8 + n1 * 6; fo = np.maximum(front(d, 40, 1), front(Y - e2, 26, .8)); fo = gb(fo.astype(f32), 1.1)
    wet = np.exp(-(np.clip(d, 0, None) / 62) ** 2); sky = np.exp(-np.clip(d, 0, None) / 24) * .22; ws = C(158,132,100) * (1 + .03 * fbm(H, W, .5, lo=90))[..., None]; ws = mix(ws, np.broadcast_to(C(196,216,222), ws.shape), sky)
    water = sm(2.2, -2.2, d); c = mix(ws, mix(wat, np.broadcast_to(C(252,253,250), wat.shape), fo), water); sh = np.exp(-np.clip(d, 0, None) / 4) * (d >= 0) * .22; c *= (1 - sh)[..., None]; al = water * sm(8, 96, Y + n1 * 8) + (1 - water) * wet * .78
    save('shore', c, al, 70)
def foam():  # 會前後移動的薄浪
    seed('foam'); W, H = 1400, 130; Y, X = np.mgrid[0:H, 0:W].astype(f32); t = X / W * 2 * np.pi; e = 92 + np.sin(t * 2 + .5) * 15 + np.sin(t * 6 + 1) * 6 + fbm(H, W, 2.0, sx=1.2) * 3; d = e - Y; l = np.exp(-np.abs(fbm(H, W, 2.1, lo=3)) / .17); a = (np.exp(-np.clip(d, 0, None) / 3.5) * .9 + np.exp(-np.clip(d, 0, None) / 24) * l * .8 + .16 * np.exp(-np.clip(d, 0, None) / 34)) * sm(-1, 1.5, d) * sm(0, 26, Y)
    save('foam', np.ones((H, W, 3), f32) * C(252,254,252), gb(a.astype(f32), .7), 82)
def paper():  # 棉漿信紙
    seed('paper'); n = 560; h = fbm(n, n, 1.5, lo=12); gy, gx = np.gradient(gb(h, 1.1)); fi = sm(2.1, 3.0, np.abs(fbm(n, n, 1.2, sx=.5, sy=1.6, lo=20))); save('paper', C(251,247,236) * (1 + np.clip(-(gx + gy) * .055, -.05, .04) + fbm(n, n, 2.6) * .006 - fi * .03)[..., None], q=72)
def dune():  # 貓咪前面的小沙堆
    seed('dune'); W, H = 900, 250; Y, X = np.mgrid[0:H, 0:W].astype(f32); x = X / W; e = 56 + 150 * sm(.56, 1.0, x) + 16 * np.sin(x * 9 + .4) * (1 - x) + fbm(H, W, 2.3)[0] * 2.5; d = Y - e; t = np.clip(d / (H - e), 0, 1)
    h = fbm(H, W, 1.0, lo=30); gy, gx = np.gradient(h); c = C(226,206,172) * (1 + np.clip(-(gx * .6 + gy) * .06, -.12, .12) + fbm(H, W, .5, lo=90) * .03 + fbm(H, W, 2.6, sx=1.4, sy=.6) * .025)[..., None]; c *= (1.10 - .22 * sm(0, .45, t) + .12 * sm(.5, 1, t))[..., None]
    save('dune', c, sm(-1.3, 1.3, d + fbm(H, W, .8, lo=60) * .8) * sm(1.0, .62, t) * sm(1.0, .90, x), 80)
def paws():  # 沙上的貓腳印
    seed('paws'); W, H = 560, 260; m = np.zeros((H, W), f32)
    for i in range(6):
        x, y = 46 + i * 92, 176 - i * 20 + (26 if i % 2 else -10); a = np.radians(76 + rs.uniform(-8, 8)); R = lambda u, v: (x + u * np.cos(a) - v * np.sin(a), y + u * np.sin(a) + v * np.cos(a)); cv2.ellipse(m, (R(0, 4), (22, 17), np.degrees(a)), 1, -1)
        for u, v in ((-13, -9), (-5, -17), (6, -17), (14, -8)): cv2.ellipse(m, (R(u, v), (8, 11), np.degrees(a)), 1, -1)
    m = gb(m, 1.9); gy, gx = np.gradient(gb(m, 1.2)); l = (gx * .5 + gy) * 3.2; save('paws', np.where((l > 0)[..., None], C(92,64,38), C(255,244,222)), np.clip(np.where(l > 0, l * 1.0, -l * .8) + m * .20 * (l > -.05), 0, .7), 84)
def boats():
    for nm in ('boat', 'boat-night'): c, a = rgba(nm); H, W = a.shape; y = c.mean(-1, keepdims=True); c = (y + (c - y) * .75) * np.linspace(1.04, .74, H)[:, None, None]; r = 1.3; pm = gb(c * a[..., None], r); a = gb(a, r); save(nm, pm / np.maximum(a, .01)[..., None], a, 84)
JOBS = {**{f'{n}-{k}': (lambda n=n, k=k: scene(n, k)) for n in S for k in DIM}, **{f'tree-{n}-{k}': (lambda n=n, k=k: tree(n, k)) for n in ('spring', 'summer', 'autumn', 'winter') for k in ('p', 'l') if k == 'p' or n == 'spring'}, **{f'light-{l}-p': (lambda l=l: light(l, 'p')) for l in ('l0', 'l1')},
 'wall-p': lambda: wall('p'), 'wall-l': lambda: wall('l'), 'shutter': shutter, 'air': sky_air, 'cloud': cloud, 'ivy': ivy, 'ledge': ledge, 'sprig': sprig, 'linen': linen, 'meadow': meadow, 'drape': drape, 'floor': floor, 'sand': sand, 'shore': shoreline, 'foam': foam, 'paper': paper, 'paws': paws, 'dune': dune, 'boat': boats,
 'wave1': lambda: waves(1, C(128,180,182), C(70,134,142), C(242,248,246)), 'wave2': lambda: waves(2, C(58,122,134), C(24,76,92), C(226,240,240))}
if __name__ == '__main__':
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); pat = re.compile(sys.argv[2] if len(sys.argv) > 2 else '.')
    for n, f in JOBS.items():
        if pat.search(n): f()
