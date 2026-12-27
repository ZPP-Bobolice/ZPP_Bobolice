# Design system

The redesign keeps the original look (cyan engraving hero, teal pages, Calistoga
headings, Roboto text, black full-width gallery) and rebuilds it on design
tokens and a small component library, with accessibility built in.

## Design tokens

All visual decisions live in [`src/styles/tokens.css`](../src/styles/tokens.css)
as CSS custom properties, in two tiers:

| Tier      | Prefix                                                                | Use                                   |
| --------- | --------------------------------------------------------------------- | ------------------------------------- |
| Primitive | `--zpp-*`                                                             | Raw palette. Never used in components |
| Semantic  | `--color-*`, `--text-*`, `--space-*`, `--radius-*`, `--duration-*`, … | What components consume               |

Rules:

- Components use **semantic tokens only**. A re-theme means editing
  `tokens.css`, nothing else.
- Every text/background pair is documented with its contrast ratio and meets
  WCAG AA (4.5:1). Check new pairs before adding them.
- Type sizes are fluid `clamp()` values in `rem`, so they follow the user's
  font-size setting and zoom. Never size text in `px` or `vw` alone.
- Motion tokens drop to `0ms` under `prefers-reduced-motion`.

CSS cascade layers (`reset, tokens, base, components, utilities`) keep
specificity predictable; see [`src/styles.css`](../src/styles.css).

### Palette

| Token                | Value     | Used for                       |
| -------------------- | --------- | ------------------------------ |
| `--color-page`       | `#146a6e` | Page background                |
| `--color-surface`    | `#0f5357` | Cards                          |
| `--color-text`       | `#ffffff` | Body text (6.3:1 on page)      |
| `--color-text-muted` | `#d4ecee` | Secondary text (5.1:1 on page) |
| `--color-link`       | `#98faff` | Links (5.3:1 on page)          |
| `--color-accent`     | `#2df1fd` | Hero, menu, primary buttons    |
| `--color-on-accent`  | `#06292b` | Text on accent (11.1:1)        |

The original menu used white text on cyan (1.4:1). It now uses
`--color-on-accent` on cyan.

## Component library (`@zpp/ui`)

Located in [`src/app/ui`](../src/app/ui) and imported only through the
`@zpp/ui` path alias, so it can later become a standalone package.

| Component      | Selector                            | Purpose                                                                                                                                                            |
| -------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`       | `a[ui-button]`, `button[ui-button]` | Styles native links/buttons: `primary`, `secondary`, `ghost`, `icon`, `glass` (translucent, for controls on pictures)                                              |
| `Section`      | `section[ui-section]`               | Page section with heading + `aria-labelledby`; `column`/`bleed` layout                                                                                             |
| `Page`         | `ui-page`                           | Standalone page layout with the page's single `<h1>`                                                                                                               |
| `Card`         | `[ui-card]`                         | Raised surface                                                                                                                                                     |
| `Prose`        | `[ui-prose]`                        | Long-form text formatting                                                                                                                                          |
| `Icon`         | `ui-icon`                           | Lucide icons by name; decorative unless given a `label`                                                                                                            |
| `SkipLink`     | `ui-skip-link`                      | "Przejdź do treści" bypass link                                                                                                                                    |
| `Splash`       | `ui-splash`                         | Logo screen until the page has loaded, plus `linger` ms (default 1 s); dismissed by any key, click or scroll; capped by `maxWait`; CSS fallback without JavaScript |
| `Spinner`      | `ui-spinner`                        | Loading ring with a short text; stands still with reduced motion                                                                                                   |
| `FileSizePipe` | `fileSize`                          | Locale-aware sizes (`2,9 MB`)                                                                                                                                      |

Conventions: standalone, `OnPush`, signal inputs, no business logic, no
hard-coded colours. Components expose custom properties for theming instead of
expecting consumers to override their styles (for example `--button-bg`,
`--button-fg`, `--button-bg-hover` on ghost and icon buttons).

### Icons

Icons come from [Lucide](https://lucide.dev) (ISC licence). `ui-icon` maps the
site's icon names to Lucide shapes in one place,
[`src/app/ui/icon.ts`](../src/app/ui/icon.ts); to add or swap an icon, import
it from `lucide` and add a line there. Shapes are imported from the `lucide`
package (plain data, one module per icon) and drawn by `@lucide/angular`'s
single `svg[lucideIcon]` component, so the bundle holds only the icons in use
and one copy of the renderer. Lucide does not ship brand logos, so the
Facebook mark is defined locally in the same file. Components style native elements via attribute selectors
instead of wrapping them, so semantics and keyboard behaviour stay native.

## Accessibility checklist

Built in and enforced:

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page,
  logical heading order, lists for lists.
- Skip link; focus moved to the new page's `h1` (or to the `#fragment` target)
  after client-side navigation.
- Visible two-tone focus ring that works on every background; Windows High
  Contrast (`forced-colors`) supported.
- Touch targets at least 44×44 px.
- Navigation: a dark, sticky bar (`--color-header`, 11.8:1 against the white
  logo and menu icon, so the icon needs no backing disc). Its height is the
  `--header-height` token; anchors and focused elements are kept clear of it
  with `scroll-padding-top` (`--sticky-offset`, WCAG 2.4.11). On very short
  viewports such as 400% zoom the bar is not sticky, so it cannot swallow the
  screen.
- Menu: disclosure pattern (`aria-expanded`, Escape closes and returns focus;
  it also closes when focus leaves it, so it never covers the focused element).
- Controls drawn over images or colour keep 3:1 contrast against what is
  behind them (WCAG 1.4.11), e.g. the gallery buttons sit on a dark scrim.
- Link text starts with the visible label, so voice-control users can say what
  they see (WCAG 2.5.3); extra context for screen readers is appended.
- Gallery: WAI-ARIA carousel pattern, native buttons, live region announcing
  "Zdjęcie N z M", no auto-rotation, slides that follow the finger; the previous
  and next pictures are fetched ahead, and `ui-spinner` shows until a picture
  has loaded; lightbox via CDK Dialog (focus trap, Escape, focus restore).
- Map: one finger or the mouse wheel scrolls the page; two fingers or
  Ctrl/⌘ + wheel work the map. Zoom buttons, arrow keys, + and − work too, and
  the address and a link to openstreetmap.org are given as text below it.
- Every image has a written description; download links state format and size.
- The home page's palace picture stays pinned while the sections scroll over
  it (as on the original site). It is a CSS-only effect (`position: sticky`,
  no scroll listeners) that switches itself off when the user prefers reduced
  motion and on very short viewports such as 400% zoom, where an ordinary
  scrolling page is used instead.
- Content reflows at 320 px / 400% zoom without horizontal scrolling and
  survives the WCAG 1.4.12 text-spacing overrides.
- In forced colours the white logo keeps its teal backdrop and the current
  gallery thumbnail is outlined in the system highlight colour.

Automated checks: `angular-eslint` template accessibility rules (lint),
axe-core WCAG 2.2 AA scans of every page, open menu and lightbox, plus keyboard,
reflow, text-spacing, forced-colours and contrast tests (`e2e/`). Automated tools catch roughly a third of issues, so also
test manually with a keyboard and a screen reader (NVDA/VoiceOver) after
significant changes.
