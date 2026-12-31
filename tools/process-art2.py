"""Cuts the grid sheets made by generate-art2.sh into sprites, and writes js/frames.js (how big each pose is next to the standing pose).
Usage: process-art2.py [sheet ...]. Needs pillow, numpy, scipy."""
import sys, os, json, re, numpy as np
from PIL import Image
from scipy import ndimage as nd
POSE = ['', '_a', '_b', '_x']                       # standing, one step, other step, attack
def poses(*names): return [n + p for n in names for p in POSE]
V = dict(swamp='stilthut boathouse reedhut willow cattail frog', pirate='wreck lighthouse tavern palm mast cannonballs', tomb='pyramid temple bazaar obelisk thorntree urns',
  sugar='ginger cupcake wafer lollipop canearch gumdrops', mine='minehead crystalcabin winder crystals spire gemcart', shroom='redcap twincap stump bluecap vinearch glowcaps',
  books='bookhouse observatory potionshop booktree ghostlamp bookpile', clock='clockhouse boiler toyworks geartree bentclock cogs', cinder='forge oven skullhouse embertree obsidian vent',
  cloud='turret cloudcottage suntemple cloudpillar marble harp')
SHEETS = {'p_hero': (2, poses('hero')), 'dragon': (2, ['dragon', 'dragon_a', 'dragon_b', 'dragon_x']), 'u_bones': (4, poses('skeleton', 'zombie')), 'u_wild': (4, poses('giant', 'bonzo')), 'u_run': (4, poses('hound', 'ghost')),
  'b_old1': (4, poses('barnaby', 'wick')), 'b_old2': (4, poses('ringo', 'frosta')), 'b_old3': (2, poses('mayor')),
  'f_new1': (3, 'fisher deckhand tombguard gingerman miner gnome'.split()), 'f_new2': (3, 'student tinsoldier firecook cloudknight beekeeper sunpriest'.split())}
SHEETS |= {'v_' + k: (3, v.split()) for k, v in V.items()}
SHEETS |= {'b_' + k: (2, poses(n)) for k, n in dict(swamp='gumboot', pirate='crabbeard', tomb='fuss', sugar='toffee', mine='grumbolt', shroom='todwick', books='quill', clock='sprocket', cinder='scorch', cloud='solara').items()}
def key(im):
    a = np.asarray(im.convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; ex = g - np.maximum(r, b); alpha = np.clip(1 - (ex - 40) / 110, 0, 1); a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
    return np.dstack([a, alpha * 255]).astype('uint8')
src = lambda k: next((p for p in (f'art-src/{k}.png', f'art-src/{k}.webp') if os.path.exists(p)), None)
meta = {}
if os.path.exists('js/frames.js'): meta = json.loads(re.search(r'\{.*\}', open('js/frames.js').read(), re.S).group())
def cut(sheet):
    cols, names = SHEETS[sheet]; meta = {}
    px = key(Image.open(src(sheet))); H, W = px.shape[:2]; rows = len(names) // cols; solid = px[..., 3] > 100
    lab, n = nd.label(nd.binary_dilation(solid, iterations=2)); idx = range(1, n + 1); size = nd.sum(solid, lab, idx); com = nd.center_of_mass(solid, lab, idx); boxes = nd.find_objects(lab)
    big = sorted(range(n), key=lambda i: -size[i])[:len(names)]; big.sort(key=lambda i: com[i][0]); order = []
    for r in range(rows): order += sorted(big[r * cols:(r + 1) * cols], key=lambda i: com[i][1])
    own = {i: k for k, i in enumerate(order)}
    def gap(i, j): a, b = boxes[i], boxes[j]; return np.hypot(*[max(a[k].start - b[k].stop, b[k].start - a[k].stop, 0) for k in (0, 1)])
    for i in range(n):                              # loose sparks and bandages join the nearest figure
        if i not in own and size[i] > 25: own[i] = own[min(order, key=lambda j: gap(i, j))]
    who = np.full(n + 1, -1); who[[i + 1 for i in own]] = list(own.values()); hs = {}
    for k, name in enumerate(names):
        keep = who[lab] == k; q = px.copy(); q[..., 3] = np.where(keep, q[..., 3], 0); im = Image.fromarray(q, 'RGBA'); box = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); im = im.crop(box)
        al = np.asarray(im)[..., 3] > 100; w, h = im.size; hs[name] = h; base = re.sub(r'_[abx]$', '', name)
        if cols != 3:                               # poses: size and body centre next to the standing pose
            ys, xs = np.nonzero(al); f = sheet[0] == 'b' or sheet.startswith('f'); mid = (np.median(xs) - w / 2) / h; meta[name] = [round(h / hs[base], 3), round(float(mid) * (-1 if f else 1), 3)]
        im.thumbnail((560, 560), Image.LANCZOS); im.save(f'assets/{name}.webp', quality=84, method=6)
    return sheet, hs, meta
if __name__ == '__main__':
    from multiprocessing import Pool
    todo = [k for k in SHEETS if src(k) and (len(sys.argv) < 2 or k in sys.argv[1:])]
    with Pool(6) as p:
        for sheet, hs, m in p.imap(cut, todo): meta.update(m); print(sheet, hs)
    for n in ('dragon', 'dragon_a', 'dragon_b', 'dragon_x'): meta[n] = [meta[n][0], 0, .61 if n == 'dragon_b' else 0]   # wings down: hang the picture lower so his body stays level
    im = Image.open('assets/dragon_x.webp'); w, h = im.size; im = im.crop((int(w * .76), int(h * .2), w, int(h * .86))); a = np.asarray(im).copy(); lab, n = nd.label(a[..., 3] > 60); a[(lab != 1 + np.argmax(np.bincount(lab.ravel())[1:])) & (lab > 0)] = 0; im = Image.fromarray(a); im.save('assets/dragon_head.webp', quality=88)
    open('js/frames.js', 'w').write('// Made by tools/process-art2.py: [height next to the standing pose, how far the body sits from the picture centre]\nexport const FRAMES = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
