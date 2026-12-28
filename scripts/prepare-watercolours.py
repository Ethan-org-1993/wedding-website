"""Cuts the painted scenes out of the invitation draft into transparent WebPs.

    pip install pillow numpy scipy opencv-python-headless
    python scripts/prepare-watercolours.py path/to/invitation.webp [name ...]

Every picture is independent, so they are made in parallel. Pass names (for
example `car lake`) to remake only those.

Swap in the stationer's original artwork when available: the draft is only
2000px wide, so these are upscaled 2x.
"""
import sys
from concurrent.futures import ProcessPoolExecutor

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = 'public/images/watercolour/'
IMG = 'public/images/'
SCALE = 2
rng = np.random.default_rng(12)
src = np.array(Image.open(sys.argv[1]).convert('RGB'))

# Remove the two grey fold lines by interpolating across them
for x in (499, 1499):
    a, b = x - 3, x + 3
    for i in range(a + 1, b):
        t = (i - a) / (b - a)
        src[:, i] = (src[:, a] * (1 - t) + src[:, b] * t).astype(np.uint8)

# Remove the lettering that sits against the lake
y0, y1, x0, x1 = 680, 716, 500, 664
patch = src[y0:y1, x0:x1].copy()
dark = (patch.astype(int).sum(2) < 610).astype(np.uint8)
src[y0:y1, x0:x1] = cv2.inpaint(patch, cv2.dilate(dark, np.ones((5, 5))), 5, cv2.INPAINT_TELEA)


def up(a):
    h, w = a.shape[:2]
    return cv2.resize(a, (w * SCALE, h * SCALE), interpolation=cv2.INTER_LANCZOS4)


def sharpen(rgb):
    return np.clip(rgb * 1.6 - cv2.GaussianBlur(rgb, (0, 0), 1.6) * 0.6, 0, 1)


def noise(h, w, scale, octaves=5):
    out = np.zeros((h, w)); amp = 1; tot = 0
    for _ in range(octaves):
        g = rng.random((max(2, int(h / scale) + 3), max(2, int(w / scale) + 3))).astype(np.float32)
        out += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp; amp *= .5; scale = max(2, scale / 2)
    return out / tot


def save(name, rgb, a, q=86):
    im = np.dstack([rgb, a])
    Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT + name + '.webp', quality=q, method=6)
    print(name, im.shape[1], im.shape[0])


def white_to_alpha(c, mask):
    """Treat the paint as a transparent glaze on white paper."""
    c = 1 - (1 - c) * mask[..., None]
    a = 1 - c.min(2)
    rgb = np.where(a[..., None] > .004, (c - (1 - a[..., None])) / np.maximum(a[..., None], .004), 1)
    return rgb, a


def scene(name, box, feather=.16, power=3.2, lift=1.0, blank=()):
    """A landscape vignette: keeps its ground, melts away at the edges."""
    x0, y0, x1, y1 = box
    c = sharpen(up(src[y0:y1, x0:x1].astype(np.float32) / 255))
    h, w = c.shape[:2]
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    r = (np.abs(xx) ** power + np.abs(yy) ** power) ** (1 / power) + (noise(h, w, 90) - .5) * .22
    m = np.clip((1 - r) / feather, 0, 1); m = m * m * (3 - 2 * m)
    m = m * keep(blank, box, h, w)
    rgb, a = white_to_alpha(np.clip(c * lift, 0, 1), m)
    save(name, rgb, a)


def cutout(name, box, thresh=16, iters=6, outline=None):
    """A solid figure: opaque inside, soft outside edge."""
    x0, y0, x1, y1 = box
    c8 = src[y0:y1, x0:x1].copy()
    h, w = c8.shape[:2]
    lab = cv2.cvtColor(c8, cv2.COLOR_RGB2LAB).astype(np.float32)
    b = 5
    ys, xs = np.mgrid[0:h, 0:w]
    edge = np.zeros((h, w), bool); edge[:b] = edge[-b:] = True; edge[:, :b] = edge[:, -b:] = True
    A = np.stack([np.ones(h * w), xs.ravel() / w, ys.ravel() / h, (xs * ys).ravel() / w / h], 1)
    bg = np.stack([(A @ np.linalg.lstsq(A[edge.ravel()], lab[..., k][edge], rcond=None)[0]).reshape(h, w) for k in range(3)], 2)
    d = np.sqrt(((lab - bg) ** 2).sum(2))
    gc = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    gc[d > thresh] = cv2.GC_PR_FGD
    gc[d > thresh * 2.6] = cv2.GC_FGD
    gc[edge] = cv2.GC_BGD
    cv2.grabCut(cv2.cvtColor(c8, cv2.COLOR_RGB2BGR), gc, None, np.zeros((1, 65)), np.zeros((1, 65)), iters, cv2.GC_INIT_WITH_MASK)
    m = np.isin(gc, (1, 3))
    lbl, n = ndi.label(m)
    if n:
        size = ndi.sum(m, lbl, range(1, n + 1))
        m = np.isin(lbl, 1 + np.flatnonzero(size > 60))
    if outline is not None:
        big = np.zeros((h * 8, w * 8), np.uint8)
        cv2.fillPoly(big, [((np.array(outline) - box[:2]) * 8).astype(np.int32)], 255)
        m = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA) > 127
    a = np.clip((cv2.GaussianBlur(up(m.astype(np.float32)), (0, 0), 1.7) - .38) / .42, 0, 1)
    # pull edge colour from inside so no pale halo is left
    inner = ndi.binary_erosion(m, iterations=1)
    idx = ndi.distance_transform_edt(~inner, return_distances=False, return_indices=True)
    save(name, sharpen(up(c8[idx[0], idx[1]].astype(np.float32) / 255)), a)


def keep(polys, box, h, w):
    """Soft mask that hides the given polygons (invitation coordinates)."""
    m = np.ones((h, w), np.float32)
    for p in polys:
        cv2.fillPoly(m, [((np.array(p) - box[:2]) * SCALE).astype(np.int32)], 0)
    return cv2.GaussianBlur(m, (0, 0), 9) if len(polys) else m


def glaze(name, box, feather=.1, lift=1.05, blank=(), window=15):
    """Glassware and wicker: divide out the wash behind, keep translucency."""
    x0, y0, x1, y1 = box
    c = up(src[y0:y1, x0:x1].astype(np.float32) / 255)
    bg = np.stack([cv2.GaussianBlur(ndi.percentile_filter(c[::8, ::8, k], 85, window), (0, 0), 6) for k in range(3)], 2)
    bg = cv2.resize(bg, (c.shape[1], c.shape[0]))
    c = sharpen(np.clip(c / bg * lift, 0, 1))
    h, w = c.shape[:2]
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    m = np.clip((1 - np.maximum(abs(xx), abs(yy))) / feather, 0, 1)
    save(name, *white_to_alpha(c, m * keep(blank, box, h, w)))


CAR = [(365 + x / 8, 495 + y / 8) for x, y in [
    (118, 300), (150, 268), (185, 262), (215, 245), (245, 225), (255, 170), (300, 152), (303, 110), (345, 88),
    (395, 98), (402, 148), (585, 142), (620, 110), (655, 102), (690, 118), (705, 138), (828, 137), (880, 215),
    (915, 308), (1000, 340), (1110, 378), (1270, 468), (1370, 552), (1412, 630), (1402, 700), (1388, 760),
    (1398, 872), (1440, 870), (1442, 915), (1370, 945), (1350, 1000), (1310, 1030), (1285, 1042), (1240, 1005),
    (1190, 1022), (1188, 1108), (1000, 1138), (765, 1203), (757, 1100), (690, 1105), (680, 1145), (655, 1145),
    (640, 1105), (500, 1110), (425, 1105), (405, 1180), (300, 1213), (255, 1160), (235, 1020), (224, 760),
    (232, 635), (150, 636), (122, 620), (112, 480), (99, 430), (102, 350)]]


def existing(name, box):
    c = np.array(Image.open(IMG + {'mirror-ball': 'mirror-ball', 'rings': 'church'}[name] + '.png').convert('RGBA').crop(box))
    c = c.astype(np.float32) / 255
    save(name, *white_to_alpha(c[..., :3], c[..., 3]))


def shrink(name, source, size, q, trim=False):
    im = Image.open(IMG + source).convert('RGBA')
    if trim:
        im = im.crop(im.getbbox())
    im.thumbnail(size, Image.LANCZOS)
    im.save(OUT + name + '.webp', quality=q)
    print(name, *im.size)


def wash(name, w, h, col):
    """Pigment pools darker at its drying edge."""
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    a = np.zeros((h, w))
    for k in range(4):
        cx, cy = rng.uniform(-.25, .25, 2); sx, sy = rng.uniform(.5, .72, 2)
        r = np.hypot((xx - cx) / sx, (yy - cy) / sy) + (noise(h, w, 260, 6) - .5) * 1.1
        a += np.clip((1 - r) / rng.uniform(.03, .4), 0, 1) * .16 + np.exp(-((r - .95) / .025) ** 2) * .025
    a *= (.75 + .5 * noise(h, w, 300)) * (.93 + .14 * noise(h, w, 5, 2))
    a *= np.clip((1 - np.maximum(abs(xx), abs(yy))) / .12, 0, 1)
    save(name, np.ones((h, w, 3)) * np.array(col) / 255, np.clip(a, 0, .75), 70)


def bloom(name, n=700):
    yy, xx = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]
    r = np.hypot(xx, yy) + (noise(n, n, 150, 6) - .5) * .5
    save(name, np.zeros((n, n, 3)), np.clip((.72 - r) / .13, 0, 1), 70)


def torn(name, w=900, h=1200):
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum.reduce([xx, w - xx, yy, h - yy]) + (noise(h, w, 120, 6) - .5) * 46 + (noise(h, w, 9, 2) - .5) * 14
    save(name, np.zeros((h, w, 3)), np.clip((d - 20) / 12, 0, 1), 80)


JOBS = {
    'church': (scene, (70, 70, 532, 384), dict(power=4)),
    'garden': (scene, (785, 245, 1345, 578), dict(power=4)),
    'lake': (scene, (535, 640, 1352, 925), dict(power=2.6)),
    'table': (scene, (1238, 872, 1742, 1222), dict(power=4, lift=1.04, blank=[
        [(1500, 860), (1760, 860), (1760, 1010), (1722, 1000), (1690, 948), (1640, 945), (1600, 915), (1520, 908)]])),
    'drinks': (glaze, (640, 893, 910, 1112), dict(blank=[
        [(630, 880), (920, 880), (920, 940), (720, 940), (700, 905), (668, 901), (630, 915)]])),
    'dancers': (glaze, (1640, 518, 1930, 704), dict(feather=.03, window=31)),
    'parasol': (glaze, (192, 790, 438, 1062), dict(feather=.2, window=31, lift=1.1)),
    'car': (cutout, (368, 495, 562, 655), dict(outline=CAR)),
    'cat': (cutout, (82, 1138, 246, 1372), dict(thresh=12)),
    'mirror-ball': (existing, (225, 130, 1370, 1270), {}),
    'rings': (existing, (290, 250, 1270, 1290), {}),
    'monogram': (shrink, 'pe-monogram.png', dict(size=(900, 900), q=90, trim=True)),
    'stripes': (shrink, 'stripe-background.png', dict(size=(1200, 1300), q=70)),
    'trees': (shrink, 'trees.png', dict(size=(700, 1200), q=86)),
    'wash-1': (wash, 1500, dict(h=1000, col=(197, 214, 160))),
    'wash-2': (wash, 1500, dict(h=1100, col=(186, 208, 176))),
    'wash-3': (wash, 1400, dict(h=900, col=(240, 205, 198))),
    'mask-bloom': (bloom, 700, {}),
    'mask-photo': (torn, 900, {}),
}


def run(name):
    global rng
    rng = np.random.default_rng(sum(map(ord, name)))
    fn, arg, kw = JOBS[name]
    fn(name, arg, **kw)


if __name__ == '__main__':
    with ProcessPoolExecutor(max_workers=4) as pool:
        list(pool.map(run, sys.argv[2:] or JOBS))
