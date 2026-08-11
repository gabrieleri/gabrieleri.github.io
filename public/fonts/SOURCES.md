# Font provenance

The three `.woff2` files in this directory are **generated**, not hand-authored, and are
committed as source assets. Regenerate them with:

```
npm install          # restores the upstream sources into node_modules/
python tools/subset-fonts.py
```

`tools/subset-fonts.py` is the authoritative record of how each cut is produced — which
axes are pinned, which characters are covered and which OpenType features survive.

## Upstream

| Family | Upstream version | Delivered by | Licence |
|---|---|---|---|
| Archivo | Google Fonts `v25` | `@fontsource-variable/archivo@5.3.0` | SIL OFL 1.1 |
| JetBrains Mono | Google Fonts `v24` | `@fontsource-variable/jetbrains-mono@5.3.0` | SIL OFL 1.1 |

Both licences ship beside the fonts as `OFL-Archivo.txt` and `OFL-JetBrainsMono.txt`. The
OFL permits subsetting and web embedding; it requires the licence to travel with the font
software, which those two files satisfy. No runtime attribution in the interface is
required, and none is shown.

The `@fontsource-variable` packages are **build-time-only sources**. Nothing in
`node_modules` is served: the site loads only the three subset files in this directory, so
there is no third-party font request at runtime and no `fonts.googleapis.com` connection.

## The cuts

| File | Axes | Coverage | Size |
|---|---|---|---|
| `archivo-body.woff2` | `wght 400–800`, `wdth` pinned **100** | Latin + Latin-1 + punctuation + arrows | 26,564 B |
| `archivo-display.woff2` | `wght 700–800`, `wdth` pinned **82** | same | 19,224 B |
| `jetbrains-mono.woff2` | `wght 400–500` | ASCII + a short mark list | 22,696 B |

**Total: 68,484 B.**

### Why the width axis is pinned rather than shipped live

Width contrast — display at 82% against body at 100% — is the primary signal of the type
system. Shipping one Archivo file with a live `wdth` axis costs 90,104 B for Latin alone.
Pinning the axis into two instanced cuts costs 45,788 B for both, and the axis is never
animated: the design uses exactly two static widths. Animating a variable axis would also
force glyph re-rasterisation every frame, which the performance budget does not have room
for.

### Why mono is variable but the text cuts are split

Mono uses two weights (400 for indices and node labels, 500 for eyebrows and status
labels) with no width axis, so one variable file covering 400–500 is the cheapest way to
get both: 22,696 B against 33,128 B for two pinned instances.

### Note on the original estimate

An earlier estimate put the target payload at 44,420 B. That figure assumed a *static*
display cut at a single weight and an ASCII-only mono at a single weight. The shipped build
is larger because it keeps two display weights, two mono weights and the Latin-1 coverage
that real names need. It remains well under the 130,508 B the equivalent off-the-shelf
`@fontsource` files would cost.
