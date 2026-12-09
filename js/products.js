/* ==========================================================
   Beta — Brand Directory, Filter Schemas & Product Registry
   Folder: js/products.js
   Loads after:
     - data/product-factory.js
     - data/featured-products.js  (10 hand-crafted UNIQLO shirts)
     - data/catalog-builder.js    (Deterministic 10 items / brand / subcategory)
   Exports:
     - window.BRANDS
     - window.FILTER_SCHEMAS
     - window.PRODUCTS            (Merged full scalable catalog)
   ========================================================== */
(() => {
  'use strict';

  /* ==========================================================
     1. BRANDS — 10 Core Anchor Brands + Category Specialists
     ========================================================== */
  const BRANDS = [
    // --- 10 Core Anchor Brands (Multi-Category) ---
    { name: 'UNIQLO',            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories', 'bags'], tagline: 'Functional Japanese LifeWear essentials.' },
    { name: 'COS',               tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories', 'bags'], tagline: 'Architectural minimalism and elevated basics.' },
    { name: 'Polo Ralph Lauren', tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories'], tagline: 'Timeless American prep and tailored classics.' },
    { name: 'Nike',              tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories', 'bags'], tagline: 'Performance innovation meets everyday sport.' },
    { name: 'New Balance',       tier: 'core',      specialty: 'Multi-Category',    departments: ['shoes', 'clothing', 'accessories'], tagline: 'Crafted heritage runners and athleisure.' },
    { name: "Levi's",            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories'], tagline: 'Original denim icons built to wear in.' },
    { name: 'Carhartt WIP',      tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories', 'bags'], tagline: 'Refined workwear silhouettes for city life.' },
    { name: 'Calvin Klein',      tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'accessories'], tagline: 'Clean-lined modern wardrobe staples.' },
    { name: 'Tommy Hilfiger',    tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'accessories'], tagline: 'Classic coastal tailoring with crisp colour.' },
    { name: 'Adidas',            tier: 'core',      specialty: 'Multi-Category',    departments: ['clothing', 'shoes', 'bags'], tagline: 'Three-stripe sport heritage and streetwear.' },

    // --- Specialty Brands (Category Specialists) ---
    // Bags & Wallets
    { name: 'Bellroy',             tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags', 'accessories'], tagline: 'Slim carry goods engineered for better movement.' },
    { name: 'Herschel Supply Co.', tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags', 'accessories'], tagline: 'Everyday backpacks and travel carry staples.' },
    { name: 'Peak Design',         tier: 'specialty', specialty: 'Bags & Wallets',    departments: ['bags'], tagline: 'Weatherproof modular carry for work and travel.' },
    // Watches
    { name: 'Casio',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'], tagline: 'Dependable digital classics and chronographs.' },
    { name: 'Timex',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'], tagline: 'Honest, accessible analog timepieces since 1854.' },
    { name: 'Seiko',               tier: 'specialty', specialty: 'Watches',           departments: ['accessories'], tagline: 'Precision Japanese mechanical and diver watches.' },
    // Footwear
    { name: 'Dr. Martens',         tier: 'specialty', specialty: 'Footwear',          departments: ['shoes', 'clothing', 'accessories'], tagline: 'Air-cushioned leather boots and loafers.' },
    { name: 'Clarks',              tier: 'specialty', specialty: 'Footwear',          departments: ['shoes'], tagline: 'Iconic crepe-sole desert boots and dress shoes.' },
    { name: 'Vans',                tier: 'specialty', specialty: 'Footwear',          departments: ['shoes', 'bags', 'clothing'], tagline: 'Low-top vulcanized canvas and suede icons.' },
    // Eyewear & Jewelry
    { name: 'Ray-Ban',             tier: 'specialty', specialty: 'Eyewear & Jewelry', departments: ['accessories'], tagline: 'Signature polarized frames and optical icons.' },
    { name: 'Mejuri',              tier: 'specialty', specialty: 'Eyewear & Jewelry', departments: ['accessories'], tagline: 'Fine everyday jewelry in sterling silver and gold vermeil.' },
  ];

  /* ==========================================================
     2. FILTER_SCHEMAS — 4 Universal Filters + Subcategory Filters
     ========================================================== */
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
      'blazers-suits':        OUTERWEAR_FILTERS,
      'jackets-coats':        OUTERWEAR_FILTERS,
      pants:                  BOTTOMS_FILTERS,
      jeans:                  BOTTOMS_FILTERS,
      shorts:                 BOTTOMS_FILTERS,
      sneakers:               FOOTWEAR_FILTERS,
      'loafers-dress-shoes':  FOOTWEAR_FILTERS,
      'slip-ons':             FOOTWEAR_FILTERS,
      boots:                  FOOTWEAR_FILTERS,
      'sandals-flip-flops':   FOOTWEAR_FILTERS,
      watches: [
        { key: 'movement',      label: 'Movement',       options: ['Quartz', 'Automatic', 'Digital'] },
        { key: 'strapMaterial', label: 'Strap Material', options: ['Stainless Steel', 'Leather', 'Resin / Rubber', 'Nylon'] },
        { key: 'caseSize',      label: 'Case Size',      options: ['Under 38mm', '38mm–41mm', '42mm+'] },
      ],
      'wallet-cardholders':   SMALL_ACCESSORIES_FILTERS,
      'leather-belts':        SMALL_ACCESSORIES_FILTERS,
      eyewear:                SMALL_ACCESSORIES_FILTERS,
      'hat-caps':             SMALL_ACCESSORIES_FILTERS,
      jewelry:                SMALL_ACCESSORIES_FILTERS,
      ties:                   SMALL_ACCESSORIES_FILTERS,
      scarves:                SMALL_ACCESSORIES_FILTERS,
      backpacks:              BAGS_FILTERS,
      'crossbody-bags':       BAGS_FILTERS,
      'travel-bags':          BAGS_FILTERS,
      'laptop-bags':          BAGS_FILTERS,
      'duffel-bags':          BAGS_FILTERS,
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

  /* ==========================================================
     3. MERGED PRODUCTS REGISTRY
     ========================================================== */
  const PRODUCTS = [
    ...(window.FEATURED_PRODUCTS || []),
    ...(window.GENERATED_PRODUCTS || []),
  ];

  window.BRANDS = BRANDS;
  window.FILTER_SCHEMAS = FILTER_SCHEMAS;
  window.PRODUCTS = PRODUCTS;
})();
