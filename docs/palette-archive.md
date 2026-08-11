# Palette archive — GAR / RUNTIME

**Status of the exploration: CLOSED.** Twelve candidates were evaluated; the selection is
final and is not reopened. This file exists so the two palettes worth keeping are recorded
exactly, in one place, rather than being re-derived from a lab directory that does not ship
with this repository.

| | Palette | Status |
|---|---|---|
| **A** | Frost / Violet | **ACTIVE** — implemented in `src/styles/tokens.css` |
| **L** | White / Blue | DORMANT — preserved verbatim below, not implemented |
| **C** | *A identity + L discipline* | DORMANT CONCEPT — see §3. No token set exists. |

All other candidates (B, D–K) are discarded and are not recorded here.

**Default theme: light.** Dark is the supported secondary theme.

Values below are transcribed verbatim from the colour-refinement source. They are the
contrast-governing definitions. Do not "tidy" them — every hex was contrast-tested as
written.

---

## 1. A — Frost / Violet (ACTIVE)

The violet is a **signal**, never a background. It marks state, focus, the current
destination and the single live status. It is never a fill behind body text.

### A · Light — the default theme

```css
--color-surface-sunken:  #E6EBF3;
--color-surface:         #F4F6FA;
--color-surface-alt:     #EAEEF5;
--color-surface-raised:  #FFFFFF;
--color-surface-figure:  #FBFCFE;

--color-text-strong:     #0A0E15;
--color-text:            #191F2A;
--color-text-muted:      #454F5F;
--color-text-meta:       #5E6878;
--color-text-ghost:      #A0AAB8;

--color-ion:             #5A34CE;
--color-ion-peak:        #43209B;
--color-ion-quiet:       #7B5FDC;
--color-ion-on-light:    #5A34CE;
--color-ion-fill:        #5A34CE;
--color-on-ion:          #FFFFFF;
--color-link:            #5A34CE;

--color-rule:            rgb(42 52 68 / 0.13);
--color-rule-strong:     rgb(42 52 68 / 0.22);
--color-rule-ui:         rgb(42 52 68 / 0.54);   /* >= 3:1 — WCAG 1.4.11 */
--color-rule-ion:        rgb(90 52 206 / 0.62);

--color-scrim:           rgb(230 235 243 / 0.72);
--color-scrim-heavy:     rgb(230 235 243 / 0.94);
--color-backdrop:        rgb(230 235 243 / 0.88);

--color-focus:           #5A34CE;
--color-focus-contrast:  #FFFFFF;
--color-selection-bg:    #D5CFF1;
--color-selection-text:  #0A0E15;

--color-status-live:     #5A34CE;
--color-status-progress: #5E6878;

--color-field-core:      rgb(90 52 206 / 0.09);
--color-field-edge:      transparent;

--shadow-panel: 0 2px 4px rgb(230 235 243 / 0.50), 0 32px 64px rgb(230 235 243 / 0.55);
--grain-opacity: 0.016;

/* raw — restated so nothing inherits from the superseded Navy/Ion ramp */
--palette-mist-300: #454F5F;

color-scheme: light;
```

### A · Dark — the secondary theme

```css
--color-surface-sunken:  #08090C;
--color-surface:         #0D0F13;
--color-surface-alt:     #121419;
--color-surface-raised:  #191C22;
--color-surface-figure:  #1E2229;

--color-text-strong:     #FFFFFF;
--color-text:            #E7EAEF;
--color-text-muted:      #A6ADB9;
--color-text-meta:       #868E9B;
--color-text-ghost:      #545C68;

--color-ion:             #A98CFF;
--color-ion-peak:        #C7B4FF;
--color-ion-quiet:       #7C63D8;
--color-ion-on-light:    #5A34CE;
--color-ion-fill:        #A98CFF;
--color-on-ion:          #0D0F13;
--color-link:            #A98CFF;

--color-rule:            rgb(174 182 196 / 0.13);
--color-rule-strong:     rgb(174 182 196 / 0.22);
--color-rule-ui:         rgb(174 182 196 / 0.49);   /* >= 3:1 — WCAG 1.4.11 */
--color-rule-ion:        rgb(169 140 255 / 0.57);

--color-scrim:           rgb(8 9 12 / 0.72);
--color-scrim-heavy:     rgb(8 9 12 / 0.94);
--color-backdrop:        rgb(8 9 12 / 0.88);

--color-focus:           #A98CFF;
--color-focus-contrast:  #08090C;
--color-selection-bg:    #393255;
--color-selection-text:  #FFFFFF;

--color-status-live:     #A98CFF;
--color-status-progress: #868E9B;

--color-field-core:      rgb(169 140 255 / 0.13);
--color-field-edge:      transparent;

--shadow-panel: 0 2px 4px rgb(8 9 12 / 0.50), 0 32px 64px rgb(8 9 12 / 0.55);
--grain-opacity: 0.035;

/* raw — restated so nothing inherits from the superseded Navy/Ion ramp */
--palette-mist-300: #A6ADB9;

color-scheme: dark;
```

---

## 2. L — White / Blue (DORMANT)

Not implemented. Recorded verbatim so it can be adopted later without re-running any
exploration. Structurally identical to A — the same token names carry the same roles — so
adopting it is a values-only swap inside `tokens.css`.

### L · Light

```css
--color-surface-sunken:  #EDF1F6;
--color-surface:         #FFFFFF;
--color-surface-alt:     #F5F8FB;
--color-surface-raised:  #FFFFFF;
--color-surface-figure:  #FAFCFE;

--color-text-strong:     #05080C;
--color-text:            #10151C;
--color-text-muted:      #3E4854;
--color-text-meta:       #576270;
--color-text-ghost:      #99A2AD;

--color-ion:             #144590;
--color-ion-peak:        #0A2F69;
--color-ion-quiet:       #3D71C0;
--color-ion-on-light:    #144590;
--color-ion-fill:        #144590;
--color-on-ion:          #FFFFFF;
--color-link:            #144590;

--color-rule:            rgb(11 26 46 / 0.13);
--color-rule-strong:     rgb(11 26 46 / 0.21);
--color-rule-ui:         rgb(11 26 46 / 0.47);
--color-rule-ion:        rgb(20 69 144 / 0.57);

--color-scrim:           rgb(237 241 246 / 0.72);
--color-scrim-heavy:     rgb(237 241 246 / 0.94);
--color-backdrop:        rgb(237 241 246 / 0.88);

--color-focus:           #144590;
--color-focus-contrast:  #FFFFFF;
--color-selection-bg:    #D9E1ED;
--color-selection-text:  #05080C;

--color-status-live:     #144590;
--color-status-progress: #576270;

--color-field-core:      rgb(20 69 144 / 0.07);
--color-field-edge:      transparent;

--shadow-panel: 0 2px 4px rgb(237 241 246 / 0.50), 0 32px 64px rgb(237 241 246 / 0.55);
--grain-opacity: 0.01;

--palette-mist-300: #3E4854;

color-scheme: light;
```

### L · Dark

```css
--color-surface-sunken:  #060A10;
--color-surface:         #0B1119;
--color-surface-alt:     #101821;
--color-surface-raised:  #16202B;
--color-surface-figure:  #1C2733;

--color-text-strong:     #FFFFFF;
--color-text:            #E6ECF3;
--color-text-muted:      #A2AEBD;
--color-text-meta:       #82909F;
--color-text-ghost:      #4F5B69;

--color-ion:             #6BA1EE;
--color-ion-peak:        #9BC2FF;
--color-ion-quiet:       #3F72C4;
--color-ion-on-light:    #144590;
--color-ion-fill:        #6BA1EE;
--color-on-ion:          #0B1119;
--color-link:            #6BA1EE;

--color-rule:            rgb(157 172 189 / 0.13);
--color-rule-strong:     rgb(157 172 189 / 0.21);
--color-rule-ui:         rgb(157 172 189 / 0.53);
--color-rule-ion:        rgb(107 161 238 / 0.57);

--color-scrim:           rgb(6 10 16 / 0.72);
--color-scrim-heavy:     rgb(6 10 16 / 0.94);
--color-backdrop:        rgb(6 10 16 / 0.88);

--color-focus:           #6BA1EE;
--color-focus-contrast:  #060A10;
--color-selection-bg:    #243650;
--color-selection-text:  #FFFFFF;

--color-status-live:     #6BA1EE;
--color-status-progress: #82909F;

--color-field-core:      rgb(107 161 238 / 0.12);
--color-field-edge:      transparent;

--shadow-panel: 0 2px 4px rgb(6 10 16 / 0.50), 0 32px 64px rgb(6 10 16 / 0.55);
--grain-opacity: 0.035;

--palette-mist-300: #A2AEBD;

color-scheme: dark;
```

---

## 3. C — dormant concept only

C is described as *"A identity + L discipline"*: keep A's violet as the signal, adopt L's
tighter neutral discipline (pure-white raised surfaces, a colder text ramp, a lower field
strength).

**No token set was ever produced for C, and none is invented here.** It is recorded as a
direction, not as an implementation. Reviving it would mean generating a real candidate and
contrast-testing it — which is a decision, not a lookup.

---

## 4. Rules that survive the palette choice

These are properties of the *system*, not of palette A, and any future swap must preserve
them:

1. **The accent is a signal, never a surface.** No large fills, no accent behind body text.
   Colour-only state is never the sole indicator — the accent is always accompanied by a
   rule, a weight step or a positional shift, so state survives greyscale.
2. **`--color-rule-ui` carries a contrast floor of 3:1** because it is the only visible
   boundary of interactive controls (WCAG 1.4.11). `--color-rule` and `--color-rule-strong`
   are decorative and carry no floor.
3. **Focus must be redefined in any inverted passage.** A focus colour that clears 3:1 on
   the page ground can fail on a light media frame.
4. **The accent-area budget** (`--ion-budget-rest` / `--ion-budget-peak`) is enforced against
   viewport area: ≤3% at rest, ≤8% at a moment peak, 0% behind body text.
