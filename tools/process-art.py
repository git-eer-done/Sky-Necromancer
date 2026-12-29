"""Cuts the painted sheets in art-src/ into transparent game sprites in assets/. Needs pillow, numpy, scipy."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SHEETS = dict(hero_sheet='hero hero_cast', undead1='skeleton zombie ghost', undead2='bonzo hound giant', villagers1='farmer pan baker', villagers2='guard clown knight',
  bosses1='barnaby wick ringo', bosses2='frosta mayor', houses1='cottage barn windmill', houses2='haunted candleshop tower', houses3='tent funhouse popcorn',
  houses4='cabin igloo watch', houses5='keep gate smithy', props1='grave tree jacks', props2='crypt fence pine', props3='rubble chest corn')
def key(im):
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    ex = g - np.maximum(r, b)
    alpha = np.clip(1 - (ex - 40) / 110, 0, 1)
    a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)          # remove green spill
    return np.dstack([a, alpha * 255]).astype('uint8')
for sheet, names in SHEETS.items():
    names = names.split(); px = key(Image.open(f'art-src/{sheet}.png')); solid = px[..., 3] > 100
    lab, n = nd.label(nd.binary_dilation(solid, iterations=6)); size = nd.sum(solid, lab, range(1, n + 1))
    boxes = nd.find_objects(lab); big = sorted(sorted(range(n), key=lambda i: -size[i])[:len(names)], key=lambda i: boxes[i][1].start)
    cx = [(boxes[i][1].start, boxes[i][1].stop) for i in big]; owner = {i + 1: k for k, i in enumerate(big)}
    for i in range(n):                                        # small loose bits join the nearest figure
        if i + 1 not in owner and size[i] > 25:
            m = (boxes[i][1].start + boxes[i][1].stop) / 2; owner[i + 1] = min(range(len(names)), key=lambda k: max(cx[k][0] - m, m - cx[k][1], 0))
    for k, name in enumerate(names):
        keep = np.isin(lab, [i for i, o in owner.items() if o == k]); q = px.copy(); q[..., 3] = np.where(keep, q[..., 3], 0)
        im = Image.fromarray(q, 'RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
        im.thumbnail((640, 640), Image.LANCZOS); im.save(f'assets/{name}.webp', quality=88, method=6); print(name, im.size, end='; ')
# Grounds, sky and icon are painted by tools/make-scenery.py
