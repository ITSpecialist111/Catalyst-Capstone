"""Verify slide-order relationships, evidence scope, native Morph, and optional Office renders."""
import argparse
import io
import json
import posixpath
import re
import subprocess
import zipfile
from pathlib import Path
from urllib.parse import unquote

from lxml import etree as ET
from pptx import Presentation

from build import A, BASE, BASE_HASH, HERE, MD, OUT, P, R, SHOW, T, note, sha, tag

QA = HERE.parents[1] / ".local" / "cxo-deck-qa"


def verify():
    originals = {
        "Live-Visual": BASE_HASH,
        "Panel-Deck": "73d7eb31220107ec96d1b17deb164aa434eaeaeda52fd353fed061b8b9961246",
        "Demo-Backup": "81034883455b8175b9672a351ee90e94ed498767ba3317c5c82f46d36330b430",
        "Takeaway": "ea993325f455a5afc2e1ecbb29bda9d0d1bca75a5cc16af38f35d7913baaf494",
    }
    for kind, expected in originals.items():
        assert sha((HERE.parent / f"Catalyst-Capstone-{kind}.pptx").read_bytes()) == expected, f"{kind} differs from audit"
    md = MD.read_text(encoding="utf-8")
    raw = OUT.read_bytes()
    assert f"PPTX sha256={sha(raw)}" in md
    with zipfile.ZipFile(io.BytesIO(raw)) as archive, zipfile.ZipFile(BASE) as original:
        assert not archive.testzip()
        names = set(archive.namelist())
        assert len(names) == len(archive.namelist())
        xml = {p: ET.fromstring(archive.read(p)) for p in names if p.endswith((".xml", ".rels"))}
        rels = {}
        for path, part in xml.items():
            if not path.endswith(".rels"):
                continue
            src = "" if path == "_rels/.rels" else path.replace("/_rels/", "/")[:-5]
            targets = {}
            for rel in part:
                rid = rel.get("Id")
                assert rid not in targets and rel.get("TargetMode") != "External", (path, rid)
                target = unquote(rel.get("Target"))
                target = (target[1:] if target.startswith("/") else
                          posixpath.normpath(posixpath.join(posixpath.dirname(src), target)))
                assert target in names, (path, target)
                targets[rid] = (rel.get("Type").rsplit("/", 1)[-1], target)
            rels[src] = targets
        for path, part in xml.items():
            for el in part.iter():
                for k, rid in el.attrib.items():
                    if k.startswith("{" + R + "}") and rid:
                        assert rid in rels.get(path, {}), (path, rid)
        media = [n for n in names if n.startswith("ppt/media/")]
        assert set(media) == {n for n in original.namelist() if n.startswith("ppt/media/") and not n.endswith("/")}
        assert all(archive.read(n) == original.read(n) for n in media)
        pres = xml["ppt/presentation.xml"]
        order = [rels["ppt/presentation.xml"][s.get(tag(R, "id"))][1] for s in pres.xpath("//p:sldId", namespaces=T)]
        assert order == [f"ppt/slides/slide{b.part}.xml" for b in SHOW]
        hidden, morph, films = [], [], []
        seen_notes = set()
        for i, (path, beat) in enumerate(zip(order, SHOW), 1):
            root = xml[path]
            if root.get("show") == "0":
                hidden.append(i)
            if root.xpath("//*[local-name()='morph']"):
                assert len(root.xpath("//*[local-name()='Fallback']/p:transition/p:fade", namespaces=T)) == 1
                morph.append(i)
            movies = root.xpath("//a:videoFile", namespaces=T)
            films.extend([i] * len(movies))
            if movies:
                assert len(root.xpath("//p:timing//p:video", namespaces=T)) == len(movies)
            ids = root.xpath("//p:cNvPr/@id", namespaces=T)
            assert len(ids) == len(set(ids)) and set(root.xpath("//p:spTgt/@spid", namespaces=T)) <= set(ids)
            notes_path, = (v[1] for v in rels[path].values() if v[0] == "notesSlide")
            assert path in [v[1] for v in rels[notes_path].values() if v[0] == "slide"]
            seen_notes.add(notes_path)
            ps = xml[notes_path].xpath('//p:sp[p:nvSpPr/p:nvPr/p:ph[@type="body"]]/p:txBody/a:p', namespaces=T)
            notes = "\n".join("".join(p.xpath(".//a:t/text()", namespaces=T)) for p in ps)
            assert notes == note(beat, i) and beat.say in md and beat.cue in md, (i, "mismatched notes")
        assert len(seen_notes) == 20 and hidden == [18, 19] and morph == [2, 4, 6, 7, 10, 15]
        assert films == [1, 4, 7, 13, 17, 17] and len([n for n in media if n.endswith(".mp4")]) == 6
        for item in ("paper", "tab", "type", "title"):
            coords = []
            for path in order[13:15]:
                shape, = xml[path].xpath('//p:sp[p:nvSpPr/p:cNvPr[@name=$n]]', namespaces=T, n="!!decision-" + item)
                off = shape.find("p:spPr/a:xfrm/a:off", namespaces=T)
                coords.append((int(off.get("x")), int(off.get("y"))))
            assert coords[1][0] > coords[0][0] + 4 * 914400 and coords[0][1] == coords[1][1]
        assert xml[order[14]].xpath("//*[local-name()='morph']/@option") == ["byObject"]
        assert xml[order[14]].xpath("//*[local-name()='transition']/@*[local-name()='dur']") == ["1150"]
    assert len(Presentation(io.BytesIO(raw)).slides) == 20
    for link in re.findall(r"\[[^\]\n]*\]\(([^ )]+)\)", md + (HERE / "delivery-audit.md").read_text(encoding="utf-8")):
        if not link.startswith(("https://", "#")):
            assert (HERE / unquote(link.split("#")[0])).exists(), link
    day = json.loads((HERE.parent / "evidence" / "catalyst-live-host-a365-managed-identity-2026-11-24.json").read_text())
    assert [s["workers"]["completed"] for s in day["shifts"]] == [5, 2, 0, 0, 0]
    assert day["totals"] == {"workersDelivered": 7, "modelCalls": 15, "totalTokens": 36675, "pricedUsd": 0.0241, "engineModelCalls": 0}
    shift = json.loads((HERE.parent / "evidence" / "specialist-plane-smoke-2026-11-23-v3.json").read_text())
    assert (shift["measured"]["totalTokens"], shift["measured"]["modelCalls"]) == (23754, 10)
    assert all(v in md for v in ("23,754", "36,675", "5 / 2 / 0 / 0 / 0", "2.4¢", "7/7 signed-in steps were local"))
    assert all(v in md for v in ("Flux engine: 0 calls · Specialists: 15 calls", "REQUIRED, NOT YET PROVEN",
                                 "Must accept the owner’s decision once.", "90-day read-only pilot · 2 studies · 5 sites",
                                 "Who owns each gate?"))
    assert not re.search(r"azurewebsites\.net|azurecontainerapps\.io|(?:lorem ipsum)|(?:patent[- ]pending)", md, re.I)
    print(f"PASS: four originals unchanged; {len(names)} valid ZIP parts; all relationships local/resolved; 20 paired notes; "
          f"hidden {hidden}; Morph {morph} with Fade; six unchanged film files; four native card shapes move 4.65 inches. "
          "Shift/workday units, text, reviewer links and Markdown verified.")


def sheet(kind, count):
    from PIL import Image, ImageDraw, ImageFont
    out = QA / kind
    shots = sorted(out.glob("slide-*.png"))
    assert len(shots) == count
    def compose(numbers, cols, width, path):
        h = width * 9 // 16
        rows = (len(numbers) + cols - 1) // cols
        im = Image.new("RGB", ((width + 12) * cols + 12, (h + 36) * rows + 8), "#1E3035")
        draw = ImageDraw.Draw(im)
        font = ImageFont.truetype("segoeui.ttf", 15)
        for j, i in enumerate(numbers):
            with Image.open(shots[i - 1]) as pic:
                assert pic.size == (1600, 900)
                x, y = 12 + j % cols * (width + 12), 8 + j // cols * (h + 36)
                im.paste(pic.resize((width, h), Image.Resampling.LANCZOS), (x, y))
            label = f"{i:02}" + (f"  {SHOW[i - 1].title}" if kind == "fallback" and width > 400 else "")
            draw.text((x, y + h + 2), label, font=font, fill="white")
        im.save(path, quality=91)
        print(path)
    compose(range(1, count + 1), 4, 320, out / "contact-sheet.jpg")
    if kind == "fallback":
        compose((13, 14, 15, 16), 2, 640, out / "bridge-and-decision.jpg")
        compose((12, 15, 16, 20), 2, 640, out / "projection-fixes.jpg")


def movement():
    from PIL import Image, ImageDraw
    film = QA / "fallback" / "bridge-native.mp4"
    w, h = 400, 225
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(film), "-vf", f"scale={w}:{h}",
                                   "-an", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"])
    frames, positions = [], []
    for start in range(0, len(raw), w * h * 3):
        frame = Image.frombytes("RGB", (w, h), raw[start:start + w * h * 3])
        strip = frame.crop((0, 108, w, 109)).convert("L").tobytes()
        # A continuous, 145-pixel-wide bright card moves across a dark field; a pure dissolve cannot pass.
        bar = re.search(rb"[\xb4-\xff]{128,152}", strip)
        if bar:
            frames.append(frame)
            positions.append(bar.start())
    assert positions and min(positions) <= 35 and max(positions) >= 210, positions
    targets = (31, 78, 124, 170, 217)
    indices = [min(range(len(frames)), key=lambda j: abs(positions[j] - target)) for target in targets]
    assert indices == sorted(set(indices)) and all(abs(positions[j] - t) < 12 for j, t in zip(indices, targets)), positions
    im = Image.new("RGB", (w * 5, h + 25), "#1E3035")
    draw = ImageDraw.Draw(im)
    for i, j in enumerate(indices):
        im.paste(frames[j], (i * w, 0))
        draw.text((i * w + 6, h + 5), f"native frame | card left edge: {positions[j]} px", fill="white")
    path = film.with_name("bridge-motion-strip.jpg")
    im.save(path, quality=93)
    print(f"PASS: actual exported movement, not a dissolve. Card x at five frames: {[positions[j] for j in indices]}. {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--images", action="store_true", help="build QA contact sheets from the copy-only PowerPoint renders")
    parser.add_argument("--motion", action="store_true", help="verify the native PowerPoint video and extract representative frames (ffmpeg)")
    args = parser.parse_args()
    verify()
    if args.images:
        sheet("original", 17)
        sheet("fallback", 20)
    if args.motion:
        movement()
