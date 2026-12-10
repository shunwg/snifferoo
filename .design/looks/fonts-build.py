# Build static, Latin-subset woff2 faces for the looks and write Lab/vendor/look-<name>-fonts.css.
# Dev-only (needs fontTools + brotli); the Lab ships the generated CSS. Sources: Google Fonts css2 woff2 downloads.
import sys, base64, io, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
SRC = sys.argv[1]; OUT = sys.argv[2]; VENDOR = sys.argv[3]
ONLY = set(sys.argv[4:])  # optional look names: rebuild just those (other looks' files stay byte-identical)
RANGES = [(0x20,0x7E),(0xA0,0xFF),(0x131,0x131),(0x152,0x153),(0x2013,0x2014),(0x2018,0x201E),(0x2022,0x2022),
          (0x2026,0x2026),(0x2039,0x203A),(0x20AC,0x20AC),(0x2153,0x2154),(0x2190,0x2190),(0x2192,0x2192),(0x2212,0x2212),(0x2264,0x2264)]
UR = ", ".join(f"U+{a:04X}" if a==b else f"U+{a:04X}-{b:04X}" for a,b in RANGES)
CODEPOINTS = [c for a,b in RANGES for c in range(a,b+1)]
def face(src, pins, family):
    f = TTFont(os.path.join(SRC, src))
    if 'fvar' in f:
        axes = {a.axisTag for a in f['fvar'].axes}
        f = instancer.instantiateVariableFont(f, {k:v for k,v in pins.items() if k in axes}, inplace=False)
        assert 'fvar' not in f, (src, 'still variable')
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['kern','liga','calt','lnum','pnum','tnum','case','ccmp','locl','mark','mkmk']
    opts.name_IDs = ['*']; opts.notdef_outline = True; opts.desubroutinize = True
    s = subset.Subsetter(opts); s.populate(unicodes=CODEPOINTS); s.subset(f)
    buf = io.BytesIO(); f.flavor = 'woff2'; f.save(buf); data = buf.getvalue()
    open(os.path.join(OUT, f"{family.replace(' ','')}-{src}"), 'wb').write(data)
    return data
LOOKS = {
 "sendetid": ("Shrikhand (display) + Rubik 400/700 (interface)", [
   ("Shrikhand", "normal", "400", "Shrikhand-normal-400.woff2", {}),
   ("Rubik", "normal", "400", "Rubik-normal-400_700.woff2", {"wght":400}),
   ("Rubik", "normal", "700", "Rubik-normal-400_700.woff2", {"wght":700})]),
 "nattmote": ("Bodoni Moda italic, pinned at weight 400 and optical size 28, served as 'Nattmote Display' in an upright slot so Protokoll's display rules set it italic without a CSS change; Courier Prime 400/700 (interface)", [
   ("Nattmote Display", "normal", "100 900", "BodoniModa-italic-400_700.woff2", {"wght":400,"opsz":28}),
   ("Courier Prime", "normal", "400", "CourierPrime-normal-400.woff2", {}),
   ("Courier Prime", "normal", "700", "CourierPrime-normal-700.woff2", {})]),
 "rosetrykk": ("Bricolage Grotesque ExtraBold, pinned at optical size 48, served as 'Rosetrykk Display' for any weight so Protokoll's weight-400 display rules get the 800 cut; Atkinson Hyperlegible is already in protokoll-fonts.css", [
   ("Rosetrykk Display", "normal", "100 900", "BricolageGrotesque-normal-800.woff2", {"opsz":48})]),
 "hyttekveld": ("Fraunces with the soft axis at 100, pinned at weight 600 and optical size 36, served as 'Hyttekveld Display' for any weight; Figtree 400/700 (interface)", [
   ("Hyttekveld Display", "normal", "100 900", "Fraunces-normal-400_700.woff2", {"wght":600,"opsz":36}),
   ("Figtree", "normal", "400", "Figtree-normal-400_700.woff2", {"wght":400}),
   ("Figtree", "normal", "700", "Figtree-normal-400_700.woff2", {"wght":700})]),
 "hoylytt": ("Archivo pinned at width 62 and weight 900, served as 'Hoylytt Display' for any weight so Protokoll's weight-400 display rules get the extra-condensed black cut; Archivo at width 100, 400/700 (interface)", [
   ("Hoylytt Display", "normal", "100 900", "Archivo-normal-var.woff2", {"wdth":62,"wght":900}),
   ("Archivo", "normal", "400", "Archivo-normal-var.woff2", {"wdth":100,"wght":400}),
   ("Archivo", "normal", "700", "Archivo-normal-var.woff2", {"wdth":100,"wght":700})]),
 "utslag": ("Instrument Serif, served as 'Utslag Display' for any weight so Protokoll's weight-400 display rules keep the one cut it has; Instrument Sans at width 100, 400/700 (interface, tabular figures kept)", [
   ("Utslag Display", "normal", "100 900", "InstrumentSerif-normal-400.woff2", {}),
   ("Instrument Sans", "normal", "400", "InstrumentSans-normal-var.woff2", {"wdth":100,"wght":400}),
   ("Instrument Sans", "normal", "700", "InstrumentSans-normal-var.woff2", {"wdth":100,"wght":700})]),
 "svarthvitt": ("Hanken Grotesk pinned at weight 800, served as 'Svarthvitt Display' for any weight so Protokoll's weight-400 display rules get the black cut; Hanken Grotesk 400/700 (interface)", [
   ("Svarthvitt Display", "normal", "100 900", "HankenGrotesk-normal-var.woff2", {"wght":800}),
   ("Hanken Grotesk", "normal", "400", "HankenGrotesk-normal-var.woff2", {"wght":400}),
   ("Hanken Grotesk", "normal", "700", "HankenGrotesk-normal-var.woff2", {"wght":700})]),
 "kryssord": ("IBM Plex Sans Condensed SemiBold, served as 'Kryssord Display' for any weight so Protokoll's weight-400 display rules get the 600 cut; IBM Plex Sans Condensed 400/700 (clues and interface); IBM Plex Mono SemiBold (one letter per square, the only monospace in the look)", [
   ("Kryssord Display", "normal", "100 900", "IBMPlexSansCondensed-normal-600.woff2", {}),
   ("IBM Plex Sans Condensed", "normal", "400", "IBMPlexSansCondensed-normal-400.woff2", {}),
   ("IBM Plex Sans Condensed", "normal", "700", "IBMPlexSansCondensed-normal-700.woff2", {}),
   ("IBM Plex Mono", "normal", "100 900", "IBMPlexMono-normal-600.woff2", {})]),
 "snakkeboble": ("Shantell Sans pinned at weight 600, informality 40, bounce 0 and spacing 0, served as 'Snakkeboble Lettering' for any weight so every title, letter, balloon and caption gets the one lettering cut; the interface stays in Atkinson Hyperlegible from protokoll-fonts.css", [
   ("Snakkeboble Lettering", "normal", "100 900", "ShantellSans-normal-var.woff2", {"wght":600,"INFM":40,"BNCE":0,"SPAC":0})]),
}
for look, (desc, faces) in LOOKS.items():
    if ONLY and look not in ONLY: continue
    rules = []; total = 0
    for fam, style, wt, src, pins in faces:
        data = face(src, pins, fam); total += len(data)
        b64 = base64.b64encode(data).decode()
        rules.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:{wt};font-display:swap;unicode-range:{UR};src:url(data:font/woff2;base64,{b64}) format('woff2')}}")
    head = (f"/* GENERATED — the {look} look's faces (all OFL 1.1, Google Fonts): {desc}.\n"
            f"   Static instances (fontTools instancer), subset to Latin + Latin-1 and the punctuation the copy uses,\n"
            f"   base64-inlined so the look renders offline and from file:// (same pattern as vendor/protokoll-fonts.css).\n"
            f"   Nothing selects these families unless <html data-look=\"{look}\"> or the «Stil» picker previews it.\n"
            f"   Rebuild: python3 .design/looks/fonts-build.py <google-woff2-dir> <out> Lab/vendor [look] (fontTools, dev only). License: OFL 1.1 (see ASSETS.md). */\n")
    open(os.path.join(VENDOR, f"look-{look}-fonts.css"), 'w').write(head + "\n".join(rules) + "\n")
    print(look, len(faces), 'faces', total, 'bytes woff2', os.path.getsize(os.path.join(VENDOR, f"look-{look}-fonts.css")), 'bytes css')
