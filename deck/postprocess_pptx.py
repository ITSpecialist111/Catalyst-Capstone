#!/usr/bin/env python3
"""Post-process a pptxgenjs deck (pptxgenjs has no Morph or video-timing API).

  python postprocess_pptx.py <deck.pptx> <spec.json>      apply the spec in place
  python postprocess_pptx.py --inspect <deck.pptx>        print transitions, `!!` object names and media per slide

The spec is written by build.js:
  { "slides": { "<n>": { "transition": { "type": "morph" | "fade", "ms": 1800 },
                         "videos": [ { "name": "!!film", "alt": "...", "loop": true, "durMs": 6000 } ] } },
    "dedupe": true }

What it does, all in plain OOXML that PowerPoint itself writes:
  * Morph  : <mc:AlternateContent> / <p159:morph option="byObject"/> with a Fade fallback, after <p:clrMapOvr>.
  * Videos : a <p:timing> tree that plays the film automatically on slide entry, muted, optionally looping, no
             click-to-pause (a click on a full-bleed film must still advance the slide); alt text on the picture.
  * Hygiene: unique shape ids per slide (pptxgenjs can emit duplicates), byte-identical media merged into one part,
             decorative icons, hyperlinks that follow the text colour.
  Not touched on purpose: pptxgenjs writes <p:notesMasterIdLst> after <p:sldIdLst> in presentation.xml (the XSD wants it
  before). PowerPoint opens that order; moving it made PowerPoint report the file as corrupt (0x80070570), so it stays.
"""
import sys, json, zipfile, hashlib, re, copy
from lxml import etree

NS = {
    'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}
P = '{%s}' % NS['p']
ROOT_DECL = ' '.join('xmlns:%s="%s"' % kv for kv in NS.items())

MORPH_XML = (
    '<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
    '<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
    '<p:transition spd="slow" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" p14:dur="{ms}">'
    '<p159:morph option="byObject"/></p:transition></mc:Choice>'
    '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
FADE_XML = '<p:transition spd="med"><p:fade/></p:transition>'


def frag(xml):
    """Parse an XML fragment that uses the p/a/r prefixes and return its elements."""
    wrapper = etree.fromstring('<w %s>%s</w>' % (ROOT_DECL, xml))
    return list(wrapper)


def timing_xml(videos):
    """Films start by themselves on slide entry (PowerPoint: Start 'With Previous'), muted, optional loop.

    A film with chain=true is hidden until the previous film has ended: an Appear entrance (After Previous) and its
    playback start together. This is the structure PowerPoint itself writes for that setup (authored with the object
    model and compared), including the delay rounded up to whole seconds for After Previous."""
    cid = [2]

    def nid():
        cid[0] += 1
        return cid[0]

    def play(v):
        eff, dur = nid(), nid()
        return ('<p:par><p:cTn id="%d" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="withEffect">'
                '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                '<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="%d" dur="%d" fill="hold"/>'
                '<p:tgtEl><p:spTgt spid="%d"/></p:tgtEl></p:cBhvr></p:cmd>'
                '</p:childTnLst></p:cTn></p:par>' % (eff, dur, v['durMs'], v['spid']))

    def appear(v):
        eff, st = nid(), nid()
        return ('<p:par><p:cTn id="%d" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" nodeType="afterEffect">'
                '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr>'
                '<p:cTn id="%d" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
                '<p:tgtEl><p:spTgt spid="%d"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>'
                '</p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par>' % (eff, st, v['spid']))

    outer = nid()
    entry_wrap = nid()
    entry, chained, media = [], [], []
    t = 0  # ms at which the previous film in the chain has finished
    for v in videos:
        if v.get('chain'):
            delay = -(-t // 1000) * 1000
            wrap = nid()
            chained.append('<p:par><p:cTn id="%d" fill="hold"><p:stCondLst><p:cond delay="%d"/></p:stCondLst><p:childTnLst>%s%s</p:childTnLst></p:cTn></p:par>'
                           % (wrap, delay, appear(v), play(v)))
            t = delay + v['durMs']
        else:
            entry.append(play(v))
            t = max(t, v['durMs'])
    for v in videos:
        mid = nid()
        media.append(
            '<p:video><p:cMediaNode vol="80000" mute="1"><p:cTn id="%d"%s fill="hold" display="0">'
            '<p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn>'
            '<p:tgtEl><p:spTgt spid="%d"/></p:tgtEl></p:cMediaNode></p:video>'
            % (mid, ' repeatCount="indefinite"' if v.get('loop', True) else '', v['spid']))
    main = ('<p:par><p:cTn id="%d" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>'
            '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
            '<p:par><p:cTn id="%d" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>%s</p:childTnLst></p:cTn></p:par>%s'
            '</p:childTnLst></p:cTn></p:par>' % (outer, entry_wrap, ''.join(entry), ''.join(chained)))
    return (
        '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        + main +
        '</p:childTnLst></p:cTn>'
        '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>'
        '</p:seq>' + ''.join(media) + '</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')


def unique_ids(root):
    """Give every cNvPr in the slide a unique id (pptxgenjs can emit duplicates). Returns {element: new id}."""
    seen, dupes = set(), []
    all_ids = [int(e.get('id')) for e in root.iter(P + 'cNvPr') if (e.get('id') or '').isdigit()]
    nxt = (max(all_ids) if all_ids else 1) + 1
    for e in root.iter(P + 'cNvPr'):
        i = e.get('id')
        if not (i or '').isdigit() or int(i) in seen:
            e.set('id', str(nxt))
            nxt += 1
        seen.add(int(e.get('id')))
    return nxt


DECORATIVE_EXT = (
    '<a:extLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
    '<a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}">'
    '<adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>')


def fix_pictures(root):
    """Alt-text hygiene. pptxgenjs falls back to the file path (or 'preencoded.png') when a picture has no alt text.
    A picture whose altText is '__decorative__' is marked decorative (empty descr + the decorative extension);
    a leftover path-like descr is cleared so no local file path ever ships in a deck."""
    bad = []
    for pic in root.iter(P + 'pic'):
        nv = pic.find(P + 'nvPicPr/' + P + 'cNvPr')
        d = nv.get('descr') or ''
        if d == '__decorative__':
            nv.set('descr', '')
            if nv.find('{%s}extLst' % NS['a']) is None:
                nv.append(frag(DECORATIVE_EXT)[0])
        elif d == 'preencoded.png' or re.match(r'^[A-Za-z]:[\\/]', d) or re.search(r'\.(png|jpe?g|gif|svg)$', d, re.I):
            nv.set('descr', '')
            bad.append(nv.get('name'))
    return bad


HLINK_EXT = (
    '<a:extLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
    '<a:ext uri="{A12FA001-AC4F-418D-AE19-62706E023703}">'
    '<ahyp:hlinkClr xmlns:ahyp="http://schemas.microsoft.com/office/drawing/2018/hyperlinkcolor" val="tx"/></a:ext></a:extLst>')


def fix_hyperlinks(root):
    """Hyperlinks take the run's own colour (as PowerPoint's 'follow text colour' option) instead of the theme blue."""
    n = 0
    for h in root.iter('{%s}hlinkClick' % NS['a']):
        if not h.get('{%s}id' % NS['r']):
            continue  # the empty link on a film shape (action=ppaction://media) is PowerPoint's own
        if h.find('{%s}extLst' % NS['a']) is None:
            h.append(frag(HLINK_EXT)[0])
            n += 1
    return n


def edit_slide(xml_bytes, cfg):
    root = etree.fromstring(xml_bytes)
    unique_ids(root)
    fix_pictures(root)
    fix_hyperlinks(root)
    # alt text + shape ids for films
    vids = []
    for v in cfg.get('videos', []):
        pic = None
        for p in root.iter(P + 'pic'):
            nv = p.find(P + 'nvPicPr/' + P + 'cNvPr')
            if nv is not None and nv.get('name') == v['name'] and p.find('.//' + '{%s}videoFile' % NS['a']) is not None:
                pic = nv
                break
        if pic is None:
            raise SystemExit('film shape not found on slide: %s' % v['name'])
        if v.get('alt'):
            pic.set('descr', v['alt'])
        vids.append(dict(v, spid=int(pic.get('id'))))
    # drop transitions / timing a previous pass may have added, then re-add in schema order
    for tag in ('transition', 'timing'):
        for e in root.findall(P + tag):
            root.remove(e)
    for e in list(root):
        if e.tag.endswith('AlternateContent'):
            root.remove(e)
    anchor = root.find(P + 'clrMapOvr')
    if anchor is None:
        raise SystemExit('slide has no clrMapOvr')
    new = []
    tr = cfg.get('transition')
    if tr:
        if tr.get('type') == 'morph':
            new += frag(MORPH_XML.format(ms=int(tr.get('ms', 2000))))
        elif tr.get('type') == 'fade':
            new += frag(FADE_XML)
    if vids:
        new += frag(timing_xml(vids))
    pos = list(root).index(anchor) + 1
    for i, e in enumerate(new):
        root.insert(pos + i, e)
    return etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)


def merge_media(parts):
    """Merge byte-identical ppt/media parts (pptxgenjs embeds one copy per use)."""
    by_hash, remap = {}, {}
    for name in list(parts):
        if name.startswith('ppt/media/'):
            h = hashlib.sha1(parts[name]).hexdigest()
            if h in by_hash:
                remap[name.split('/')[-1]] = by_hash[h].split('/')[-1]
            else:
                by_hash[h] = name
    if not remap:
        return 0
    for name in list(parts):
        if name.endswith('.rels'):
            txt = parts[name].decode('utf8')
            new = txt
            for old, keep in remap.items():
                new = re.sub(r'(Target="(?:\.\./|/ppt/)media/)%s(")' % re.escape(old), r'\g<1>%s\g<2>' % keep, new)
            if new != txt:
                parts[name] = new.encode('utf8')
    for old in remap:
        parts.pop('ppt/media/' + old, None)
    return len(remap)


def slide_no(name):
    m = re.match(r'ppt/slides/slide(\d+)\.xml$', name)
    return int(m.group(1)) if m else None


def apply(deck, spec_path):
    spec = json.load(open(spec_path, encoding='utf8'))
    with zipfile.ZipFile(deck) as z:
        order = z.namelist()
        parts = {n: z.read(n) for n in order}
    for name in order:
        n = slide_no(name)
        if n is None:
            continue
        cfg = spec.get('slides', {}).get(str(n), {})
        parts[name] = edit_slide(parts[name], cfg)
    merged = merge_media(parts) if spec.get('dedupe', True) else 0
    ct_name = '[Content_Types].xml'
    if ct_name in parts:  # pptxgenjs declares .jpg as image/jpg; the registered type is image/jpeg
        parts[ct_name] = parts[ct_name].replace(b'ContentType="image/jpg"', b'ContentType="image/jpeg"')
    order = [n for n in order if n in parts]
    tmp = deck + '.tmp'
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        ct = '[Content_Types].xml'
        if ct in parts:
            z.writestr(ct, parts[ct])
        for n in order:
            if n != ct:
                z.writestr(n, parts[n], compress_type=zipfile.ZIP_STORED if re.search(r'\.(mp4|png|jpe?g)$', n) else zipfile.ZIP_DEFLATED)
    import os
    os.replace(tmp, deck)
    print('postprocess: %d slide(s) configured, %d duplicate media part(s) merged' % (len(spec.get('slides', {})), merged))


def inspect(deck):
    z = zipfile.ZipFile(deck)
    names = sorted((slide_no(n), n) for n in z.namelist() if slide_no(n))
    objs = {}
    for n, name in names:
        root = etree.fromstring(z.read(name))
        t = 'none'
        x = z.read(name).decode('utf8')
        if 'p159:morph' in x:
            t = 'MORPH(' + re.search(r'p159:morph option="(\w+)"', x).group(1) + ', ' + (re.search(r'p14:dur="(\d+)"', x) or [None, '?'])[1] + 'ms)'
        elif '<p:transition' in x:
            t = re.search(r'<p:transition[^>]*>\s*<p:(\w+)', x).group(1)
        film = 'video' if root.find('.//' + '{%s}videoFile' % NS['a']) is not None else ''
        bang = [e.get('name') for e in root.iter(P + 'cNvPr') if (e.get('name') or '').startswith('!!')]
        pics = sum(1 for _ in root.iter(P + 'pic'))
        noalt = [e.get('name') for p in root.iter(P + 'pic') for e in [p.find(P + 'nvPicPr/' + P + 'cNvPr')]
                 if not (e.get('descr') or '').strip() and 'decorative' not in etree.tostring(e).decode('utf8')]
        objs[n] = set(bang)
        prev = objs.get(n - 1, set())
        print('slide %2d  transition=%-22s pics=%d %s%s  shared-with-prev=%s' % (n, t, pics, film, (' NO-ALT:' + ','.join(noalt)) if noalt else '', sorted(bang and prev & set(bang)) or '-'))
        if bang:
            print('          names: %s' % ', '.join(sorted(bang)))


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == '--inspect':
        inspect(sys.argv[2])
    elif len(sys.argv) == 3:
        apply(sys.argv[1], sys.argv[2])
    else:
        print(__doc__)
        sys.exit(2)
