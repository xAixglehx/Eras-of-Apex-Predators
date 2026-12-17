# Design Guide — Apex Predators of the Dinosaur Ages

Reference for the natural-history jungle field-guide visual system (`css/styles.css`).

## Overall Direction & Jungle Palette
- **Base Surfaces:** Deep forest charcoal (`#0f1812` / `#131f17`) with subtle canopy moss (`#1a2c20`) and warm expedition amber (`#d29042`) accents.
- **Typography Colours:** Sandstone primary (`#f0e8d6`), warm parchment body (`#dfd6c1`), muted limestone (`#b5ac97`), dim caption (`#8f8876`).
- **Structure:** Broad era-themed exhibit bands (`.era-exhibit`) separated by generous vertical spacing and hairline dividers instead of nested boxes-within-boxes.

## Era-Specific Themes (`data-era`)
- **Triassic (`triassic` — Postosuchus):** Warm umber-earth surface (`#221913`), terracotta-amber accent (`#cf8244`), sandstone border, `images/bg-triassic.svg`.
- **Jurassic (`jurassic` — Allosaurus):** Lush fern-moss surface (`#172419`), fern-olive accent (`#7da858`), mossy border, `images/bg-jurassic.jpg`.
- **Cretaceous (`cretaceous` — Tyrannosaurus Rex):** Deep subtropical emerald-charcoal (`#12211b`), jungle emerald accent (`#499c74`), `images/bg-cretaceous.jpg`.
- **Bonus Aerial (`bonus` — Quetzalcoatlus):** Canyon dusk slate-olive (`#1b2120`), canyon terracotta accent (`#cd7e4b`), `images/bg-cretaceous-aerial.jpg`.

## Typography
- **Display & Headings:** `"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif`
  - Site Title (`h1`): `clamp(1.95rem, 3.2vw, 2.55rem)`
  - Dinosaur Title (`h2`): `clamp(1.65rem, 2.5vw, 2.15rem)`
  - Comparison Heading (`h2`): `1.55rem`
- **Body & Controls:** `"Trebuchet MS", "Segoe UI", Tahoma, sans-serif` (`17px` root / `18px` body base, `line-height: 1.65`)

## Specimen Stage & Layout
- **Container:** `max-width: 1180px`, `24px` horizontal padding.
- **Paired Visual Stage (`.specimen-stage`):** 2-column grid (`1fr 1.18fr`, `gap: 24px`) aligning the dinosaur field-guide illustration (`.plate-frame`, `390px` height) beside the interactive 3D `<model-viewer>` stage (`.viewer-box`, `390px` height).
- **3D Model Backdrop:** Subdued habitat scene (`.viewer-backdrop` with subtle blur and lowered brightness) plus a radial/linear `.viewer-scrim` so the transparent-canvas 3D model remains clear and prominent.
- **Details & Tabs (`.exhibit-details`):** Underline tabs (`Overview`, `Anatomy & Stats`, `Field Notes`) leading into hairline-divided editorial prose, definition lists, and 2-column stat rows.
- **Responsive (`<= 900px` / `<= 600px`):** `.specimen-stage` and `.overview-layout` collapse to 1 column (`320px` / `270px` specimen frames).
