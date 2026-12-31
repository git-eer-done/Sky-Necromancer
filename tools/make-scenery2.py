"""Paints the grounds and skies of the ten faraway lands. Needs pillow, numpy, scipy. Borrows its brushes from make-scenery.py."""
import re, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
exec(open('tools/make-scenery.py').read().split('save(scatter(')[0])
def dots(cols, lo, hi, flat=.6, ol=None): return lambda d, x, y: (lambda r, c: d.ellipse((x - r, y - r * flat, x + r, y + r * flat), fill=c, outline=ol, width=2))(int(R.integers(lo, hi)), cols[R.integers(len(cols))])
def shard(cols): 
    def f(d, x, y): h = int(R.integers(8, 22)); w = h // 3; c = cols[R.integers(len(cols))]; d.polygon([(x - w, y), (x, y - h), (x + w, y), (x, y + w)], fill=c, outline=(20, 18, 46, 255))
    return f
def page(d, x, y): a = R.uniform(0, 3.1); w, h = 13, 9; p = [(x + np.cos(a) * i * w - np.sin(a) * j * h, y + (np.sin(a) * i * w + np.cos(a) * j * h) * .7) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; d.polygon(p, fill=(214, 204, 186, 255), outline=(70, 62, 92, 255)); d.line((p[0], p[1]), fill=(150, 140, 150, 255))
def gear(d, x, y):
    r = int(R.integers(6, 15)); c = [(176, 122, 62, 255), (142, 92, 54, 255), (196, 152, 84, 255)][R.integers(3)]
    for k in range(8): a = k * np.pi / 4; d.ellipse((x + np.cos(a) * r - 3, y + np.sin(a) * r * .75 - 3, x + np.cos(a) * r + 3, y + np.sin(a) * r * .75 + 3), fill=c)
    d.ellipse((x - r, y - r * .75, x + r, y + r * .75), fill=c, outline=(62, 38, 34, 255), width=2); d.ellipse((x - r * .35, y - r * .26, x + r * .35, y + r * .26), fill=(62, 40, 42, 255))
def plank(im, lo, hi):
    a = np.asarray(im).astype(float); yy = np.arange(512); a[(yy % 64) < 5] *= .45; a[((yy % 64) >= 5) & ((yy % 64) < 9)] *= 1.15
    for j in range(8): x = int(R.integers(0, 512)); a[j * 64:(j + 1) * 64, x:x + 5] *= .5
    return Image.fromarray(a.clip(0, 255).astype('uint8'))
def cracks(im, glow, width=7, n=42):
    pts = R.uniform(0, 512, (n, 2)); yy, xx = np.mgrid[0:512, 0:512]; D = np.array([np.hypot(np.minimum(abs(xx - x), 512 - abs(xx - x)), np.minimum(abs(yy - y), 512 - abs(yy - y)) * 1.2) for x, y in pts]); o = np.sort(D, 0); g = o[1] - o[0]; a = np.asarray(im).astype(float)
    t = np.clip(1 - g / width, 0, 1)[..., None]; h = np.clip(1 - g / (width * 4), 0, 1)[..., None] * .35; return Image.fromarray((a * (1 - t) * (1 - h) + np.array(glow) * (t + h * (1 - t))).clip(0, 255).astype('uint8'))
def ripples(im, col, n=60):
    def f(d, x, y): w = int(R.integers(20, 56)); d.arc((x - w, y - 7, x + w, y + 7), 200, 340, fill=col, width=3)
    return scatter(im, n, f)
G = dict(
  swamp=lambda: scatter(scatter(ripples(painted((38, 52, 74), (72, 92, 110)), (118, 146, 168, 255), 34), 60, blade), 26, dots([(112, 84, 140, 255), (86, 70, 120, 255)], 5, 11, .5, (34, 30, 56, 255))),
  pirate=lambda: scatter(scatter(plank(painted((92, 68, 72), (134, 102, 92)), 0, 0), 18, dots([(52, 40, 52, 255)], 2, 4)), 10, dots([(228, 206, 170, 255), (206, 150, 140, 255)], 4, 8, .7, (60, 44, 56, 255))),
  tomb=lambda: scatter(ripples(painted((150, 112, 100), (206, 164, 124)), (232, 198, 150, 255), 70), 16, dots([(130, 96, 96, 255), (170, 132, 112, 255)], 3, 8, .7, (84, 58, 70, 255))),
  sugar=lambda: scatter(scatter(painted((170, 104, 146), (222, 160, 188)), 120, confetti), 22, dots([(255, 226, 236, 255), (250, 190, 90, 255), (150, 110, 210, 255)], 5, 10, .7, (96, 48, 92, 255))),
  mine=lambda: scatter(scatter(painted((48, 46, 78), (84, 80, 118)), 60, pebble), 30, shard([(98, 158, 236, 255), (166, 118, 236, 255), (120, 206, 240, 255)])),
  shroom=lambda: scatter(scatter(scatter(painted((44, 48, 88), (76, 84, 126)), 120, blade), 46, dots([(90, 176, 232, 255), (226, 128, 92, 255), (178, 120, 214, 255)], 4, 9, .6, (30, 26, 58, 255))), 18, leaf),
  books=lambda: scatter(plank(painted((58, 54, 88), (90, 82, 120)), 0, 0), 26, page),
  clock=lambda: scatter(scatter(painted((92, 68, 66), (134, 100, 84)), 44, gear), 40, dots([(60, 42, 46, 255)], 2, 4)),
  cinder=lambda: cracks(scatter(painted((44, 32, 44), (78, 54, 62)), 40, pebble), (255, 132, 48)),
  cloud=lambda: scatter(scatter(painted((176, 160, 216), (232, 220, 248)), 34, dots([(246, 238, 255, 255), (214, 200, 240, 255)], 14, 34, .5)), 24, dots([(255, 226, 140, 255)], 2, 4)))
W, H = 1536, 1024; yy, xx = np.mgrid[0:H, 0:W]
def cloud(sy, sx): a = nd.gaussian_filter(R.standard_normal((H, W)), (sy, sx)); return (a - a.min()) / (a.max() - a.min())
# top, bottom, orb colour, orb x y r, cloud dark, cloud light, hill colours, hill style
S = dict(swamp=((16, 26, 52), (70, 104, 130), (214, 236, 226), 480, 560, 90, (28, 44, 70), (92, 124, 150), ((44, 66, 92), (24, 38, 60)), 'reeds'),
  pirate=((10, 24, 56), (70, 104, 150), (246, 240, 206), 1060, 500, 110, (22, 40, 78), (96, 124, 170), ((36, 62, 100), (18, 32, 62)), 'sea'),
  tomb=((44, 20, 62), (232, 138, 100), (255, 214, 140), 760, 660, 150, (90, 44, 84), (240, 164, 120), ((140, 80, 92), (88, 48, 74)), 'pyramids'),
  sugar=((70, 34, 104), (250, 162, 196), (255, 246, 214), 1080, 540, 120, (140, 70, 140), (255, 206, 226), ((190, 104, 160), (120, 60, 122)), 'scoops'),
  mine=((8, 8, 26), (44, 44, 92), None, 0, 0, 0, (16, 16, 40), (50, 52, 100), ((46, 46, 92), (24, 24, 54)), 'crystals'),
  shroom=((18, 14, 54), (86, 66, 160), (196, 226, 255), 520, 520, 130, (36, 28, 84), (120, 100, 196), ((58, 48, 120), (32, 26, 74)), 'shrooms'),
  books=((12, 20, 54), (62, 78, 150), (250, 236, 190), 1040, 480, 90, (26, 36, 84), (92, 108, 180), ((42, 54, 112), (24, 30, 70)), 'spires'),
  clock=((48, 26, 42), (214, 140, 90), (255, 220, 150), 760, 560, 170, (92, 58, 62), (226, 168, 122), ((118, 72, 66), (70, 42, 48)), 'chimneys'),
  cinder=((26, 8, 22), (206, 64, 40), None, 0, 0, 0, (44, 18, 30), (190, 80, 60), ((86, 28, 36), (44, 16, 26)), 'volcano'),
  cloud=((52, 44, 118), (246, 196, 196), (255, 226, 140), 1000, 520, 170, (120, 100, 176), (255, 232, 238), ((176, 148, 210), (222, 196, 236)), 'puffs'))
def sky(id):
    top, bot, orb, mx, my, mr, cd, cl, hills, style = S[id]; sk = mix(top, bot, np.clip(yy / 800, 0, 1) ** 1.5); dist = np.hypot(xx - mx, yy - my)
    stars = Image.fromarray(np.zeros((H, W), 'uint8')); d = ImageDraw.Draw(stars)
    for _ in range(150): x, y, q = R.integers(0, W), R.integers(0, 560), R.integers(1, 4); d.ellipse((x - q, y - q, x + q, y + q), fill=int(R.integers(90, 255)))
    sk += np.asarray(stars.filter(ImageFilter.GaussianBlur(.7)))[..., None] / 255 * np.array((150, 150, 130)) * np.clip(1 - yy / 620, 0, 1)[..., None]
    if orb:
        sk += (np.exp(-np.maximum(0, dist - mr) / 140) * .7)[..., None] * np.array(orb) * .75; m = mix(orb, np.array(orb) * .86, cloud(16, 20)); sk = np.where((dist < mr)[..., None], m, sk)
        if id == 'clock':                      # the moon is a clock face
            im = Image.fromarray(sk.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(im); c = (112, 62, 54); d.ellipse((mx - mr, my - mr, mx + mr, my + mr), outline=c, width=9)
            for k in range(12): a = k * np.pi / 6; d.line((mx + np.cos(a) * mr * .8, my + np.sin(a) * mr * .8, mx + np.cos(a) * mr * .92, my + np.sin(a) * mr * .92), fill=c, width=8)
            d.line((mx, my, mx - 40, my - 78), fill=c, width=12); d.line((mx, my, mx + 96, my - 60), fill=c, width=8); sk = np.asarray(im).astype(float)
        if id == 'cloud': ang = np.arctan2(yy - my, xx - mx); sk += (np.clip(np.cos(ang * 14), 0, 1) * np.exp(-np.maximum(0, dist - mr) / 260) * (dist > mr))[..., None] * np.array((80, 60, 20))
    c = np.clip((.6 * cloud(26, 90) + .4 * cloud(9, 32) - .47) * 7, 0, 1); c = np.round(c * 4) / 4 * .5 + c * .5; sk = sk * (1 - .75 * c[..., None]) + mix(cd, cl, cloud(12, 40)) * .75 * c[..., None]
    if id in ('shroom', 'mine', 'books'):      # ribbons of northern lights
        for off, colr in ((250, (90, 200, 220)), (330, (170, 110, 240))): w = off + 60 * np.sin(xx / 210 + off) + 26 * np.sin(xx / 83); sk += (np.exp(-np.abs(yy - w) / 46) * (.35 + .3 * np.sin(xx / 37 + off) ** 2))[..., None] * np.array(colr) * .7
    im = Image.fromarray(sk.clip(0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    for li, (base, colr) in enumerate(((800, hills[0]), (870, hills[1]))):
        n1 = nd.gaussian_filter1d(R.standard_normal(W), 45); n1 /= np.abs(n1).max(); ys = base - n1 * (12 if style == 'sea' else 70); d.polygon([(0, H)] + [(x, ys[x]) for x in range(0, W, 4)] + [(W, H)], fill=colr)
        for x in sorted(R.integers(20, W - 80, 11)):
            y = ys[x] + 14; h = int(R.integers(50, 130)); w = int(R.integers(26, 60)); e = lambda *b: d.ellipse(b, fill=colr); p = lambda *q: d.polygon(q, fill=colr); lit = lambda a, b, s=5: d.rectangle((a - s, b - s, a + s, b + s), fill=(255, 214, 120))
            if style == 'reeds':
                for k in range(5): d.line((x + k * 9, y, x + k * 11 - 8, y - h * (.6 + .1 * k)), fill=colr, width=4); e(x + k * 11 - 13, y - h * (.6 + .1 * k) - 18, x + k * 11 - 3, y - h * (.6 + .1 * k) + 6)
            elif style == 'sea' and x % 3 == 0: d.line((x, y, x, y - h), fill=colr, width=6); p((x + 4, y - h), (x + 4, y - 20), (x + w, y - 26)); p((x - 40, y - 16), (x + 50, y - 16), (x + 34, y + 10), (x - 26, y + 10))
            elif style == 'pyramids': p((x - w * 1.8, y), (x, y - h), (x + w * 1.8, y))
            elif style == 'scoops': e(x - w, y - w * 1.5, x + w, y + w * .5); e(x - w * .7, y - w * 2.4, x + w * .7, y - w); e(x - 8, y - w * 2.4 - 14, x + 8, y - w * 2.4 + 4)
            elif style == 'crystals': p((x - 14, y), (x - 20, y - h * .8), (x, y - h * 1.3), (x + 18, y - h * .7), (x + 16, y)); p((x + 10, y), (x + 34, y - h * .7), (x + 44, y - h * .5), (x + 34, y))
            elif style == 'shrooms': d.rectangle((x - 6, y - h, x + 6, y), fill=colr); d.pieslice((x - w, y - h - w * .7, x + w, y - h + w * .7), 180, 360, fill=colr); lit(x, y - h * .3, 3)
            elif style in ('spires', 'chimneys'):
                q = w * .5; d.rectangle((x - q, y - h, x + q, y), fill=colr); lit(x, y - h * .6)
                if style == 'spires': p((x - q - 6, y - h), (x, y - h - 60), (x + q + 6, y - h))
                else: d.rectangle((x + q * .2, y - h - 40, x + q * .8, y - h), fill=colr)
            elif style == 'puffs':
                for k in range(4): e(x + k * 34 - 40, y - 40 - 14 * (k % 2), x + k * 34 + 30, y + 26)
        if style == 'volcano' and li == 0:
            d.polygon([(420, 860), (700, 470), (860, 470), (1140, 860)], fill=colr); d.polygon([(700, 470), (860, 470), (836, 510), (806, 560), (790, 512), (762, 640), (744, 512), (716, 500)], fill=(255, 150, 60)); d.ellipse((700, 456, 860, 484), fill=(255, 206, 110))
    return im.filter(ImageFilter.GaussianBlur(.8))
for k in S: save(G[k](), f'ground_{k}'); sky(k).save(f'assets/sky_{k}.webp', quality=80)
