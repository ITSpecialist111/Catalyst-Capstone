"""Build only the distinct executive fallback. Never opens Office or writes a source deck."""
import argparse
import copy
import hashlib
import io
import re
import zipfile
from datetime import datetime
from pathlib import Path

from lxml import etree as ET
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR
from pptx.util import Inches, Pt

from show import LINKS, SHOW

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / "Catalyst-Capstone-Live-Visual.pptx"
BASE_HASH = "68f2e47cf2c6a6aff65b75a25af34b20672b9ae642e3c2b78b09219154d231ab"
OUT = HERE / "Catalyst-Capstone-CXO-Fallback.pptx"
MD = OUT.with_suffix(".md")
P = "http://schemas.openxmlformats.org/presentationml/2006/main"
A = "http://schemas.openxmlformats.org/drawingml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
VT = "http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"
T = {"p": P, "a": A, "r": R}
INK, WHITE, MUTED, TEAL, WARM = "101719", "F4F6F4", "B7C4C5", "65D5C7", "F0C27A"
DARK_TEAL, MOSS, PAPER = "075E59", "44585B", "F1F4F1"
tag = lambda n, k: f"{{{n}}}{k}"
sha = lambda b: hashlib.sha256(b).hexdigest()


def tm(s):
    return f"{s // 60}:{s % 60:02}"


def spoken(beats):
    return round(sum(len(b.say.split()) for b in beats) * 60 / 144)


def sources(keys):
    return " · ".join(f"[{LINKS[k][0]}]({LINKS[k][1]})" for k in keys.split())


def box(slide, name, x, y, w, h, fill, border=None):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.name = name
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor.from_string(fill)
    if border:
        shape.line.color.rgb = RGBColor.from_string(border)
        shape.line.width = Pt(0.65)
    else:
        shape.line.fill.background()
    shape.shadow.inherit = False
    return shape


def text(slide, name, value, x, y, w, h, size, colour, *, bold=False, light=False):
    shape = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    shape.name = name
    frame = shape.text_frame
    frame.margin_left = frame.margin_right = frame.margin_top = frame.margin_bottom = 0
    frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    frame.word_wrap = True
    frame.text = value
    for para in frame.paragraphs:
        para.space_before = para.space_after = Pt(0)
        for run in para.runs:
            run.font.name = "Segoe UI Light" if light else "Segoe UI"
            run.font.size = Pt(size)
            run.font.bold = bold
            run.font.color.rgb = RGBColor.from_string(colour)
    return shape


def background(slide, colour):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor.from_string(colour)


def decision_card(slide, x, *, pilot_test=False):
    # Native, explicitly matched objects: static readers see the same card on each host.
    box(slide, "!!decision-paper", x, 2.67, 3.64, 0.87, "F0E2C8" if pilot_test else "E4EBE4")
    accent = "654500" if pilot_test else DARK_TEAL
    box(slide, "!!decision-tab", x + 0.20, 2.88, 0.09, 0.39, accent)
    text(slide, "!!decision-type", "PILOT HOST  /  REQUIRED, NOT YET PROVEN" if pilot_test else "REVIEW REQUEST", x + 0.40, 2.76, 3.05, 0.22, 8.5, accent, bold=True)
    text(slide, "!!decision-title", "Query clarification", x + 0.40, 3.00, 3.05, 0.38, 17.5, INK, bold=True)


def bridge(prs, destination, morph):
    s = prs.slides.add_slide(prs.slide_layouts[0])
    background(s, INK)
    text(s, "step", "THE COPY TEST   /   " + ("02   DESTINATION" if destination else "01   SOURCE"), .5, .28, 8.9, .27, 10, TEAL, bold=True)
    headline = "Prove the decision on the pilot host." if destination else "42 tests passed. Who could approve?"
    sub = ("Required, not yet proven on the pilot host: independently test both directions." if destination else
           "A decision could carry a human name without the sponsor’s authority.")
    text(s, "headline", headline, .5, .68, 9.0, .66, 31, WHITE, light=True)
    text(s, "subhead", sub, .53, 1.49, 8.95, .41, 15, MUTED)
    for x, label, name, fill in [
        (.50, "PILOT HOST   /   REFUSAL TEST" if destination else "SOURCE   /   DEMO TENANT", "source", "233035"),
        (5.15, "PILOT HOST   /   OWNER TEST" if destination else "DESTINATION   /   PILOT HOST", "host", "1A3537"),
    ]:
        box(s, "!!lane-" + name, x, 2.08, 4.35, 2.38, fill)
        text(s, "!!label-" + name, label, x + .24, 2.24, 3.92, .23, 9.5, MUTED, bold=True)
    if destination:
        text(s, "refusal", "Wrong owner", .77, 2.71, 3.72, .62, 24, WHITE, light=True)
        decision_card(s, 5.42, pilot_test=True)
        left, right = "Must refuse. Record unchanged.", "Must accept the owner’s decision once."
        footer = "28 Nov: two hosts passed 8/8 anonymous checks each; 7/7 signed-in steps were local."
        verdict = "SEVEN OPEN GAPS  /  NO RELEASE"
    else:
        decision_card(s, .77)
        text(s, "missing-receipt", "New people.\nNew permissions.", 5.42, 2.64, 3.78, .92, 19.5, WHITE, light=True)
        left, right = "Any signed-in user could decide.", "The sponsor still needs proof."
        footer = "21 Nov: nine defects fixed in the demo build. Six came with the blueprint; three were new."
        verdict = "OBSERVED  /  SYNTHETIC RECORDS"
    text(s, "lane-source-result", left, .77, 3.77, 3.79, .44, 13.2, WHITE, bold=True)
    text(s, "lane-host-result", right, 5.42, 3.77, 3.85, .44, 13.2, WHITE, bold=True)
    text(s, "verdict", verdict, .52, 4.66, 8.96, .24, 9.5, WARM if destination else TEAL, bold=True)
    text(s, "receipt-limit", footer, .52, 4.97, 8.94, .36, 12, MUTED)
    if destination:
        tr = copy.deepcopy(morph)
        tr.xpath('//*[local-name()="transition"]')[0].set(tag("http://schemas.microsoft.com/office/powerpoint/2010/main", "dur"), "1150")
        s._element.append(tr)
    return s


def decision(prs):
    s = prs.slides.add_slide(prs.slide_layouts[0])
    background(s, PAPER)
    text(s, "decision-kicker", "THE DECISION   /   CHIEF MEDICAL OFFICER", .5, .28, 9, .27, 10, DARK_TEAL, bold=True)
    text(s, "decision-headline", "Approve shadow work, not live decisions.", .5, .69, 9.02, .67, 30, INK, light=True)
    box(s, "pilot-scope", .50, 1.61, 2.42, 3.14, "183C3C")
    text(s, "pilot-term", "90", .73, 1.82, 1.9, 1.05, 66, WHITE, light=True)
    text(s, "pilot-unit", "DAYS  /  BELGIUM", .76, 2.97, 2.02, .29, 10.4, TEAL, bold=True)
    text(s, "pilot-sites", "2 studies\n5 sites", .74, 3.42, 1.91, .80, 19, WHITE)
    text(s, "pilot-limit", "READ ONLY", .76, 4.33, 1.90, .22, 9, TEAL, bold=True)
    x, w = 3.20, 6.26
    blocks = [
        (1.59, "Before the first sponsor record", "Fix and retest seven gaps. Independently test the pilot host.\nEU-only storage and processing; test blinded-data separation.\nQuality and Privacy confirm what may be read.", .93),
        (3.02, "Before day one", "Name gate owners. Agree the baseline and thresholds for net\npreparation time and drafts accepted without rework.", .58),
        (4.04, "At day 90", "Require both thresholds, owner tests and independent clinical\nquality sign-off. Only then consider supervised gates.", .58),
    ]
    for i, (y, label, body, h) in enumerate(blocks):
        text(s, f"stage-{i}", label, x, y, w, .29, 14, DARK_TEAL, bold=True)
        text(s, f"condition-{i}", body, x, y + .33, w, h, 12.5, INK)
    box(s, "stop-band", .50, 5.03, 9.00, .40, "D5E4DD")
    text(s, "stop", "STOP AT ANY POINT: scope leakage or false authority.", .67, 5.06, 8.64, .31, 12.3, "174B47", bold=True)
    return s


def patch_text(slide, name, *lines):
    """Keep the original author's layout and type per paragraph; supply explicit text runs."""
    shape = next(sh for sh in slide.shapes if sh.name == name)
    paras = shape.text_frame.paragraphs
    assert len(paras) == len(lines), (name, len(lines), len(paras))
    for para, parts in zip(paras, lines):
        parts = (parts,) if isinstance(parts, str) else parts
        runs = list(para.runs)
        assert 0 < len(parts) <= len(runs), (name, parts, len(runs))
        for run, value in zip(runs, parts):
            run.text = value
        for run in runs[len(parts):]:
            para._p.remove(run._r)


def scoped_edits(slides):
    patch_text(slides[3], "Text 3", "Case Study 7 is fictional. These are scenario baselines, not industry statistics or pilot results.")
    patch_text(slides[4], "Text 2", "EUR 20–40M per Phase III month brought forward. Case premise, not savings.")
    patch_text(slides[8], "Text 4", "40% less start-up time. Statutory clocks do not move.")
    patch_text(slides[8], "Text 10", "Monitoring cost per patient; risk-based, not calendar-driven.")
    patch_text(slides[8], "Text 11", "Fourth target: faster CTIS turnaround. None is an achieved result.")
    patch_text(slides[8], "Text 12", "Measure early indicators in shadow.", "Ninety days cannot prove a seven-month outcome.")
    patch_text(slides[10], "Text 4", "One site per task", "Wider isolation still to test.")
    patch_text(slides[11], "proof-note-2", "A specialist drafts; the gate stays pending. No sponsor system was read.")
    patch_text(slides[11], "render-note", "One recorded shift: BE-01, 23 Nov 2026. Seconds from dispatch. Receipt E12.", "Synthetic records in real services. List pricing, not a bill.")
    patch_text(slides[12], "Text 2", "2.4¢", "specialists, five sites", "PRICED  ·  NOT BILLED")
    patch_text(slides[12], "Text 3", "36,675", "tokens in 15 calls", "workers: 5 / 2 / 0 / 0 / 0", "MEASURED  ·  24 NOV")
    patch_text(slides[12], "Text 4", "≈US$765", "prep time / month", "MODELLED VALUE")
    patch_text(slides[12], "Text 5", "≈US$244", "platform / month", "MODELLED RUN COST")
    patch_text(slides[12], "Text 6", "Modelled: ~US$16/day on demand at 900 sites", "vs ~US$2,850/day standing (120 protocols).")
    patch_text(slides[12], "render-note", "Dial: engine calls only. Illustrative CGI; synthetic data.", "Scale figures: specialists only; portfolio not tested.")
    # Mask the old gauge's unqualified “tokens: 0” with the two recorded call counts, on the gauge itself.
    box(slides[12], "gauge-nameplate", 4.56, 3.09, 4.14, .77, "183C3C", "416361")
    text(slides[12], "gauge-record", "24 NOV   /   FIVE-SITE WORKDAY", 4.70, 3.15, 3.85, .23, 9.5, TEAL, bold=True)
    text(slides[12], "gauge-counts", "Flux engine: 0 calls · Specialists: 15 calls", 4.70, 3.42, 3.85, .32, 14, WHITE, bold=True)
    for pic in slides[12]._element.xpath(".//p:pic/p:nvPicPr/p:cNvPr[@descr]"):
        if pic.get("descr"):
            pic.set("descr", "Illustrative gauge with a nameplate: routing engine, zero model calls; specialists, fifteen model calls in the five-site workday of 24 November.")
    patch_text(slides[16], "!!kicker", "GOVERNANCE DOESN’T COPY")
    patch_text(slides[16], "!!headline", ("Reuse the platform. ", "Re-test authority."))
    patch_text(slides[16], "Text 5", "ON EVERY NEW HOST", "Re-test who decides.")
    patch_text(slides[13], "!!kicker", "SEPARATE PRODUCT DEMO  ·  15 MINUTES")
    patch_text(slides[13], "!!headline", ("Mission Control: ", "from receipt to gate."))
    patch_text(slides[13], "Text 2", "Read the saved receipt.", " ", "Find the gate. Leave it pending.")
    patch_text(slides[13], "Text 3", "The films illustrate an earlier interface. The capture deck shows the product.")
    patch_text(slides[13], "Text 4", "No app or audio?", "Use the local", "Demo Backup.", "Return to slide 20.")
    for click in slides[13]._element.xpath(".//a:hlinkClick[@r:id]"):
        rid = click.get(tag(R, "id"))
        if rid:  # keep the native movie-play action with an empty relationship ID
            click.getparent().remove(click)
    for rel in list(slides[13].part.rels.values()):
        if rel.is_external and rel.reltype.endswith("/hyperlink"):
            slides[13].part.drop_rel(rel.rId)
    for run in next(sh for sh in slides[13].shapes if sh.name == "Text 4")._element.xpath(".//a:rPr"):
        run.set("u", "none")
    patch_text(slides[14], "!!kicker", "OPTIONAL Q&A  ·  THE AUDIT TRAIL")
    patch_text(slides[14], "Text 2", "01   Signal", "02   Scope", "03   Source", "04   Finding", "05   Gate", "06   Decision", "07   Receipt", "08   Audit trail")
    patch_text(slides[15], "!!headline", "A new channel needs", "its own proof.")
    patch_text(slides[15], "!!kicker", "OPTIONAL Q&A  ·  CHANNEL EVIDENCE")
    patch_text(slides[15], "Text 5", "A preview or call is not a verified decision.")
    old_scope = next(sh for sh in slides[17].shapes if sh.name == "Text 3")._element
    old_scope.getparent().remove(old_scope)
    box(slides[17], "close-scope-plate", .50, 2.61, 4.10, .83, "162527", "3A5151")
    text(slides[17], "close-pilot-scope", "90-day read-only pilot · 2 studies · 5 sites", .66, 2.72, 3.80, .30, 13, WHITE, bold=True)
    text(slides[17], "close-pilot-entry", "Belgium. No sponsor data until the checks pass.", .66, 3.08, 3.80, .24, 11.5, MUTED)
    patch_text(slides[17], "Text 4", "Who owns each gate?")
    for run in next(sh for sh in slides[17].shapes if sh.name == "Text 4").text_frame.paragraphs[0].runs:
        run.font.size = Pt(23)  # keep the ownership question on the dark portion of the photograph
    for part in (14, 15):
        slides[part]._element.set("show", "0")  # normal advance goes from the demonstration directly to the close


def note(b, number):
    return (f"{number:02}  |  {b.title}  |  Stage budget {tm(b.budget)}\n\n{b.say}\n\n"
            f"[Cue — not spoken] {b.cue}\n[Evidence — reviewer references] {b.sources}. "
            "Links in the matching offline Markdown.")


def normalise(package):
    # python-pptx preserves the template's extended properties verbatim. Refresh its count/title cache.
    app = ET.fromstring(package["docProps/app.xml"])
    app.find("{*}Slides").text = app.find("{*}Notes").text = str(len(SHOW))
    app.find("{*}HiddenSlides").text = "2"
    app.find("{*}HeadingPairs")[0][-1][0].text = str(len(SHOW))
    vector = app.find("{*}TitlesOfParts")[0]
    del vector[3:]
    for beat in SHOW:
        ET.SubElement(vector, tag(VT, "lpstr")).text = beat.title
    vector.set("size", str(len(vector)))
    package["docProps/app.xml"] = ET.tostring(app, xml_declaration=True, encoding="utf-8", standalone=True)
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w") as archive:
        for path, content in sorted(package.items()):
            info = zipfile.ZipInfo(path, (2026, 12, 3, 0, 0, 0))
            archive.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
    return data.getvalue()


def markdown(members, binary):
    result = ["# Catalyst: the conditional shadow pilot", "",
              "Offline PowerPoint route for the executive panel. The on-screen text, images’ descriptions and speaker notes below come from the revised package. The fictional sponsor and records are synthetic. Figures labelled target, priced or modelled are not outcomes, invoices or ROI. Original CGI and films are illustrative. **Reviewer use only.**", "",
              f"**Run of show:** slides 1–17 are **{tm(spoken(SHOW[:17]))} spoken at 144 wpm**; the stage budgets total **{tm(sum(b.budget for b in SHOW[:17]))}**, leaving **{tm(1200 - sum(b.budget for b in SHOW[:17]))}** in a 20:00 business slot for questions or a slow hand-off. These are estimates, not rehearsed timings. Give the decision on 16. Slide 17 opens the separate **15:00 demo**, not another business slide sequence.", "",
              "**With no browser, network or audio:** still present 1–17. Use the local [Demo Backup](../Catalyst-Capstone-Demo-Backup.pptx) or its [screen-by-screen text](../Catalyst-Capstone-Demo-Backup.md); show saved work and a pending gate, do not trigger work, calls, sends or decisions. After the demo advance from 17 directly to **20** (0:35 budget). Slides 18–19 are hidden Q&A (1:15 combined; use the slide navigator if requested). With no demo slot, jump from **16 directly to 20**. Without PowerPoint, use this script; the two card positions below do not require animation.", "",
              "**15:00 offline demo route** (presenter timeboxes, not new screenshots): 0:00–2:00, Backup **2** (what waits); 2:00–5:00, **4–5, 7** (receipt and evidence); 5:00–8:00, **8** (ask who decides; leave pending); 8:00–11:00, **11–14** (priced effort vs modelled value); 11:00–13:00, **18** (audit, not release proof); 13:00–15:00, **23** (what the pilot must establish). Then return to fallback **20**. Historical Teams/voice captures are not required.", "",
              "| Stage window | Slide | On stage |", "|---|---:|---|"]
    seconds = 0
    for no, b in enumerate(SHOW, 1):
        if no == 18:
            result += ["| **Separate 15:00** | — | **Product demo or historical captures; normal return is slide 20.** |"]
            seconds = 0
        result += [f"| {tm(seconds)}–{tm(seconds + b.budget)} | {no} | {b.title}" + (" (optional)" if no in (18, 19) else "") + " |"]
        seconds += b.budget
    for i, (b, slide) in enumerate(zip(SHOW, members), 1):
        result += ["", f"## {i:02} · {b.title}", "",
                   f"**Stage budget {tm(b.budget)}** · spoken estimate {tm(spoken([b]))} · " + sources(b.sources), "",
                   "**Say**", "", b.say, "", f"**Presenter cue (not spoken):** {b.cue}", "",
                   "<details><summary>Visible slide text and visual description</summary>", ""]
        for sh in slide._element.xpath("./p:cSld/p:spTree/p:sp"):
            chunks = [" ".join("".join(p.itertext(tag=tag(A, "t"))).split()) for p in sh.xpath("./p:txBody/a:p")]
            if any(chunks):
                result.append("- " + " / ".join(t for t in chunks if t))
        for pic in slide._element.xpath(".//p:pic/p:nvPicPr/p:cNvPr"):
            if pic.get("descr"):
                result.append("- Visual: " + pic.get("descr").strip())
        if b.part in (18, 19):
            result.append("- Native diagram: the same query-clarification card is on the " + ("right (pilot-host)" if b.part == 19 else "left (demo-tenant)") + " side of two host lanes.")
        if b.part == 20:
            result.append("- Native decision card: pilot scope on the left; three chronological conditions on the right; stop rule across the bottom.")
        result += ["", "</details>"]
    body = "\n".join(result) + "\n"
    return (body + f"\n<!-- build.py: PPTX sha256={sha(binary)}; body sha256={sha(body.encode())} -->\n").encode()


def generate():
    raw = BASE.read_bytes()
    if sha(raw) != BASE_HASH:
        raise SystemExit("The Live source differs from the audited file. Do not copy or overwrite a possibly classified/author-edited deck; re-audit first.")
    prs = Presentation(io.BytesIO(raw))
    slides = {n: slide for n, slide in enumerate(prs.slides, 1)}
    morph = slides[2]._element.xpath('./*[local-name()="AlternateContent"]')[0]
    scoped_edits(slides)
    slides[18], slides[19] = bridge(prs, False, morph), bridge(prs, True, morph)
    slides[20] = decision(prs)
    ids = list(prs.slides._sldIdLst)
    members = [slides[b.part] for b in SHOW]
    for i, (beat, slide) in enumerate(zip(SHOW, members), 1):
        prs.slides._sldIdLst.append(ids[beat.part - 1])
        notes = slide.notes_slide
        notes.notes_text_frame.text = note(beat, i)
        for num in notes._element.xpath('.//a:fld[@type="slidenum"]/a:t'):
            num.text = str(i)
    prs.core_properties.title = "Catalyst: the conditional shadow pilot"
    prs.core_properties.subject = "Executive PowerPoint fallback · synthetic evidence · reviewer use only"
    prs.core_properties.modified = datetime(2026, 12, 3)
    output = io.BytesIO()
    prs.save(output)
    with zipfile.ZipFile(output) as archive:
        package = {p: archive.read(p) for p in archive.namelist() if not p.endswith("/")}
    binary = normalise(package)
    return binary, markdown(members, binary)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true", help="rebuild in memory and compare both outputs, without writing")
    args = ap.parse_args()
    binary, doc = generate()
    if args.check:
        if OUT.read_bytes() != binary or MD.read_bytes().replace(b"\r\n", b"\n") != doc:
            raise SystemExit("The generated fallback or its Markdown differs from source.")
    else:
        if OUT.exists() or MD.exists():
            if not (OUT.is_file() and MD.is_file()):
                raise SystemExit("Incomplete previous output; preserve it and inspect before rebuilding.")
            old = MD.read_bytes().replace(b"\r\n", b"\n")
            body, sep, sig = old.rpartition(b"\n<!-- build.py: ")
            check = re.fullmatch(rb"PPTX sha256=([0-9a-f]{64}); body sha256=([0-9a-f]{64}) -->\n", sig)
            if not sep or not check or (sha(OUT.read_bytes()), sha(body)) != tuple(s.decode() for s in check.groups()):
                raise SystemExit("Existing fallback or Markdown was edited outside this build. Preserve it; do not overwrite.")
        OUT.write_bytes(binary)
        MD.write_bytes(doc)
    print(f"{len(SHOW)} slides. PPTX {sha(binary)}. Before demo: {tm(spoken(SHOW[:17]))} spoken; {tm(sum(b.budget for b in SHOW[:17]))} stage budget.")


if __name__ == "__main__":
    main()
