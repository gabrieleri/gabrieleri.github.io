#!/usr/bin/env python3
"""
FONT SUBSETTING — run once, by hand, when a font source is added or upgraded.

THIS IS NOT A BUILD STEP. It is deliberately not wired into `npm run build` or
into CI: the repository's build pipeline is Node-only, and adding a Python
toolchain to GitHub Actions to regenerate byte-identical files on every deploy
would be a dependency with no payoff. The three `.woff2` files this produces are
committed to `public/fonts/` and are treated as source assets.

    python tools/subset-fonts.py

WHAT IT PRODUCES

    public/fonts/archivo-body.woff2      Archivo, wght 400-800, wdth pinned 100
    public/fonts/archivo-display.woff2   Archivo, wght 700-800, wdth pinned 82
    public/fonts/jetbrains-mono.woff2    JetBrains Mono, wght 400-500

WHY TWO ARCHIVO CUTS RATHER THAN ONE

The type system's primary signal is *width contrast*: display sets at 82% width
against body at 100%. Shipping one variable file with a live `wdth` axis costs
90,104 B for Latin. Pinning the axis and shipping two instanced cuts costs
roughly a third of that, and the width axis is never animated — two static
registers are all the design uses. See `docs/typography.md`.

LICENSING
Archivo (Omnibus-Type) and JetBrains Mono (JetBrains) are both SIL Open Font
License 1.1. Subsetting and web embedding are permitted; the licence text ships
alongside the fonts in `public/fonts/OFL-*.txt`. Upstream versions are recorded
in the same directory's `SOURCES.md`.
"""

from __future__ import annotations

import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "public" / "fonts"
NODE_MODULES = REPO / "node_modules"

# Source files, as delivered by the @fontsource-variable packages. The `wdth`
# build of Archivo is the one that still carries both axes; the `wght` build has
# already had width flattened out and cannot produce the 82% display cut.
ARCHIVO_SRC = NODE_MODULES / "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"
MONO_SRC = NODE_MODULES / "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"

# ─────────────────────────────────────────────────────────────────────────────
# CHARACTER COVERAGE
#
# Basic Latin plus Latin-1 (accented characters appear in real project and
# personal names), plus the specific punctuation and arrow glyphs the interface
# actually draws. Arrows are included deliberately: the register row, the
# external-link affordance and the "Surface -> Logic -> System" title all set
# real arrow characters rather than images, and a missing glyph there falls back
# to a system font mid-word.
# ─────────────────────────────────────────────────────────────────────────────
UNICODES = ",".join(
    [
        "U+0020-007E",  # basic latin
        "U+00A0-00FF",  # latin-1 supplement (accents, middot, degree)
        "U+0131",  # dotless i (used by some fallback stacks)
        "U+2010-2015",  # hyphens and dashes
        "U+2018-201A",  # single quotes
        "U+201C-201E",  # double quotes
        "U+2022",  # bullet
        "U+2026",  # ellipsis
        "U+2030",  # per mille
        "U+2039-203A",  # guillemets
        "U+2044",  # fraction slash
        "U+2190-2199",  # arrows (-> and the diagonal external-link arrow)
        "U+2212",  # minus
        "U+25A0-25CF",  # geometric shapes (status dot fallbacks)
    ]
)

# ─────────────────────────────────────────────────────────────────────────────
# MONO COVERAGE — deliberately much smaller.
#
# Mono is restricted by the type system to eyebrows, register indices, status
# labels, figure node labels and code snippets. None of those carry accented
# characters: they are uppercase ASCII, digits and a handful of marks. Carrying
# Latin-1 here cost 12 kB for glyphs the design has no way of reaching, so the
# mono cut gets its own list rather than sharing the text faces'.
#
# If a mono context ever needs to set a real name or a language other than
# English, widen this — do not let it fall back to a system mono mid-word.
# ─────────────────────────────────────────────────────────────────────────────
MONO_UNICODES = ",".join(
    [
        "U+0020-007E",  # basic latin
        "U+00A0",  # non-breaking space
        "U+00B7",  # middot — the metadata separator
        "U+2010-2014",  # hyphens and dashes
        "U+2018-2019",  # single quotes
        "U+201C-201D",  # double quotes
        "U+2026",  # ellipsis
        "U+2190-2193",  # cardinal arrows
        "U+2197",  # external-link arrow
        "U+25CF",  # filled circle — status dot fallback
    ]
)

# `tnum` is load-bearing: register indices and the act index are tabular by
# design and must not shift width between 01 and 10.
LAYOUT_FEATURES = "kern,liga,calt,tnum,case,ccmp,locl,mark,mkmk,rlig"


def report_axes(font: TTFont, label: str) -> None:
    fvar = font.get("fvar")
    if fvar is None:
        print(f"  {label}: static (no fvar table)")
        return
    axes = ", ".join(f"{a.axisTag} {a.minValue}-{a.maxValue}" for a in fvar.axes)
    print(f"  {label}: {axes}")


def normalise_gvar(font: TTFont) -> None:
    """
    Give every glyph an entry in `gvar`, even if it has no deltas.

    Some variable fonts — JetBrains Mono among them — omit `gvar` entries for
    glyphs that never move (a non-breaking space, for instance). That is legal,
    but fontTools' subsetter indexes `gvar.variations` by every retained glyph
    name and raises `KeyError` on the first one that was omitted. Filling the
    gaps with empty delta lists is a no-op for rendering and lets the subsetter
    run.
    """
    gvar = font.get("gvar")
    if gvar is None:
        return
    missing = [name for name in font.getGlyphOrder() if name not in gvar.variations]
    for name in missing:
        gvar.variations[name] = []
    if missing:
        print(f"  patched {len(missing)} glyph(s) missing from gvar")


def build(
    src: Path, dest: Path, axis_limits: dict, label: str, unicodes: str = UNICODES
) -> None:
    if not src.exists():
        sys.exit(
            f"Missing font source: {src}\n"
            "Run `npm install` first — the sources come from the "
            "@fontsource-variable packages."
        )

    font = TTFont(src)
    report_axes(font, f"{label} source")

    # Pin or narrow the variation axes before subsetting. Pinning a width axis
    # bakes the 82% instance into the outlines, which is what makes the display
    # cut small; narrowing the weight axis keeps it variable across the range the
    # design actually uses.
    font = instancer.instantiateVariableFont(font, axis_limits, updateFontNames=False)

    # After instancing, not before: the instancer rebuilds `gvar` from scratch
    # and drops entries whose deltas all collapsed to zero, so any repair has to
    # happen against the table the subsetter will actually read.
    normalise_gvar(font)

    options = subset.Options()
    options.layout_features = LAYOUT_FEATURES.split(",")
    options.flavor = "woff2"
    options.desubroutinize = False
    options.hinting = False
    options.legacy_kern = False
    options.name_IDs = ["*"]
    options.name_legacy = False
    options.name_languages = ["*"]
    options.notdef_outline = False
    options.recalc_bounds = True
    options.drop_tables += ["DSIG"]

    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=subset.parse_unicodes(unicodes))
    subsetter.subset(font)

    dest.parent.mkdir(parents=True, exist_ok=True)
    font.flavor = "woff2"
    font.save(dest)
    report_axes(font, f"{label} output")
    print(f"  -> {dest.relative_to(REPO).as_posix()}  {dest.stat().st_size:,} B\n")


def main() -> None:
    print("Subsetting fonts\n")

    # Body: the full weight range the interface uses, width pinned to normal.
    build(
        ARCHIVO_SRC,
        OUT / "archivo-body.woff2",
        {"wdth": 100, "wght": (400, 800)},
        "archivo-body",
    )

    # Display: width pinned to the compact 82% instance. Only two weights are
    # used at display size (700 for section and register titles, 800 for act
    # titles and the wordmark), so the range is narrowed to match.
    build(
        ARCHIVO_SRC,
        OUT / "archivo-display.woff2",
        {"wdth": 82, "wght": (700, 800)},
        "archivo-display",
    )

    # Metadata: mono is restricted to eyebrows, indices, status labels and
    # figure node labels, which use 400 and 500 only.
    build(
        MONO_SRC,
        OUT / "jetbrains-mono.woff2",
        {"wght": (400, 500)},
        "jetbrains-mono",
        unicodes=MONO_UNICODES,
    )

    total = sum(p.stat().st_size for p in OUT.glob("*.woff2"))
    print(f"Total font payload: {total:,} B")


if __name__ == "__main__":
    main()
