# 讓去背的貓照片融入手繪場景：只調光線、色調、邊緣和細節的銳利度，不改長相和花紋。
# 用法：python art/cats.py <原本去背檔的資料夾> <輸出資料夾> [強度 0~1]   需要 numpy、opencv-python、pillow
# 原本的去背檔在 art/cats/，調好的放 assets/cat/。換場景顏色就改 LOOK。
import sys, numpy as np, cv2
from PIL import Image
hexc = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], np.float32) / 255
lum = lambda c: (c * np.array([.3, .59, .11], np.float32)).sum(-1, keepdims=True)
# exp 亮度、sat 彩度、sh 暗部的環境色、hi 亮部的光色、k 染色的量、light 光從哪來 (x,y)、shade 背光面變暗、rim 光的邊緣色和量、soft 柔化毛的細節、edge 修順邊緣
LOOK = {
 'spring':  dict(exp=1.07, sat=1.10, sh='#5f8f8c', hi='#fff0c8', k=.30, light=(-.8,-.6), shade=.20, rim=('#fff3cf',.34), soft=.60),
 'pamuk':   dict(exp=1.10, sat=1.25, sh='#5f9296', hi='#fdf3e0', k=.38, light=(-.8,-.6), shade=.20, rim=('#fff3cf',.30), soft=.60),
 'side':    dict(exp=1.10, sat=1.10, sh='#8b6f86', hi='#ffeede', k=.32, light=(-.7,-.7), shade=.20, rim=('#fff0e0',.34), soft=.60),
 'summer':  dict(exp=1.16, sat=1.22, sh='#2f7d9a', hi='#fff6cf', k=.30, light=(-.7,-.7), shade=.20, rim=('#fffbe0',.45), soft=.60),
 'autumn':  dict(exp=1.08, sat=1.22, sh='#9a5540', hi='#ffdf96', k=.42, light=(-.7,-.7), shade=.24, rim=('#ffe9a8',.45), soft=.60),
 'winter':  dict(exp=.86, sat=1.38, sh='#27357c', hi='#c9cdf6', k=.50, light=(.9,-.35), shade=.34, rim=('#ffd68a',1.1), soft=.60, edge=3),
 'drape':   dict(exp=.99, sat=1.25, sh='#8d7fa6', hi='#ffe6e0', k=.52, light=(-.5,-.85), shade=.20, rim=('#fff2ea',.34), soft=.60),
 'pair':    dict(exp=.84, sat=1.15,  sh='#4c4684', hi='#ffc9a2', k=.58, light=(0,-1), shade=.38, rim=('#ffd79a',.85), soft=.55),
 'lookout': dict(exp=1.05, sat=1.30, sh='#3f8594', hi='#fff4cc', k=.28, light=(-.5,-.85), shade=.20, rim=('#fffbe0',.28), soft=.60, edge=3.5),
 'nap':     dict(exp=1.17, sat=1.22, sh='#7f9a86', hi='#fff6dc', k=.30, light=(-.6,-.8), shade=.16, rim=('#ffffff',.25), soft=.60),
}
def kuwahara(img, r):  # 像畫筆一樣把細碎的毛併成小色塊，輪廓和花紋留著
    g = lum(img)[..., 0]; best = None; out = np.zeros_like(img); k = (r + 1, r + 1); blur = lambda x, a: cv2.blur(x, k, anchor=a, borderType=cv2.BORDER_REFLECT)
    W = np.zeros(g.shape, np.float32)
    for a in ((0, 0), (r, 0), (0, r), (r, r)):
        m = blur(g, a); v = np.maximum(blur(g * g, a) - m * m, 0); w = 1 / (1e-5 + v) ** 2; out += blur(img, a) * w[..., None]; W += w
    return out / W[..., None]
def grade(im, L, s=1.0):
    a = np.asarray(im.convert('RGBA'), np.float32) / 255; c, al = a[..., :3], a[..., 3]; H, W = al.shape; u = W / 1000
    fill = lambda x, sg: cv2.GaussianBlur(x * al[..., None], (0, 0), sg) / (cv2.GaussianBlur(al, (0, 0), sg)[..., None] + 1e-4)
    solid = np.clip((al - .55) / .4, 0, 1)[..., None]; c = c * solid + fill(c, 5 * u) * (1 - solid)  # 邊緣的毛不帶原照片的背景色
    p = kuwahara(c, max(3, round(6 * u))); d = c - cv2.GaussianBlur(c, (0, 0), 1.6 * u); c = c * (1 - L['soft'] * s) + (p + d * .25) * L['soft'] * s
    y = lum(c); out = y + (c - y) * (1 + (L['sat'] - 1) * s); out = out * (1 + (L['exp'] - 1) * s)
    # 輪廓當成立體的形狀，算出受光面和背光面
    if 'edge' in L: m = cv2.GaussianBlur(al, (0, 0), L['edge'] * u); m = np.clip((m - .32) / .36, 0, 1); al = np.minimum(al * (1 - s) + m * m * (3 - 2 * m) * s, np.clip(al * 3, 0, 1))  # 鋸齒狀的邊緣修順
    b = cv2.GaussianBlur(np.where(al > .5, 1, 0).astype(np.float32), (0, 0), 70 * u); gx, gy = cv2.Sobel(b, cv2.CV_32F, 1, 0), cv2.Sobel(b, cv2.CV_32F, 0, 1); n = np.hypot(gx, gy).max() + 1e-6
    lx, ly = np.array(L['light']) / np.hypot(*L['light']); lit = np.clip(-(gx * lx + gy * ly) / n, -1, 1)  # 朝光為正
    lit = lit[..., None]; out = out * (1 + L['shade'] * s * np.clip(lit, -1, .6))
    y = np.clip(lum(out), 0, 1); k = L['k'] * s
    sh, hi = hexc(L['sh']), hexc(L['hi']); w = (1 - y) ** 1.5
    tint = out * (1 - .55 * w) + .55 * w * (sh * (.35 + .9 * y)); tint = tint * (1 - y ** 1.5) + y ** 1.5 * tint * hi / lum(hi); out = out * (1 - k) + tint * k
    # 受光那一側的毛邊亮起來
    col, amt = L['rim']; e = cv2.GaussianBlur(al, (0, 0), 9 * u); edge = np.clip((1 - e) * 2.1, 0, 1) * al; side = np.clip(cv2.GaussianBlur(lit[..., 0], (0, 0), 4 * u) * 1.5, 0, 1)
    tex = .55 + .9 * np.clip(lum(c)[..., 0], 0, 1); r = (edge * side * tex * amt * s)[..., None]; r = np.clip(r, 0, .8); out = out * (1 - r) + hexc(col) * r
    return Image.fromarray((np.dstack([np.clip(out, 0, 1), al]) * 255 + .5).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    A, B = sys.argv[1:3]; s = float(sys.argv[3]) if len(sys.argv) > 3 else 1
    for n, L in LOOK.items(): grade(Image.open(f'{A}/{n}.webp'), L, s).save(f'{B}/{n}.webp', quality=86, alpha_quality=92, method=6); print(n)
