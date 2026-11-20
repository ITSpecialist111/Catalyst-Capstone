"""Assemble the recreated Governed Digital Workers deck from generated slide pictures + notes."""
import json, os, shutil, sys
from PIL import Image
from pptx import Presentation
from pptx.util import Inches

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = r'C:\Users\graham\.copilot\session-state\e54ad378-e423-4833-b287-3a7dacca589c\images'
MAP = {
    1: 'image-b5fd2e486d9a3fd2', 2: 'image-e32375d13dbdc385', 3: 'image-9d73a6dece5d671f',
    4: 'image-dff81842e9fc340e', 5: 'image-a52d5605744d2dfd', 6: 'image-3b4067eeb302d42e',
    7: 'image-40f55ff15c53c9e7', 8: 'image-219d2e8ed6be1e3e', 9: 'image-6201abbb464646a8',
    10: 'image-6c168c0bcce0c7f6', 11: 'image-7be61c633a61f04f', 12: 'image-43e6214378b4f64d',
    13: 'image-180ae4ab810d522d', 14: 'image-ca88236c680a2b51',
}
out_dir = os.path.join(HERE, 'recreated')
# Where content is taller than 16:9, pin the window so titles/cue notes are not clipped (decorative frame lines may be).
TOP_OVERRIDE = {MAP[3]: 30, MAP[9]: 95}
CONTAIN = {MAP[10], MAP[11]}  # fit whole picture; side margins use the sampled paper colour
os.makedirs(out_dir, exist_ok=True)

def crop169(path, dest, size=(1920, 1080)):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    if os.path.basename(path).replace('.png', '') in CONTAIN:
        px0 = im.load()
        paper = tuple(sorted(px0[x, y][i] for x, y in [(3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4)])[1] for i in range(3))
        scale = size[1] / h
        fit = im.resize((round(w * scale), size[1]), Image.LANCZOS)
        canvas = Image.new('RGB', size, paper)
        canvas.paste(fit, ((size[0] - fit.width) // 2, 0))
        canvas.save(dest, 'PNG', optimize=True)
        print('contain', os.path.basename(path))
        return
    th = round(w * 9 / 16)
    # Centre the 16:9 window on the content (non-background rows), so titles/captions near the edges survive.
    bg = Image.new('RGB', (1, 1))
    px = im.load()
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    ref = tuple(sorted(c[i] for c in corners)[1] for i in range(3))
    rows = []
    for y in range(h):
        diff = sum(1 for x in range(8, w - 8, 6) if sum(abs(px[x, y][i] - ref[i]) for i in range(3)) > 60)
        if diff > 3:
            rows.append(y)
    if rows:
        lo, hi = rows[0], rows[-1]
        center = (lo + hi) / 2
        top = int(round(center - th / 2))
    else:
        top = (h - th) // 2
    top = max(0, min(top, h - th))
    override = TOP_OVERRIDE.get(os.path.basename(path).replace('.png', ''))
    if override is not None:
        top = max(0, min(override, h - th))
    cut_top, cut_bottom = top, h - (top + th)
    info = f'{os.path.basename(path)}: content rows {rows[0] if rows else None}-{rows[-1] if rows else None}, window {top}-{top + th} of {h}'
    print(info)
    im.crop((0, top, w, top + th)).resize(size, Image.LANCZOS).save(dest, 'PNG', optimize=True)

slides = json.load(open(os.path.join(HERE, 'slides.json'), encoding='utf-8'))
prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
blank = prs.slide_layouts[6]
md = ['# Governed Digital Workers: recreated deck (Markdown copy)', '',
      'Each slide is a full-bleed picture; the on-slide text and the speaker notes are reproduced below.', '']
for s in slides:
    n = s['n']
    src = os.path.join(IMG, MAP[n] + '.png')
    dest = os.path.join(out_dir, f'slide{n:02d}.png')
    crop169(src, dest)
    sl = prs.slides.add_slide(blank)
    sl.shapes.add_picture(dest, 0, 0, prs.slide_width, prs.slide_height)
    sl.notes_slide.notes_text_frame.text = s['notes']
    md += [f"## Slide {n}: {s['title']}", '', f"**On the slide:** {s['text']}", '', '**Speaker notes**', '', s['notes'], '']
pptx_path = os.path.join(HERE, 'Governed_Digital_Workers_Recreated.pptx')
prs.save(pptx_path)
open(os.path.join(HERE, 'Governed_Digital_Workers_Recreated.md'), 'w', encoding='utf-8').write('\n'.join(md))
print('saved', pptx_path, len(slides), 'slides; MB', round(os.path.getsize(pptx_path) / 1e6, 1))
