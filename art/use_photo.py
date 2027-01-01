# 把網頁裡的背景從手繪版（assets/img）換成照片質感版（assets/photo）：python3 art/use_photo.py <網站資料夾>
# 直接改那個資料夾裡的 index.html、app.css、app.js；要退回就用 git checkout 還原這三個檔。
import os, re, sys
R = sys.argv[1] + '/'; N = {f[:-5] for f in os.listdir(R + 'assets/photo') if f.endswith('.webp')}
for f in ('index.html', 'assets/app.css', 'assets/app.js'):
    t = open(R + f).read(); t, n = re.subn(r'img/([\w${}-]+)\.webp', lambda m: ('photo/' if m[1].replace('${k}', 'summer') in N else 'img/') + m[1] + '.webp', t)
    if f.endswith('.css'): t += '\n' + open(R + 'assets/photo/photo.css').read()
    open(R + f, 'w').write(t); print(f, n)
