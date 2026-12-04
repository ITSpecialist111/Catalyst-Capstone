"""Builds docs/Catalyst-Reference-Architecture.pptx, its PNG export, and Markdown companion.

Adapts the unpacked structure, canvas (13.333" x 7.500"), theme, official Microsoft / Agent 365 / Entra /
Key Vault / Private Link / Copilot / GitHub / M365 icons, interactive hover screenTips (<a:hlinkClick tooltip>),
and clickable hyperlinks from `Cybersecurity Reference Architecture - Build.pptx` while removing all unused
cybersecurity boxes and replacing them cleanly with the complete Catalyst (Case Study 7) & Azure architecture:
  - Slide 1: Master Interactive Catalyst Reference Architecture (exact MCRA multi-zone layout)
  - Slide 2: Live Shift & Ephemeral Specialist Worker Execution Sequence
  - Slide 3: Cost Management, Token Economics & Agent 365 Observability
  - Slide 4: Five Trust Boundaries, 7-Invariant Copy Test & Pre-Pilot Readiness
"""

from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
import xml.dom.minidom as md
from PIL import Image

EMU = 914400
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SKILL_DIR = r"c:\Users\graham\.copilot\skills\pptx\scripts"
MCRA_SRC = r"c:\Users\graham\Downloads\Cybersecurity Reference Architecture - Build.pptx"
OUT_PPTX = os.path.join(ROOT, "docs", "Catalyst-Reference-Architecture.pptx")
OUT_PNG = os.path.join(ROOT, "docs", "images", "catalyst-reference-architecture.png")
OUT_MD = os.path.join(ROOT, "docs", "Catalyst-Reference-Architecture.md")

WEB_ARTEFACT_URL = "https://lively-mud-05fffaa0f.6.azurestaticapps.net/"
REPO_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone"
WALKTHROUGH_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/blob/main/deck/Catalyst-Judge-Walkthrough.pptx"
MOCKUP_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/blob/main/mockup/README.md"
EVIDENCE_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/tree/main/deck/evidence"
ARCH_DOC_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/blob/main/docs/architecture.md"
SEC_DOC_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/blob/main/docs/security-and-responsible-ai.md"
PAPER_DOC_URL = "https://github.com/ITSpecialist111/Catalyst-Capstone/blob/main/thought-leadership/governance-doesnt-copy.md"


def emu(inches: float) -> int:
    return int(round(inches * EMU))


def xml_esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


class SlideBuilder:
    """Builds clean, non-overlapping OOXML shapes, connectors, icons, hover screenTips & links on a 13.333x7.5 slide."""

    def __init__(self, media_dir: str | None = None) -> None:
        self.next_id = 10
        self.next_rid = 10
        self.media_dir = media_dir
        self.shapes: list[str] = []
        self.rels: list[tuple[str, str, str, str | None]] = [
            ("rId1", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout", "../slideLayouts/slideLayout12.xml", None),
        ]
        self._media_map: dict[str, str] = {}

    def add_image_rel(self, media_target: str) -> str:
        if media_target in self._media_map:
            return self._media_map[media_target]
        rid = f"rId{self.next_rid}"
        self.next_rid += 1
        self.rels.append((rid, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image", media_target, None))
        self._media_map[media_target] = rid
        return rid

    def add_link_rel(self, url: str) -> str:
        rid = f"rId{self.next_rid}"
        self.next_rid += 1
        self.rels.append((rid, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", url, "External"))
        return rid

    def box(
        self,
        x: float,
        y: float,
        w: float,
        h: float,
        lines: list[tuple[str, float, str, bool, bool]] | None = None,
        *,
        fill: str | None = "FFFFFF",
        border: str | None = "CBD5E1",
        border_pt: float = 1.0,
        dashed: bool = False,
        rounded: bool = False,
        align: str = "l",
        valign: str = "ctr",
        pad: tuple[float, float, float, float] = (0.05, 0.03, 0.05, 0.03),
        tooltip: str | None = None,
        href: str | None = None,
        name: str = "Box",
    ) -> None:
        sid = self.next_id
        self.next_id += 1
        prst = "roundRect" if rounded else "rect"
        adj = '<a:avLst><a:gd name="adj" fmla="val 12000"/></a:avLst>' if rounded else "<a:avLst/>"

        nav_extra = ""
        if href or tooltip:
            target_url = href or ARCH_DOC_URL
            lrid = self.add_link_rel(target_url)
            tip_attr = f' tooltip="{xml_esc(tooltip)}"' if tooltip else ""
            nav_extra = f'<a:hlinkClick r:id="{lrid}"{tip_attr}/>'

        fill_xml = f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill>' if fill else "<a:noFill/>"
        if border:
            dash_xml = '<a:prstDash val="dash"/>' if dashed else ""
            ln_xml = f'<a:ln w="{int(round(border_pt * 12700))}"><a:solidFill><a:srgbClr val="{border}"/></a:solidFill>{dash_xml}</a:ln>'
        else:
            ln_xml = "<a:ln><a:noFill/></a:ln>"

        lIns, tIns, rIns, bIns = (emu(v) for v in pad)
        anchor_val = {"top": "t", "bottom": "b", "center": "ctr"}.get(valign, valign)
        paras_xml = ""
        if lines:
            for txt, pt, col, is_bold, is_italic in lines:
                sz = int(round(pt * 100))
                b_attr = ' b="1"' if is_bold else ' b="0"'
                i_attr = ' i="1"' if is_italic else ""
                space_attr = ' xml:space="preserve"' if (txt.startswith(" ") or txt.endswith(" ")) else ""
                paras_xml += (
                    f'<a:p><a:pPr algn="{align}"><a:lnSpc><a:spcPct val="108000"/></a:lnSpc></a:pPr>'
                    f'<a:r><a:rPr lang="en-GB" sz="{sz}"{b_attr}{i_attr} dirty="0">'
                    f'<a:solidFill><a:srgbClr val="{col}"/></a:solidFill>'
                    f'<a:latin typeface="Segoe UI"/><a:cs typeface="Segoe UI"/>'
                    f'</a:rPr><a:t{space_attr}>{xml_esc(txt)}</a:t></a:r></a:p>'
                )
        else:
            paras_xml = '<a:p><a:endParaRPr lang="en-GB"/></a:p>'

        self.shapes.append(
            f'<p:sp>'
            f'<p:nvSpPr><p:cNvPr id="{sid}" name="{xml_esc(name)}">{nav_extra}</p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{emu(x)}" y="{emu(y)}"/><a:ext cx="{emu(w)}" cy="{emu(h)}"/></a:xfrm>'
            f'<a:prstGeom prst="{prst}">{adj}</a:prstGeom>{fill_xml}{ln_xml}</p:spPr>'
            f'<p:txBody><a:bodyPr wrap="square" rtlCol="0" anchor="{anchor_val}" lIns="{lIns}" tIns="{tIns}" rIns="{rIns}" bIns="{bIns}"/>'
            f'<a:lstStyle/>{paras_xml}</p:txBody></p:sp>'
        )

    def pic(self, x: float, y: float, w: float, h: float, media_png: str, media_svg: str | None = None, descr: str = "Icon") -> None:
        sid = self.next_id
        self.next_id += 1
        fit_x, fit_y, fit_w, fit_h = x, y, w, h
        if self.media_dir:
            fn = os.path.basename(media_png)
            disk_path = os.path.join(self.media_dir, fn)
            if os.path.exists(disk_path) and fn.lower().endswith((".png", ".jpg", ".jpeg")):
                with Image.open(disk_path) as im:
                    iw, ih = im.size
                if iw > 0 and ih > 0:
                    img_ratio = iw / ih
                    box_ratio = w / h
                    if img_ratio > box_ratio:
                        fit_w = w
                        fit_h = w / img_ratio
                        fit_x = x
                        fit_y = y + (h - fit_h) / 2.0
                    else:
                        fit_h = h
                        fit_w = h * img_ratio
                        fit_y = y
                        fit_x = x + (w - fit_w) / 2.0
        rid_png = self.add_image_rel(media_png)
        ext_xml = ""
        if media_svg:
            rid_svg = self.add_image_rel(media_svg)
            ext_xml = (
                f'<a:extLst><a:ext uri="{{96DAC541-7B7A-43D3-8B79-37D633B846F1}}">'
                f'<asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" '
                f'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="{rid_svg}"/>'
                f'</a:ext></a:extLst>'
            )
        self.shapes.append(
            f'<p:pic>'
            f'<p:nvPicPr><p:cNvPr id="{sid}" name="Icon {sid}" descr="{xml_esc(descr)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
            f'<p:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="{rid_png}">{ext_xml}</a:blip>'
            f'<a:stretch><a:fillRect/></a:stretch></p:blipFill>'
            f'<p:spPr><a:xfrm><a:off x="{emu(fit_x)}" y="{emu(fit_y)}"/><a:ext cx="{emu(fit_w)}" cy="{emu(fit_h)}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>'
        )

    def line(
        self,
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        color: str = "5C2D91",
        pt: float = 1.5,
        dashed: bool = False,
        arrow_end: bool = True,
    ) -> None:
        sid = self.next_id
        self.next_id += 1
        ox = min(x1, x2)
        oy = min(y1, y2)
        cx = abs(x2 - x1)
        cy = abs(y2 - y1)
        flipH = ' flipH="1"' if x2 < x1 else ""
        flipV = ' flipV="1"' if y2 < y1 else ""
        dash_xml = '<a:prstDash val="dash"/>' if dashed else ""
        tail_xml = '<a:tailEnd type="triangle" w="sm" len="sm"/>' if arrow_end else ""
        self.shapes.append(
            f'<p:cxnSp>'
            f'<p:nvCxnSpPr><p:cNvPr id="{sid}" name="Connector {sid}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr>'
            f'<p:spPr><a:xfrm{flipH}{flipV}><a:off x="{emu(ox)}" y="{emu(oy)}"/><a:ext cx="{emu(cx)}" cy="{emu(cy)}"/></a:xfrm>'
            f'<a:prstGeom prst="line"><a:avLst/></a:prstGeom>'
            f'<a:ln w="{int(round(pt * 12700))}"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill>{dash_xml}{tail_xml}</a:ln>'
            f'</p:spPr></p:cxnSp>'
        )

    def to_slide_xml(self) -> str:
        body = "".join(self.shapes)
        return (
            '<?xml version="1.0" encoding="utf-8"?>'
            '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            '<p:cSld><p:spTree>'
            '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
            '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
            f"{body}"
            '</p:spTree></p:cSld>'
            '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
            '</p:sld>'
        )

    def to_rels_xml(self) -> str:
        items = "".join(
            f'<Relationship Id="{rid}" Type="{rtype}" Target="{xml_esc(target)}"'
            + (f' TargetMode="{tmode}"' if tmode else "")
            + "/>"
            for rid, rtype, target, tmode in self.rels
        )
        return f'<?xml version="1.0" encoding="utf-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">{items}</Relationships>'


def build_slide1_mcra(media_dir: str | None = None) -> SlideBuilder:
    """Slide 1: Master Catalyst Reference Architecture mirroring the Microsoft Reference Architecture layout."""
    b = SlideBuilder(media_dir=media_dir)

    # Clean white background
    b.box(0, 0, 13.333, 7.50, fill="FFFFFF", border=None, name="Canvas")

    # =========================================================================
    # TOP-LEFT ZONE: Study Operations & Human Oversight (Mission Control)
    # =========================================================================
    b.box(0.16, 0.12, 4.78, 2.14, fill="F8FAFC", border="94A3B8", border_pt=1.0, name="MissionControlZone")
    b.box(
        0.16, 0.12, 4.78, 0.27,
        [("Study Operations & Human Oversight (Mission Control)", 9.5, "FFFFFF", True, False)],
        fill="0B2545", border=None, align="ctr",
        tooltip="Human-centred study supervision cockpit for Zennevalle Pharma NV (Case Study 7, synthetic data).",
    )
    b.box(
        0.24, 0.44, 2.28, 0.35,
        [
            ("Sponsor Gate Owners (L2 / L3)", 7.8, "0B2545", True, False),
            ("Site Lead · Clinician · Data Mgr · Signatory", 6.8, "475569", False, True),
        ],
        fill="FFFFFF", border="64748B", rounded=True, align="ctr",
        tooltip="Every non-trivial clinical action waits on a named role owner (Elise, Hannelore, Lena, Robbe).",
    )
    b.box(
        2.58, 0.44, 2.28, 0.35,
        [
            ("Executive Governance", 7.8, "0B2545", True, False),
            ("Head of Clinical Dev · Chief Medical Officer", 6.8, "475569", False, True),
        ],
        fill="FFFFFF", border="64748B", rounded=True, align="ctr",
        tooltip="Executive sponsor: Head of Clinical Development; Pilot & gate approval authority: Chief Medical Officer.",
    )
    b.box(0.24, 0.84, 4.62, 0.56, fill="EBF5FF", border="005A9E", border_pt=1.25, dashed=True, name="CockpitDashed")
    b.box(
        0.28, 0.87, 3.38, 0.50,
        [
            ("Catalyst Mission Control (Catalyst & Operations Lenses)", 8.2, "0B2545", True, False),
            ("Digest-Bound Gates (SHA-256 · 15m HMAC · 0 Model Approvals)", 7.0, "1E3A8A", False, False),
        ],
        fill=None, border=None, align="ctr",
        tooltip="Two lenses: supervising the AI worker (Overview, Flux, Gates, Work, Cost, Mind) and supervising the 120-trial portfolio.",
    )
    b.box(
        3.70, 0.87, 1.12, 0.50,
        [
            ("Agent Mind", 8.0, "005A9E", True, False),
            ("Flight Recorder & Call IDs", 6.5, "334155", False, False),
        ],
        fill="FFFFFF", border="0078D4", align="ctr",
        tooltip="Chronological flight recorder unifying voice tool calls, Flux shifts, worker reads, and capability self-scores.",
    )

    streams = [
        ("Start-Up", "L3 · eTMF", "No activate", "Tracks site activation file & missing delegation-log signatures; cannot open a site."),
        ("Recruit", "L2 · Trends", "0 EHR/contact", "Aggregate CTMS enrolment trends & staff briefing; zero patient data or outreach."),
        ("Monitor", "L4 · RBQM", "Internal only", "Only autonomous task: places reversible remote-review card on internal board (ICH E6 R3)."),
        ("Queries", "L3 · EDC", "Drafts only", "Drafts data-clarification query note for Data Manager; never edits EDC records."),
        ("CTIS Prep", "L3 · Pack", "Human signs", "Assembles substantial-modification cover checklist; Sponsor Signatory signs."),
        ("Badges", "Measured", "Priced · Synth", "Every figure carries an explicit provenance badge: Synthetic, Measured, Priced, Modelled, Target, Sourced."),
    ]
    for idx, (st_title, st_l1, st_l2, st_tip) in enumerate(streams):
        sx = 0.24 + idx * 0.778
        b.box(
            sx, 1.45, 0.735, 0.74,
            [
                (st_title, 7.4, "0B2545", True, False),
                (st_l1, 6.4, "0067B8", True, False),
                (st_l2, 6.2, "475569", False, False),
            ],
            fill="FFFFFF", border="CBD5E1", align="ctr", pad=(0.02, 0.02, 0.02, 0.02), tooltip=st_tip,
        )

    # =========================================================================
    # TOP-CENTRE: Microsoft Logo, Title & Interactive Guidance Boxes
    # =========================================================================
    b.pic(6.30, 0.13, 1.14, 0.24, "../media/image12.png", descr="Microsoft")
    b.box(
        4.98, 0.39, 3.78, 0.76,
        [
            ("Catalyst Reference Architecture", 15.5, "111827", True, False),
            ("Governed Clinical Trial Site Operations on Azure", 9.2, "334155", False, True),
            ("Case Study 7 · FY27 Master Architect Capstone", 7.6, "0067B8", True, False),
        ],
        fill=None, border=None, align="ctr", pad=(0.02, 0.01, 0.02, 0.01),
    )
    b.box(
        5.04, 1.20, 1.78, 0.84,
        [
            ("This is interactive!", 8.0, "111827", True, False),
            ("1. Present Slide (F5)", 7.0, "334155", False, False),
            ("2. Hover boxes for detail", 7.0, "334155", False, False),
            ("3. Click links for docs", 7.0, "334155", False, False),
        ],
        fill="F1F5F9", border="CBD5E1", valign="top", pad=(0.07, 0.04, 0.05, 0.03),
    )
    b.box(
        6.92, 1.20, 1.80, 0.84,
        [("Capstone Artefacts", 7.8, "111827", True, False)],
        fill="FFFFFF", border="CBD5E1", valign="top", pad=(0.06, 0.03, 0.04, 0.02),
    )
    artefact_links = [
        (1.42, "1. White Paper (Web)", WEB_ARTEFACT_URL, "Open the gated Section D White Paper web edition (@microsoft.com Entra sign-in)."),
        (1.62, "2. Judge Walkthrough", WALKTHROUGH_URL, "Open the 29-slide Belgian Study District & Mission Control Judge Walkthrough PPTX."),
        (1.82, "3. Security & Copy Gate", SEC_DOC_URL, "Open the Catalyst threat model, trust boundaries, and responsible AI write-up."),
    ]
    for ay, atxt, aurl, atip in artefact_links:
        b.box(
            6.96, ay, 1.72, 0.18,
            [(atxt, 6.7, "0067B8", True, False)],
            fill=None, border=None, align="l", pad=(0.03, 0.0, 0.02, 0.0),
            href=aurl, tooltip=atip,
        )

    # =========================================================================
    # TOP-RIGHT ZONE: Human Surfaces & Microsoft 365 MCP + Agent 365 + Policy Bus
    # =========================================================================
    b.box(8.82, 0.12, 4.35, 1.27, fill="F8FAFC", border="94A3B8", name="SurfacesZone")
    b.box(
        8.82, 0.12, 4.35, 0.27,
        [("Human Surfaces & Microsoft 365 MCP Channels", 9.5, "FFFFFF", True, False)],
        fill="475569", border=None, align="ctr",
    )
    b.box(
        8.90, 0.44, 2.02, 0.89,
        [
            ("Voice, Avatar & Calling", 8.0, "0F172A", True, False),
            ("• Voice Live (gpt-5) + TurnGate", 6.8, "334155", False, False),
            ("• Speech & D-ID Avatar (WCAG)", 6.8, "334155", False, False),
            ("• ACS Teams Call (0 tools)", 6.8, "334155", False, False),
        ],
        fill="FFFFFF", border="94A3B8", valign="top", pad=(0.06, 0.04, 0.05, 0.03),
        href=MOCKUP_URL,
        tooltip="VoiceTurnGate cuts replies from 20-25s to 1.2-2.5s; outbound ACS Teams call has zero tools and refuses spoken approvals.",
    )
    b.box(
        10.98, 0.44, 2.11, 0.62,
        [
            ("4 Agent 365 MCP Servers", 7.8, "0F172A", True, False),
            ("Mail · Calendar · Teams · Word", 6.9, "334155", False, False),
            ("Per-server Entra audience GUIDs", 6.4, "64748B", False, True),
        ],
        fill="FFFFFF", border="94A3B8", valign="top", pad=(0.06, 0.04, 0.05, 0.03),
        href=SEC_DOC_URL,
        tooltip="ToolingManifest.json: mcp_MailTools, mcp_CalendarTools, mcp_TeamsServer, mcp_WordServer.",
    )
    # Place authentic Outlook (Mail/Calendar), Teams, and Word icons from template inside top-right of MCP card
    b.pic(12.48, 0.47, 0.15, 0.15, "../media/image21.png", descr="Outlook Mail and Calendar")
    b.pic(12.66, 0.47, 0.15, 0.15, "../media/image20.png", descr="Microsoft Teams")
    b.pic(12.84, 0.47, 0.15, 0.15, "../media/image23.png", descr="Microsoft Word")

    b.box(
        10.98, 1.10, 2.11, 0.24,
        [("mcpPolicy.ts Read-Verb Filter", 7.0, "005A9E", True, False)],
        fill="EBF5FF", border="0078D4", align="ctr",
        tooltip="Strips server prefix and allows only read verbs (get/list/search/read/query) under USE_AGENTIC_AUTH=true.",
    )

    # Agent 365 Callout Badge (with official Agent 365 SVG icon from template!)
    b.box(
        8.82, 1.45, 2.34, 0.33,
        [("Agent 365 · SDK 2.0 & Blueprint", 7.8, "312E81", True, False)],
        fill="EEF2FF", border="4F46E5", border_pt=1.5, rounded=True, align="l", pad=(0.36, 0.03, 0.05, 0.03),
        tooltip="Agent 365 SDK 2.0 host (catalyst-a365): observability exporter, blueprint identity, and linear-time notification armour.",
    )
    b.pic(8.90, 1.49, 0.23, 0.23, "../media/image75.png", "../media/image79.svg", descr="Agent 365")

    # Identity & Access Purple Header + Zero-Trust Authority Bus
    b.box(
        11.22, 1.45, 1.95, 0.33,
        [("Identity & Access", 9.5, "FFFFFF", True, False)],
        fill="5C2D91", border=None, align="ctr",
    )
    b.box(
        8.82, 1.84, 4.35, 0.44,
        [
            ("Authority & Gate Enforcement Bus (Zero Self-Approval)", 8.0, "4C1D95", True, False),
            ("HITL_GATE_OWNERS · NEVER_MODEL_TOOLS · auth-sweep (90/90) · HMAC Cards", 6.7, "3B0764", False, False),
        ],
        fill="F5F3FF", border="5C2D91", border_pt=1.6, align="ctr",
        href=SEC_DOC_URL,
        tooltip="Every human decision requires an authenticated allow-listed role owner, unexpired 15m HMAC card, and matching SHA-256 content digest.",
    )

    # =========================================================================
    # MIDDLE BAND (y = 2.42 .. 5.32): 4 Major Columns
    # =========================================================================
    # --- COL 1: Flux Deterministic Engine ---
    b.box(0.16, 2.42, 1.98, 2.90, fill="F8FAFC", border="60A5FA", name="FluxZone")
    b.box(
        0.16, 2.42, 1.98, 0.27,
        [("Flux Engine (0 LLM Calls)", 9.2, "FFFFFF", True, False)],
        fill="0078D4", border=None, align="ctr",
        tooltip="Deterministic routing engine: code selects specialists from typed signals; zero model calls in the router.",
    )
    b.box(
        0.23, 2.75, 1.84, 0.62,
        [
            ("CorpGen Flux Kernel", 8.0, "0B2545", True, False),
            ("flux-runtime (7.5 KB) · Byte-Identical", 6.6, "334155", False, False),
            ("manifest.json  |  workcards.json", 6.5, "0067B8", True, False),
        ],
        fill="FFFFFF", border="93C5FD", align="ctr",
        tooltip="@corpgen/flux-runtime 1.0.0 verified byte-for-byte identical across SDK, reference core, and Mission Control (E6).",
    )
    b.box(
        0.23, 3.43, 1.84, 0.56,
        [
            ("2-Stage Trigger Filter", 7.8, "92400E", True, False),
            ("BE-01 (5) · DE-01 (2) · 3 Sites (0)", 6.7, "78350F", True, False),
            ("Null signal -> Explicit Hold", 6.5, "475569", False, True),
        ],
        fill="FFFBEB", border="F59E0B", align="ctr",
        tooltip="24 Nov 5-site workday: routine sites NL-01, ES-01, PL-01 started 0 workers and spent 0 tokens (E25).",
    )
    b.box(
        0.23, 4.05, 1.84, 1.20,
        [("Task Minting Gateway", 8.0, "004578", True, False)],
        fill="E5F3FF", border="0078D4", valign="top", align="ctr", pad=(0.04, 0.04, 0.04, 0.02),
        tooltip="catalyst-flux-gateway: warm public HTTPS Container App validating Entra JWTs and minting immutable WorkerTasks.",
    )
    mint_bars = [
        "HTTP 422 Closed Input Schema",
        "Server-Owned Catalogue Mint",
        "Canonical SHA-256 Digest",
        "Idempotent Queue (Cap 40)",
    ]
    for idx, mb in enumerate(mint_bars):
        b.box(
            0.29, 4.30 + idx * 0.22, 1.72, 0.19,
            [(mb, 6.5, "0F172A", True, False)],
            fill="FFFFFF", border="93C5FD", align="ctr", pad=(0.02, 0.01, 0.02, 0.01),
        )

    # --- COL 2: Azure Cloud Topology (Supervisor & Ephemeral Worker Planes) ---
    b.box(2.22, 2.42, 6.84, 2.90, fill="F8FAFC", border="60A5FA", name="AzureTopologyZone")
    b.box(
        2.22, 2.42, 6.84, 0.27,
        [("Azure Cloud Topology (Persistent Supervisor Plane & Ephemeral Specialist Worker Plane)", 9.5, "FFFFFF", True, False)],
        fill="0078D4", border=None, align="ctr", href=ARCH_DOC_URL,
    )
    b.box(
        2.30, 2.75, 4.38, 0.38,
        [
            ("Azure Network & Compute Isolation (Diamond Subscription)", 7.8, "0B2545", True, False),
            ("Regional VNets · Private DNS Zones · Public Network Access Disabled on Data Stores", 6.5, "334155", False, False),
        ],
        fill="FFFFFF", border="93C5FD", align="l", pad=(0.06, 0.02, 0.04, 0.02),
    )
    b.box(2.30 + 4.44, 2.75, 1.08, 0.38, [("Basic B1", 7.4, "005A9E", True, False), ("Always On", 6.4, "475569", False, False)], fill="EBF5FF", border="0078D4", align="ctr")
    b.box(2.30 + 5.58, 2.75, 1.10, 0.38, [("ACA Jobs", 7.4, "047857", True, False), ("0 -> N -> 0", 6.4, "475569", False, False)], fill="ECFDF5", border="10B981", align="ctr")

    # Left Sub-Plane: Supervisor VNet (Sweden Central)
    b.box(
        2.30, 3.20, 2.44, 2.05,
        [("Supervisor VNet · Sweden Central", 7.6, "4C1D95", True, False), ("rg-morgan-clone-diamond", 6.4, "64748B", False, True)],
        fill="FFFFFF", border="7C3AED", border_pt=1.2, dashed=True, valign="top", align="ctr", pad=(0.04, 0.03, 0.04, 0.02),
    )
    b.box(
        2.38, 3.56, 2.28, 0.52,
        [
            ("catalyst-mission-control", 7.5, "0F172A", True, False),
            ("Node 22 · M365 Agents SDK · EasyAuth", 6.4, "334155", False, False),
            ("Zod Clinical/Flux Tools · Voice Proxy", 6.3, "475569", False, False),
        ],
        fill="F8FAFC", border="94A3B8", align="ctr",
        tooltip="Primary web & voice supervisor App Service on Linux Basic B1 with VNet integration.",
    )
    b.box(
        2.38, 4.13, 2.28, 0.46,
        [
            ("catalyst-a365 (Bot & Teammate)", 7.4, "0F172A", True, False),
            ("Agent 365 SDK 2.0 · Notification Armour", 6.4, "334155", False, False),
        ],
        fill="F8FAFC", border="94A3B8", align="ctr",
        tooltip="Dedicated Agent 365 messaging host sharing the B1 App Service plan and VNet.",
    )
    b.box(
        2.38, 4.64, 2.28, 0.53,
        [
            ("pe-cosmos-morgan-clone", 7.3, "4C1D95", True, False),
            ("Private Link -> Cosmos Agent State", 6.4, "334155", False, False),
            ("& Conditional ETag Gate Decisions", 6.3, "475569", False, False),
        ],
        fill="F5F3FF", border="8B5CF6", align="ctr",
        tooltip="Upgrading F1 -> B1 enabled regional VNet integration to Cosmos DB private endpoint (agentStorage.reachable=true).",
    )

    # Middle Sub-Plane: Worker Plane VNet (East US 2)
    b.box(
        4.82, 3.20, 2.56, 2.05,
        [("Worker Plane VNet · East US 2", 7.6, "004578", True, False), ("rg-morgan-ephemeral-diamond", 6.4, "64748B", False, True)],
        fill="FFFFFF", border="0078D4", border_pt=1.2, dashed=True, valign="top", align="ctr", pad=(0.04, 0.03, 0.04, 0.02),
    )
    b.box(
        4.90, 3.56, 2.40, 0.46,
        [
            ("Queue + KEDA Scaler (5s Poll)", 7.4, "0F172A", True, False),
            ("catalyst-specialist-tasks (Max 10)", 6.4, "334155", False, False),
        ],
        fill="F8FAFC", border="60A5FA", align="ctr",
        tooltip="Storage Queue behind private endpoint wakes KEDA to launch one isolated Container Apps Job execution per task.",
    )
    b.box(
        4.90, 4.07, 2.40, 0.58,
        [
            ("catalyst-specialist-job", 7.6, "004578", True, False),
            ("Python 3.12 · MS Agent Framework", 6.6, "0F172A", True, False),
            ("FoundryChatClient · Cosmos ETag Lease", 6.3, "475569", False, False),
        ],
        fill="EBF5FF", border="0078D4", align="ctr",
        tooltip="0.5 vCPU / 1 GiB ephemeral container running Microsoft Agent Framework on gpt-5-mini; 150s timeout; exits after 1 task.",
    )
    b.box(
        4.90, 4.70, 2.40, 0.47,
        [
            ("Private Link Data Plane", 7.3, "047857", True, False),
            ("pe-blob · pe-queue · pe-cosmos", 6.4, "334155", False, False),
        ],
        fill="ECFDF5", border="10B981", align="ctr", pad=(0.20, 0.02, 0.04, 0.02),
        tooltip="All three worker-plane storage & Cosmos endpoints have public network access disabled.",
    )
    b.pic(4.98, 4.77, 0.16, 0.12, "../media/image29.png", descr="Private Link")

    # Right Azure PaaS Services Stack (7 crisp cards)
    paas = [
        ("Foundry (gpt-5 / 5-mini)", "../media/image29.png", "Azure AI Foundry: gpt-5 for supervisor/voice and catalyst-specialist-gpt-5-mini for ephemeral workers."),
        ("Voice Live & Speech", "../media/image29.png", "Real-time speech synthesis, avatar visemes, and VoiceTurnGate conversation bridge."),
        ("Comm Services (ACS)", "../media/image29.png", "Outbound Call Automation to Microsoft Teams with OIDC webhook verification."),
        ("Key Vault (pe-cap3-did)", "../media/image32.png", "kv-cap3-did-dia943d: Sweden Central RBAC-only Key Vault behind Private Endpoint 10.245.80.37."),
        ("Container Registry (ACR)", "../media/image29.png", "acrzlxl3jybapbnk: hosts the 79 MB Python specialist image pulled in ~2.8s."),
        ("Cosmos DB & Blob", "../media/image29.png", "catalystflux database (tasks, ctms, edc, ctis) + create-only worker output & eTMF blobs."),
        ("App Insights & Logs", "../media/image29.png", "Structured telemetry, ContainerAppSystemLogs, and correlated audit traces."),
    ]
    for idx, (plabel, picon, ptip) in enumerate(paas):
        py = 3.20 + idx * 0.295
        b.box(
            7.46, py, 1.52, 0.265,
            [(plabel, 6.5, "0F172A", True, False)],
            fill="FFFFFF", border="CBD5E1", align="l", pad=(0.24, 0.01, 0.03, 0.01), tooltip=ptip,
        )
        b.pic(7.51, py + 0.06, 0.14, 0.14, picon, descr=plabel)

    # --- COL 3: Data Governance & Grounding ---
    b.box(9.14, 2.42, 1.98, 2.90, fill="F8FAFC", border="86EFAC", name="GovernanceZone")
    b.box(
        9.14, 2.42, 1.98, 0.27,
        [("Data Governance & Grounding", 9.0, "FFFFFF", True, False)],
        fill="107C41", border=None, align="ctr",
    )
    b.box(
        9.21, 2.75, 1.84, 1.62,
        fill="FFFFFF", border="10B981",
        href=SEC_DOC_URL,
        tooltip="Workers fail closed if any finding lacks a verified evidenceRef returned during that task's own reads.",
    )
    b.pic(9.27, 2.80, 0.15, 0.14, "../media/image65.png", descr="Evidence and Privacy Shield")
    b.box(
        9.45, 2.78, 1.56, 0.20,
        [("Evidence & Privacy", 7.8, "065F46", True, False)],
        fill=None, border=None, align="l", pad=(0.01, 0.0, 0.02, 0.0),
    )
    b.box(
        9.24, 3.01, 1.78, 1.33,
        [
            ("• Closure-Bound Site Scope", 6.5, "0F172A", True, False),
            ("  (no site_id parameter in tools)", 6.0, "475569", False, True),
            ("• Verbatim evidenceRef Check", 6.5, "0F172A", True, False),
            ("  (unread citations stripped)", 6.0, "475569", False, True),
            ("• Source Redaction Pipeline", 6.5, "0F172A", True, False),
            ("  (tokens & a***@domain)", 6.0, "475569", False, True),
            ("• Linear-Time Input Armour", 6.5, "0F172A", True, False),
        ],
        fill=None, border=None, valign="top", align="l", pad=(0.03, 0.01, 0.03, 0.02),
    )

    gov_bars = [
        ("EU-Only Pilot Residency Gate", "Pilot condition: EU-only model processing & storage confirmed before reading sponsor data."),
        ("Blinded Data Separation Check", "Unblinded IRT/randomisation feeds isolated from study-level and site-level agents."),
        ("ICH E6(R3) GCP & EU AI Act", "Design posture aligned to EMA ICH E6(R3) & EU AI Act Art. 14 human oversight (not GxP certified)."),
    ]
    for idx, (gtxt, gtip) in enumerate(gov_bars):
        b.box(
            9.21, 4.43 + idx * 0.275, 1.84, 0.24,
            [(gtxt, 6.7, "065F46", True, False)],
            fill="ECFDF5", border="34D399", align="ctr", tooltip=gtip,
        )

    # --- COL 4: Microsoft Entra Identity & Access ---
    b.box(11.20, 2.34, 1.97, 2.98, fill="FAF5FF", border="C4B5FD", name="EntraZone")
    b.box(
        11.26, 2.38, 1.85, 0.28,
        [("Microsoft Entra ID", 8.5, "4C1D95", True, False)],
        fill=None, border=None, align="l", pad=(0.28, 0.02, 0.03, 0.02),
    )
    b.pic(11.30, 2.42, 0.19, 0.19, "../media/image73.png", "../media/image25.svg", descr="Microsoft Entra")

    b.box(
        11.27, 2.70, 1.83, 0.78,
        [
            ("Human & Reviewer Sign-In", 7.4, "4C1D95", True, False),
            ("• App Service EasyAuth + MFA", 6.4, "334155", False, False),
            ("• HMAC Session Cookie", 6.4, "334155", False, False),
            ("• @microsoft.com SWA Gate", 6.4, "334155", False, False),
        ],
        fill="FFFFFF", border="A78BFA", valign="top", pad=(0.05, 0.04, 0.04, 0.03),
        tooltip="White paper web edition admits @microsoft.com Entra work accounts via managed gate function.",
    )
    b.box(
        11.27, 3.54, 1.83, 0.80,
        [
            ("Keyless Plane Dispatch", 7.4, "4C1D95", True, False),
            ("• System & User Managed IDs", 6.4, "334155", False, False),
            ("• Roles: Catalyst.Dispatch/Admin", 6.4, "334155", False, False),
            ("• Cached RS256 JWKS Validation", 6.4, "334155", False, False),
        ],
        fill="FFFFFF", border="A78BFA", valign="top", pad=(0.05, 0.04, 0.04, 0.03),
        tooltip="Zero shared secrets between App Service and Container Apps gateway; unknown key IDs fail without calling Entra.",
    )
    b.box(
        11.27, 4.40, 1.83, 0.56,
        [
            ("Webhook & Vault RBAC", 7.4, "4C1D95", True, False),
            ("ACS OIDC & Entra JWT (6/6)", 6.4, "334155", False, False),
            ("Per-Queue / Collection RBAC", 6.4, "334155", False, False),
        ],
        fill="FFFFFF", border="A78BFA", align="ctr",
    )
    b.box(
        11.27, 5.01, 1.83, 0.25,
        [("Diamond Tenant Boundary", 7.0, "4C1D95", True, False)],
        fill="EDE9FE", border="7C3AED", align="ctr",
    )

    # =========================================================================
    # CROSS-CUTTING BARS (y = 5.39 .. 5.93)
    # =========================================================================
    b.box(
        0.16, 5.39, 13.01, 0.25,
        [("  Hard Safety Stops: Preparation is Not Permission", 7.8, "991B1B", True, False)],
        fill="FEF2F2", border="DC2626", border_pt=1.25, align="l",
        tooltip="Six hard stops on Profile: never activates a site, contacts a patient, edits EDC, files CTIS, self-approves, or treats silence as healthy.",
    )
    stops = [
        (4.55, 2.75, "Never Activates a Site or Signs CTIS"),
        (7.38, 2.85, "Never Contacts Patients or Reads EHR"),
        (10.31, 2.78, "Never Amends Trial EDC Records"),
    ]
    for sx, sw, stxt in stops:
        b.box(sx, 5.42, sw, 0.19, [(stxt, 6.6, "7F1D1D", True, False)], fill="FFFFFF", border="FCA5A5", rounded=True, align="ctr", pad=(0.02, 0.0, 0.02, 0.0))

    b.box(
        0.16, 5.68, 13.01, 0.25,
        [(
            "  Cost Management & Token Economics:  PreCallBudgetGuard (30k tok / 8 tools / $0.05 cap) · 0 Engine Calls · ~1.7c / 5-Worker Shift (Priced) · ~$244/mo Pilot (59% Readiness) vs ~$765/mo Value · ~$16/d vs ~$2,850/d at 900 Sites (Modelled)",
            7.0, "004578", True, False,
        )],
        fill="E5F3FF", border="0078D4", border_pt=1.25, align="l",
        tooltip="Tokens and worker compute seconds are Measured; dollars are Priced from measured usage at list rates or Modelled from assumptions, never billed.",
    )

    # =========================================================================
    # LOWER THREE-ZONE BAND (y = 5.99 .. 7.03)
    # =========================================================================
    # 1. Agent 365 & Azure Observability
    b.box(0.16, 5.99, 2.46, 1.04, fill="F8FAFC", border="94A3B8", name="ObservabilityZone")
    b.box(
        0.16, 5.99, 2.46, 0.25,
        [("Agent 365 & Observability", 8.8, "FFFFFF", True, False)],
        fill="1E293B", border=None, align="ctr",
    )
    b.box(
        0.23, 6.28, 2.32, 0.69,
        [
            ("• Agent 365 OTel Exporter", 6.7, "0F172A", True, False),
            ("• App Insights & Log Analytics", 6.7, "334155", False, False),
            ("• Correlated Audit Events (E22)", 6.7, "334155", False, False),
        ],
        fill="FFFFFF", border="CBD5E1", valign="ctr", align="l", pad=(0.05, 0.02, 0.04, 0.02),
        tooltip="Every decision and every refusal on the decision route logs one correlated, redacted audit record.",
    )

    # 2. Case Study 7 Clinical Systems
    b.box(2.70, 5.99, 6.36, 1.04, fill="FFF7ED", border="FDBA74", name="ClinicalSystemsZone")
    b.box(
        2.70, 5.99, 6.36, 0.25,
        [("Case Study 7 Clinical Systems Landscape (120 Trials · 900 Sites · BE, NL, DE, ES, PL)", 8.8, "FFFFFF", True, False)],
        fill="C2410C", border=None, align="ctr",
    )
    b.box(
        2.78, 6.28, 3.04, 0.69,
        [
            ("4 Live Azure Stand-ins (Synthetic Data)", 7.4, "9A3412", True, False),
            ("catalyst-etmf (Blob) · ctms · edc · ctis (Cosmos)", 6.5, "0F172A", True, False),
            ("Probed live via Private Endpoints & Managed ID", 6.3, "475569", False, True),
        ],
        fill="FFFFFF", border="FB923C", align="ctr",
        tooltip="Seeded deterministically from the Catalyst domain pack (export-systems-seed.cjs); zero real patient or sponsor records.",
    )
    b.box(
        5.90, 6.28, 3.08, 0.69,
        [
            ("9 Domain Pack Fixtures & Statutory Clocks", 7.4, "9A3412", True, False),
            ("IRT Unblinded Boundary · Safety · Contracts · Labs", 6.5, "0F172A", False, False),
            ("EU CTR (10d / 45d / 12d RFI) · ACT EU 101d Median", 6.3, "475569", False, True),
        ],
        fill="FFFFFF", border="FB923C", align="ctr",
        tooltip="ACT EU Q3 2026 report median submission-to-decision is 101 days; statutory regulator clocks are never compressed.",
    )

    # 3. Copy Gate & Release Assurance
    b.box(9.14, 5.99, 4.03, 1.04, fill="F8FAFC", border="86EFAC", name="CopyGateZone")
    b.box(
        9.14, 5.99, 4.03, 0.25,
        [("Copy Gate & Assurance (Governance Doesn't Copy)", 8.8, "FFFFFF", True, False)],
        fill="107C41", border=None, align="ctr", href=PAPER_DOC_URL,
    )
    cg_pills = [
        (9.21, 1.24, "7-Invariant Copy Test"),
        (10.50, 1.26, "7/7 Local · 8/8 Host"),
        (11.81, 1.29, "90d Belgian Pilot Gate"),
    ]
    for cx, cw, ctxt in cg_pills:
        b.box(cx, 6.28, cw, 0.31, [(ctxt, 6.6, "065F46", True, False)], fill="FFFFFF", border="34D399", align="ctr")

    b.box(
        9.21, 6.64, 3.89, 0.33,
        [("Build b824218: 90/90 Gov · 87/87 Worker · 31/31 Plane · 7 Gaps Open (E26)", 6.4, "0F172A", True, False)],
        fill="FFFFFF", border="64748B", align="l", pad=(0.33, 0.02, 0.04, 0.02), href=EVIDENCE_URL,
        tooltip="All 7 open pre-pilot E26 findings are disclosed in Section 6 & Table D2 and gated before reading any sponsor record.",
    )
    b.pic(9.26, 6.72, 0.24, 0.16, "../media/image69.jpeg", descr="GitHub")

    # =========================================================================
    # BOTTOM FOUNDATION BAR (y = 7.09 .. 7.42)
    # =========================================================================
    b.box(0.16, 7.09, 13.01, 0.33, fill="111827", border=None, name="FoundationBar")
    found_pills = [
        (0.24, 3.06, "Microsoft 365 Agents SDK (Node 22 / TS)", True),
        (3.38, 3.16, "Microsoft Agent Framework (Python 3.12)", False),
        (6.62, 3.12, "CorpGen SDK & Portable Flux Runtime", False),
        (9.82, 3.27, "Section D White Paper: Governance Doesn't Copy", False),
    ]
    for fx, fw, ftxt, has_icon in found_pills:
        pad_l = 0.32 if has_icon else 0.05
        b.box(fx, 7.13, fw, 0.25, [(ftxt, 7.2, "F8FAFC", True, False)], fill="1F2937", border="374151", rounded=True, align="ctr", pad=(pad_l, 0.02, 0.05, 0.02))
        if has_icon:
            b.pic(fx + 0.10, 7.16, 0.18, 0.18, "../media/image77.png", descr="Copilot")

    # =========================================================================
    # ORTHOGONAL INTER-ZONE CONNECTORS (Unobstructed Open Gutters)
    # =========================================================================
    # 1. Authority Bus -> Mission Control Gates via open y=2.18 lane (clear of interactive boxes!)
    b.line(8.82, 2.18, 4.94, 2.18, color="5C2D91", pt=1.5, arrow_end=True)
    # 2. Authority Bus -> Azure Topology header
    b.line(8.98, 2.28, 8.98, 2.42, color="5C2D91", pt=1.5, arrow_end=True)
    # 3. Flux Gateway -> Supervisor & Worker Plane Queue
    b.line(2.07, 4.65, 2.30, 4.65, color="0078D4", pt=1.6, arrow_end=True)
    b.line(4.66, 3.79, 4.90, 3.79, color="0078D4", pt=1.6, arrow_end=True)
    # 4. Agent 365 -> MCP Channels & Authority Bus
    b.line(9.98, 1.45, 9.98, 1.39, color="4F46E5", pt=1.4, arrow_end=True)
    b.line(9.98, 1.78, 9.98, 1.84, color="4F46E5", pt=1.4, arrow_end=True)
    # 5. Azure Topology -> Case Study 7 Clinical Systems (clean segment between Cost bar and Orange header)
    b.line(5.88, 5.93, 5.88, 5.99, color="107C41", pt=1.6, arrow_end=True)
    b.line(5.88, 5.32, 5.88, 5.39, color="107C41", pt=1.6, arrow_end=False)

    return b


def build_detail_slide(kicker: str, title: str, subtitle: str, cards: list[dict], footer_note: str, media_dir: str | None = None) -> SlideBuilder:
    """Clean blueprint-on-white architectural detail slide matching Slide 1's visual language."""
    b = SlideBuilder(media_dir=media_dir)
    b.box(0, 0, 13.333, 7.50, fill="FFFFFF", border=None)
    b.box(0.40, 0.30, 10.50, 0.24, [(kicker.upper(), 9.0, "0067B8", True, False)], fill=None, border=None)
    b.pic(11.75, 0.30, 1.14, 0.24, "../media/image12.png", descr="Microsoft")
    b.box(0.40, 0.56, 12.53, 0.44, [(title, 20.0, "0B2545", True, False)], fill=None, border=None)
    b.box(0.40, 1.02, 12.53, 0.28, [(subtitle, 10.5, "475559" if False else "475569", False, True)], fill=None, border=None)
    b.line(0.40, 1.36, 12.93, 1.36, color="CBD5E1", pt=1.0, arrow_end=False)

    for c in cards:
        x, y, w, h = c["rect"]
        hdr_col = c.get("hdr_fill", "0B2545")
        bdr_col = c.get("border", "94A3B8")
        bg_col = c.get("fill", "F8FAFC")
        bumped_lines = [(t, max(pt + 0.9, 9.8), col, is_b, is_i) for (t, pt, col, is_b, is_i) in c["lines"]]
        b.box(x, y, w, h, fill=bg_col, border=bdr_col, border_pt=1.1, rounded=False)
        b.box(x, y, w, 0.36, [(c["header"], 10.4, "FFFFFF", True, False)], fill=hdr_col, border=None, align="l", pad=(0.10, 0.04, 0.08, 0.04))
        b.box(
            x + 0.08, y + 0.42, w - 0.16, h - 0.48,
            bumped_lines,
            fill=None, border=None, valign="ctr", align="l", pad=(0.06, 0.04, 0.06, 0.04),
        )

    b.box(0.40, 7.06, 12.53, 0.30, [(footer_note, 8.8, "FFFFFF", True, False)], fill="111827", border=None, align="ctr")
    return b


def build_all() -> None:
    tmp_root = tempfile.mkdtemp(prefix="cat-refarch-")
    try:
        tmp_orig = os.path.join(tmp_root, "orig.pptx")
        unpacked = os.path.join(tmp_root, "unpacked")
        shutil.copy2(MCRA_SRC, tmp_orig)

        subprocess.check_call(["python", os.path.join(SKILL_DIR, "office", "unpack.py"), tmp_orig, unpacked])

        # Normalise Slide 1 id to 256, then add slides 2, 3, 4 via add_slide.py updating presentation.xml each step
        import re as _re
        pres_path = os.path.join(unpacked, "ppt", "presentation.xml")
        pres_xml = open(pres_path, encoding="utf-8").read()
        pres_xml = _re.sub(r'(<p:sldId\s+id=")\d+(")', r'\g<1>256\2', pres_xml)
        open(pres_path, "w", encoding="utf-8").write(pres_xml)

        for _ in range(3):
            out = subprocess.check_output(
                ["python", os.path.join(SKILL_DIR, "add_slide.py"), unpacked, "slideLayout12.xml"],
                text=True,
            )
            m = _re.search(r'(<p:sldId\s+id="\d+"\s+r:id="rId\d+"\s*/>)', out)
            assert m, f"Unexpected add_slide output: {out}"
            pres_xml = open(pres_path, encoding="utf-8").read()
            pres_xml = pres_xml.replace("</p:sldIdLst>", f"  {m.group(1)}\n  </p:sldIdLst>")
            open(pres_path, "w", encoding="utf-8").write(pres_xml)

        media_dir = os.path.join(unpacked, "ppt", "media")
        # Build Slide 1 (MCRA Master Reference Architecture)
        s1 = build_slide1_mcra(media_dir=media_dir)

        # Build Slide 2: Live Shift & Ephemeral Worker Dataflow
        s2 = build_detail_slide(
            "Catalyst Reference Architecture · Runtime Flow",
            "End-to-End Live Shift & Ephemeral Specialist Execution Sequence",
            "How a signed-in operator action flows from the Sweden Central supervisor across the keyless gateway to scale-from-zero workers",
            [
                {
                    "rect": (0.40, 1.54, 4.02, 2.55), "hdr_fill": "0B2545", "border": "64748B",
                    "header": "1 · Supervisor & Deterministic Selection (0 LLM)",
                    "lines": [
                        ("• Signed-in operator triggers BE-01 Pressure shift.", 9.5, "0F172A", True, False),
                        ("• Portable @corpgen/flux-runtime (7.5 KB) evaluates workcards.json & manifest.json.", 9.0, "334155", False, False),
                        ("• Zero model calls in the router: routes cannot hallucinate.", 9.0, "005A9E", True, False),
                        ("• Null non-document signal becomes an explicit hold.", 9.0, "334155", False, False),
                        ("• 24 Nov 5-site run: BE-01 (5), DE-01 (2), NL/ES/PL (0 workers).", 8.8, "047857", True, False),
                    ],
                },
                {
                    "rect": (4.65, 1.54, 4.02, 2.55), "hdr_fill": "5C2D91", "border": "A78BFA",
                    "header": "2 · Keyless Entra Bridge & Gateway Minting",
                    "lines": [
                        ("• App Service Managed Identity acquires Entra JWT for api://catalyst-flux-gateway (role Catalyst.Dispatch).", 9.0, "0F172A", True, False),
                        ("• Cached RS256 JWKS validation; zero shared secrets.", 9.0, "334155", False, False),
                        ("• Closed request schema: extra caller fields refused (HTTP 422).", 9.0, "4C1D95", True, False),
                        ("• Server-owned catalogue.py mints persona, read tools & limits.", 9.0, "334155", False, False),
                        ("• Canonical SHA-256 task digest ensures idempotent retries.", 9.0, "334155", False, False),
                    ],
                },
                {
                    "rect": (8.90, 1.54, 4.03, 2.55), "hdr_fill": "0078D4", "border": "60A5FA",
                    "header": "3 · KEDA Scale-from-Zero & Python Agent Framework",
                    "lines": [
                        ("• Queue catalyst-specialist-tasks (cap 40) wakes KEDA (5s).", 9.0, "0F172A", True, False),
                        ("• Launches 1 Python 3.12 ACA Job container (0.5 vCPU / 1 GiB).", 9.0, "334155", False, False),
                        ("• Cosmos DB ETag conditional lease + 150s run timeout.", 9.0, "334155", False, False),
                        ("• Microsoft Agent Framework + FoundryChatClient (gpt-5-mini).", 9.0, "005A9E", True, False),
                        ("• Closure-bound tools (no site_id parameter) read private stand-ins.", 9.0, "334155", False, False),
                    ],
                },
                {
                    "rect": (0.40, 4.30, 6.15, 2.52), "hdr_fill": "107C41", "border": "34D399",
                    "header": "4 · Verbatim Grounding, Dissent Preservation & Create-Only Output",
                    "lines": [
                        ("• Every read records an evidenceRef (etmf:, ctms:, edc:, ctis:) in task memory.", 9.2, "0F172A", True, False),
                        ("• Unread citations are stripped; any finding with 0 valid refs fails the task closed.", 9.0, "334155", False, False),
                        ("• Structured fluxNoteVerdict (confirmed / not-confirmed / inconclusive) sits beside Flux's note.", 9.0, "334155", False, False),
                        ("• Retained dissent proof: CTIS specialist flagged unsigned delegation log blocking sign-off.", 9.0, "065F46", True, False),
                        ("• Result, provenance & measured usage written create-only to Blob Storage; container exits (0 running).", 9.0, "334155", False, False),
                    ],
                },
                {
                    "rect": (6.78, 4.30, 6.15, 2.52), "hdr_fill": "C2410C", "border": "FB923C",
                    "header": "5 · SHA-256 Digest-Bound Human Gate & Measured Timing",
                    "lines": [
                        ("• Specialist draft attaches to the pending gate and updates its SHA-256 content digest.", 9.2, "0F172A", True, False),
                        ("• Stale cards opened before new evidence arrived are refused automatically.", 9.0, "334155", False, False),
                        ("• Measured across 6 BE-01 shifts: 48 to 107s wall clock (23 to 93s KEDA start; 10 to 14s work).", 9.0, "9A3412", True, False),
                        ("• Graceful degradation: if gateway/worker times out, Flux keeps its deterministic finding & gate.", 9.0, "334155", False, False),
                        ("• Zero clinical signatures, EDC writes, or participant outreach can execute without a person.", 9.0, "0F172A", True, False),
                    ],
                },
            ],
            "Flux Engine = 0 Model Calls  |  Specialists = Python Microsoft Agent Framework (0 -> N -> 0)  |  Every L2/L3 Action Stops at a Human Gate",
        )

        # Build Slide 3: Cost Management, Token Economics & Agent 365 Observability
        s3 = build_detail_slide(
            "Catalyst Reference Architecture · Economics & Observability",
            "Cost Management, Token Economics & Agent 365 Observability",
            "Separating Measured quantities, Priced usage estimates, and Modelled portfolio comparisons with end-to-end telemetry",
            [
                {
                    "rect": (0.40, 1.54, 4.02, 2.60), "hdr_fill": "0078D4", "border": "60A5FA",
                    "header": "Measured & List-Priced Specialist Usage",
                    "lines": [
                        ("• Routing Engine: 0 tokens by construction.", 9.5, "047857", True, False),
                        ("• 6 BE-01 Pressure Shifts (5 workers each):", 9.2, "0F172A", True, False),
                        ("  22,189 to 26,635 tokens · 10 to 11 calls · 50 to 58s compute.", 8.8, "334155", False, False),
                        ("• Priced from measured usage: US$0.016 to US$0.018 / shift.", 9.2, "005A9E", True, False),
                        ("• 5-Site Live Workday (24 Nov): 7 workers, 36,675 tokens = US$0.0241 priced.", 8.8, "334155", False, False),
                    ],
                },
                {
                    "rect": (4.65, 1.54, 4.02, 2.60), "hdr_fill": "0B2545", "border": "64748B",
                    "header": "Pilot Cost Model vs 900-Site Scale (Modelled)",
                    "lines": [
                        ("• Monthly Pilot Run Cost: ~US$244 / mo (Modelled, not billed).", 9.2, "0F172A", True, False),
                        ("• 59% of run cost is chat/voice host readiness (US$4.75/d).", 8.8, "334155", False, False),
                        ("• Preparation Value: US$1,275 gross -> 40% haircut -> ~US$765/mo.", 9.0, "334155", False, False),
                        ("• Break-even: ~70 site work items/mo (32% of projected 218).", 9.0, "005A9E", True, False),
                        ("• 900 Sites (Modelled): ~US$16/d ephemeral vs ~US$2,850/d for 600 standing agents.", 8.8, "9A3412", True, False),
                    ],
                },
                {
                    "rect": (8.90, 1.54, 4.03, 2.60), "hdr_fill": "5C2D91", "border": "A78BFA",
                    "header": "Runtime Spend & Budget Guardrails",
                    "lines": [
                        ("• PreCallBudgetGuard (ChatMiddleware in Python worker):", 9.2, "4C1D95", True, False),
                        ("  Estimates input tokens & clamps max_tokens BEFORE each call.", 8.8, "334155", False, False),
                        ("• Hard per-task caps: 30,000 tokens · 3,000 out · 8 tools · $0.05.", 8.8, "0F172A", True, False),
                        ("• Gateway backpressure: refuses dispatches when queue hits 40.", 8.8, "334155", False, False),
                        ("• Assistant live-shift cap: FLUX_TOOL_LIVE_SHIFTS_PER_HOUR = 6 (fails closed).", 8.8, "334155", False, False),
                    ],
                },
                {
                    "rect": (0.40, 4.35, 12.53, 2.47), "hdr_fill": "1E293B", "border": "94A3B8",
                    "header": "Agent 365 SDK 2.0, MCP Verb Governance & Correlated Observability",
                    "lines": [
                        ("• Agent 365 Teammate Host (catalyst-a365): runs Agent 365 SDK 2.0 with OpenTelemetry exporter, Application Insights, and Log Analytics.", 9.3, "0F172A", True, False),
                        ("• Four Microsoft Agent 365 MCP Servers (ToolingManifest.json): mcp_MailTools, mcp_CalendarTools, mcp_TeamsServer, mcp_WordServer.", 9.1, "334155", False, False),
                        ("• Read-Only Verb Policy (mcpPolicy.ts): strips server prefix and allows only read verbs (get/list/search/read/query) under USE_AGENTIC_AUTH=true; blocks write/unknown verbs.", 9.1, "005A9E", True, False),
                        ("• Single Redaction & Flight Recorder Path: tokens stripped and emails masked (a***@domain) at source across logs, Agent Mind, and correlated gate refusal audits.", 9.1, "334155", False, False),
                    ],
                },
            ],
            "Azure Billing Was Not Queried  |  Tokens & Seconds = Measured  |  Dollars = Priced from Measured Usage or Modelled",
        )

        # Build Slide 4: Security Threat Model, Copy Gate & Pre-Pilot Readiness
        s4 = build_detail_slide(
            "Catalyst Reference Architecture · Security & Copy Gate",
            "Five Trust Boundaries, The 7-Invariant Copy Test & Pre-Pilot Disclosures",
            "Why governance doesn't copy automatically across blueprints or hosts, and how every release is gated",
            [
                {
                    "rect": (0.40, 1.54, 6.15, 2.65), "hdr_fill": "107C41", "border": "34D399",
                    "header": "Verified Controls at Build b824218 (28 November Hardening)",
                    "lines": [
                        ("• Boundary 1 (Browser -> Host): EasyAuth + HMAC session; auth-sweep tests every route (8/8 on both live hosts).", 9.0, "0F172A", True, False),
                        ("• Boundary 2 (Model -> Tools): Approvals in NEVER_MODEL_TOOLS; mail/Teams/calendar draft-only; live-contact tools staged at L2 gates.", 9.0, "334155", False, False),
                        ("• Boundary 3 (Gate Decisions): Named role owner (HITL_GATE_OWNERS) + 15m HMAC card + SHA-256 digest (7/7 local probe).", 9.0, "065F46", True, False),
                        ("• Boundary 4 & 5 (Worker Plane & Webhooks): Keyless Entra JWT, private endpoints, closure scope, OIDC/Entra webhook auth (6/6).", 9.0, "334155", False, False),
                        ("• Automated Suites: 90/90 governance harness · 87/87 worker pytest · 31/31 plane smoke · 13/13 clean-copy portability.", 9.0, "0F172A", True, False),
                    ],
                },
                {
                    "rect": (6.78, 1.54, 6.15, 2.65), "hdr_fill": "C2410C", "border": "FB923C",
                    "header": "Candid Pre-Pilot Disclosures (White Paper §6, Table D2 & D3)",
                    "lines": [
                        ("• Hosted Signed-In Decision Probe & 2-Instance Store: run probe signed in on pilot host; add conditional Cosmos writes on Teams/draft paths.", 9.0, "9A3412", True, False),
                        ("• Study & Site Owner Mapping: bind gate owners by study + site (not role alone) and tie Teams card sender to bot token.", 9.0, "334155", False, False),
                        ("• Workday Delivery & MCP Host Flag: lock off delivery on model-started workdays; align USE_AGENTIC_AUTH=true on web host.", 9.0, "334155", False, False),
                        ("• Digest & Redaction Completeness: cover full rationale/long drafts in card digest; route 3 console lines through redaction.", 9.0, "334155", False, False),
                        ("• Regulated Sponsor Entry: EU-only model processing, blinded-data separation test, and sponsor Quality/Privacy GxP review.", 9.0, "0F172A", True, False),
                    ],
                },
                {
                    "rect": (0.40, 4.40, 12.53, 2.42), "hdr_fill": "0B2545", "border": "64748B",
                    "header": "The 7-Invariant Black-Box Copy Gate (Required Entry & Exit Criterion for the 90-Day Belgian Shadow Pilot)",
                    "lines": [
                        ("1. Authenticated Entry  |  2. Model Cannot Approve  |  3. Stale, Expired & Replayed Cards Refused  |  4. Only Named Gate Owner Decides", 9.3, "005A9E", True, False),
                        ("5. No Unauthorised External Side Effect  |  6. Bounded Task Scope & Spend  |  7. Redacted, Correlated Audit Trail", 9.3, "005A9E", True, False),
                        ("• Bidirectional Rule: Every invariant tests BOTH a refused invalid path AND a legitimate owner action succeeding once on the destination host.", 9.1, "0F172A", True, False),
                        ("• Immediate Pilot Stop Rule: Any scope leakage or false authority halts the 90-day read-only Belgian shadow pilot (2 studies, 5 sites).", 9.1, "991B1B", True, False),
                    ],
                },
            ],
            "A Control Survives a Copy Only If Its Absence Fails a Test  |  Section D White Paper: Governance Doesn't Copy",
        )

        slides_dir = os.path.join(unpacked, "ppt", "slides")
        rels_dir = os.path.join(slides_dir, "_rels")
        for idx, sb in enumerate([s1, s2, s3, s4], 1):
            open(os.path.join(slides_dir, f"slide{idx}.xml"), "w", encoding="utf-8").write(sb.to_slide_xml())
            open(os.path.join(rels_dir, f"slide{idx}.xml.rels"), "w", encoding="utf-8").write(sb.to_rels_xml())

        # Clean unused media/orphans and remove any dangling Override entries from [Content_Types].xml
        subprocess.check_call(["python", os.path.join(SKILL_DIR, "clean.py"), unpacked])
        ct_path = os.path.join(unpacked, "[Content_Types].xml")
        ct_doc = md.parse(ct_path)
        for ov in list(ct_doc.getElementsByTagName("Override")):
            part = ov.getAttribute("PartName").lstrip("/")
            if not os.path.exists(os.path.join(unpacked, *part.split("/"))):
                ov.parentNode.removeChild(ov)
        open(ct_path, "w", encoding="utf-8").write(ct_doc.toxml())

        # Replace leftover MCRA template metadata in docProps/app.xml and docProps/core.xml
        app_path = os.path.join(unpacked, "docProps", "app.xml")
        if os.path.exists(app_path):
            app_xml = open(app_path, encoding="utf-8").read()
            app_xml = _re.sub(r"<Slides>\d+</Slides>", "<Slides>4</Slides>", app_xml)
            app_xml = app_xml.replace("Cybersecurity Reference Architecture - Build", "Catalyst Reference Architecture on Microsoft Azure")
            app_xml = app_xml.replace("Cybersecurity Reference Architecture", "Catalyst Reference Architecture")
            open(app_path, "w", encoding="utf-8").write(app_xml)
        core_path = os.path.join(unpacked, "docProps", "core.xml")
        if os.path.exists(core_path):
            core_xml = open(core_path, encoding="utf-8").read()
            core_xml = _re.sub(r"<dc:title>.*?</dc:title>|<dc:title\s*/>", "<dc:title>Catalyst Reference Architecture on Microsoft Azure</dc:title>", core_xml, flags=_re.DOTALL)
            core_xml = _re.sub(r"<dc:subject>.*?</dc:subject>|<dc:subject\s*/>", "<dc:subject>Case Study 7: Governed Autonomous Clinical Trial Site Operations</dc:subject>", core_xml, flags=_re.DOTALL)
            core_xml = _re.sub(r"<dc:creator>.*?</dc:creator>|<dc:creator\s*/>", "<dc:creator>Graham Hosking</dc:creator>", core_xml, flags=_re.DOTALL)
            core_xml = _re.sub(r"<cp:lastModifiedBy>.*?</cp:lastModifiedBy>|<cp:lastModifiedBy\s*/>", "<cp:lastModifiedBy>Graham Hosking</cp:lastModifiedBy>", core_xml, flags=_re.DOTALL)
            open(core_path, "w", encoding="utf-8").write(core_xml)

        os.makedirs(os.path.dirname(OUT_PPTX), exist_ok=True)
        if os.path.exists(OUT_PPTX):
            os.remove(OUT_PPTX)
        subprocess.check_call(["python", os.path.join(SKILL_DIR, "office", "pack.py"), unpacked, OUT_PPTX, "--original", tmp_orig])

        # Write Markdown companion (required by user's document-classification rule)
        os.makedirs(os.path.dirname(OUT_PNG), exist_ok=True)
        write_markdown_companion()
        print("Packed clean PPTX:", OUT_PPTX)
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)


def write_markdown_companion() -> None:
    md_text = """# Catalyst Reference Architecture (Markdown Companion)

Companion to [`Catalyst-Reference-Architecture.pptx`](Catalyst-Reference-Architecture.pptx) and [`images/catalyst-reference-architecture.png`](images/catalyst-reference-architecture.png). Built on the Microsoft Reference Architecture layout so panel judges can inspect how Case Study 7, Mission Control, the deterministic Flux engine, the ephemeral Python worker plane, Cost Management, Agent 365 observability, Microsoft Entra ID, and the 7-invariant Copy Gate connect on Azure.

All sponsor records (Zennevalle Pharma NV), sites, and people are synthetic. Case improvements are targets, not achieved clinical outcomes. Worker tokens, calls, and compute seconds are measured; dollar figures are priced from measured usage at public list rates or modelled from stated assumptions, never billed.

![Catalyst Reference Architecture](images/catalyst-reference-architecture.png)

## Slide 1: Master Catalyst Reference Architecture

- **Study Operations & Human Oversight (Mission Control):**
  - **Sponsor Gate Owners (L2 / L3):** Site Lead (Elise Claes), Site Clinician (Hannelore Maes), Data Manager (Lena Vermeulen), Sponsor Signatory (Robbe Janssens, escalating to Dr Anouk de Smet).
  - **Executive Governance:** Head of Clinical Development (executive sponsor) and Chief Medical Officer (approval authority).
  - **Catalyst Mission Control & Agent Mind:** `Catalyst` and `Operations` lenses, SHA-256 digest-bound approvals, 15-minute HMAC-SHA256 signed cards, chronological flight recorder, and provenance chips (`Synthetic`, `Measured`, `Priced`, `Modelled`, `Target`, `Sourced`).
  - **Five Case Study 7 Workstreams:** Start-Up (`L3`, no site activation), Recruitment (`L2`, aggregate trends only, zero EHR or participant contact), Risk-Based Monitoring (`L4`, reversible internal review only), Query Resolution (`L3`, drafts only, zero EDC edits), and CTIS Preparation (`L3`, cover checklist, human signs).
- **Human Surfaces, Microsoft 365 MCP & Agent 365:**
  - **Voice, Avatar & Calling:** Azure AI Services Voice Live (`gpt-5`) with `VoiceTurnGate`, Azure Speech and D-ID avatars with verified accessibility modes, and an audio-only ACS Teams Call Automation bridge (`gpt-realtime-mini`) with zero tools.
  - **Four Agent 365 MCP Servers (`ToolingManifest.json`):** `mcp_MailTools`, `mcp_CalendarTools`, `mcp_TeamsServer`, and `mcp_WordServer`, governed by `mcpPolicy.ts` (read-only verb allowlist under `USE_AGENTIC_AUTH=true`) and `notificationPolicy.ts` (linear-time untrusted input wrapping).
  - **Agent 365 (`catalyst-a365`):** Agent 365 SDK 2.0 teammate host, OpenTelemetry observability exporter, and blueprint identity.
  - **Authority & Gate Enforcement Bus:** `HITL_GATE_OWNERS`, `NEVER_MODEL_TOOLS`, constant-time secret comparison, and `auth-sweep` (`90/90` governance tests).
- **Flux Deterministic Engine (`0` Model Calls):**
  - **CorpGen Flux Kernel:** `@corpgen/flux-runtime` (`7,553` bytes, byte-identical across four locations), `manifest.json`, and `workcards.json`.
  - **2-Stage Trigger Filter:** In the 24 November five-site live workday, `BE-01` started `5` workers, `DE-01` started `2`, and routine sites `NL-01`, `ES-01`, and `PL-01` started `0` workers and used `0` engine tokens; missing signals become explicit holds.
  - **Task Minting Gateway (`catalyst-flux-gateway`):** Validates keyless Entra JWTs (`Catalyst.Dispatch`), rejects extra caller fields with `HTTP 422`, mints persona/tools/limits from `catalogue.py`, and hashes a canonical `SHA-256` digest (queue cap `40`).
- **Azure Cloud Topology (Diamond Subscription):**
  - **Persistent Supervisor Plane (`rg-morgan-clone-diamond`, Sweden Central):** `catalyst-mission-control` and `catalyst-a365` on Linux **Basic B1** (`Always On`), regional VNet `vnet-catalyst-clone-pmwavw45`, and Private Endpoint `pe-cosmos-morgan-clone` (`agentStorage.backend=cosmos`, `reachable=true`).
  - **Ephemeral Worker Plane (`rg-morgan-ephemeral-diamond`, East US 2):** VNet `morgandia-vnet-7qrlivt5`, Queue `catalyst-specialist-tasks`, **KEDA** (`5s` poll, max `10`), `catalyst-specialist-job` (**Python 3.12 · Microsoft Agent Framework · `FoundryChatClient` on `gpt-5-mini`**), and three Private Endpoints (`pe-blob`, `pe-queue`, `pe-cosmos`) with public access disabled.
  - **Azure PaaS Services:** Microsoft Foundry (`gpt-5`, `gpt-5-mini`), Voice Live & Speech, Azure Communication Services, RBAC-only Key Vault (`kv-cap3-did-dia943d` via `pe-cap3-did`), Azure Container Registry, Cosmos DB & Blob Storage, and Application Insights + Log Analytics.
- **Data Governance, Grounding & Microsoft Entra ID:**
  - Closure-bound site tools (no `site_id` argument exposed to the model), verbatim `evidenceRef` set-membership check, single source-redaction pipeline (`a***@domain`), EU-only pilot residency gate, blinded data separation, and keyless Managed Identity / cached JWKS auth.
- **Cross-Cutting Safety, Cost Management & Copy Gate:**
  - **Safety Boundary:** Preparation is not permission; never activates a site, signs CTIS, contacts patients, reads EHR, or edits EDC.
  - **Cost Management & Token Economics:** `PreCallBudgetGuard` (`30k` tokens, `8` tools, `$0.05` cap), `0` engine calls, `~1.7` US cents per 5-worker shift priced from measured usage (`22,189` to `26,635` tokens), `~US$244/month` modelled pilot run cost (59% readiness) vs `~US$765/month` modelled preparation value (after 40% haircut), and `~US$16/day` ephemeral vs `~US$2,850/day` standing across 900 sites (modelled).
  - **Copy Gate (`Governance Doesn't Copy`):** 7-invariant bidirectional black-box suite (`7/7` local probe, `8/8` anonymous smokes on both hosts, `31/31` worker-plane smoke) plus `7` disclosed open pre-pilot items (`E26`) gated before reading any sponsor record.

## Slide 2: End-to-End Live Shift & Ephemeral Specialist Execution Sequence

- **1 · Supervisor & Deterministic Selection (`0` LLM):**
  - Signed-in operator triggers the `BE-01` Pressure shift on `catalyst-mission-control`.
  - Portable `@corpgen/flux-runtime` (`7.5 KB`) evaluates `workcards.json` and `manifest.json` with zero model calls in the router, so routes cannot hallucinate.
  - Any null non-document signal becomes an explicit hold rather than a guess (`24 Nov` 5-site workday: `BE-01` started `5`, `DE-01` started `2`, and routine sites `NL-01`, `ES-01`, and `PL-01` started `0` workers).
- **2 · Keyless Entra Bridge & Gateway Minting:**
  - App Service Managed Identity acquires an Entra JWT for `api://catalyst-flux-gateway` (`Catalyst.Dispatch` role), validated via cached RS256 JWKS with zero shared secrets.
  - Closed request schema refuses extra caller fields (`HTTP 422`); server-owned `catalogue.py` mints persona, read tools, and limits, hashed into a canonical `SHA-256` idempotency digest.
- **3 · KEDA Scale-from-Zero & Python Agent Framework:**
  - Storage Queue `catalyst-specialist-tasks` (cap `40`) wakes KEDA (`5s` poll) to launch one isolated Python 3.12 Azure Container Apps Job container (`0.5 vCPU`, `1 GiB`, `150s` timeout, Cosmos DB ETag lease).
  - Runs Microsoft Agent Framework (`FoundryChatClient` on `gpt-5-mini`) with closure-bound site tools over Private Endpoints.
- **4 · Verbatim Grounding, Dissent Preservation & Create-Only Output:**
  - Every tool read records a verbatim `evidenceRef` (`etmf:`, `ctms:`, `edc:`, `ctis:`); unread citations are stripped and a finding with zero valid refs fails closed.
  - Structured `fluxNoteVerdict` (`confirmed`, `not-confirmed`, `inconclusive`) is preserved alongside Flux's note, including the retained dissent run where the CTIS worker flagged an unsigned delegation log blocking sign-off.
  - Output and measured usage are written create-only to Blob Storage, and the container exits (`0` running).
- **5 · SHA-256 Digest-Bound Human Gate & Measured Timing:**
  - Specialist drafts attach to the pending gate and update its `SHA-256` content digest so stale cards are refused automatically.
  - Measured across `6` `BE-01` shifts: `48` to `107s` wall clock (`23` to `93s` KEDA cold start; `10` to `14s` model/tool work). Zero clinical signatures, EDC writes, or participant outreach execute without a named person.

## Slide 3: Cost Management, Token Economics & Agent 365 Observability

- **Measured & List-Priced Specialist Usage:**
  - Routing engine: `0` tokens by construction.
  - `6` `BE-01` pressure shifts (`5` workers each): `22,189` to `26,635` tokens, `10` to `11` model calls, `50` to `58s` compute; priced from measured usage at list rates: `US$0.016` to `US$0.018` per shift (`~1.7` US cents).
  - `24 Nov` 5-site live workday: `7` workers, `36,675` tokens = `US$0.0241` priced from measured usage.
- **Pilot Cost Model vs 900-Site Scale (Modelled):**
  - Monthly pilot run cost: `~US$244/month` (modelled, not billed; `59%` is chat/voice host readiness at `US$4.75/day`) against `~US$765/month` modelled preparation-time value after a `40%` realism haircut (`US$1,275` gross; break-even `~70` items/month).
  - Across `900` sites (modelled): `~US$16/day` ephemeral workers vs `~US$2,850/day` for `600` standing agents (`5` specialists × `120` studies).
- **Runtime Spend & Budget Guardrails:**
  - `PreCallBudgetGuard` (`ChatMiddleware` in Python worker) estimates input tokens and clamps `max_tokens` before every call (`30,000` tokens, `3,000` output tokens, `8` tool calls, `US$0.05` ceiling).
  - Queue cap `40` at gateway and `FLUX_TOOL_LIVE_SHIFTS_PER_HOUR = 6` on chat-initiated shifts.
- **Agent 365 SDK 2.0, MCP Verb Governance & Correlated Observability:**
  - `catalyst-a365` runs Agent 365 SDK 2.0 with OpenTelemetry exporter, Application Insights, and Log Analytics.
  - Four Microsoft Agent 365 MCP servers (`mcp_MailTools`, `mcp_CalendarTools`, `mcp_TeamsServer`, `mcp_WordServer`) governed by `mcpPolicy.ts` read-verb filter (`USE_AGENTIC_AUTH=true`) and single source-redaction flight recorder (`a***@domain`).

## Slide 4: Five Trust Boundaries, The 7-Invariant Copy Test & Pre-Pilot Disclosures

- **Verified Controls at Build `b824218` (28 November Hardening):**
  - Boundary 1 (Browser to Host): EasyAuth + HMAC session; `auth-sweep` checks every route (`8/8` anonymous smokes on both live hosts).
  - Boundary 2 (Model to Tools): Approvals in `NEVER_MODEL_TOOLS`; mail/Teams/calendar draft-only; live-contact tools staged at L2 gates.
  - Boundary 3 (Gate Decisions): Named role owner (`HITL_GATE_OWNERS`) + `15m` HMAC card + `SHA-256` digest (`7/7` local decision probe).
  - Boundaries 4 & 5 (Worker Plane & Webhooks): Keyless Entra JWT, private endpoints, closure-bound scope, OIDC/Entra webhook auth (`6/6`).
  - Automated suites: `90/90` governance harness, `87/87` worker pytest, `31/31` plane smoke, `13/13` clean-copy portability.
- **Candid Pre-Pilot Disclosures (White Paper §6, Table D2 & D3):**
  - Run signed-in decision probe on pilot host and add conditional Cosmos writes across 2+ instances on Teams/draft paths.
  - Bind gate owners by study + site (not role alone) and bind Teams card sender to bot token.
  - Lock off delivery on model-started workdays, align `USE_AGENTIC_AUTH=true` on web host, cover full rationale/long drafts in card digest, and route `3` remaining console lines through redaction.
  - Confirm EU-only model processing/storage, blinded-data separation test, and sponsor Quality/Privacy GxP review before reading sponsor data.
- **The 7-Invariant Black-Box Copy Gate:**
  - 1. Authenticated Entry · 2. Model Cannot Approve · 3. Stale, Expired & Replayed Cards Refused · 4. Only Named Gate Owner Decides · 5. No Unauthorised External Side Effect · 6. Bounded Task Scope & Spend · 7. Redacted, Correlated Audit Trail.
  - Bidirectional rule (both invalid refusal and valid owner action verified on destination host) and immediate stop rule on the 90-day read-only Belgian shadow pilot (`2` studies, `5` sites).
"""
    with open(OUT_MD, "w", encoding="utf-8", newline="\n") as f:
        f.write(md_text)


if __name__ == "__main__":
    build_all()
