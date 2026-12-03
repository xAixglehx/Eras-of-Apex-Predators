# Design Guide — Apex Predators of the Dinosaur Ages

Brief reference for the mid-fidelity prototype's visual system (`css/styles.css`).

## Colour Palette
- **Backgrounds & Surfaces:** Page `#f1f4f2`, Cards `#ffffff`, Viewer `#e8eeeb`, Soft tint `#f6f9f8`
- **Borders:** Card `#d5ddd8`, Controls `#c3cfc9`
- **Text:** Primary `#16241f` / `#1e293b`, Secondary `#4b5c55` / `#5a6c64`
- **Primary Accent (Sage Green):** `#2f5d50` (active filters, active controls, summary & stat accents), Hover/Tag tint `#eef4f2` / `#dfece6`
- **Secondary Accent (Burnt Orange):** `#d96b27` (top header bar, hover borders, active tab underline, bonus filter/tag, fact box, habitat box, table header rule), Soft tint `#fff5ed` / `#fff9f5`
- **Active Tab Fill:** Dark slate `#1e293b` with `#d96b27` bottom border

## Typography
- **Font Family:** `Arial, Helvetica, sans-serif` (`line-height: 1.5`)
- **Scale & Weights:**
  - Site Title (`h1`): `1.75rem`, bold (`700`)
  - Predator Title (`h2`): `1.45rem`
  - Section Heading (`h2`): `1.25rem`
  - Body & Table Text: `0.9rem`–`1rem`
  - Buttons & Context Lists: `0.875rem`, semi-bold (`600`) on buttons
  - Badges & Tags (`.era-tag`, `.fact-counter`, `.context-title`): `0.76rem`–`0.82rem`, bold uppercase
  - Scientific Names: `0.9rem`, italic

## Layout
- **Page Container:** Centered `max-width: 1080px`, `20px` horizontal padding.
- **Header:** Full-width white bar with `4px` orange top border, title/subtitle, and wrap-friendly pill filter bar (`gap: 10px`).
- **Predator Cards:** Stacked white cards (`padding: 24px`, `border-radius: 8px`) with:
  - **Card Header:** Flex row separating era tag/title (left) and time span badge (right).
  - **Card Body:** 2-column CSS Grid (`1.15fr 1fr`, `gap: 24px`) — 3D `<model-viewer>` (`360px` height) + controls on the left; tabbed info panel (`Overview`, `Stats`, `Facts`) on the right.
- **Text Boxes:** Left-accented (`4px`) rounded boxes (`6px` radius) for Summary, Habitat/Size Context, Stat rows, and Facts.
- **Comparison Table:** Full-width responsive `.table-wrapper` card below the predator sections.
- **Responsive (`<= 780px`):** `.card-body` collapses to 1 column; `.viewer-box` height reduces to `300px`.
