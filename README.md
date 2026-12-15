# VERNON — Men's Editorial E-Commerce Storefront

A zero-dependency HTML5, CSS3, and Vanilla JavaScript storefront featuring a 90-frame scroll-scrubbed 3D entrance (with Light & Nocturne Dark modes), a 2,290-item faceted catalog across 21 curated brands, real-time colorway swatch swapping, instant relevance search with an animated editorial character, and a persistent slide-out shopping bag.

All asset paths are **relative**, so the project runs identically via VS Code Live Server or by double-clicking `index.html` directly from your folder.

---

## 1. Project Folder Map

```text
Web_Design_Final_Project/
├── index.html                        # Homepage: 3D storefront entrance, Atelier Strip, Occasions, Trending Now & Dispatch form
├── catalog.html                      # Dynamic catalog with live facet counts, active filter chips, sort & Load More pagination
├── product.html                      # Product Detail Page (PDP): gallery, color cards, adaptive sizes, Size Guide modal & related items
├── brands.html                       # Brand Directory: 10 Core Anchor brand cards & filterable alphabetical A–Z index
├── README.md                         # Team architecture guide, script load order & 3-person rewrite plan
│
├── assets/
│   ├── hero-frames/                  # 90 WebP frames (frame_001.webp–frame_090.webp) for the Light Mode 3D storefront walkthrough
│   └── hero-frames-dark/             # 90 WebP frames (frame_001.webp–frame_090.webp) for the Dark Mode 3D storefront walkthrough
│
├── css/
│   ├── variables.css                 # All :root design tokens (palette, fonts, spacing, z-index scale) + Dark Mode token overrides
│   ├── base.css                      # Modern reset, base typography, reusable buttons (.btn--dark / .btn--outline-dark) & utilities
│   ├── layout.css                    # Shared site chrome: sticky header, mega-menu, mobile nav, search overlay + SVG poses, cart drawer & footer
│   ├── components.css                # Reusable UI: product cards, real-time color swatches, breadcrumbs, filter pills, chips & accordions
│   └── pages/
│       ├── storefront-hero.css       # 3D canvas stage, scroll cue, progress hairline, gallery reveal card & reduced-motion fallback
│       ├── home.css                  # Homepage fixed header reveal states, Atelier Strip, Shop by Occasion, Trending & Trust Bar
│       ├── catalog.css               # Catalog toolbar, sticky filter sidebar, 3-column grid, Load More bar & empty state
│       ├── product.css               # PDP 2-column split, photo gallery, color cards, adaptive size controls & Size Guide modal
│       └── brands.css                # Brand Directory header, Core Anchor cards, tier filter tabs & A–Z index grid
│
└── js/
    ├── data/                         # Layer 1 — Pure data & deterministic catalog builders (no DOM access)
    │   ├── taxonomy.js               # Shared helpers (slug, money, esc, img), MENU, DEPARTMENTS, BRANDS & FILTER_SCHEMAS
    │   ├── product-factory.js        # Color palette/tint map, Unsplash photo pools, size/highlight/detail builders & buildProduct()
    │   ├── featured-products.js      # 10 hand-crafted signature UNIQLO shirts (prioritized at top of window.PRODUCTS)
    │   ├── catalog-builder.js        # Deterministic generator creating 10 unique items per (brand, subcategory)
    │   └── products.js               # Single source of truth: merges FEATURED_PRODUCTS + GENERATED_PRODUCTS into window.PRODUCTS
    │
    ├── components/                   # Layer 2 — Shared interactive UI components (loaded on every page)
    │   ├── header.js                 # Light/Dark theme engine ('vernon-theme'), desktop mega-menu, mobile accordion & active nav link
    │   ├── cart.js                   # Slide-out cart drawer, localStorage ('store-cart'), delegated Quick Add & wishlist store
    │   ├── product-card.js           # Shared product card HTML renderer & real-time click/hover color swatch swapping
    │   └── search.js                 # Slide-down instant search overlay, MR PORTER SVG poses, debounced relevance search & recents
    │
    └── pages/                        # Layer 3 — Page-specific controllers (1 page loads only its own script)
        ├── storefront-hero.js        # Scroll-scrubbed 90-frame 3D canvas engine, keyframe preloader & rAF lerp damping (index.html)
        ├── home.js                   # Trending Now 4-card grid, IntersectionObserver scroll reveals & newsletter form (index.html)
        ├── catalog.js                # URLSearchParams state, live sidebar facet counts, filter chips, sort & batch Load More (catalog.html)
        ├── product.js                # PDP gallery/color switcher, EU/INT/US size controls, Size Guide modal & related row (product.html)
        └── brands.js                 # Core Anchor cards with live item counts & filterable A–Z brand directory (brands.html)
```

---

## 2. Script Load Order (`data → components → pages`)

Every `<script>` uses `defer` in the `<head>` so the browser downloads scripts in parallel, waits for HTML parsing to finish, and executes them in **exact top-to-bottom dependency order**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. DATA LAYER (js/data/)                                                │
│    taxonomy.js ──▶ product-factory.js ──▶ featured-products.js          │
│                                                  │                      │
│                                                  ▼                      │
│                                           catalog-builder.js            │
│                                                  │                      │
│                                                  ▼                      │
│                                             products.js                 │
│                       Exports: window.Store (helpers/MENU),             │
│                       window.BRANDS, window.FILTER_SCHEMAS,             │
│                       window.PRODUCTS (2,290 items)                     │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2. SHARED COMPONENTS (js/components/)                                   │
│    header.js ──▶ cart.js ──▶ product-card.js ──▶ search.js              │
│    • header.js       populates [data-mega], mobile nav & theme toggle   │
│    • cart.js         adds addItemToCart / wishlist to window.Store      │
│    • product-card.js adds renderProductCard / productUrl to Store       │
│    • search.js       builds index over window.PRODUCTS → SearchEngine   │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3. PAGE CONTROLLERS (js/pages/)  — only the script(s) for that HTML     │
│    • index.html   → storefront-hero.js ──▶ home.js                      │
│    • catalog.html → catalog.js                                          │
│    • product.html → product.js                                          │
│    • brands.html  → brands.js                                           │
└─────────────────────────────────────────────────────────────────────────┘
```

### Stylesheet Load Order

Every HTML page loads CSS from most general to most specific:

1. `css/variables.css` (design tokens + dark mode tokens)
2. `css/base.css` (reset, typography, buttons, utilities)
3. `css/layout.css` (header, mega-menu, search overlay, cart drawer, footer)
4. `css/components.css` (product cards, swatches, breadcrumbs, pills, accordions)
5. `css/pages/<page>.css` (page-specific layout & dark-mode overrides)

---

## 3. Suggested 3-Person Team Rewrite Order

If your 3-person team wants to study and rewrite the codebase cleanly by hand without merge conflicts, divide ownership by layer and work through **3 waves** in order:

### Wave 1 — Foundation & Shared Design System (Start Here)
| Teammate | Files to Study & Rewrite First | Core Concepts Practiced |
| :--- | :--- | :--- |
| **Member A (Design & Shell)** | `css/variables.css`, `css/base.css`, `css/layout.css`, `js/components/header.js` | CSS custom properties, `[data-theme="dark"]` theming, mega-menu rendering, `CustomEvent` |
| **Member B (Data & Catalog)** | `js/data/taxonomy.js`, `js/data/product-factory.js`, `js/data/featured-products.js`, `js/data/products.js` | Data modeling, factory functions, variant normalization, single source of truth |
| **Member C (Cards & Cart)** | `css/components.css`, `js/components/product-card.js`, `js/components/cart.js` | Event delegation, `dataset` attributes, `localStorage` persistence, composite cart keys |

### Wave 2 — Core Shopping Pages (Parallel Work, Zero Overlap)
| Teammate | Files to Study & Rewrite Second | Core Concepts Practiced |
| :--- | :--- | :--- |
| **Member A (Home & 3D Hero)** | `index.html`, `css/pages/home.css`, `css/pages/storefront-hero.css`, `js/pages/home.js`, `js/pages/storefront-hero.js` | `<canvas>` cover-fit math, `requestAnimationFrame` lerp damping, `IntersectionObserver` |
| **Member B (Catalog & Brands)** | `catalog.html`, `brands.html`, `css/pages/catalog.css`, `css/pages/brands.css`, `js/pages/catalog.js`, `js/pages/brands.js` | `URLSearchParams`, `history.replaceState`, live faceted filtering, batch pagination |
| **Member C (PDP & Search)** | `product.html`, `css/pages/product.css`, `js/pages/product.js`, `js/components/search.js` | Gallery/colorway state, adaptive sizing modal, debounced input, multi-word relevance scoring |

### Wave 3 — Integration & Catalog Scale
1. Study `js/data/catalog-builder.js` together (deterministic FNV-1a hashing + brand pricing multipliers + template matrix).
2. Cross-test all 4 pages on both desktop and mobile viewports (390px) in Light and Dark mode.
3. Verify zero broken links or console errors when opening `index.html` directly via `file://` as well as Live Server.
