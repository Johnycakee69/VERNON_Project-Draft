/* ==========================================================================
   VERNON — Store Taxonomy, Brand Registry & Filter Schemas
   File: js/data/taxonomy.js
   Loads on: index.html, catalog.html, product.html, brands.html (1st script)
   Provides:
     - window.Store (img, slug, money, esc, MENU, DEPARTMENTS, label helpers)
     - window.BRANDS (21 curated brands: 10 Core Anchors + 11 Specialists)
     - window.FILTER_SCHEMAS (Universal + Subcategory-specific sidebar filters)
   ========================================================================== */
(() => {
  'use strict';

  /* --- 1. Shared Formatting & DOM-Safety Utilities --- */

  const img = (id, width = 600) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`;

  const slug = text =>
    String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const money = amount => `$${Number(amount).toFixed(2)}`;

  // Escape HTML special characters before inserting user or data text into innerHTML
  const esc = text =>
    String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  /* --- 2. Navigation & Department Taxonomy --- */

  const DEPARTMENTS = ['clothing', 'shoes', 'accessories', 'bags'];

  // Drives both the desktop mega-menu panels and the mobile accordion menu
  const MENU = {
    'new-arrival': {
      label: 'New Arrival',
      href: 'catalog.html',
      subTitle: 'Just In',
      sub: [
        { name: 'All New Arrivals', href: 'catalog.html' },
        { name: 'Clothing',         href: 'catalog.html?category=clothing' },
        { name: 'Shoes',            href: 'catalog.html?category=shoes' },
        { name: 'Accessories',      href: 'catalog.html?category=accessories' },
        { name: 'Bags',             href: 'catalog.html?category=bags' },
      ],
      brandTitle: 'Trending Brands',
      brands: ['UNIQLO', 'COS', 'Bellroy', 'New Balance'],
      feature: [
        ['photo-1552374196-1ab2a1c593e8', 'Soft Tailoring'],
        ['photo-1617127365659-c47fa864d8bc', 'After Dark'],
      ],
    },
    brand: {
      label: 'Brand',
      href: 'brands.html',
      subTitle: 'Core Anchor Brands',
      cols: 2,
      sub: [
        { name: 'UNIQLO',            href: 'catalog.html?brand=UNIQLO' },
        { name: 'COS',               href: 'catalog.html?brand=COS' },
        { name: 'Polo Ralph Lauren', href: 'catalog.html?brand=Polo%20Ralph%20Lauren' },
        { name: 'Nike',              href: 'catalog.html?brand=Nike' },
        { name: 'New Balance',       href: 'catalog.html?brand=New%20Balance' },
        { name: "Levi's",            href: "catalog.html?brand=Levi's" },
        { name: 'Carhartt WIP',      href: 'catalog.html?brand=Carhartt%20WIP' },
        { name: 'Calvin Klein',      href: 'catalog.html?brand=Calvin%20Klein' },
        { name: 'Tommy Hilfiger',    href: 'catalog.html?brand=Tommy%20Hilfiger' },
        { name: 'Adidas',            href: 'catalog.html?brand=Adidas' },
      ],
      brandTitle: 'Category Specialists',
      brands: ['Bellroy', 'Seiko', 'Dr. Martens', 'Ray-Ban'],
      cta: { label: 'Full Brand Directory (A–Z) →', href: 'brands.html' },
      feature: [
        ['photo-1441986300917-64674bd600d8', 'Explore All Brands'],
        ['photo-1580657018950-c7f7d6a6d990', 'Core Anchors'],
      ],
    },
    clothing: {
      label: 'Clothing',
      href: 'catalog.html?category=clothing',
      subTitle: 'Clothing',
      cols: 2,
      sub: [
        'Shirts', 'T-shirts', 'Polos', 'Hoodies & sweatshirts',
        'Knitwear & cardigans', 'Jackets & coats', 'Blazers & suits',
        'Pants', 'Jeans', 'Shorts', 'Underwear & loungewear', 'Socks',
      ],
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Carhartt WIP'],
      feature: [
        ['photo-1603252109303-2751441dd157', 'The Shirt Shop'],
        ['photo-1591047139829-d91aecb6caea', 'Light Jackets'],
      ],
    },
    shoes: {
      label: 'Shoes',
      href: 'catalog.html?category=shoes',
      subTitle: 'Shoes',
      sub: ['Sneakers', 'Loafers & dress shoes', 'Slip-ons', 'Boots', 'Sandals & flip-flops'],
      brands: ['New Balance', 'Nike', 'Dr. Martens', 'Vans'],
      feature: [
        ['photo-1549298916-b41d501d3772', 'Everyday Sneakers'],
        ['photo-1614252235316-8c857d38b5f4', 'Dress Shoes'],
      ],
    },
    accessories: {
      label: 'Accessories',
      href: 'catalog.html?category=accessories',
      subTitle: 'Accessories',
      sub: ['Watches', 'Wallet & cardholders', 'Leather belts', 'Eyewear', 'Ties', 'Hat & caps', 'Jewelry', 'Scarves'],
      brands: ['Casio', 'Timex', 'Seiko', 'Ray-Ban'],
      feature: [
        ['photo-1622434641406-a158123450f9', 'Chronographs'],
        ['photo-1572635196237-14b3f281503f', 'Classic Sunglasses'],
      ],
    },
    bags: {
      label: 'Bags',
      href: 'catalog.html?category=bags',
      subTitle: 'Bags',
      sub: ['Backpacks', 'Crossbody bags', 'Travel bags', 'Laptop bags', 'Duffel bags'],
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Carhartt WIP'],
      feature: [
        ['photo-1553062407-98eeb64c6a62', 'Daily Backpacks'],
        ['photo-1622560480605-d83c853bc5c3', 'Leather Carry'],
      ],
    },
  };

  // Pre-compute slug -> display-label maps once so Catalog and PDP share identical labels
  const CATEGORY_LABELS = {};
  const SUBCATEGORY_LABELS = {};
  DEPARTMENTS.forEach(cat => {
    CATEGORY_LABELS[cat] = MENU[cat].label;
    MENU[cat].sub.forEach(name => {
      SUBCATEGORY_LABELS[slug(name)] = name;
    });
  });

  const labelForCategory = key => CATEGORY_LABELS[key] || key;
  const labelForSubcategory = key =>
    SUBCATEGORY_LABELS[key] || key.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());

  /* --- 3. Curated Brand Directory (10 Core Anchors + 11 Specialists) --- */

  const BRANDS = [
    // Core Anchor Brands (Multi-Category)
    { name: 'UNIQLO',            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories', 'bags'],          tagline: 'Functional Japanese LifeWear essentials.' },
    { name: 'COS',               tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories', 'bags'], tagline: 'Architectural minimalism and elevated basics.' },
    { name: 'Polo Ralph Lauren', tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories'],         tagline: 'Timeless American prep and tailored classics.' },
    { name: 'Nike',              tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories', 'bags'], tagline: 'Performance innovation meets everyday sport.' },
    { name: 'New Balance',       tier: 'core',      specialty: 'Multi-Category',    departments: ['shoes', 'clothing', 'accessories'],         tagline: 'Crafted heritage runners and athleisure.' },
    { name: "Levi's",            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories'],                  tagline: 'Original denim icons built to wear in.' },
    { name: 'Carhartt WIP',      tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories', 'bags'],          tagline: 'Refined workwear silhouettes for city life.' },
    { name: 'Calvin Klein',      tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories'],                  tagline: 'Clean-lined modern wardrobe staples.' },
    { name: 'Tommy Hilfiger',    tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories'],         tagline: 'Classic coastal tailoring with crisp colour.' },
    { name: 'Adidas',            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'bags'],                tagline: 'Three-stripe sport heritage and streetwear.' },

    // Category Specialists — Bags & Wallets
    { name: 'Bellroy',             tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags', 'accessories'],                      tagline: 'Slim carry goods engineered for better movement.' },
    { name: 'Herschel Supply Co.', tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags', 'accessories'],                      tagline: 'Everyday backpacks and travel carry staples.' },
    { name: 'Peak Design',         tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags'],                                     tagline: 'Weatherproof modular carry for work and travel.' },
    // Category Specialists — Watches
    { name: 'Casio',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'],                              tagline: 'Dependable digital classics and chronographs.' },
    { name: 'Timex',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'],                              tagline: 'Honest, accessible analog timepieces since 1854.' },
    { name: 'Seiko',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'],                              tagline: 'Precision Japanese mechanical and diver watches.' },
    // Category Specialists — Footwear
    { name: 'Dr. Martens',         tier: 'specialty', specialty: 'Footwear',          departments: ['shoes', 'clothing', 'accessories'],         tagline: 'Air-cushioned leather boots and loafers.' },
    { name: 'Clarks',              tier: 'specialty', specialty: 'Footwear',          departments: ['shoes'],                                    tagline: 'Iconic crepe-sole desert boots and dress shoes.' },
    { name: 'Vans',                tier: 'specialty', specialty: 'Footwear',          departments: ['shoes', 'bags', 'clothing'],                tagline: 'Low-top vulcanized canvas and suede icons.' },
    // Category Specialists — Eyewear & Jewelry
    { name: 'Ray-Ban',             tier: 'specialty', specialty: 'Eyewear & Jewelry', departments: ['accessories'],                              tagline: 'Signature polarized frames and optical icons.' },
    { name: 'Mejuri',              tier: 'specialty', specialty: 'Eyewear & Jewelry', departments: ['accessories'],                              tagline: 'Fine everyday jewelry in sterling silver and gold vermeil.' },
  ];

  /* --- 4. Catalog Filter Schemas (4 Universal + Subcategory-Specific) --- */

  const OUTERWEAR_FILTERS = [
    { key: 'outerwearStyle',  label: 'Outerwear / Cut Style', options: ['Single-Breasted', 'Bomber', 'Denim', 'Parka', 'Overcoat'] },
    { key: 'weatherMaterial', label: 'Weather / Material',    options: ['Lightweight', 'Water-Resistant', 'Wool', 'Linen'] },
  ];

  const BOTTOMS_FILTERS = [
    { key: 'legFit', label: 'Leg Fit', options: ['Slim', 'Straight', 'Tapered', 'Wide-Leg'] },
    { key: 'rise',   label: 'Rise',    options: ['Mid-Rise', 'High-Rise'] },
    { key: 'fabric', label: 'Fabric',  options: ['Chino', 'Raw Denim', 'Washed Denim', 'Cargo'] },
  ];

  const FOOTWEAR_FILTERS = [
    { key: 'cutStyle',      label: 'Cut / Style',    options: ['Low-Top', 'High-Top', 'Penny Loafer', 'Chelsea', 'Slip-On', 'Slide'] },
    { key: 'upperMaterial', label: 'Upper Material', options: ['Leather', 'Suede', 'Mesh / Knit', 'Canvas'] },
  ];

  const SMALL_ACCESSORIES_FILTERS = [
    { key: 'formatMaterial', label: 'Format / Material', options: ['Bifold', 'Cardholder', 'RFID Blocking', 'Polarized', 'Sterling Silver', 'Gold Vermeil', 'Baseball Cap', 'Beanie'] },
  ];

  const BAGS_FILTERS = [
    { key: 'capacitySize', label: 'Capacity / Device Size', options: ['Under 20L', '20L–30L', '35L+', '13"–14" Laptop', '15"–16" Laptop'] },
    { key: 'carryFeature', label: 'Carry / Feature',        options: ['Water-Resistant', 'Luggage Pass-Through', 'Briefcase Handle', 'Shoulder Strap'] },
  ];

  const FILTER_SCHEMAS = {
    universal: {
      prices: [
        { value: '0-50',    label: 'Under $50',   min: 0,   max: 50 },
        { value: '50-100',  label: '$50 – $100',  min: 50,  max: 100 },
        { value: '100-175', label: '$100 – $175', min: 100, max: 175 },
        { value: '175-up',  label: '$175+',       min: 175, max: Infinity },
      ],
      colors: [
        { value: 'White', hex: '#f8f8f6' },
        { value: 'Black', hex: '#191919' },
        { value: 'Navy',  hex: '#1f304d' },
        { value: 'Blue',  hex: '#5c85b8' },
        { value: 'Grey',  hex: '#8e9299' },
        { value: 'Beige', hex: '#d7c8b2' },
        { value: 'Brown', hex: '#7a5236' },
        { value: 'Multi', hex: 'linear-gradient(135deg,#2f6f5e 0%,#e2a856 50%,#314b7a 100%)' },
      ],
      occasions: ['Work & Office', 'Travel', 'Everyday', 'Campus', 'Active & Sport', 'Evening'],
    },
    subcategories: {
      shirts: [
        { key: 'collar', label: 'Collar', options: ['Button-Down', 'Regular', 'Spread', 'Mandarin'] },
        { key: 'sleeve', label: 'Sleeve', options: ['Long Sleeve', 'Short Sleeve'] },
        { key: 'fabric', label: 'Fabric', options: ['Oxford', 'Linen', 'Broadcloth', 'Flannel'] },
      ],
      't-shirts': [
        { key: 'neckline', label: 'Neckline', options: ['Crew Neck', 'V-Neck', 'Mock Neck'] },
        { key: 'sleeve',   label: 'Sleeve',   options: ['Short Sleeve', 'Long Sleeve', 'Sleeveless'] },
        { key: 'fit',      label: 'Fit',      options: ['Regular', 'Oversized'] },
        { key: 'pattern',  label: 'Pattern',  options: ['Solid', 'Graphic', 'Striped'] },
      ],
      polos: [
        { key: 'knitWeave', label: 'Knit Weave', options: ['Piqué', 'Jersey', 'Fine Knit'] },
        { key: 'sleeve',    label: 'Sleeve',     options: ['Short Sleeve', 'Long Sleeve'] },
        { key: 'fit',       label: 'Fit',        options: ['Slim', 'Regular'] },
      ],
      'hoodies-sweatshirts': [
        { key: 'styleType', label: 'Style',  options: ['Pullover Hoodie', 'Zip-Up Hoodie', 'Crewneck'] },
        { key: 'weight',    label: 'Weight', options: ['Lightweight', 'Heavyweight Fleece'] },
        { key: 'fit',       label: 'Fit',    options: ['Regular', 'Relaxed'] },
      ],
      'knitwear-cardigans': [
        { key: 'styleType', label: 'Style',    options: ['Crewneck', 'Cardigan', 'V-Neck', 'Turtleneck'] },
        { key: 'material',  label: 'Material', options: ['Merino Wool', 'Cotton Knit', 'Cashmere Blend'] },
      ],
      'blazers-suits':       OUTERWEAR_FILTERS,
      'jackets-coats':       OUTERWEAR_FILTERS,
      pants:                 BOTTOMS_FILTERS,
      jeans:                 BOTTOMS_FILTERS,
      shorts:                BOTTOMS_FILTERS,
      sneakers:              FOOTWEAR_FILTERS,
      'loafers-dress-shoes': FOOTWEAR_FILTERS,
      'slip-ons':            FOOTWEAR_FILTERS,
      boots:                 FOOTWEAR_FILTERS,
      'sandals-flip-flops':  FOOTWEAR_FILTERS,
      watches: [
        { key: 'movement',      label: 'Movement',       options: ['Quartz', 'Automatic', 'Digital'] },
        { key: 'strapMaterial', label: 'Strap Material', options: ['Stainless Steel', 'Leather', 'Resin / Rubber', 'Nylon'] },
        { key: 'caseSize',      label: 'Case Size',      options: ['Under 38mm', '38mm–41mm', '42mm+'] },
      ],
      'wallet-cardholders': SMALL_ACCESSORIES_FILTERS,
      'leather-belts':      SMALL_ACCESSORIES_FILTERS,
      eyewear:              SMALL_ACCESSORIES_FILTERS,
      'hat-caps':           SMALL_ACCESSORIES_FILTERS,
      jewelry:              SMALL_ACCESSORIES_FILTERS,
      ties:                 SMALL_ACCESSORIES_FILTERS,
      scarves:              SMALL_ACCESSORIES_FILTERS,
      backpacks:            BAGS_FILTERS,
      'crossbody-bags':     BAGS_FILTERS,
      'travel-bags':        BAGS_FILTERS,
      'laptop-bags':        BAGS_FILTERS,
      'duffel-bags':        BAGS_FILTERS,
    },
    categories: {
      shoes:       FOOTWEAR_FILTERS,
      bags:        BAGS_FILTERS,
      accessories: [
        { key: 'movement',      label: 'Watch Movement', options: ['Quartz', 'Automatic', 'Digital'] },
        { key: 'strapMaterial', label: 'Strap Material', options: ['Stainless Steel', 'Leather', 'Resin / Rubber', 'Nylon'] },
      ],
    },
  };

  /* --- 5. Export Globals --- */

  window.Store = Object.assign(window.Store || {}, {
    img,
    slug,
    money,
    esc,
    MENU,
    DEPARTMENTS,
    labelForCategory,
    labelForSubcategory,
  });
  window.BRANDS = BRANDS;
  window.FILTER_SCHEMAS = FILTER_SCHEMAS;
})();
