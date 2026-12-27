# Page and Component Architecture

## Routes (18 static pages)

| Route | Source | Purpose |
| --- | --- | --- |
| `/` | `renderIndex()` | Homepage: 8 sections, product explorer, enquiry |
| `/collections/{bridal,aari,traditional,designer,custom}/` | `renderCollection()` | Collection detail with product grid |
| `/products/{id}/` (10 pages) | `renderProduct()` | Product detail: explorer, specs, JSON-LD, related designs |
| `/privacy/`, `/terms/` | `renderLegal()` | Draft legal pages |
| `/sitemap.xml`, `/robots.txt` | `generate.ts` | Discovery |
| `/favicon.svg` | `public/` | Brand mark |

Product URLs use the design slug (`/products/malli-aari/`). Changing a product `id` changes its URL, so ids are permanent.

## Homepage sections

| # | Anchor | Section | Key components | Client enhancement |
| --- | --- | --- | --- | --- |
| 01 | `#top` | Cinematic introduction | Hero canvas + CSS fallback, headline, skip button, scroll cue | `playIntro` timeline, `mountHeroScene` on idle, skip |
| — | — | Marquee | Decorative strip, `aria-hidden` | CSS only |
| 02 | `#story` | Brand story | Figure with sample frame, craft list (5 points) | Reveals |
| 03 | `#collections` | Collections | 5 `.coll-card` links to collection pages | Reveals |
| 04 | `#designs` | Product explorer | Picker, explorer, specs, dialog gallery | `initExplorer` |
| 05 | `#craft` | Craftsmanship | Canvas + fallback image, tags, three detail frames | `mountCraftScene` near view |
| 06 | `#bridal` | Bridal editorial | Asymmetric 12-column editorial grid of product links | Reveals |
| 07 | `#enquire` | Custom order enquiry | Aside (contact), form, success state | `initEnquiry` |
| 08 | footer | Footer | Brand, contact, collections, location, legal | — |

## Component contracts

Components are plain functions that return HTML strings (build time) and optional `init*` functions that enhance existing DOM (run time). There is no shared state store. Each interactive component reads its data from its own root element or from `#fo-config`.

| Module | Export | Input | Side effects |
| --- | --- | --- | --- |
| `build/site.ts` | `layout`, `explorerMarkup`, `productCard`, `collectionCard`, `explorerProduct` | Catalogue data | None (pure) |
| `build/pages.ts` | `renderIndex`, `renderCollection`, `renderProduct`, `renderLegal` | Catalogue, site config | None (pure) |
| `src/ui/explorer.ts` | `initExplorer(root, cfg)` | Root element with `script.explorer-data` | DOM mutation, `history.replaceState` (homepage only) |
| `src/ui/enquiry.ts` | `initEnquiry(cfg)` | Form in `#enquiry-form` | `window.open`, clipboard write |
| `src/ui/nav.ts` | `initNav()` | `.nav` | Scroll and IO listeners |
| `src/ui/reveal.ts` | `initReveals(root)` | `[data-reveal]` nodes | IO listeners (one-shot) |
| `src/three/heroScene.ts` | `mountHeroScene(canvas, opts)` | Canvas, options | RAF loop, pointermove, ResizeObserver |
| `src/three/craftScene.ts` | `mountCraftScene(canvas, trigger, opts)` | Canvas, trigger element | GLTF fetch, ScrollTrigger |

## Explorer DOM contract

The explorer is driven by `data-ex` attributes, so the same component works on the homepage and on product pages:

```
[data-explorer]                root (data-initial, data-update-url)
  script.explorer-data         JSON array of ExplorerProduct
  [data-ex=stage]              stage (keyboard focusable, Z toggles zoom)
    [data-ex=tabs] > [role=tab][data-view]   front | back | sleeve | detail
    img[data-ex=img]
  [data-ex=zoom] [data-ex=fullscreen]
  [data-ex=picker] > [data-pick]             (homepage only)
  [data-ex=name|category|description|price|neck|sleeve|work|fabric|custom|cta|detail-link]
  dialog[data-ex=dialog] > [data-ex=close|prev|next] img
```

## Accessibility of components

- Tabs use `role="tablist"`, `role="tab"`, `aria-selected` and roving `tabindex`. Left and right arrows move between views.
- Pressed toggles (`picker`, zoom) use `aria-pressed`.
- The dialog is a native `<dialog>`, so focus is trapped and Esc closes it.
- Form errors are linked with `aria-describedby` and `aria-invalid`, and announced through `aria-live="polite"`.
- The nav mobile toggle has `aria-expanded` and `aria-controls`. Esc closes the menu.

## Responsive component behaviour

Summarised in `responsive.md`. In short: the explorer stacks, the sticky info column becomes static under 1024 px, cards go 3 → 2 → 1 columns, and the nav becomes a drawer under 720 px.
