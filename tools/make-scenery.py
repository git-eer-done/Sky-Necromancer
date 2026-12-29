"""Paints tileable grounds, the stormy sky and the app icon. Needs pillow, numpy, scipy."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R = np.random.default_rng(13)
def noise(n, sig): a = nd.gaussian_filter(R.standard_normal((n, n)), sig, mode='wrap'); a -= a.min(); return a / a.max()
def mix(a, b, t): return np.array(a) * (1 - t[..., None]) + np.array(b) * t[..., None]
def painted(lo, hi, N=512):
    t = .5 * noise(N, 22) + .35 * noise(N, 6) + .15 * noise(N, 2); t = np.clip((t - .3) / .4, 0, 1); t = np.round(t * 7) / 7 * .6 + t * .4   # chunky brush steps
    return Image.fromarray(mix(lo, hi, t).clip(0, 255).astype('uint8'))
def scatter(im, n, fn):
    N = im.width; big = Image.new('RGBA', (N * 3, N * 3)); d = ImageDraw.Draw(big)
    for _ in range(n):
        x, y = R.integers(0, N, 2); st = R.bit_generator.state
        for ox in (0, N, 2 * N):
            for oy in (0, N, 2 * N): R.bit_generator.state = st; fn(d, x + ox, y + oy)
    c = big.crop((N, N, 2 * N, 2 * N)); im.paste(c, (0, 0), c); return im
def blade(d, x, y):
    h = R.integers(8, 20); s = R.integers(-6, 7); c = [(52, 84, 82, 255), (84, 122, 96, 255), (40, 62, 72, 255)][R.integers(3)]
    for k in (-4, 0, 4): d.polygon([(x + k - 2, y), (x + k + 2, y), (x + k + s, y - h)], fill=c)
def leaf(d, x, y): r = R.integers(3, 6); d.ellipse((x - r, y - r / 2, x + r, y + r / 2), fill=[(176, 96, 48, 255), (140, 66, 62, 255), (196, 140, 60, 255)][R.integers(3)], outline=(40, 24, 40, 255))
def pebble(d, x, y): r = R.integers(3, 8); d.ellipse((x - r, y - r * .7, x + r, y + r * .7), fill=(98, 92, 122, 255), outline=(42, 34, 58, 255), width=2)
def confetti(d, x, y): s = R.integers(3, 6); d.rectangle((x - s, y - 2, x + s, y + 2), fill=[(222, 84, 96, 255), (240, 196, 84, 255), (110, 180, 214, 255), (240, 226, 200, 255)][R.integers(4)])
def straw(d, x, y): d.line((x, y, x + R.integers(-16, 17), y + R.integers(-7, 8)), fill=(176, 132, 88, 255), width=2)
def ripple(d, x, y): w = R.integers(24, 60); d.arc((x - w, y - 8, x + w, y + 8), 200, 340, fill=(226, 232, 255, 255), width=3)
def dimple(d, x, y): d.ellipse((x - 5, y - 3, x + 5, y + 3), fill=(136, 146, 196, 255))
save = lambda im, n: im.save(f'assets/{n}.webp', quality=84)
save(scatter(scatter(scatter(painted((44, 66, 74), (78, 104, 92)), 230, blade), 26, leaf), 12, pebble), 'ground_grass')
save(scatter(scatter(scatter(painted((74, 48, 66), (112, 78, 84)), 90, straw), 80, confetti), 10, pebble), 'ground_carnival')
save(scatter(scatter(painted((156, 166, 214), (204, 212, 244)), 26, ripple), 16, dimple), 'ground_snow')
N = 512; pts = np.array([((i + .5 * (j % 2) + R.uniform(.2, .6)) * 64, (j + R.uniform(.2, .6)) * 51.2) for j in range(10) for i in range(8)]); yy, xx = np.mgrid[0:N, 0:N]; D = []
for x, y in pts: dx = np.abs(xx - x % N); dy = np.abs(yy - y); D.append(np.hypot(np.minimum(dx, N - dx), np.minimum(dy, N - dy) * 1.2))
D = np.array(D); o = np.sort(D, 0); gap = o[1] - o[0]; shade = R.uniform(.75, 1.1, len(pts))[D.argmin(0)]
t = .5 * noise(N, 8) + .5 * noise(N, 3); a = mix((86, 78, 108), (128, 118, 146), t) * shade[..., None]; a = np.where((gap < 7)[..., None], mix((36, 30, 50), (52, 72, 66), noise(N, 14)), a); a = np.where(((gap >= 7) & (gap < 11))[..., None], a * .75, a)
save(Image.fromarray(a.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)), 'ground_cobble')

W, H = 1536, 1024; yy, xx = np.mgrid[0:H, 0:W]
def cloud(sy, sx): a = nd.gaussian_filter(R.standard_normal((H, W)), (sy, sx)); return (a - a.min()) / (a.max() - a.min())
sk = mix((22, 14, 48), (92, 62, 132), np.clip(yy / 760, 0, 1) ** 1.6); mx, my, mr = 980, 560, 120; dist = np.hypot(xx - mx, yy - my)
sk += (np.exp(-np.maximum(0, dist - mr) / 130) * .75)[..., None] * np.array((190, 150, 120))
moon = mix((255, 240, 190), (226, 200, 150), cloud(16, 20)); sk = np.where((dist < mr)[..., None], moon, sk)
c = np.clip((.6 * cloud(26, 90) + .4 * cloud(9, 32) - .47) * 7, 0, 1); c = np.round(c * 4) / 4 * .5 + c * .5; sk = sk * (1 - .8 * c[..., None]) + mix((38, 26, 70), (120, 88, 158), cloud(12, 40)) * .8 * c[..., None]
im = Image.fromarray(sk.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(im)
for base, colr, amp in ((800, (58, 38, 88), 90), (870, (36, 22, 58), 60)):
    n1 = nd.gaussian_filter1d(R.standard_normal(W), 45); n1 /= np.abs(n1).max(); ys = base - n1 * amp; d.polygon([(0, H)] + [(x, ys[x]) for x in range(0, W, 4)] + [(W, H)], fill=colr)
    for x in R.integers(40, W - 60, 9):
        y, w, h = ys[x], R.integers(14, 26), R.integers(24, 50); d.polygon([(x, y + 12), (x + 2, y - h), (x + w / 2, y - h - 22), (x + w, y - h), (x + w - 2, y + 12)], fill=colr); d.rectangle((x + w / 2 - 3, y - h + 6, x + w / 2 + 2, y - h + 14), fill=(255, 196, 92))
save(im.filter(ImageFilter.GaussianBlur(.8)), 'sky')

S = 1024; yy, xx = np.mgrid[0:S, 0:S]; rad = np.hypot(xx - 512, yy - 430) / 700; bg = Image.fromarray(mix((150, 84, 220), (30, 14, 54), np.clip(rad, 0, 1)).astype('uint8')).convert('RGBA'); d = ImageDraw.Draw(bg)
d.polygon([(660, -20), (330, 520), (540, 520), (380, 1060), (900, 380), (680, 380), (900, -20)], fill=(255, 216, 59), outline=(40, 16, 60), width=16)
h = Image.open('assets/hero.webp'); bx = (int(h.width * .13), int(h.height * 0), int(h.width * .66), int(h.height * .36)); head = h.crop(bx); head = head.resize((900, int(900 * head.height / head.width)), Image.LANCZOS); bg.paste(head, (40, S - head.height + 10), head)
for s in (180, 192, 512): bg.convert('RGB').resize((s, s), Image.LANCZOS).save(f'assets/icon-{s}.png', optimize=True)
