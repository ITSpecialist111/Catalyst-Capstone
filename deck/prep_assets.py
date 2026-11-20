"""Prepare 16:9 visual slides and cropped real screenshots for the Capstone decks."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = r'C:\Users\graham\.copilot\session-state\e54ad378-e423-4833-b287-3a7dacca589c\images'
VIS = {
    'v01': 'image-3f159b30f8b8a387', 'v02': 'image-16864faa3d37ec68', 'v03': 'image-089628709584bca0',
    'v04': 'image-b0893ebfec805345', 'v05': 'image-f36aaafa7b2b89d6', 'v06': 'image-2355d5ea955d950c',
    'v07': 'image-23ed3abceef94bf4', 'v09': 'image-e8fd6a27dc0d067a', 'v10': 'image-e501ae8d8ff6b32f',
    'v11': 'image-b3238084257ce8da', 'v12': 'image-9df8a2d811a3fe84', 'v13': 'image-9dcc58f670160517',
}
out = os.path.join(HERE, 'art', 'visual'); os.makedirs(out, exist_ok=True)
SIZE = (1920, 1080)

def fit(path, dest):
    im = Image.open(path).convert('RGB'); w, h = im.size; th = round(w * 9 / 16); px = im.load()
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    ref = tuple(sorted(c[i] for c in corners)[1] for i in range(3))
    rows = [y for y in range(h) if sum(1 for x in range(8, w - 8, 6) if sum(abs(px[x, y][i] - ref[i]) for i in range(3)) > 60) > 3]
    if rows and rows[-1] - rows[0] <= th - 24:
        top = max(0, min(int((rows[0] + rows[-1]) / 2 - th / 2), h - th))
        im.crop((0, top, w, top + th)).resize(SIZE, Image.LANCZOS).save(dest, 'PNG', optimize=True)
        return 'crop'
    scale = SIZE[1] / h; f = im.resize((round(w * scale), SIZE[1]), Image.LANCZOS)
    canvas = Image.new('RGB', SIZE, ref); canvas.paste(f, ((SIZE[0] - f.width) // 2, 0)); canvas.save(dest, 'PNG', optimize=True)
    return 'contain'

for k, v in VIS.items():
    print(k, fit(os.path.join(IMG, v + '.png'), os.path.join(out, k + '.png')))

shots = os.path.join(HERE, 'shots'); crops = os.path.join(shots, 'crops'); os.makedirs(crops, exist_ok=True)
BOXES = {
    'portfolio-a': ('01-portfolio', (0, 0, 1552, 520)), 'portfolio-b': ('01-portfolio', (0, 520, 1552, 1075)),
    'flux-a': ('07-flux-console', (0, 0, 1552, 760)), 'flux-b': ('07-flux-console', (0, 775, 1552, 1500)),
    'gates': ('08-gates', None), 'approvals': ('12-approvals', (0, 0, 1552, 700)),
    'kanban': ('09-kanban', (0, 345, 1552, 931)), 'starfield': ('10-starfield', None),
    'registry-a': ('02-registry', (0, 60, 1552, 800)), 'registry-b': ('02-registry', (0, 800, 1552, 1420)),
    'regulatory': ('04-regulatory', (0, 0, 1029, 760)),
    'cost': ('14-cost', None), 'economics': ('15-economics', None), 'cost-dashboard': ('20-cost-dashboard', None),
    'voice': ('21-voice-avatar', None), 'did': ('22-did-avatar', None), 'teams': ('13-teams-call', (0, 0, 1552, 458)),
    'trends': ('03-trends', None), 'team': ('06-team', None),
}
for name, (src, box) in BOXES.items():
    im = Image.open(os.path.join(shots, src + '.png')).convert('RGB')
    if box: im = im.crop(box)
    im.save(os.path.join(crops, name + '.png'), 'PNG', optimize=True)
    print('crop', name, im.size)
