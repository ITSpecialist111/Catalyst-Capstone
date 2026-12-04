"""Builds deck/Catalyst-Judge-Walkthrough.pptx and .md using Temenos_askTEO_PoC_Response.PPTX design DNA.

Reuses the unpacked slide masters, soft sky-cyan watercolour wash (Group 1), cover & thank-you layouts,
official Agent 365 diagram slide, Segoe Sans Display + italic Segoe Serif Display typography, soft-shadowed
white rounded cards, and stadium pills from `Temenos_askTEO_PoC_Response.PPTX`, populated with Graham Hosking's
Catalyst (Case Study 7) content and voice.
"""

from __future__ import annotations

import copy
import os
import re
import shutil
import subprocess
import sys
import tempfile
import xml.dom.minidom as md
import xml.etree.ElementTree as ET
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from judge_walkthrough_data import COVER, SLIDES

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKILL_DIR = r"c:\Users\graham\.copilot\skills\pptx\scripts"
TEMENOS_SRC = r"c:\Users\graham\Downloads\Temenos_askTEO_PoC_Response.PPTX"

OUT_PPTX = os.path.join(ROOT, "deck", "Catalyst-Judge-Walkthrough.pptx")
OUT_MD = os.path.join(ROOT, "deck", "Catalyst-Judge-Walkthrough.md")

IMAGE_ROOTS = {
    "judge": os.path.join(ROOT, "deck", "shots", "judge"),
    "demo": os.path.join(ROOT, "deck", "shots", "demo"),
    "mockup": os.path.join(ROOT, "mockup", "previews"),
    "arch": os.path.join(ROOT, "docs", "images"),
}

NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main"
NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"

ET.register_namespace("a", NS_A)
ET.register_namespace("r", NS_R)
ET.register_namespace("p", NS_P)


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def resolve_img(spec: str) -> str:
    prefix, name = spec.split("/", 1)
    p = os.path.join(IMAGE_ROOTS[prefix], name)
    if not os.path.exists(p):
        raise FileNotFoundError(f"Missing image: {p}")
    return p


class TemenosSlide:
    """Constructs one 12192000 x 6858000 EMU content slide on Temenos slideLayout1 + Group 1 wash."""

    def __init__(self, wash_group_xml: str, media_store: dict[str, str], media_dir: str) -> None:
        self.next_id = 30
        self.next_rid = 4  # rId1=layout, rId2=image1.png wash, rId3=notesSlide
        self.shapes: list[str] = [wash_group_xml]
        self.rels: list[tuple[str, str, str]] = [
            ("rId1", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout", "../slideLayouts/slideLayout1.xml"),
            ("rId2", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image", "../media/image1.png"),
        ]
        self.media_store = media_store
        self.media_dir = media_dir
        self._local_rels: dict[str, str] = {}

    def embed_image(self, disk_path: str) -> tuple[str, int, int]:
        abs_p = os.path.abspath(disk_path)
        if abs_p not in self.media_store:
            ext = os.path.splitext(abs_p)[1].lower()
            fname = f"cat_media_{len(self.media_store) + 1:02d}{ext}"
            shutil.copy2(abs_p, os.path.join(self.media_dir, fname))
            self.media_store[abs_p] = f"../media/{fname}"
        rel_target = self.media_store[abs_p]
        if rel_target not in self._local_rels:
            rid = f"rId{self.next_rid}"
            self.next_rid += 1
            self.rels.append((rid, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image", rel_target))
            self._local_rels[rel_target] = rid
        with Image.open(abs_p) as im:
            w, h = im.size
        return self._local_rels[rel_target], w, h

    def title_block(self, title: str, subtitle: str) -> None:
        tsz = 3000 if len(title) > 38 else 3600
        self.textbox(612648, 274320, 10972800, 731520, [(title, tsz, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0)
        self.textbox(612648, 1005000, 10972800, 457200, [(subtitle, 1950, "1A1A1A", "Segoe Serif Display", False, True, 0)], spc_aft=0)

    def footnote(self, text: str) -> None:
        self.textbox(612648, 6446520, 10972800, 274320, [(text, 900, "5E5E5E", "Segoe Sans Display", False, False, 0)], spc_aft=0)

    def card(self, x: int, y: int, w: int, h: int, *, adj: int = 4000, shadow: bool = True, fill: str = "FFFFFF", border: str | None = "D9D9D9") -> None:
        sid = self.next_id
        self.next_id += 1
        ln_xml = f'<a:ln w="9525"><a:solidFill><a:srgbClr val="{border}"/></a:solidFill></a:ln>' if border else "<a:ln><a:noFill/></a:ln>"
        shdw_xml = (
            '<a:effectLst><a:outerShdw blurRad="76200" dist="25400" dir="5400000" algn="t" rotWithShape="0">'
            '<a:srgbClr val="000000"><a:alpha val="12000"/></a:srgbClr></a:outerShdw></a:effectLst>'
            if shadow else "<a:effectLst/>"
        )
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Card {sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            f'<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val {adj}"/></a:avLst></a:prstGeom>'
            f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill>{ln_xml}{shdw_xml}</p:spPr>'
            f'<p:txBody><a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p/></p:txBody></p:sp>'
        )

    def top_accent(self, x: int, y: int, w: int, color: str) -> None:
        sid = self.next_id
        self.next_id += 1
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Accent {sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="64008"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            f'<a:solidFill><a:srgbClr val="{color}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr>'
            f'<p:txBody><a:bodyPr rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p/></p:txBody></p:sp>'
        )

    def pill(self, x: int, y: int, w: int, h: int, label: str, fill: str, sz: int = 950) -> None:
        sid = self.next_id
        self.next_id += 1
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Pill {sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            f'<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 50000"/></a:avLst></a:prstGeom>'
            f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill><a:ln><a:noFill/></a:ln><a:effectLst/></p:spPr>'
            f'<p:txBody><a:bodyPr rtlCol="0" anchor="ctr" lIns="45720" rIns="45720" tIns="0" bIns="0" wrap="square"/><a:lstStyle/>'
            f'<a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="en-GB" sz="{sz}" b="1" spc="140">'
            f'<a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill>'
            f'<a:latin typeface="Segoe Sans Display Semibold"/><a:cs typeface="Segoe Sans Display Semibold"/></a:rPr>'
            f'<a:t>{esc(label)}</a:t></a:r></a:p></p:txBody></p:sp>'
        )

    def hline(self, x: int, y: int, w: int, color: str = "D9D9D9") -> None:
        sid = self.next_id
        self.next_id += 1
        self.shapes.append(
            f'<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="{sid}" name="Divider {sid}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="0"/></a:xfrm>'
            f'<a:prstGeom prst="line"><a:avLst/></a:prstGeom>'
            f'<a:ln w="9525"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill></a:ln></p:spPr></p:cxnSp>'
        )

    def textbox(
        self,
        x: int,
        y: int,
        w: int,
        h: int,
        paras: list[tuple[str, int, str, str, bool, bool, int]],
        *,
        anchor: str = "t",
        algn: str = "l",
        spc_aft: int = 300,
        ln_pct: int = 108000,
    ) -> None:
        sid = self.next_id
        self.next_id += 1
        p_xml = ""
        for txt, sz, col, font, is_b, is_i, spc in paras:
            b_attr = ' b="1"' if is_b else ' b="0"'
            i_attr = ' i="1"' if is_i else ' i="0"'
            spc_attr = f' spc="{spc}"' if spc else ""
            p_xml += (
                f'<a:p><a:pPr algn="{algn}"><a:lnSpc><a:spcPct val="{ln_pct}"/></a:lnSpc>'
                f'<a:spcAft><a:spcPts val="{spc_aft}"/></a:spcAft><a:buNone/></a:pPr>'
                f'<a:r><a:rPr lang="en-GB" sz="{sz}"{b_attr}{i_attr}{spc_attr} dirty="0">'
                f'<a:solidFill><a:srgbClr val="{col}"/></a:solidFill>'
                f'<a:latin typeface="{esc(font)}"/><a:cs typeface="{esc(font)}"/></a:rPr>'
                f'<a:t>{esc(txt)}</a:t></a:r></a:p>'
            )
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="TextBox {sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{w}" cy="{h}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>'
            f'<p:txBody><a:bodyPr wrap="square" lIns="0" rIns="0" tIns="0" bIns="0" anchor="{anchor}"/>'
            f'<a:lstStyle/>{p_xml}</p:txBody></p:sp>'
        )

    def framed_image(self, x: int, y: int, w: int, h: int, disk_path: str, *, pad: int = 36576, mat_dark: bool = False) -> None:
        """Fits the image inside (x, y, w, h) preserving exact aspect ratio and hugs the white rounded card tightly to the image."""
        ix, iy, iw, ih = x + pad, y + pad, w - 2 * pad, h - 2 * pad
        rid, pw, ph = self.embed_image(disk_path)
        img_ratio = pw / ph
        box_ratio = iw / ih
        if img_ratio > box_ratio:
            fw = iw
            fh = int(round(iw / img_ratio))
            fx = ix
            fy = iy + (ih - fh) // 2
        else:
            fh = ih
            fw = int(round(ih * img_ratio))
            fy = iy
            fx = ix + (iw - fw) // 2
        # Hug the soft-shadowed white card tightly around the fitted image (zero letterbox/pillarbox bars, matching Temenos Slide 15/20)
        self.card(fx - pad, fy - pad, fw + 2 * pad, fh + 2 * pad, adj=2000, shadow=True, fill="FFFFFF", border="D9D9D9")
        sid = self.next_id
        self.next_id += 1
        descr = os.path.basename(disk_path)
        self.shapes.append(
            f'<p:pic><p:nvPicPr><p:cNvPr id="{sid}" name="Picture {sid}" descr="{esc(descr)}"/>'
            f'<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
            f'<p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>'
            f'<p:spPr><a:xfrm><a:off x="{fx}" y="{fy}"/><a:ext cx="{fw}" cy="{fh}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'
        )

    def to_xml(self) -> str:
        body = "".join(self.shapes)
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<p:sld xmlns:a="{NS_A}" xmlns:r="{NS_R}" xmlns:p="{NS_P}">'
            '<p:cSld><p:spTree>'
            '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
            '<p:grpSpPr/>'
            f"{body}"
            '</p:spTree></p:cSld>'
            '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
            '</p:sld>'
        )

    def to_rels_xml(self, notes_target: str) -> str:
        all_rels = list(self.rels) + [
            ("rId3", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide", notes_target)
        ]
        items = "".join(f'<Relationship Id="{r}" Type="{t}" Target="{esc(tg)}"/>' for r, t, tg in all_rels)
        return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{items}</Relationships>'


def make_notes_xml(notes_text: str, slide_filename: str) -> tuple[str, str]:
    n_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<p:notes xmlns:a="{NS_A}" xmlns:p="{NS_P}" xmlns:r="{NS_R}">'
        '<p:cSld><p:spTree>'
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" y="0"/></a:xfrm></p:grpSpPr>'.replace('y="0"/></a:xfrm>', 'cy="0"/></a:xfrm>')
        + '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg" idx="2"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>'
        + f'<p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes Placeholder 2"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="3" sz="quarter"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB"/><a:t>{esc(notes_text)}</a:t></a:r></a:p></p:txBody></p:sp>'
        + '<p:sp><p:nvSpPr><p:cNvPr id="4" name="Slide Number Placeholder 3"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldNum" idx="5" sz="quarter"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>'
        + '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>'
    )
    n_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster" Target="../notesMasters/notesMaster1.xml"/>'
        f'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/{slide_filename}"/>'
        '</Relationships>'
    )
    return n_xml, n_rels


def render_content_slide(spec: dict, wash_xml: str, media_store: dict[str, str], media_dir: str) -> TemenosSlide:
    s = TemenosSlide(wash_xml, media_store, media_dir)
    kind = spec["kind"]
    s.title_block(spec["title"], spec["subtitle"])

    if kind == "three_col":
        xs = [612648, 4361688, 8110727]
        w, y, h = 3566160, 1783080, 4343400
        for idx, (head, col, paras) in enumerate(spec["cols"]):
            cx = xs[idx]
            s.card(cx, y, w, h, adj=4000, shadow=True)
            s.top_accent(cx, y, w, col)
            s.textbox(cx + 274320, y + 274320, w - 548640, 274320, [(head, 1050, col, "Segoe Sans Display Semibold", True, False, 140)], spc_aft=0)
            s.textbox(
                cx + 274320, y + 685800, w - 502920, h - 868680,
                [(p, 1380, "1A1A1A", "Segoe Sans Display", False, False, 0) for p in paras],
                spc_aft=420, ln_pct=112000,
            )

    elif kind == "kpis_and_rows":
        kx = [612648, 3429000, 6245352, 9061704]
        kw, ky, kh = 2651760, 1691640, 1417320
        for idx, (num, lbl) in enumerate(spec["kpis"]):
            cx = kx[idx]
            s.card(cx, ky, kw, kh, adj=4000, shadow=True)
            s.textbox(cx + 228600, ky + 91440, kw - 365760, 822960, [(num, 4400, "0F6CBD", "Segoe Sans Display", False, False, 0)], spc_aft=0)
            lines = lbl.split("\n")
            s.textbox(cx + 228600, ky + 880000, kw - 365760, 480000, [(ln, 1120, "5E5E5E", "Segoe Sans Display", False, False, 0) for ln in lines], spc_aft=60, ln_pct=105000)

        rys = [3337560, 4315968, 5294376]
        for idx, (plbl, pcol, rtxt) in enumerate(spec["rows"]):
            ry = rys[idx]
            s.card(612648, ry, 10972800, 868680, adj=4000, shadow=False)
            s.pill(822960, ry + 274320, 1508760, 310896, plbl, pcol, sz=950)
            s.textbox(2560320, ry + 91440, 8823960, 685800, [(rtxt, 1220, "1A1A1A", "Segoe Sans Display", False, False, 0)], anchor="ctr", spc_aft=0)

    elif kind == "single_shot":
        s.framed_image(603503, 1667922, 8074152, 4573714, resolve_img(spec["img"]), mat_dark=True)
        nx, nw = 9006840, 2697480
        nys = [1740000, 3120000, 4500000]
        for idx, (nhead, nbody) in enumerate(spec["notes_col"]):
            ny = nys[idx]
            s.textbox(nx, ny, nw, 200000, [(nhead, 950, "0F6CBD", "Segoe Sans Display Semibold", True, False, 140)], spc_aft=0)
            s.textbox(nx, ny + 235000, nw, 1020000, [(nbody, 1200, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=110000)
            if idx < 2:
                s.hline(nx, ny + 1300000, nw)
        plbl, pcol = spec["pill"]
        s.pill(nx, 5910000, nw, 310896, plbl, pcol, sz=920)

    elif kind == "dual_shot":
        cols = [(612648, spec["left"]), (6245352, spec["right"])]
        fw, fy, fh = 5340096, 1620000, 3440000
        for cx, side in cols:
            s.framed_image(cx, fy, fw, fh, resolve_img(side["img"]), mat_dark=True)
            plbl, pcol = side["pill"]
            pw = max(1750000, min(3400000, len(plbl) * 105000 + 320000))
            s.pill(cx, 5195000, pw, 285000, plbl, pcol, sz=920)
            s.textbox(cx, 5575000, fw, 780000, [(side["text"], 1200, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=110000)

    elif kind == "quad_shot":
        coords = [(612648, 1580000), (6245352, 1580000), (612648, 4020000), (6245352, 4020000)]
        cw, ch = 5340096, 2290000
        for idx, (qhead, qimg, qcap) in enumerate(spec["quads"]):
            cx, cy = coords[idx]
            s.card(cx, cy, cw, ch, adj=3000, shadow=True)
            # Left 16:9 image (~3.45" wide x 1.94" tall) + Right title & description (zero pillarbox waste)
            s.framed_image(cx + 120000, cy + 160000, 3180000, 1970000, resolve_img(qimg), pad=18288)
            short_head = qhead.split("|")[0].strip()
            route_sub = qhead.split("|")[1].strip() if "|" in qhead else ""
            s.textbox(cx + 3410000, cy + 185000, 1790000, 220000, [(short_head, 1050, "0F6CBD", "Segoe Sans Display Semibold", True, False, 120)], spc_aft=0)
            if route_sub:
                s.textbox(cx + 3410000, cy + 410000, 1790000, 200000, [(route_sub, 850, "5E5E5E", "Segoe Sans Display", False, False, 0)], spc_aft=0)
            s.textbox(cx + 3410000, cy + 660000, 1790000, 1480000, [(qcap, 1040, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=108000)

    elif kind == "full_arch":
        s.framed_image(612648, 1540000, 10972800, 4780000, resolve_img("arch/catalyst-reference-architecture.png"), pad=36576, mat_dark=False)

    elif kind == "exec_table":
        kx = [612648, 3401568, 6190488, 8979407]
        for idx, (cv, cl) in enumerate(spec["chips"]):
            cx = kx[idx]
            s.card(cx, 1560000, 2606040, 620000, adj=4000, shadow=False)
            s.textbox(cx + 182880, 1605000, 2240000, 290000, [(cv, 1550, "0F6CBD", "Segoe Sans Display Semibold", True, False, 0)], spc_aft=0)
            s.textbox(cx + 182880, 1905000, 2240000, 240000, [(cl, 1020, "5E5E5E", "Segoe Sans Display", False, False, 0)], spc_aft=0)

        col_x = [612648, 3420000, 4440000, 5600000, 7280000]
        col_w = [2740000, 950000, 1090000, 1610000, 4305448]
        for cidx, htxt in enumerate(spec["headers"]):
            s.card(col_x[cidx], 2300000, col_w[cidx], 400000, adj=3000, shadow=False, fill="0F6CBD", border=None)
            s.textbox(col_x[cidx] + 91440, 2320000, col_w[cidx] - 182880, 360000, [(htxt, 1020, "FFFFFF", "Segoe Sans Display Semibold", True, False, 0)], anchor="ctr", spc_aft=0)

        for ridx, row in enumerate(spec["rows"]):
            ry = 2765000 + ridx * 475000
            s.card(612648, ry, 10972800, 430000, adj=3000, shadow=False)
            for cidx, val in enumerate(row):
                col = "0F6CBD" if cidx == 0 else ("107C10" if cidx == 3 else "1A1A1A")
                fnt = "Segoe Sans Display Semibold" if cidx in (0, 3) else "Segoe Sans Display"
                s.textbox(col_x[cidx] + 91440, ry + 35000, col_w[cidx] - 182880, 360000, [(val, 1060, col, fnt, cidx in (0, 3), False, 0)], anchor="ctr", spc_aft=0)

        bx = [612648, 6190488]
        for bidx, (bh, bcol, bb) in enumerate(spec["bottom_cards"]):
            s.card(bx[bidx], 5220000, 5394960, 1080000, adj=4000, shadow=False)
            s.textbox(bx[bidx] + 210000, 5310000, 4970000, 220000, [(bh, 950, bcol, "Segoe Sans Display Semibold", True, False, 130)], spc_aft=0)
            s.textbox(bx[bidx] + 210000, 5560000, 4970000, 680000, [(bb, 1100, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=108000)

    elif kind == "value_model":
        # Left top card: formula
        s.card(612648, 1650000, 5600000, 2050000, adj=4000, shadow=True)
        s.textbox(840000, 1820000, 5140000, 240000, [(spec["formula_head"], 1000, "0F6CBD", "Segoe Sans Display Semibold", True, False, 140)], spc_aft=0)
        s.textbox(840000, 2120000, 5140000, 660000, [(spec["formula"], 1600, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0)
        s.textbox(840000, 2860000, 5140000, 720000, [(spec["formula_sub"], 1180, "5E5E5E", "Segoe Sans Display", False, False, 0)], spc_aft=0)

        # Left bottom card: sponsor thresholds
        s.card(612648, 3880000, 5600000, 2360000, adj=4000, shadow=True)
        s.textbox(840000, 4050000, 5140000, 240000, [(spec["inputs_head"], 1000, "107C10", "Segoe Sans Display Semibold", True, False, 130)], spc_aft=0)
        s.textbox(
            840000, 4350000, 5140000, 1800000,
            [(it, 1200, "1A1A1A", "Segoe Sans Display", False, False, 0) for it in spec["inputs"]],
            spc_aft=220, ln_pct=106000,
        )

        # Right tall card: measured observations
        s.card(6440000, 1650000, 5145448, 4590000, adj=4000, shadow=True)
        s.textbox(6680000, 1820000, 4660000, 240000, [(spec["obs_head"], 1000, "C4400F", "Segoe Sans Display Semibold", True, False, 140)], spc_aft=0)
        for oidx, (obig, odesc) in enumerate(spec["obs"]):
            oy = 2160000 + oidx * 1320000
            s.textbox(6680000, oy, 4660000, 480000, [(obig, 2500, "0F6CBD", "Segoe Sans Display", False, False, 0)], spc_aft=0)
            s.textbox(6680000, oy + 520000, 4660000, 680000, [(odesc, 1180, "5E5E5E", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=108000)

    elif kind == "test_grid":
        xs = [612648, 4361688, 8110727]
        ys = [1650000, 2400000, 3150000, 3900000]
        cw, ch = 3566160, 630000
        for idx, (code, label, status, scol) in enumerate(spec["cards"]):
            cx = xs[idx % 3]
            cy = ys[idx // 3]
            s.card(cx, cy, cw, ch, adj=4000, shadow=False)
            s.textbox(cx + 125000, cy + 91440, 460000, 447000, [(code, 1320, "0F6CBD", "Segoe Sans Display Semibold", True, False, 0)], anchor="ctr", spc_aft=0)
            s.textbox(cx + 595000, cy + 91440, 1820000, 447000, [(label, 1020, "1A1A1A", "Segoe Sans Display", False, False, 0)], anchor="ctr", spc_aft=0)
            s.pill(cx + 2560000, cy + 178000, 880000, 274320, status, scol, sz=880)

        s.textbox(612648, 4710000, 10972800, 240000, [(spec["notes_head"], 980, "0F6CBD", "Segoe Sans Display Semibold", True, False, 140)], spc_aft=0)
        ncoords = [(612648, 5000000), (6190488, 5000000), (612648, 5690000), (6190488, 5690000)]
        for nidx, ntxt in enumerate(spec["notes_grid"]):
            nx, ny = ncoords[nidx]
            s.textbox(nx, ny, 5394960, 640000, [(ntxt, 1050, "1A1A1A", "Segoe Sans Display", False, False, 0)], spc_aft=0, ln_pct=106000)

    elif kind == "six_rows":
        for idx, (rhead, rbody) in enumerate(spec["rows"]):
            ry = 1650000 + idx * 770000
            s.card(612648, ry, 10972800, 685800, adj=4000, shadow=False)
            s.textbox(822960, ry + 45720, 2850000, 594360, [(rhead, 1220, "0F6CBD", "Segoe Sans Display Semibold", True, False, 0)], anchor="ctr", spc_aft=0)
            s.textbox(3780000, ry + 45720, 7640000, 594360, [(rbody, 1120, "1A1A1A", "Segoe Sans Display", False, False, 0)], anchor="ctr", spc_aft=0, ln_pct=106000)

    if "footnote" in spec:
        s.footnote(spec["footnote"])
    return s


def patch_cover_slide(slide4_xml: str) -> str:
    slide4_xml = slide4_xml.replace('cx="3657600" cy="138499"', 'cx="7200000" cy="220000"')
    slide4_xml = slide4_xml.replace("askTEO on Microsoft Copilot", esc(COVER["title"]))
    slide4_xml = slide4_xml.replace("A proof of concept for Temenos", esc(COVER["subtitle"]))
    slide4_xml = slide4_xml.replace("December 2026  |  Response to the askTEO workshop", esc(COVER["footer"]))
    return slide4_xml


def patch_agent365_slide(slide48_xml: str, spec: dict) -> str:
    slide48_xml = slide48_xml.replace("The observability platform for AI", esc(spec["subtitle"]))
    replacements = [
        ("Manage your end-to-end AI estate", spec["cards"][0][1]),
        ("from one platform", ""),
        ("Operate with clear ownership,", spec["cards"][1][1]),
        ("permissions and accountability", ""),
        ("Understand agent risk, enforce controls", spec["cards"][2][1]),
        ("and keep agents protected", ""),
        ("Optimize AI spend and turn", spec["cards"][3][1]),
        ("investment into business value", ""),
    ]
    for old, new in replacements:
        slide48_xml = slide48_xml.replace(old, esc(new))
    # Strip vertical-tab linebreaks left before emptied second lines
    slide48_xml = slide48_xml.replace("&#11;<", "<").replace("\x0b", "")
    slide48_xml = re.sub(
        r'(<p:pic><p:nvPicPr><p:cNvPr\b(?![^>]*\bdescr=)[^>]*)(/?>)',
        r'\1 descr="Agent 365 illustration"\2',
        slide48_xml,
    )
    return slide48_xml


def patch_thankyou_slide(slide73_xml: str, spec: dict) -> str:
    return slide73_xml


def smart_heading(s: str) -> str:
    keep = {"BE-01", "DE-01", "NL-01", "ES-01", "PL-01", "CTIS", "CTMS", "EDC", "MCP", "AI", "EU", "Q3", "RFI", "SLA"}
    words = s.split()
    out = []
    for w in words:
        clean = w.strip(":,()")
        if clean.upper() in keep or re.match(r"^[A-Z]{2}-\d{2}$", clean.upper()):
            out.append(w.upper())
        else:
            out.append(w.capitalize())
    return " ".join(out)


def write_markdown_companion() -> None:
    sections = [
        "# Catalyst on Microsoft Azure: Study-District & Mission Control Walkthrough",
        "",
        "Markdown companion to [`Catalyst-Judge-Walkthrough.pptx`](Catalyst-Judge-Walkthrough.pptx). "
        "I built this walkthrough so panel judges can inspect the Belgian study district, every core Mission Control screen, "
        "the Azure Reference Architecture and the verification record offline without signing into my demonstration tenant.",
        "",
        "Every person, study and clinical site belongs to fictional Zennevalle Pharma NV. "
        "Case improvements are targets to test in a pilot, not achieved clinical results. "
        "Worker tokens, model calls and compute seconds are measured. "
        "Dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.",
        "",
        f"## Slide 01: {COVER['title']}",
        "",
        f"*{COVER['subtitle']}*",
        "",
        COVER["notes"],
        "",
    ]

    for idx, sp in enumerate(SLIDES, start=2):
        kind = sp["kind"]
        title = sp.get("title", "Agent 365")
        sub = sp.get("subtitle", "")
        sections.append(f"## Slide {idx:02d}: {title}")
        sections.append("")
        if sub:
            sections.append(f"*{sub}*")
            sections.append("")

        if kind == "three_col":
            for head, _, paras in sp["cols"]:
                sections.append(f"**{smart_heading(head)}:** " + " ".join(paras))
                sections.append("")
        elif kind == "kpis_and_rows":
            sections.append(
                "Key build counts: "
                + ", ".join(f"**{k}** {lbl.replace(chr(10), ' ')}" for k, lbl in sp["kpis"])
                + "."
            )
            sections.append("")
            for plbl, _, rtxt in sp["rows"]:
                sections.append(f"**{smart_heading(plbl)}:** {rtxt}")
                sections.append("")
        elif kind == "single_shot":
            for nhead, nbody in sp["notes_col"]:
                sections.append(f"**{smart_heading(nhead)}:** {nbody}")
                sections.append("")
        elif kind == "dual_shot":
            sections.append(f"**{sp['left']['pill'][0]}:** {sp['left']['text']}")
            sections.append("")
            sections.append(f"**{sp['right']['pill'][0]}:** {sp['right']['text']}")
            sections.append("")
        elif kind == "agent365":
            for chead, cbody in sp["cards"]:
                sections.append(f"**{chead}:** {cbody}.")
                sections.append("")
        elif kind == "quad_shot":
            for qhead, _, qcap in sp["quads"]:
                sections.append(f"**{qhead}:** {qcap}")
                sections.append("")
        elif kind == "full_arch":
            sections.append(sp["footnote"])
            sections.append("")
        elif kind == "exec_table":
            sections.append("| " + " | ".join(sp["headers"]) + " |")
            sections.append("|" + "|".join(["---"] * len(sp["headers"])) + "|")
            for r in sp["rows"]:
                sections.append("| " + " | ".join(r) + " |")
            sections.append("")
            for bh, _, bb in sp["bottom_cards"]:
                sections.append(f"**{smart_heading(bh)}:** {bb}")
                sections.append("")
        elif kind == "value_model":
            sections.append(f"**Formula:** `{sp['formula']}` ({sp['formula_sub']})")
            sections.append("")
            sections.append(f"**{smart_heading(sp['inputs_head'])}:** " + "; ".join(sp["inputs"]) + ".")
            sections.append("")
            for obig, odesc in sp["obs"]:
                sections.append(f"**{obig}:** {odesc}.")
                sections.append("")
        elif kind == "test_grid":
            sections.append("| Check | Scope | Verdict |")
            sections.append("|---|---|---|")
            for ccode, clbl, cst, _ in sp["cards"]:
                sections.append(f"| **{ccode}** | {clbl} | `{cst}` |")
            sections.append("")
            for ntxt in sp["notes_grid"]:
                sections.append(ntxt)
                sections.append("")
        elif kind == "six_rows":
            for rhead, rbody in sp["rows"]:
                sections.append(f"**{rhead}.** {rbody}")
                sections.append("")

        if sp.get("notes"):
            sections.append(sp["notes"])
            sections.append("")

    with open(OUT_MD, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(sections).rstrip() + "\n")


def build() -> None:
    tmp_root = tempfile.mkdtemp(prefix="cat-temenos-wt-")
    try:
        tmp_orig = os.path.join(tmp_root, "orig.pptx")
        unpacked = os.path.join(tmp_root, "unpacked")
        shutil.copy2(TEMENOS_SRC, tmp_orig)
        subprocess.check_call(["python", os.path.join(SKILL_DIR, "office", "unpack.py"), tmp_orig, unpacked])

        slides_dir = os.path.join(unpacked, "ppt", "slides")
        srels_dir = os.path.join(slides_dir, "_rels")
        notes_dir = os.path.join(unpacked, "ppt", "notesSlides")
        nrels_dir = os.path.join(notes_dir, "_rels")
        media_dir = os.path.join(unpacked, "ppt", "media")

        # Extract Group 1 wash XML from slide84.xml + preserve template slides 4, 48, 73
        s84_txt = open(os.path.join(slides_dir, "slide84.xml"), encoding="utf-8").read()
        m_grp = re.search(r"(<p:grpSp>.*</p:grpSp>)\s*<p:sp>", s84_txt, flags=re.S)
        assert m_grp, "Could not locate Group 1 wash in slide84.xml"
        wash_xml = m_grp.group(1)

        tpl_cover_xml = open(os.path.join(slides_dir, "slide4.xml"), encoding="utf-8").read()
        tpl_cover_rels = open(os.path.join(srels_dir, "slide4.xml.rels"), encoding="utf-8").read()
        tpl_a365_xml = open(os.path.join(slides_dir, "slide48.xml"), encoding="utf-8").read()
        tpl_a365_rels = open(os.path.join(srels_dir, "slide48.xml.rels"), encoding="utf-8").read()
        tpl_ty_xml = open(os.path.join(slides_dir, "slide73.xml"), encoding="utf-8").read()
        tpl_ty_rels = open(os.path.join(srels_dir, "slide73.xml.rels"), encoding="utf-8").read()

        # Clear all old slides & notesSlides
        for d in (slides_dir, srels_dir, notes_dir, nrels_dir):
            if os.path.exists(d):
                for fn in os.listdir(d):
                    fp = os.path.join(d, fn)
                    if os.path.isfile(fp):
                        os.remove(fp)
            else:
                os.makedirs(d, exist_ok=True)

        media_store: dict[str, str] = {}
        total_slides = 1 + len(SLIDES)  # 30 slides

        # Write Slide 1 (Cover)
        c_xml = patch_cover_slide(tpl_cover_xml)
        c_rels = re.sub(r"notesSlide\d+\.xml", "notesSlide1.xml", tpl_cover_rels)
        open(os.path.join(slides_dir, "slide1.xml"), "w", encoding="utf-8").write(c_xml)
        open(os.path.join(srels_dir, "slide1.xml.rels"), "w", encoding="utf-8").write(c_rels)
        n_xml, n_rels = make_notes_xml(COVER["notes"], "slide1.xml")
        open(os.path.join(notes_dir, "notesSlide1.xml"), "w", encoding="utf-8").write(n_xml)
        open(os.path.join(nrels_dir, "notesSlide1.xml.rels"), "w", encoding="utf-8").write(n_rels)

        # Write Slides 2..30
        for s_idx, spec in enumerate(SLIDES, start=2):
            sname = f"slide{s_idx}.xml"
            nname = f"notesSlide{s_idx}.xml"
            if spec["kind"] == "agent365":
                sx = patch_agent365_slide(tpl_a365_xml, spec)
                sr = re.sub(r"notesSlide\d+\.xml", nname, tpl_a365_rels)
                if "notesSlide" not in sr:
                    sr = sr.replace("</Relationships>", f'<Relationship Id="rId99" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/{nname}"/></Relationships>')
            elif spec["kind"] == "thank_you":
                sx = patch_thankyou_slide(tpl_ty_xml, spec)
                sr = re.sub(r"notesSlide\d+\.xml", nname, tpl_ty_rels)
            else:
                ts = render_content_slide(spec, wash_xml, media_store, media_dir)
                sx = ts.to_xml()
                sr = ts.to_rels_xml(f"../notesSlides/{nname}")

            open(os.path.join(slides_dir, sname), "w", encoding="utf-8").write(sx)
            open(os.path.join(srels_dir, f"{sname}.rels"), "w", encoding="utf-8").write(sr)
            nx, nr = make_notes_xml(spec.get("notes", ""), sname)
            open(os.path.join(notes_dir, nname), "w", encoding="utf-8").write(nx)
            open(os.path.join(nrels_dir, f"{nname}.rels"), "w", encoding="utf-8").write(nr)

        # Rebuild presentation.xml and presentation.xml.rels slide entries cleanly
        pres_rels_path = os.path.join(unpacked, "ppt", "_rels", "presentation.xml.rels")
        pr_doc = md.parse(pres_rels_path)
        rels_root = pr_doc.documentElement
        used_rids: set[int] = set()
        for rel in list(rels_root.getElementsByTagName("Relationship")):
            t = rel.getAttribute("Type")
            if t.endswith("/slide"):
                rels_root.removeChild(rel)
            else:
                m = re.match(r"rId(\d+)$", rel.getAttribute("Id"))
                if m:
                    used_rids.add(int(m.group(1)))

        next_prid = (max(used_rids) if used_rids else 10) + 1
        slide_rids: list[str] = []
        for s_idx in range(1, total_slides + 1):
            rid = f"rId{next_prid}"
            next_prid += 1
            slide_rids.append(rid)
            el = pr_doc.createElement("Relationship")
            el.setAttribute("Id", rid)
            el.setAttribute("Type", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide")
            el.setAttribute("Target", f"slides/slide{s_idx}.xml")
            rels_root.appendChild(el)
        open(pres_rels_path, "w", encoding="utf-8").write(pr_doc.toxml())

        pres_path = os.path.join(unpacked, "ppt", "presentation.xml")
        pres_txt = open(pres_path, encoding="utf-8").read()
        sld_entries = "\n".join(f'    <p:sldId id="{255 + i}" r:id="{slide_rids[i - 1]}"/>' for i in range(1, total_slides + 1))
        pres_txt = re.sub(r"<p:sldIdLst>.*?</p:sldIdLst>", f"<p:sldIdLst>\n{sld_entries}\n  </p:sldIdLst>", pres_txt, flags=re.S)
        # Remove sectionLst from Temenos so PowerPoint doesn't show askTEO section names!
        pres_txt = re.sub(r"<p:extLst>.*?</p:extLst>", "", pres_txt, flags=re.S)
        open(pres_path, "w", encoding="utf-8").write(pres_txt)

        # Update Content_Types.xml for slides & notesSlides, then run clean.py to strip unused Temenos media (incl. media3.mp4!)
        ct_path = os.path.join(unpacked, "[Content_Types].xml")
        ct_doc = md.parse(ct_path)
        ct_root = ct_doc.documentElement
        for ov in list(ct_root.getElementsByTagName("Override")):
            pn = ov.getAttribute("PartName")
            if pn.startswith("/ppt/slides/slide") or pn.startswith("/ppt/notesSlides/notesSlide"):
                ct_root.removeChild(ov)
        for s_idx in range(1, total_slides + 1):
            ov_s = ct_doc.createElement("Override")
            ov_s.setAttribute("PartName", f"/ppt/slides/slide{s_idx}.xml")
            ov_s.setAttribute("ContentType", "application/vnd.openxmlformats-officedocument.presentationml.slide+xml")
            ct_root.appendChild(ov_s)
            ov_n = ct_doc.createElement("Override")
            ov_n.setAttribute("PartName", f"/ppt/notesSlides/notesSlide{s_idx}.xml")
            ov_n.setAttribute("ContentType", "application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml")
            ct_root.appendChild(ov_n)
        open(ct_path, "w", encoding="utf-8").write(ct_doc.toxml())

        subprocess.check_call(["python", os.path.join(SKILL_DIR, "clean.py"), unpacked])

        # Clean any dangling Override entries after clean.py
        ct_doc = md.parse(ct_path)
        for ov in list(ct_doc.getElementsByTagName("Override")):
            part = ov.getAttribute("PartName").lstrip("/")
            if not os.path.exists(os.path.join(unpacked, *part.split("/"))):
                ov.parentNode.removeChild(ov)
        # Ensure .jpg/.jpeg/.png/.svg Default extensions exist
        existing_exts = {d.getAttribute("Extension").lower() for d in ct_doc.getElementsByTagName("Default")}
        for ext_name, mime in [("png", "image/png"), ("jpeg", "image/jpeg"), ("jpg", "image/jpeg"), ("svg", "image/svg+xml")]:
            if ext_name not in existing_exts:
                d_el = ct_doc.createElement("Default")
                d_el.setAttribute("Extension", ext_name)
                d_el.setAttribute("ContentType", mime)
                ct_doc.documentElement.appendChild(d_el)
        open(ct_path, "w", encoding="utf-8").write(ct_doc.toxml())

        # Clean docProps/app.xml and docProps/core.xml so zero Temenos/askTEO strings remain
        app_path = os.path.join(unpacked, "docProps", "app.xml")
        if os.path.exists(app_path):
            ax = open(app_path, encoding="utf-8").read()
            ax = re.sub(r"<Slides>\d+</Slides>", f"<Slides>{total_slides}</Slides>", ax)
            ax = re.sub(r"<Notes>\d+</Notes>", f"<Notes>{total_slides}</Notes>", ax)
            ax = re.sub(r"<TitlesOfParts>.*?</TitlesOfParts>", "", ax, flags=re.S)
            ax = re.sub(r"<HeadingPairs>.*?</HeadingPairs>", "", ax, flags=re.S)
            open(app_path, "w", encoding="utf-8").write(ax)
        core_path = os.path.join(unpacked, "docProps", "core.xml")
        if os.path.exists(core_path):
            cx = open(core_path, encoding="utf-8").read()
            cx = re.sub(r"<dc:title>.*?</dc:title>|<dc:title\s*/>", "<dc:title>Catalyst on Microsoft Azure: Study-District &amp; Mission Control Walkthrough</dc:title>", cx, flags=re.S)
            cx = re.sub(r"<dc:subject>.*?</dc:subject>|<dc:subject\s*/>", "<dc:subject>Case Study 7 Master Architect Panel Walkthrough</dc:subject>", cx, flags=re.S)
            cx = re.sub(r"<dc:creator>.*?</dc:creator>|<dc:creator\s*/>", "<dc:creator>Graham Hosking</dc:creator>", cx, flags=re.S)
            cx = re.sub(r"<cp:lastModifiedBy>.*?</cp:lastModifiedBy>|<cp:lastModifiedBy\s*/>", "<cp:lastModifiedBy>Graham Hosking</cp:lastModifiedBy>", cx, flags=re.S)
            open(core_path, "w", encoding="utf-8").write(cx)

        if os.path.exists(OUT_PPTX):
            os.remove(OUT_PPTX)
        subprocess.check_call(["python", os.path.join(SKILL_DIR, "office", "pack.py"), unpacked, OUT_PPTX, "--original", tmp_orig])
        write_markdown_companion()
        print(f"Built {OUT_PPTX} ({total_slides} slides) and {OUT_MD}")
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)


if __name__ == "__main__":
    build()
