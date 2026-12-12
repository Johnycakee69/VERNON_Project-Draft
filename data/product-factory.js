/* ==========================================================
   Beta — Product Factory & Verified Media Helpers
   Folder: data/product-factory.js
   Used by data/core-brands.js and data/specialty-brands.js
   to produce normalized, rich product objects without bloat.
   ========================================================== */
(() => {
  'use strict';

  const img = (id, w = 800, crop = 'center') =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=${crop}&w=${w}&q=75`;

  /* ---------- Color swatch palette (name -> hex, filter bucket, real-photo tone grade & color group) ---------- */
  const COLOR_MAP = {
    Black:       { hex: '#191919', bucket: 'Black', group: 'dark',  tone: 'brightness(0.84) contrast(1.14) saturate(0.75)' },
    Obsidian:    { hex: '#232426', bucket: 'Black', group: 'dark',  tone: 'brightness(0.86) contrast(1.12) saturate(0.78)' },
    Charcoal:    { hex: '#3e4247', bucket: 'Grey',  group: 'dark',  tone: 'brightness(0.92) contrast(1.06) saturate(0.65)' },
    Slate:       { hex: '#5f6770', bucket: 'Grey',  group: 'cool',  tone: 'brightness(0.95) contrast(1.04) saturate(0.72)' },
    Ash:         { hex: '#9ea3a8', bucket: 'Grey',  group: 'light', tone: 'brightness(1.04) contrast(0.98) saturate(0.65)' },
    Grey:        { hex: '#8e9299', bucket: 'Grey',  group: 'light', tone: 'brightness(1.00) contrast(1.02) saturate(0.62)' },
    Silver:      { hex: '#c7ccd1', bucket: 'Grey',  group: 'light', tone: 'brightness(1.06) contrast(1.04) saturate(0.55)' },
    White:       { hex: '#f8f8f6', bucket: 'White', group: 'light', tone: 'brightness(1.08) contrast(0.98) saturate(0.85)' },
    Chalk:       { hex: '#f1eee8', bucket: 'White', group: 'light', tone: 'brightness(1.06) contrast(0.97) sepia(0.08)' },
    Ivory:       { hex: '#f4efe6', bucket: 'White', group: 'light', tone: 'brightness(1.05) contrast(0.97) sepia(0.12)' },
    Navy:        { hex: '#1f304d', bucket: 'Navy',  group: 'cool',  tone: 'brightness(0.90) contrast(1.08) hue-rotate(-8deg) saturate(1.05)' },
    Midnight:    { hex: '#182438', bucket: 'Navy',  group: 'dark',  tone: 'brightness(0.85) contrast(1.12) hue-rotate(-10deg) saturate(1.02)' },
    Indigo:      { hex: '#2c4168', bucket: 'Navy',  group: 'cool',  tone: 'brightness(0.93) contrast(1.06) hue-rotate(-6deg) saturate(1.12)' },
    Blue:        { hex: '#5c85b8', bucket: 'Blue',  group: 'cool',  tone: 'brightness(1.00) contrast(1.02) hue-rotate(-4deg) saturate(1.10)' },
    'Sky Blue':  { hex: '#8cb3d9', bucket: 'Blue',  group: 'light', tone: 'brightness(1.05) contrast(0.99) hue-rotate(-6deg) saturate(1.08)' },
    Chambray:    { hex: '#6c8cad', bucket: 'Blue',  group: 'cool',  tone: 'brightness(1.01) contrast(1.00) saturate(0.95)' },
    Teal:        { hex: '#1e6972', bucket: 'Blue',  group: 'cool',  tone: 'brightness(0.95) contrast(1.06) hue-rotate(14deg) saturate(1.15)' },
    Everglade:   { hex: '#284a40', bucket: 'Multi', group: 'earth', tone: 'brightness(0.92) contrast(1.08) hue-rotate(24deg) saturate(1.06)' },
    Olive:       { hex: '#596348', bucket: 'Multi', group: 'earth', tone: 'brightness(0.95) contrast(1.04) sepia(0.22) hue-rotate(28deg) saturate(1.05)' },
    Sage:        { hex: '#889982', bucket: 'Multi', group: 'earth', tone: 'brightness(1.02) contrast(0.98) sepia(0.14) hue-rotate(34deg) saturate(0.92)' },
    Beige:       { hex: '#d7c8b2', bucket: 'Beige', group: 'earth', tone: 'brightness(1.04) contrast(0.97) sepia(0.22) saturate(0.95)' },
    Sand:        { hex: '#d9ccb8', bucket: 'Beige', group: 'earth', tone: 'brightness(1.05) contrast(0.96) sepia(0.24) saturate(0.92)' },
    Stone:       { hex: '#c8c0b4', bucket: 'Beige', group: 'light', tone: 'brightness(1.03) contrast(0.98) sepia(0.16) saturate(0.84)' },
    Khaki:       { hex: '#b6a485', bucket: 'Beige', group: 'earth', tone: 'brightness(1.00) contrast(1.00) sepia(0.28) saturate(1.00)' },
    Camel:       { hex: '#b88b58', bucket: 'Brown', group: 'earth', tone: 'brightness(0.98) contrast(1.03) sepia(0.36) saturate(1.12)' },
    Tan:         { hex: '#a8754b', bucket: 'Brown', group: 'earth', tone: 'brightness(0.96) contrast(1.04) sepia(0.38) saturate(1.14)' },
    Cognac:      { hex: '#8c4f2b', bucket: 'Brown', group: 'earth', tone: 'brightness(0.92) contrast(1.08) sepia(0.42) saturate(1.18)' },
    Caramel:     { hex: '#9c6239', bucket: 'Brown', group: 'earth', tone: 'brightness(0.95) contrast(1.05) sepia(0.38) saturate(1.16)' },
    Brown:       { hex: '#6b472e', bucket: 'Brown', group: 'earth', tone: 'brightness(0.90) contrast(1.08) sepia(0.36) saturate(1.06)' },
    Espresso:    { hex: '#3d2a1e', bucket: 'Brown', group: 'dark',  tone: 'brightness(0.84) contrast(1.12) sepia(0.30) saturate(0.96)' },
    Terracotta:  { hex: '#b85d3d', bucket: 'Multi', group: 'earth', tone: 'brightness(0.96) contrast(1.06) sepia(0.35) hue-rotate(-14deg) saturate(1.24)' },
    Burgundy:    { hex: '#6d2534', bucket: 'Multi', group: 'dark',  tone: 'brightness(0.88) contrast(1.10) sepia(0.24) hue-rotate(-26deg) saturate(1.22)' },
    Gold:        { hex: '#d4af5a', bucket: 'Beige', group: 'earth', tone: 'brightness(1.02) contrast(1.04) sepia(0.34) saturate(1.18)' },
    Multi:       { hex: 'linear-gradient(135deg,#2f6f5e 0%,#e2a856 50%,#314b7a 100%)', bucket: 'Multi', group: 'cool', tone: 'contrast(1.04) saturate(1.08)' },
  };

  /* ---------- Verified Unsplash gallery pools per subcategory ---------- */
  const POOLS = {
    shirts: [
      'photo-1589310243389-96a5483213a8', 'photo-1598032895397-b9472444bf93',
      'photo-1621072156002-e2fccdc0b176', 'photo-1596755094514-f87e34085b2c',
      'photo-1607345366928-199ea26cfe3e', 'photo-1563630423918-b58f07336ac9',
      'photo-1604695573706-53170668f6a6', 'photo-1598033129183-c4f50c736f10',
      'photo-1620012253295-c15cc3e65df4', 'photo-1588359348347-9bc6cbbb689e',
      'photo-1603252109303-2751441dd157', 'photo-1602810316498-ab67cf68c8e1',
      'photo-1602810318383-e386cc2a3ccf', 'photo-1602810319428-019690571b5b',
      'photo-1602810320073-1230c46d89d4', 'photo-1608234807905-4466023792f5',
    ],
    't-shirts': [
      'photo-1622445275463-afa2ab738c34', 'photo-1571455786673-9d9d6c194f90',
      'photo-1618354691373-d851c5c3a990', 'photo-1521572163474-6864f9cf17ab',
      'photo-1618517351616-38fb9c5210c6', 'photo-1586790170083-2f9ceadc732d',
      'photo-1622519407650-3df9883f76a5', 'photo-1564584217132-2271feaeb3c5',
      'photo-1574180566232-aaad1b5b8450', 'photo-1576871337622-98d48d1cf531',
    ],
    polos: [
      'photo-1589514721620-87cad05b04e6', 'photo-1586363104862-3a5e2ab60d99',
      'photo-1472099645785-5658abf4ff4e', 'photo-1589310243389-96a5483213a8',
      'photo-1604695573706-53170668f6a6', 'photo-1588359348347-9bc6cbbb689e',
      'photo-1603252109303-2751441dd157', 'photo-1622445275463-afa2ab738c34',
    ],
    'hoodies-sweatshirts': [
      'photo-1620799140408-edc6dcb6d633', 'photo-1550246140-29f40b909e5a',
      'photo-1578681994506-b8f463449011', 'photo-1516826957135-700dedea698c',
      'photo-1546689188-14ec534d258e', 'photo-1571455786673-9d9d6c194f90',
      'photo-1556905055-8f358a7a47b2', 'photo-1564584217132-2271feaeb3c5',
    ],
    'knitwear-cardigans': [
      'photo-1611911813383-67769b37a149', 'photo-1580331451062-99ff652288d7',
      'photo-1434389677669-e08b4cac3105', 'photo-1556905055-8f358a7a47b2',
      'photo-1490481651871-ab68de25d43d', 'photo-1512436991641-6745cdb1723f',
    ],
    'jackets-coats': [
      'photo-1591047139829-d91aecb6caea', 'photo-1611312449408-fcece27cdbb7',
      'photo-1551028719-00167b16eac5', 'photo-1516257984-b1b4d707412e',
      'photo-1552374196-1ab2a1c593e8', 'photo-1539109136881-3be0616acf4b',
      'photo-1617114919297-3c8ddb01f599', 'photo-1505022610485-0249ba5b3675',
    ],
    'blazers-suits': [
      'photo-1617137968427-85924c800a22', 'photo-1507679799987-c73779587ccf',
      'photo-1617127365659-c47fa864d8bc', 'photo-1593030761757-71fae45fa0e7',
      'photo-1594938298603-c8148c4dae35', 'photo-1630173250799-2813d34ed14b',
      'photo-1580657018950-c7f7d6a6d990', 'photo-1600091166971-7f9faad6c1e2',
    ],
    pants: [
      'photo-1506629082955-511b1aa562c8', 'photo-1544441893-675973e31985',
      'photo-1624378439575-d8705ad7ae80', 'photo-1593030761757-71fae45fa0e7',
      'photo-1490114538077-0a7f8cb49891', 'photo-1617137968427-85924c800a22',
    ],
    jeans: [
      'photo-1624378439575-d8705ad7ae80', 'photo-1542272604-787c3835535d',
      'photo-1525507119028-ed4c629a60a3', 'photo-1556905055-8f358a7a47b2',
      'photo-1516826957135-700dedea698c', 'photo-1617114919297-3c8ddb01f599',
    ],
    shorts: [
      'photo-1506629082955-511b1aa562c8', 'photo-1517836357463-d25dfeac3438',
      'photo-1525507119028-ed4c629a60a3', 'photo-1544441893-675973e31985',
    ],
    'underwear-loungewear': [
      'photo-1490481651871-ab68de25d43d', 'photo-1512436991641-6745cdb1723f',
      'photo-1564584217132-2271feaeb3c5', 'photo-1620799140408-edc6dcb6d633',
    ],
    socks: [
      'photo-1544441893-675973e31985', 'photo-1525507119028-ed4c629a60a3',
      'photo-1556905055-8f358a7a47b2', 'photo-1560769629-975ec94e6a86',
    ],
    sneakers: [
      'photo-1714396239546-f2f913567a19', 'photo-1560769629-975ec94e6a86',
      'photo-1549298916-b41d501d3772', 'photo-1600185365483-26d7a4cc7519',
      'photo-1595950653106-6c9ebd614d3a', 'photo-1491553895911-0055eca6402d',
      'photo-1542291026-7eec264c27ff', 'photo-1552346154-21d32810aba3',
      'photo-1613017393480-4886d9e4a3b6',
    ],
    'loafers-dress-shoes': [
      'photo-1614252235316-8c857d38b5f4', 'photo-1732257119847-4449c364c0fd',
      'photo-1490114538077-0a7f8cb49891', 'photo-1593030761757-71fae45fa0e7',
      'photo-1617137968427-85924c800a22',
    ],
    'slip-ons': [
      'photo-1595950653106-6c9ebd614d3a', 'photo-1549298916-b41d501d3772',
      'photo-1560769629-975ec94e6a86', 'photo-1491553895911-0055eca6402d',
      'photo-1552346154-21d32810aba3', 'photo-1714396239546-f2f913567a19',
    ],
    boots: [
      'photo-1638247025967-b4e38f787b76', 'photo-1777987601423-f350ac29b3e9',
      'photo-1556004583-d2aaffbba592', 'photo-1614252235316-8c857d38b5f4',
      'photo-1490114538077-0a7f8cb49891', 'photo-1617114919297-3c8ddb01f599',
    ],
    'sandals-flip-flops': [
      'photo-1525507119028-ed4c629a60a3', 'photo-1595950653106-6c9ebd614d3a',
      'photo-1473496169904-658ba7c44d8a', 'photo-1549298916-b41d501d3772',
    ],
    watches: [
      'photo-1524592094714-0f0654e20314', 'photo-1622434641406-a158123450f9',
      'photo-1547996160-81dfa63595aa', 'photo-1523275335684-37898b6baf30',
      'photo-1509941943102-10c232535736', 'photo-1792553347402-789d5e056977',
    ],
    'wallet-cardholders': [
      'photo-1544441893-675973e31985', 'photo-1492707892479-7bc8d5a4ee93',
      'photo-1559563458-527698bf5295', 'photo-1548036328-c9fa89d128fa',
    ],
    'leather-belts': [
      'photo-1490114538077-0a7f8cb49891', 'photo-1617137968427-85924c800a22',
      'photo-1604695573706-53170668f6a6', 'photo-1593030761757-71fae45fa0e7',
    ],
    eyewear: [
      'photo-1511499767150-a48a237f0083', 'photo-1572635196237-14b3f281503f',
      'photo-1473496169904-658ba7c44d8a', 'photo-1492707892479-7bc8d5a4ee93',
    ],
    ties: [
      'photo-1598033129183-c4f50c736f10', 'photo-1598032895397-b9472444bf93',
      'photo-1507679799987-c73779587ccf', 'photo-1594938298603-c8148c4dae35',
    ],
    'hat-caps': [
      'photo-1556905055-8f358a7a47b2', 'photo-1578681994506-b8f463449011',
      'photo-1622445275463-afa2ab738c34', 'photo-1564859228273-274232fdb516',
    ],
    jewelry: [
      'photo-1559563458-527698bf5295', 'photo-1492707892479-7bc8d5a4ee93',
      'photo-1524592094714-0f0654e20314', 'photo-1584917865442-de89df76afd3',
    ],
    scarves: [
      'photo-1556905055-8f358a7a47b2', 'photo-1434389677669-e08b4cac3105',
      'photo-1539109136881-3be0616acf4b', 'photo-1611911813383-67769b37a149',
    ],
    backpacks: [
      'photo-1553062407-98eeb64c6a62', 'photo-1581605405669-fcdf81165afa',
      'photo-1622560480605-d83c853bc5c3', 'photo-1488646953014-85cb44e25828',
    ],
    'crossbody-bags': [
      'photo-1548036328-c9fa89d128fa', 'photo-1566150905458-1bf1fc113f0d',
      'photo-1590874103328-eac38a683ce7', 'photo-1584917865442-de89df76afd3',
    ],
    'travel-bags': [
      'photo-1559582798-678dfc71ccd8', 'photo-1488646953014-85cb44e25828',
      'photo-1553062407-98eeb64c6a62', 'photo-1581605405669-fcdf81165afa',
    ],
    'laptop-bags': [
      'photo-1544441893-675973e31985', 'photo-1594223274512-ad4803739b7c',
      'photo-1559582798-678dfc71ccd8', 'photo-1581605405669-fcdf81165afa',
    ],
    'duffel-bags': [
      'photo-1559582798-678dfc71ccd8', 'photo-1622560480605-d83c853bc5c3',
      'photo-1553062407-98eeb64c6a62', 'photo-1488646953014-85cb44e25828',
    ],
  };

  /* ---------- Size presets per sizeType ---------- */
  function makeSizes(sizeType, seed = 0) {
    if (sizeType === 'clothing') {
      return [
        { int: 'XS', eu: '44', us: '34', inStock: seed % 5 !== 0 },
        { int: 'S',  eu: '46', us: '36', inStock: true },
        { int: 'M',  eu: '48', us: '38', inStock: true },
        { int: 'L',  eu: '50', us: '40', inStock: true },
        { int: 'XL', eu: '52', us: '42', inStock: seed % 4 !== 1 },
        { int: 'XXL', eu: '54', us: '44', inStock: seed % 3 !== 0 },
      ];
    }
    if (sizeType === 'shoes') {
      return [
        { eu: '39', int: 'XS',  us: '6.5', inStock: seed % 4 !== 0 },
        { eu: '40', int: 'S',   us: '7.5', inStock: true },
        { eu: '41', int: 'M',   us: '8',   inStock: true },
        { eu: '42', int: 'M/L', us: '9',   inStock: true },
        { eu: '43', int: 'L',   us: '10',  inStock: true },
        { eu: '44', int: 'XL',  us: '11',  inStock: seed % 3 !== 1 },
        { eu: '45', int: 'XXL', us: '12',  inStock: seed % 2 === 0 },
      ];
    }
    if (sizeType === 'watches') {
      return [
        { label: '38mm', inStock: seed % 4 !== 2 },
        { label: '40mm', inStock: true },
        { label: '42mm', inStock: true },
      ];
    }
    if (sizeType === 'bags') {
      return [
        { label: 'Compact — 16L',  dimensions: '420 × 280 × 130 mm', inStock: true },
        { label: 'Standard — 22L', dimensions: '480 × 310 × 150 mm', inStock: true },
        { label: 'Plus — 30L',     dimensions: '520 × 340 × 180 mm', inStock: seed % 3 !== 0 },
      ];
    }
    return [{ label: 'One Size', inStock: true }];
  }

  /* ---------- Category-tuned 6 feature highlights (icon + label) ---------- */
  const HIGHLIGHTS = {
    clothing: [
      { icon: 'fabric',   text: 'Breathable natural-feel weave' },
      { icon: 'stitch',   text: 'Reinforced flat-felled seams' },
      { icon: 'fit',      text: 'Pre-washed for true-to-size fit' },
      { icon: 'care',     text: 'Easy-care low-crease finish' },
      { icon: 'eco',      text: 'Responsibly sourced fibres' },
      { icon: 'warranty', text: '30-day returns & 2-year guarantee' },
    ],
    shoes: [
      { icon: 'cushion',  text: 'All-day contoured footbed' },
      { icon: 'grip',     text: 'High-traction rubber outsole' },
      { icon: 'stitch',   text: 'Reinforced heel & toe counter' },
      { icon: 'fabric',   text: 'Breathable moisture-wicking lining' },
      { icon: 'feather',  text: 'Balanced lightweight construction' },
      { icon: 'warranty', text: '30-day wear test & 2-year warranty' },
    ],
    watches: [
      { icon: 'water',    text: 'Water-resistant sealed case' },
      { icon: 'shield',   text: 'Scratch-resistant mineral glass' },
      { icon: 'clock',    text: 'Precision-calibrated movement' },
      { icon: 'strap',    text: 'Quick-release interchangeable strap' },
      { icon: 'feather',  text: 'Slim ergonomic lug profile' },
      { icon: 'warranty', text: '2-year international warranty' },
    ],
    bags: [
      { icon: 'water',    text: 'Weather-resistant recycled shell' },
      { icon: 'laptop',   text: 'Padded suspended tech sleeve' },
      { icon: 'zip',      text: 'YKK coated weatherproof zippers' },
      { icon: 'pocket',   text: 'Smart internal org pockets' },
      { icon: 'feather',  text: 'Contoured breathable straps' },
      { icon: 'warranty', text: 'Backed by 2-year carry warranty' },
    ],
    accessories: [
      { icon: 'shield',   text: 'Durable daily-wear finish' },
      { icon: 'eco',      text: 'Responsibly sourced materials' },
      { icon: 'feather',  text: 'Slim pocket-friendly profile' },
      { icon: 'stitch',   text: 'Precision-finished hardware' },
      { icon: 'gift',     text: 'Arrives in reusable dust pouch' },
      { icon: 'warranty', text: '30-day returns & 2-year warranty' },
    ],
  };

  function defaultDetails(category, subcategory, material, attrs) {
    const attrPairs = Object.entries(attrs || {})
      .map(([k, v]) => `${k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}: ${Array.isArray(v) ? v.join(', ') : v}`);

    if (category === 'bags') {
      return {
        features: [
          'Wide-opening main compartment for clear visibility and fast packing',
          'Dedicated quick-access front pocket with integrated key tether',
          'Padded, suspended device protection built for daily commutes',
          ...attrPairs,
        ],
        materialsAndCare: [
          `Primary shell: ${material} with water-repellent PFC-free coating`,
          'Lining: 100% recycled soft-touch nylon ripstop',
          'Care: Spot clean with mild soap and lukewarm water; air dry flat',
        ],
        dimensionsAndFit: [
          'Standard dimensions: 480 × 310 × 150 mm (carry-on compliant)',
          'Weight: 820 g empty for effortless all-day movement',
          'Free shipping on orders over $75 · 30-day hassle-free returns',
        ],
      };
    }
    if (subcategory === 'watches') {
      return {
        features: [
          'Precision-engineered dial with high-contrast legible indices',
          'Hardened crystal lens built to resist daily scuffs',
          'Quick-release spring bars allow tool-free strap changes',
          ...attrPairs,
        ],
        materialsAndCare: [
          `Case & finish: ${material}`,
          'Water resistance tested for daily splashes and rain',
          'Care: Wipe gently with a dry microfibre cloth after wear',
        ],
        dimensionsAndFit: [
          'Case thickness: 9.2 mm slim profile slides cleanly under shirt cuffs',
          'Fits wrist circumferences from 150 mm to 210 mm',
          'Includes 2-year international movement warranty & free shipping over $75',
        ],
      };
    }
    if (category === 'shoes') {
      return {
        features: [
          'Dual-density cushioned midsole engineered for all-day walking',
          'Reinforced collar padding prevents heel slip straight out of the box',
          'Durable traction outsole suited for wet city pavement',
          ...attrPairs,
        ],
        materialsAndCare: [
          `Upper: ${material}`,
          'Outsole: High-abrasion vulcanized or sculpted rubber compound',
          'Care: Brush off surface dust; condition leather or protect suede periodically',
        ],
        dimensionsAndFit: [
          'Fit: True to size — between sizes, size up half a size for thick socks',
          'Use the EU / INT / US toggle above to convert regional sizing',
          'Free shipping on orders over $75 · 30-day unworn returns',
        ],
      };
    }
    if (category === 'accessories') {
      return {
        features: [
          'Clean minimalist silhouette designed to pair effortlessly across outfits',
          'Precision-crafted detailing built to age gracefully with regular use',
          'Lightweight balance for comfortable everyday wear',
          ...attrPairs,
        ],
        materialsAndCare: [
          `Composition: ${material}`,
          'Nickel-free, skin-safe hardware and low-impact finishing',
          'Care: Store in included protective pouch away from direct moisture',
        ],
        dimensionsAndFit: [
          'Universal tailored sizing designed for everyday versatility',
          'Presented in recyclable signature Beta packaging',
          'Free shipping over $75 · 30-day returns & 2-year warranty',
        ],
      };
    }
    // Clothing default
    return {
      features: [
        'Clean-lined modern cut designed for easy standalone or layered styling',
        'Single-needle tailoring at stress points for lasting structure',
        'Pre-shrunk finish preserves shape and hand-feel wash after wash',
        ...attrPairs,
      ],
      materialsAndCare: [
        `Composition: ${material}`,
        'Machine wash cold with similar colours on gentle cycle',
        'Line dry in shade; warm iron on reverse if needed',
      ],
      dimensionsAndFit: [
        'Model is 182 cm / 6\'0" and wears size INT M (EU 48 / US 38)',
        'True to size — see the Size Guide for chest, shoulder, and length specs',
        'Free shipping over $75 · 30-day returns & 2-year warranty',
      ],
    };
  }

  /* ---------- Main product builder ----------
     Compact input -> complete schema object with 2–4 variants, 3–4 gallery photos each. */
  let counter = 0;
  function buildProduct(spec) {
    counter += 1;
    const pool = POOLS[spec.subcategory] || POOLS.shirts;
    const sizeType = spec.sizeType || (
      spec.category === 'clothing' ? 'clothing' :
      spec.category === 'shoes' ? 'shoes' :
      spec.category === 'bags' ? 'bags' :
      spec.subcategory === 'watches' ? 'watches' : 'one-size'
    );

    // Build 2–4 rich color variants using 100% real-life Unsplash photography
    // with distinct primary photos, varied focal crops, and calibrated colorway tonal grading
    const CROPS = ['center', 'faces,top', 'entropy', 'edges'];
    const rawColors = spec.variants || ['Black', 'Navy', 'Chalk'];
    const usedPrimaries = new Set();

    const variants = rawColors.map((entry, vIdx) => {
      const isObj = typeof entry === 'object';
      const colorName = isObj ? entry.colorName : entry;
      const info = COLOR_MAP[colorName] || { hex: '#555555', bucket: 'Grey', group: 'cool', tone: 'none' };
      const hex = (isObj && entry.hex) || info.hex;
      const materialLabel = (isObj && entry.materialLabel) || spec.material || 'Premium Everyday Textile';

      // Pick a distinct primary real photo for each color variant (never duplicating another swatch on the same card)
      let primaryId = (isObj && entry.photo)
        ? entry.photo
        : (vIdx === 0 && spec.photo)
          ? spec.photo
          : pool[(counter + vIdx * 3) % pool.length];

      if (usedPrimaries.has(primaryId) && pool.length > usedPrimaries.size) {
        for (let offset = 1; offset <= pool.length; offset++) {
          const altId = pool[(counter + vIdx + offset) % pool.length];
          if (!usedPrimaries.has(altId)) {
            primaryId = altId;
            break;
          }
        }
      }
      usedPrimaries.add(primaryId);

      // Assemble 4 distinct real-life gallery photos for this colorway
      const startIdx = Math.max(0, pool.indexOf(primaryId));
      const galleryIds = [primaryId];
      for (let step = 1; galleryIds.length < 4 && step <= pool.length; step++) {
        const candidate = pool[(startIdx + step) % pool.length];
        if (!galleryIds.includes(candidate)) galleryIds.push(candidate);
      }

      return {
        colorName,
        hex,
        filterColor: info.bucket,
        toneFilter: info.tone || 'none',
        materialLabel,
        images: galleryIds.map((id, gIdx) => img(id, 800, CROPS[(counter + vIdx + gIdx) % CROPS.length])),
      };
    });

    const attrs = spec.attributes || {};
    const hlGroup = spec.subcategory === 'watches'
      ? HIGHLIGHTS.watches
      : (HIGHLIGHTS[spec.category] || HIGHLIGHTS.clothing);

    return {
      id: spec.id,
      name: spec.name,
      brand: spec.brand,
      gender: spec.gender || 'men',
      category: spec.category,
      subcategory: spec.subcategory,
      occasions: spec.occasions || ['Everyday'],
      style: spec.style || 'Casual',
      price: spec.price,
      attributes: attrs,
      // Mirror attributes & colors at top level so FILTER_SCHEMAS works seamlessly
      ...attrs,
      color: variants[0].filterColor,
      colors: [...new Set(variants.map(v => v.filterColor))],
      image: variants[0].images[0],
      alt: spec.alt || `${spec.brand} ${spec.name}`,
      variants,
      sizeType,
      sizes: spec.sizes || makeSizes(sizeType, counter),
      tagline: spec.tagline || `Considered ${spec.subcategory.replace(/-/g, ' ')} by ${spec.brand}, built for effortless daily rotation.`,
      featureHighlights: spec.featureHighlights || hlGroup,
      details: spec.details || defaultDetails(spec.category, spec.subcategory, variants[0].materialLabel, attrs),
    };
  }

  window.ProductFactory = { buildProduct, img, COLOR_MAP };
})();
