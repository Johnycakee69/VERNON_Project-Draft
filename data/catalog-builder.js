/* ==========================================================
   Beta — Deterministic Scalable Catalog Generator
   Folder: data/catalog-builder.js
   Generates 10 unique products per brand inside every
   subcategory that brand realistically carries, while
   preserving the 10 hand-crafted UNIQLO shirts from
   data/featured-products.js.
   ========================================================== */
(() => {
  'use strict';

  const { buildProduct } = window.ProductFactory;

  /* ==========================================================
     1. BRAND PROFILES (Tiered pricing, aesthetic & palettes)
     ========================================================== */
  const BRAND_PROFILES = {
    UNIQLO: {
      code: 'uni', priceMult: 0.78, style: 'Casual',
      prefixes: ['AirSense', 'LifeWear', 'Supima', 'U-Series', 'Dry-EX', 'Miracle Air', 'Relaxed', 'Essential', 'Smart', 'Utility'],
      palettes: [['White', 'Navy', 'Olive', 'Black'], ['Chalk', 'Sky Blue', 'Slate'], ['Beige', 'Charcoal', 'Everglade'], ['Sand', 'Black', 'Navy']],
    },
    COS: {
      code: 'cos', priceMult: 1.25, style: 'Smart Casual',
      prefixes: ['Architectural', 'Minimal', 'Sculpted', 'Atelier', 'Heavyweight', 'Boxy', 'Relaxed', 'Clean-Cut', 'Tailored', 'Studio'],
      palettes: [['Black', 'Chalk', 'Slate', 'Everglade'], ['Charcoal', 'Ivory', 'Stone'], ['Midnight', 'Sand', 'Ash'], ['Obsidian', 'White', 'Olive']],
    },
    'Polo Ralph Lauren': {
      code: 'prl', priceMult: 1.48, style: 'Smart Casual',
      prefixes: ['Heritage', 'Custom Fit', 'Estate', 'Classic Prep', 'Sutton', 'Hampton', 'Crest', 'Mercer', 'Sullivan', 'Academy'],
      palettes: [['Navy', 'White', 'Burgundy', 'Khaki'], ['Sky Blue', 'Chalk', 'Camel'], ['Everglade', 'Ivory', 'Midnight'], ['Tan', 'Navy', 'White']],
    },
    Nike: {
      code: 'nik', priceMult: 1.05, style: 'Athletic',
      prefixes: ['Tech Fleece', 'Dri-FIT', 'Club', 'ACG', 'Sportswear', 'Pro', 'Aero', 'Court', 'Metcon', 'Tempo'],
      palettes: [['Black', 'White', 'Grey', 'Teal'], ['Obsidian', 'Ash', 'Blue'], ['Charcoal', 'Chalk', 'Olive'], ['Navy', 'White', 'Slate']],
    },
    'New Balance': {
      code: 'nbl', priceMult: 1.12, style: 'Athletic',
      prefixes: ['Made in USA', 'Athletics', '990 Series', 'Heritage', 'RC', 'Uni-ssentials', 'Fresh Foam', 'FuelCell', 'NB Core', 'Track'],
      palettes: [['Grey', 'Navy', 'White', 'Black'], ['Stone', 'Slate', 'Everglade'], ['Ash', 'Charcoal', 'Sand'], ['Beige', 'Navy', 'Chalk']],
    },
    "Levi's": {
      code: 'lev', priceMult: 1.02, style: 'Casual',
      prefixes: ['Vintage', '501 Heritage', 'Trucker', 'Western', 'Selvedge', 'Red Tab', 'Workwear', 'Sunset', 'Original', 'Made & Crafted'],
      palettes: [['Indigo', 'Black', 'White', 'Chambray'], ['Blue', 'Stone', 'Brown'], ['Midnight', 'Chalk', 'Olive'], ['Navy', 'Tan', 'Charcoal']],
    },
    'Carhartt WIP': {
      code: 'car', priceMult: 1.18, style: 'Workwear',
      prefixes: ['Detroit', 'Michigan', 'Chase', 'Aviation', 'Duck Canvas', 'Landon', 'Single Knee', 'American Script', 'Nimbus', 'Vista'],
      palettes: [['Camel', 'Black', 'Olive', 'Everglade'], ['Espresso', 'Sand', 'Charcoal'], ['Navy', 'Khaki', 'Obsidian'], ['Brown', 'Chalk', 'Slate']],
    },
    'Calvin Klein': {
      code: 'ckl', priceMult: 1.15, style: 'Smart Casual',
      prefixes: ['Modern', 'Monogram', 'Refined', 'Minimalist', 'Essential', 'Studio', 'Tailored', 'Sleek', 'Intense', 'Archive'],
      palettes: [['Black', 'White', 'Grey', 'Navy'], ['Obsidian', 'Chalk', 'Slate'], ['Charcoal', 'Ivory', 'Silver'], ['Midnight', 'Ash', 'Stone']],
    },
    'Tommy Hilfiger': {
      code: 'tom', priceMult: 1.20, style: 'Smart Casual',
      prefixes: ['Flagship', 'Hilfiger', 'Coastal', 'Prep', 'Essential', 'Heritage', 'Harbor', 'Ivy', 'Regatta', 'Signature'],
      palettes: [['Navy', 'White', 'Burgundy', 'Sky Blue'], ['Blue', 'Chalk', 'Khaki'], ['Midnight', 'Sand', 'Everglade'], ['Slate', 'Ivory', 'Navy']],
    },
    Adidas: {
      code: 'adi', priceMult: 1.00, style: 'Athletic',
      prefixes: ['Originals', 'Adicolor', 'Trefoil', '3-Stripes', 'Terrex', 'Z.N.E.', 'Primegreen', 'Rivalry', 'Gazelle', 'Response'],
      palettes: [['Black', 'White', 'Everglade', 'Navy'], ['Chalk', 'Charcoal', 'Blue'], ['Grey', 'Obsidian', 'Teal'], ['Sand', 'Black', 'White']],
    },
    Bellroy: {
      code: 'bel', priceMult: 1.38, style: 'Everyday Carry',
      prefixes: ['Transit', 'Lite', 'Venture', 'Tokyo', 'Classic', 'Apex', 'Hide & Seek', 'Slim Sleeve', 'Note Sleeve', 'Via'],
      palettes: [['Black', 'Everglade', 'Terracotta', 'Slate'], ['Navy', 'Sand', 'Charcoal'], ['Olive', 'Cognac', 'Obsidian'], ['Stone', 'Caramel', 'Midnight']],
    },
    'Herschel Supply Co.': {
      code: 'her', priceMult: 0.95, style: 'Everyday Carry',
      prefixes: ['Little America', 'Classic XL', 'Kaslo', 'Retreat', 'Pop Quiz', 'Heritage', 'Novel', 'Sutton', 'Miller', 'Roy'],
      palettes: [['Black', 'Navy', 'Olive', 'Ash'], ['Charcoal', 'Sand', 'Burgundy'], ['Slate', 'Stone', 'Espresso'], ['Midnight', 'Khaki', 'Everglade']],
    },
    'Peak Design': {
      code: 'pkd', priceMult: 1.58, style: 'Technical Carry',
      prefixes: ['Everyday', 'Travel', 'Outdoor', 'Totepack', 'Zip', 'Messenger', 'Sling', 'Field', 'Tech', 'Duffelpack'],
      palettes: [['Charcoal', 'Ash', 'Midnight', 'Sage'], ['Black', 'Slate', 'Stone'], ['Obsidian', 'Everglade', 'Sand'], ['Navy', 'Grey', 'Black']],
    },
    Casio: {
      code: 'cas', priceMult: 0.72, style: 'Everyday',
      prefixes: ['G-Shock', 'Vintage', 'Edifice', 'Duro', 'Lineage', 'Pro Trek', 'CasiOak', 'Wave Ceptor', 'Classic', 'Chrono'],
      palettes: [['Black', 'Silver', 'Olive', 'Navy'], ['Charcoal', 'Gold', 'Obsidian'], ['Slate', 'White', 'Everglade'], ['Midnight', 'Ash', 'Black']],
    },
    Timex: {
      code: 'tim', priceMult: 0.92, style: 'Heritage',
      prefixes: ['Weekender', 'Expedition', 'Marlin', 'Waterbury', 'Q Timex', 'Fairfield', 'Easy Reader', 'Scout', 'Harborside', 'Standard'],
      palettes: [['Silver', 'Navy', 'Tan', 'Black'], ['Gold', 'Ivory', 'Brown'], ['Charcoal', 'Olive', 'Cognac'], ['Slate', 'White', 'Midnight']],
    },
    Seiko: {
      code: 'sei', priceMult: 1.65, style: 'Horology',
      prefixes: ['Seiko 5 Sports', 'Presage', 'Prospex', 'Alpinist', 'Cocktail Time', 'Diver', 'King Samurai', 'Essentials', 'GMT', 'Field'],
      palettes: [['Silver', 'Midnight', 'Everglade', 'Black'], ['Navy', 'White', 'Charcoal'], ['Gold', 'Ivory', 'Brown'], ['Slate', 'Teal', 'Obsidian']],
    },
    'Dr. Martens': {
      code: 'drm', priceMult: 1.32, style: 'Heritage',
      prefixes: ['1460', '2976', 'Adrian', '1461', 'Jadon', 'Jorge', 'Myles', 'Penton', 'Combs', 'Audrick'],
      palettes: [['Black', 'Burgundy', 'Espresso', 'Tan'], ['Obsidian', 'Brown', 'Cognac'], ['Charcoal', 'Caramel', 'Black'], ['Black', 'Olive', 'Sand']],
    },
    Clarks: {
      code: 'clk', priceMult: 1.18, style: 'Heritage',
      prefixes: ['Desert', 'Wallabee', 'Torhill', 'Craftmaster', 'Whiddon', 'Shacre', 'Tilden', 'Nature', 'Ronnie', 'Aldwin'],
      palettes: [['Sand', 'Espresso', 'Black', 'Cognac'], ['Camel', 'Olive', 'Navy'], ['Stone', 'Brown', 'Charcoal'], ['Tan', 'Obsidian', 'Beige']],
    },
    Vans: {
      code: 'van', priceMult: 0.85, style: 'Skate & Street',
      prefixes: ['Old Skool', 'Authentic', 'Sk8-Hi', 'Classic Slip-On', 'Era', 'Knu Skool', 'UltraRange', 'Half Cab', 'Cruze', 'Lowland'],
      palettes: [['Black', 'White', 'Navy', 'Burgundy'], ['Chalk', 'Everglade', 'Charcoal'], ['Sand', 'Obsidian', 'Blue'], ['Olive', 'Ivory', 'Grey']],
    },
    'Ray-Ban': {
      code: 'ray', priceMult: 1.45, style: 'Iconic',
      prefixes: ['Wayfarer', 'Clubmaster', 'Aviator', 'Round Metal', 'Erika', 'Justin', 'Hexagonal', 'State Street', 'Meteor', 'Jack'],
      palettes: [['Black', 'Brown', 'Gold', 'Silver'], ['Obsidian', 'Cognac', 'Everglade'], ['Espresso', 'Slate', 'Charcoal'], ['Midnight', 'Caramel', 'Black']],
    },
    Mejuri: {
      code: 'mej', priceMult: 1.35, style: 'Fine Minimal',
      prefixes: ['Dôme', 'Croissant', 'Bold', 'Box Chain', 'Signet', 'Heirloom', 'Stevie', 'Charlotte', 'Curb', 'Sculptural'],
      palettes: [['Gold', 'Silver', 'Obsidian'], ['Silver', 'Gold'], ['Gold', 'Ivory', 'Silver'], ['Silver', 'Charcoal', 'Gold']],
    },
  };

  /* ==========================================================
     2. BRAND-TO-SUBCATEGORY MATRIX
     Maps every subcategory to the exact brands that sell it.
     Every (subcategory, brand) pair produces 10 unique items.
     ========================================================== */
  const SUBCATEGORY_MATRIX = {
    // --- CLOTHING (12 subcategories) ---
    shirts: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    't-shirts': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    polos: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    'hoodies-sweatshirts': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    'knitwear-cardigans': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'jackets-coats': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    'blazers-suits': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    pants: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    jeans: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    shorts: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    'underwear-loungewear': {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas'],
    },
    socks: {
      category: 'clothing',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', 'Carhartt WIP', 'Tommy Hilfiger', 'Adidas', 'Vans', 'Dr. Martens'],
    },

    // --- SHOES (5 subcategories) ---
    sneakers: {
      category: 'shoes',
      brands: ['COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Adidas', 'Vans', 'Clarks'],
    },
    'loafers-dress-shoes': {
      category: 'shoes',
      brands: ['COS', 'Polo Ralph Lauren', 'Calvin Klein', 'Tommy Hilfiger', 'Dr. Martens', 'Clarks'],
    },
    'slip-ons': {
      category: 'shoes',
      brands: ['COS', 'Nike', 'New Balance', 'Adidas', 'Vans', 'Clarks'],
    },
    boots: {
      category: 'shoes',
      brands: ['COS', 'Polo Ralph Lauren', 'Carhartt WIP', 'Tommy Hilfiger', 'Dr. Martens', 'Clarks'],
    },
    'sandals-flip-flops': {
      category: 'shoes',
      brands: ['UNIQLO', 'COS', 'Nike', 'New Balance', 'Adidas', 'Vans', 'Dr. Martens'],
    },

    // --- ACCESSORIES (8 subcategories) ---
    watches: {
      category: 'accessories',
      brands: ['Casio', 'Timex', 'Seiko', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'wallet-cardholders': {
      category: 'accessories',
      brands: ['Bellroy', 'Herschel Supply Co.', 'COS', 'Polo Ralph Lauren', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'leather-belts': {
      category: 'accessories',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', "Levi's", 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger', 'Dr. Martens'],
    },
    eyewear: {
      category: 'accessories',
      brands: ['Ray-Ban', 'COS', 'Polo Ralph Lauren', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    ties: {
      category: 'accessories',
      brands: ['COS', 'Polo Ralph Lauren', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'hat-caps': {
      category: 'accessories',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Nike', 'New Balance', "Levi's", 'Carhartt WIP', 'Tommy Hilfiger', 'Adidas', 'Herschel Supply Co.'],
    },
    jewelry: {
      category: 'accessories',
      brands: ['Mejuri', 'COS', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    scarves: {
      category: 'accessories',
      brands: ['UNIQLO', 'COS', 'Polo Ralph Lauren', 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },

    // --- BAGS (5 subcategories) ---
    backpacks: {
      category: 'bags',
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Nike', 'Adidas', 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'laptop-bags': {
      category: 'bags',
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Nike', 'Adidas', 'Carhartt WIP', 'Calvin Klein', 'Tommy Hilfiger'],
    },
    'crossbody-bags': {
      category: 'bags',
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'COS', 'Nike', 'Adidas', 'Carhartt WIP', 'Calvin Klein'],
    },
    'travel-bags': {
      category: 'bags',
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Nike', 'Adidas', 'Carhartt WIP', 'Tommy Hilfiger'],
    },
    'duffel-bags': {
      category: 'bags',
      brands: ['Bellroy', 'Herschel Supply Co.', 'Peak Design', 'Nike', 'Adidas', 'Carhartt WIP', 'Polo Ralph Lauren'],
    },
  };

  /* ==========================================================
     3. SUBCATEGORY SILHOUETTE TEMPLATES (10 per subcategory)
     Every template supplies valid attributes matching FILTER_SCHEMAS.
     ========================================================== */
  const TEMPLATES = {
    shirts: [
      { title: 'Oxford Button-Down Shirt', price: 68, material: '100% Heavyweight Oxford Cotton', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { collar: 'Button-Down', sleeve: 'Long Sleeve', fabric: 'Oxford' } },
      { title: 'Tailored Broadcloth Shirt', price: 76, material: '100% Two-Ply Cotton Broadcloth', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { collar: 'Spread', sleeve: 'Long Sleeve', fabric: 'Broadcloth' } },
      { title: 'Relaxed Linen Resort Shirt', price: 72, material: '100% European Flax Linen', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { collar: 'Regular', sleeve: 'Short Sleeve', fabric: 'Linen' } },
      { title: 'Brushed Flannel Overshirt', price: 82, material: '100% Double-Brushed Cotton Flannel', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Flannel' } },
      { title: 'Mandarin Collar Linen Shirt', price: 74, material: '55% Linen / 45% Organic Cotton', gender: 'women', occasions: ['Travel', 'Work & Office'], attrs: { collar: 'Mandarin', sleeve: 'Long Sleeve', fabric: 'Linen' } },
      { title: 'Crisp Poplin Dress Shirt', price: 85, material: '100% Combed Supima Broadcloth', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { collar: 'Spread', sleeve: 'Long Sleeve', fabric: 'Broadcloth' } },
      { title: 'Short-Sleeve Oxford Shirt', price: 62, material: '100% Washed Oxford Cotton', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { collar: 'Button-Down', sleeve: 'Short Sleeve', fabric: 'Oxford' } },
      { title: 'Oversized Poplin Studio Shirt', price: 78, material: '100% Crisp Cotton Broadcloth', gender: 'women', occasions: ['Work & Office', 'Everyday'], attrs: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Broadcloth' } },
      { title: 'Heavyweight Twill Flannel Shirt', price: 80, material: '100% Yarn-Dyed Cotton Flannel', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { collar: 'Button-Down', sleeve: 'Long Sleeve', fabric: 'Flannel' } },
      { title: 'Grandad Collar Utility Shirt', price: 70, material: '100% Breathable Washed Linen', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { collar: 'Mandarin', sleeve: 'Short Sleeve', fabric: 'Linen' } },
    ],
    't-shirts': [
      { title: 'Heavyweight Crewneck Tee', price: 38, material: '260gsm Organic Cotton Jersey', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { neckline: 'Crew Neck', sleeve: 'Short Sleeve', fit: 'Regular', pattern: 'Solid' } },
      { title: 'Oversized Drop-Shoulder Tee', price: 42, material: '240gsm Combed Cotton Jersey', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { neckline: 'Crew Neck', sleeve: 'Short Sleeve', fit: 'Oversized', pattern: 'Solid' } },
      { title: 'Breton Striped Long-Sleeve Tee', price: 48, material: '100% Yarn-Dyed Cotton Knit', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { neckline: 'Crew Neck', sleeve: 'Long Sleeve', fit: 'Regular', pattern: 'Striped' } },
      { title: 'Fine-Ribbed V-Neck Tee', price: 36, material: '100% Supima Cotton Jersey', gender: 'women', occasions: ['Everyday', 'Work & Office'], attrs: { neckline: 'V-Neck', sleeve: 'Short Sleeve', fit: 'Regular', pattern: 'Solid' } },
      { title: 'Mock-Neck Studio Long-Sleeve', price: 52, material: '230gsm Compact Interlock Cotton', gender: 'unisex', occasions: ['Work & Office', 'Evening'], attrs: { neckline: 'Mock Neck', sleeve: 'Long Sleeve', fit: 'Regular', pattern: 'Solid' } },
      { title: 'Archive Graphic Print Tee', price: 44, material: '100% Ring-Spun Cotton', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { neckline: 'Crew Neck', sleeve: 'Short Sleeve', fit: 'Oversized', pattern: 'Graphic' } },
      { title: 'Sleeveless Training Tank', price: 34, material: 'Moisture-Wicking Recycled Jersey', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { neckline: 'Crew Neck', sleeve: 'Sleeveless', fit: 'Regular', pattern: 'Solid' } },
      { title: 'Relaxed Pocket Jersey Tee', price: 40, material: '220gsm Garment-Dyed Cotton', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { neckline: 'Crew Neck', sleeve: 'Short Sleeve', fit: 'Oversized', pattern: 'Solid' } },
      { title: 'Variegated Stripe Mock-Neck Tee', price: 46, material: '100% Soft-Spun Cotton', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { neckline: 'Mock Neck', sleeve: 'Short Sleeve', fit: 'Regular', pattern: 'Striped' } },
      { title: 'Graphic Long-Sleeve Skate Tee', price: 50, material: '250gsm Carded Cotton Jersey', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { neckline: 'Crew Neck', sleeve: 'Long Sleeve', fit: 'Oversized', pattern: 'Graphic' } },
    ],
    polos: [
      { title: 'Classic Piqué Polo', price: 65, material: '100% Breathable Piqué Cotton', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { knitWeave: 'Piqué', sleeve: 'Short Sleeve', fit: 'Regular' } },
      { title: 'Slim-Fit Stretch Piqué Polo', price: 68, material: '96% Cotton / 4% Elastane Piqué', gender: 'men', occasions: ['Work & Office', 'Active & Sport'], attrs: { knitWeave: 'Piqué', sleeve: 'Short Sleeve', fit: 'Slim' } },
      { title: 'Merino Fine-Knit Polo', price: 95, material: '100% Extra-Fine Merino Knit', gender: 'unisex', occasions: ['Work & Office', 'Evening'], attrs: { knitWeave: 'Fine Knit', sleeve: 'Short Sleeve', fit: 'Slim' } },
      { title: 'Long-Sleeve Jersey Rugby Polo', price: 78, material: '280gsm Heavy Cotton Jersey', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { knitWeave: 'Jersey', sleeve: 'Long Sleeve', fit: 'Regular' } },
      { title: 'Open-Placket Sweater Polo', price: 88, material: '100% Combed Fine-Knit Cotton', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { knitWeave: 'Fine Knit', sleeve: 'Short Sleeve', fit: 'Regular' } },
      { title: 'Performance Jersey Golf Polo', price: 72, material: 'Quick-Dry Technical Jersey', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { knitWeave: 'Jersey', sleeve: 'Short Sleeve', fit: 'Slim' } },
      { title: 'Long-Sleeve Piqué Polo', price: 76, material: '100% Two-Ply Cotton Piqué', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { knitWeave: 'Piqué', sleeve: 'Long Sleeve', fit: 'Regular' } },
      { title: 'Tipped Collar Fine-Knit Polo', price: 84, material: '85% Organic Cotton / 15% Silk Knit', gender: 'women', occasions: ['Evening', 'Work & Office'], attrs: { knitWeave: 'Fine Knit', sleeve: 'Long Sleeve', fit: 'Slim' } },
      { title: 'Garment-Dyed Jersey Polo', price: 64, material: '100% Washed Slub Jersey', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { knitWeave: 'Jersey', sleeve: 'Short Sleeve', fit: 'Regular' } },
      { title: 'Structured Piqué Lounge Polo', price: 70, material: '100% Organic Honeycomb Piqué', gender: 'women', occasions: ['Everyday', 'Work & Office'], attrs: { knitWeave: 'Piqué', sleeve: 'Short Sleeve', fit: 'Slim' } },
    ],
    'hoodies-sweatshirts': [
      { title: 'Heavyweight Fleece Pullover Hoodie', price: 92, material: '420gsm Brushed Cotton Fleece', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { styleType: 'Pullover Hoodie', weight: 'Heavyweight Fleece', fit: 'Relaxed' } },
      { title: 'Full-Zip French Terry Hoodie', price: 88, material: '320gsm Loopback French Terry', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { styleType: 'Zip-Up Hoodie', weight: 'Lightweight', fit: 'Regular' } },
      { title: 'Garment-Dyed Crewneck Sweatshirt', price: 78, material: '380gsm Heavyweight Cotton Fleece', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { styleType: 'Crewneck', weight: 'Heavyweight Fleece', fit: 'Relaxed' } },
      { title: 'Lightweight Tech Zip Hoodie', price: 96, material: 'Double-Knit Breathable Tech Fleece', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { styleType: 'Zip-Up Hoodie', weight: 'Lightweight', fit: 'Regular' } },
      { title: 'Boxy Studio Crewneck', price: 82, material: '360gsm Organic Cotton Terry', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { styleType: 'Crewneck', weight: 'Lightweight', fit: 'Relaxed' } },
      { title: 'Raglan Sleeve Pullover Hoodie', price: 86, material: '340gsm Combed Cotton Fleece', gender: 'men', occasions: ['Campus', 'Active & Sport'], attrs: { styleType: 'Pullover Hoodie', weight: 'Lightweight', fit: 'Regular' } },
      { title: 'Half-Zip Heavyweight Sweatshirt', price: 94, material: '440gsm Brushed Loopback Fleece', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { styleType: 'Crewneck', weight: 'Heavyweight Fleece', fit: 'Relaxed' } },
      { title: 'Thermal-Lined Zip Hoodie', price: 108, material: '450gsm Heavyweight Cotton Fleece', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { styleType: 'Zip-Up Hoodie', weight: 'Heavyweight Fleece', fit: 'Relaxed' } },
      { title: 'Cropped Relaxed Pullover Hoodie', price: 84, material: '350gsm Soft-Brushed Fleece', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { styleType: 'Pullover Hoodie', weight: 'Heavyweight Fleece', fit: 'Relaxed' } },
      { title: 'Essential Lightweight Crewneck', price: 72, material: '290gsm Unbrushed French Terry', gender: 'unisex', occasions: ['Everyday', 'Active & Sport'], attrs: { styleType: 'Crewneck', weight: 'Lightweight', fit: 'Regular' } },
    ],
    'knitwear-cardigans': [
      { title: 'Extra-Fine Merino Crewneck', price: 105, material: '100% Australian Merino Wool', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { styleType: 'Crewneck', material: 'Merino Wool' } },
      { title: 'Relaxed Ribbed Cardigan', price: 118, material: '100% Organic Cotton Knit', gender: 'women', occasions: ['Everyday', 'Work & Office'], attrs: { styleType: 'Cardigan', material: 'Cotton Knit' } },
      { title: 'Fine-Gauge Cashmere Blend V-Neck', price: 145, material: '70% Wool / 30% Cashmere Blend', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { styleType: 'V-Neck', material: 'Cashmere Blend' } },
      { title: 'Sculpted Merino Turtleneck', price: 115, material: '100% Responsible Merino Wool', gender: 'unisex', occasions: ['Evening', 'Work & Office'], attrs: { styleType: 'Turtleneck', material: 'Merino Wool' } },
      { title: 'Fisherman Cable Cotton Crewneck', price: 110, material: '100% Heavy-Gauge Cotton Knit', gender: 'men', occasions: ['Everyday', 'Campus'], attrs: { styleType: 'Crewneck', material: 'Cotton Knit' } },
      { title: 'Button-Front Shawl Cardigan', price: 132, material: '80% Merino Wool / 20% Nylon', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { styleType: 'Cardigan', material: 'Merino Wool' } },
      { title: 'Cashmere-Blend Relaxed Turtleneck', price: 158, material: '65% Recycled Wool / 35% Cashmere', gender: 'women', occasions: ['Evening', 'Travel'], attrs: { styleType: 'Turtleneck', material: 'Cashmere Blend' } },
      { title: 'Lightweight Cotton V-Neck Sweater', price: 92, material: '100% Combed Pima Cotton Knit', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { styleType: 'V-Neck', material: 'Cotton Knit' } },
      { title: 'Brushed Cashmere Blend Cardigan', price: 152, material: '75% Merino / 25% Cashmere Blend', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { styleType: 'Cardigan', material: 'Cashmere Blend' } },
      { title: 'Waffle-Stitch Merino Crewneck', price: 120, material: '100% Midweight Merino Wool', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { styleType: 'Crewneck', material: 'Merino Wool' } },
    ],
    'jackets-coats': [
      { title: 'Double-Faced Wool Overcoat', price: 245, material: '80% Recycled Wool / 20% Polyamide', gender: 'unisex', occasions: ['Work & Office', 'Evening'], attrs: { outerwearStyle: 'Overcoat', weatherMaterial: 'Wool' } },
      { title: 'Weatherproof Hooded Parka', price: 195, material: '3-Layer Water-Resistant Ripstop', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { outerwearStyle: 'Parka', weatherMaterial: 'Water-Resistant' } },
      { title: 'Minimalist Nylon Bomber Jacket', price: 148, material: 'Matte Water-Repellent Nylon Twill', gender: 'men', occasions: ['Everyday', 'Campus'], attrs: { outerwearStyle: 'Bomber', weatherMaterial: 'Lightweight' } },
      { title: 'Selvedge Denim Trucker Jacket', price: 138, material: '13oz Organic Cotton Denim', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { outerwearStyle: 'Denim', weatherMaterial: 'Lightweight' } },
      { title: 'Single-Breasted Linen Chore Coat', price: 155, material: '100% Heavyweight European Linen', gender: 'women', occasions: ['Work & Office', 'Travel'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Linen' } },
      { title: 'Insulated Storm Parka', price: 220, material: 'Seam-Sealed Water-Resistant Shell', gender: 'men', occasions: ['Travel', 'Active & Sport'], attrs: { outerwearStyle: 'Parka', weatherMaterial: 'Water-Resistant' } },
      { title: 'Cropped Wool-Blend Bomber', price: 175, material: '70% Melted Wool / 30% Recycled Poly', gender: 'women', occasions: ['Evening', 'Everyday'], attrs: { outerwearStyle: 'Bomber', weatherMaterial: 'Wool' } },
      { title: 'Packable Windbreaker Shell', price: 128, material: 'Ultralight Water-Resistant Ripstop', gender: 'unisex', occasions: ['Active & Sport', 'Travel'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Water-Resistant' } },
      { title: 'Relaxed Linen Trench Overcoat', price: 210, material: '100% Woven Flax Linen', gender: 'women', occasions: ['Work & Office', 'Travel'], attrs: { outerwearStyle: 'Overcoat', weatherMaterial: 'Linen' } },
      { title: 'Sherpa-Collar Denim Jacket', price: 158, material: '14oz Rigid Cotton Denim', gender: 'men', occasions: ['Everyday', 'Campus'], attrs: { outerwearStyle: 'Denim', weatherMaterial: 'Wool' } },
    ],
    'blazers-suits': [
      { title: 'Single-Breasted Wool Blazer', price: 225, material: '100% Super 110s Virgin Wool', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Wool' } },
      { title: 'Unstructured Linen Blazer', price: 185, material: '100% Tailored Irish Linen', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Linen' } },
      { title: 'Relaxed Studio Suit Jacket', price: 210, material: 'Lightweight Tropical Wool Blend', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Lightweight' } },
      { title: 'Evening Tuxedo Dinner Blazer', price: 265, material: '100% Barathea Virgin Wool', gender: 'men', occasions: ['Evening'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Wool' } },
      { title: 'Travel-Ready Crease-Resistant Blazer', price: 195, material: 'Stretch Water-Resistant Suiting', gender: 'men', occasions: ['Travel', 'Work & Office'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Water-Resistant' } },
      { title: 'Tailored Longline Overcoat Blazer', price: 240, material: '90% Virgin Wool / 10% Cashmere', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { outerwearStyle: 'Overcoat', weatherMaterial: 'Wool' } },
      { title: 'Summer Linen-Cotton Suit Jacket', price: 175, material: '60% Linen / 40% Organic Cotton', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Linen' } },
      { title: 'Soft-Shoulder Knit Blazer', price: 165, material: 'Lightweight Ponte Milano Jersey', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Lightweight' } },
      { title: 'Architectural Cropped Blazer', price: 190, material: '100% Fine Twill Wool', gender: 'women', occasions: ['Evening', 'Work & Office'], attrs: { outerwearStyle: 'Bomber', weatherMaterial: 'Wool' } },
      { title: 'Commuter Technical Suit Jacket', price: 205, material: '4-Way Stretch Water-Resistant Twill', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { outerwearStyle: 'Single-Breasted', weatherMaterial: 'Water-Resistant' } },
    ],
    pants: [
      { title: 'Pleated Wide-Leg Chino', price: 88, material: '100% Organic Cotton Twill Chino', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { legFit: 'Wide-Leg', rise: 'High-Rise', fabric: 'Chino' } },
      { title: 'Slim Stretch Dress Chino', price: 82, material: '98% Combed Cotton / 2% Elastane', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { legFit: 'Slim', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Ripstop Utility Cargo Pant', price: 96, material: '100% Cotton Ripstop Cargo', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Cargo' } },
      { title: 'Tapered Commuter Trouser', price: 92, material: 'Stretch Performance Chino Twill', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { legFit: 'Tapered', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'High-Waist Tailored Straight Pant', price: 98, material: 'Compact Cotton Chino Gabardine', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { legFit: 'Straight', rise: 'High-Rise', fabric: 'Chino' } },
      { title: 'Relaxed Double-Knee Work Pant', price: 105, material: '12oz Heavy Cotton Canvas Cargo', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Wide-Leg', rise: 'Mid-Rise', fabric: 'Cargo' } },
      { title: 'Drawstring Tapered Lounge Chino', price: 78, material: 'Brushed Stretch Cotton Chino', gender: 'men', occasions: ['Travel', 'Everyday'], attrs: { legFit: 'Tapered', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Cropped High-Rise Cargo Trouser', price: 94, material: '100% Peached Cotton Cargo', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Tapered', rise: 'High-Rise', fabric: 'Cargo' } },
      { title: 'Classic Straight-Fit Khaki', price: 84, material: '100% Garment-Washed Chino', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Slim Ankle-Length Tailored Pant', price: 90, material: 'Stretch Fine-Twill Chino', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { legFit: 'Slim', rise: 'High-Rise', fabric: 'Chino' } },
    ],
    jeans: [
      { title: 'Original Straight Selvedge Jean', price: 118, material: '14oz Japanese Raw Selvedge Denim', gender: 'men', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Raw Denim' } },
      { title: 'Vintage Wash Wide-Leg Jean', price: 108, material: '13oz Organic Washed Denim', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Wide-Leg', rise: 'High-Rise', fabric: 'Washed Denim' } },
      { title: 'Slim Tapered Stretch Jean', price: 98, material: '99% Cotton / 1% Elastane Denim', gender: 'men', occasions: ['Everyday', 'Work & Office'], attrs: { legFit: 'Slim', rise: 'Mid-Rise', fabric: 'Washed Denim' } },
      { title: 'High-Rise Straight Heritage Jean', price: 112, material: '13.5oz Rigid Cotton Denim', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Straight', rise: 'High-Rise', fabric: 'Raw Denim' } },
      { title: 'Relaxed Tapered Carpenter Jean', price: 115, material: '13oz Heavy Washed Denim', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Tapered', rise: 'Mid-Rise', fabric: 'Washed Denim' } },
      { title: 'Deep Indigo Raw Slim Jean', price: 124, material: '13.5oz Unwashed Raw Denim', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { legFit: 'Slim', rise: 'Mid-Rise', fabric: 'Raw Denim' } },
      { title: 'Loose Baggy Skater Jean', price: 104, material: '12.5oz Stone-Washed Denim', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { legFit: 'Wide-Leg', rise: 'Mid-Rise', fabric: 'Washed Denim' } },
      { title: 'High-Waist Cropped Tapered Jean', price: 106, material: '12oz Organic Washed Denim', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Tapered', rise: 'High-Rise', fabric: 'Washed Denim' } },
      { title: 'Clean Black Raw Straight Jean', price: 116, material: '13oz Sulphur-Dyed Raw Denim', gender: 'unisex', occasions: ['Work & Office', 'Evening'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Raw Denim' } },
      { title: 'Archival 90s Loose Straight Jean', price: 110, material: '13oz Vintage Washed Denim', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Wide-Leg', rise: 'High-Rise', fabric: 'Washed Denim' } },
    ],
    shorts: [
      { title: '7-Inch Organic Chino Short', price: 58, material: '100% Garment-Dyed Cotton Chino', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Pleated High-Rise Linen-Chino Short', price: 64, material: '65% Cotton / 35% Linen Chino', gender: 'women', occasions: ['Travel', 'Everyday'], attrs: { legFit: 'Wide-Leg', rise: 'High-Rise', fabric: 'Chino' } },
      { title: 'Ripstop Trail Cargo Short', price: 68, material: '100% Cotton Ripstop Cargo', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { legFit: 'Straight', rise: 'Mid-Rise', fabric: 'Cargo' } },
      { title: 'Slim Stretch Tailored Short', price: 62, material: '97% Cotton / 3% Elastane Chino', gender: 'men', occasions: ['Travel', 'Everyday'], attrs: { legFit: 'Slim', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Cut-Off Vintage Denim Short', price: 60, material: '12.5oz Washed Organic Denim', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { legFit: 'Straight', rise: 'High-Rise', fabric: 'Washed Denim' } },
      { title: '5-Inch Athletic Nylon Short', price: 52, material: 'Quick-Dry Recycled Ripstop Cargo', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { legFit: 'Tapered', rise: 'Mid-Rise', fabric: 'Cargo' } },
      { title: 'Relaxed Carpenter Denim Short', price: 66, material: '13oz Washed Cotton Denim', gender: 'men', occasions: ['Campus', 'Everyday'], attrs: { legFit: 'Wide-Leg', rise: 'Mid-Rise', fabric: 'Washed Denim' } },
      { title: 'Drawstring Lounge Chino Short', price: 54, material: '100% Brushed Cotton Twill', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Tapered', rise: 'Mid-Rise', fabric: 'Chino' } },
      { title: 'Utility Multi-Pocket Cargo Short', price: 70, material: '100% Heavy Cotton Cargo Twill', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { legFit: 'Wide-Leg', rise: 'Mid-Rise', fabric: 'Cargo' } },
      { title: 'High-Waist Bermuda Chino Short', price: 65, material: '100% Compact Cotton Chino', gender: 'women', occasions: ['Work & Office', 'Travel'], attrs: { legFit: 'Straight', rise: 'High-Rise', fabric: 'Chino' } },
    ],
    'underwear-loungewear': [
      { title: 'Supima Cotton Boxer Brief (3-Pack)', price: 42, material: '95% Supima Cotton / 5% Elastane', gender: 'men', occasions: ['Everyday'], attrs: {} },
      { title: 'Micro-Modal Stretch Trunk (3-Pack)', price: 48, material: '92% Tencel Modal / 8% Elastane', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Seamless Organic Cotton Bralette', price: 36, material: '94% Organic Cotton / 6% Elastane', gender: 'women', occasions: ['Everyday'], attrs: {} },
      { title: 'Brushed Waffle Lounge Pant', price: 58, material: '100% Combed Waffle Cotton', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Lightweight Poplin Sleep Short', price: 40, material: '100% Breathable Cotton Poplin', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Ribbed Modal Lounge Tank', price: 34, material: '95% Lenzing Modal / 5% Elastane', gender: 'women', occasions: ['Everyday'], attrs: {} },
      { title: 'French Terry Relaxed Jogger', price: 68, material: '300gsm Loopback Organic Cotton', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Breathable Mesh Performance Brief', price: 38, material: '88% Recycled Poly / 12% Elastane', gender: 'men', occasions: ['Active & Sport', 'Everyday'], attrs: {} },
      { title: 'Cotton-Cashmere Lounge Cardigan', price: 92, material: '90% Cotton / 10% Cashmere', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Woven Check Flannel Lounge Set', price: 78, material: '100% Double-Brushed Cotton', gender: 'unisex', occasions: ['Everyday'], attrs: {} },
    ],
    socks: [
      { title: 'Ribbed Organic Cotton Crew Sock (3-Pack)', price: 24, material: '82% Organic Cotton / 16% Nylon / 2% Elastane', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: {} },
      { title: 'Cushioned Athletic Ankle Sock (3-Pack)', price: 22, material: '78% Combed Cotton / 20% Recycled Poly', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: {} },
      { title: 'Fine-Gauge Merino Dress Sock', price: 26, material: '75% Extra-Fine Merino / 25% Nylon', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: {} },
      { title: 'No-Show Silicone Grip Liner (3-Pack)', price: 20, material: '80% Supima Cotton / 18% Nylon', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Heavyweight Trail Boot Sock', price: 28, material: '70% Merino Wool / 28% Nylon', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: {} },
      { title: 'Retro Striped Quarter Crew Sock', price: 18, material: '84% Combed Cotton / 14% Poly', gender: 'unisex', occasions: ['Campus', 'Active & Sport'], attrs: {} },
      { title: 'Cashmere-Blend Lounge Sock', price: 32, material: '60% Wool / 25% Cashmere / 15% Nylon', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: {} },
      { title: 'Compression Travel Knee-High Sock', price: 30, material: '72% Nylon / 20% Cotton / 8% Spandex', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: {} },
      { title: 'Marled Waffle Crew Sock (2-Pack)', price: 24, material: '85% Organic Slub Cotton', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: {} },
      { title: 'Arch-Support Running Crew Sock', price: 22, material: 'Moisture-Wicking Technical Knit', gender: 'unisex', occasions: ['Active & Sport'], attrs: {} },
    ],

    // --- SHOES (5 subcategories) ---
    sneakers: [
      { title: 'Minimalist Leather Court Sneaker', price: 128, material: 'Full-Grain Italian Calf Leather', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Leather' } },
      { title: 'Heritage Suede Runner', price: 135, material: 'Pigskin Suede & Breathable Mesh', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Suede' } },
      { title: 'Engineered Mesh Daily Trainer', price: 120, material: 'Engineered Breathable Knit Mesh', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Mesh / Knit' } },
      { title: 'Vulcanized High-Top Canvas Sneaker', price: 95, material: '12oz Organic Cotton Canvas', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Canvas' } },
      { title: 'Retro Basketball High-Top', price: 142, material: 'Tumbled Full-Grain Leather', gender: 'men', occasions: ['Campus', 'Everyday'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Leather' } },
      { title: 'Low-Profile Gum-Sole Suede Trainer', price: 118, material: 'Water-Repellent Brushed Suede', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Suede' } },
      { title: 'Knit Sock-Fit Commuter Sneaker', price: 125, material: 'Recycled Fly-Knit Upper', gender: 'women', occasions: ['Travel', 'Active & Sport'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Mesh / Knit' } },
      { title: 'Heavy Canvas Deck Sneaker', price: 88, material: 'Heavyweight Washed Duck Canvas', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Canvas' } },
      { title: 'Cushioned Trail-Inspired Sneaker', price: 148, material: 'Ripstop Mesh & Suede Overlays', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Mesh / Knit' } },
      { title: 'Monochrome Nappa Leather Trainer', price: 138, material: 'Smooth Nappa Calfskin Leather', gender: 'women', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Leather' } },
    ],
    'loafers-dress-shoes': [
      { title: 'Goodyear-Welted Penny Loafer', price: 185, material: 'Polished Full-Grain Box Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Leather' } },
      { title: 'Unlined Soft Suede Penny Loafer', price: 175, material: 'Supple Italian Calf Suede', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Suede' } },
      { title: 'Chunky Lug-Sole Leather Loafer', price: 168, material: 'Smooth Corrected-Grain Leather', gender: 'women', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Leather' } },
      { title: 'Cap-Toe Oxford Dress Shoe', price: 195, material: 'Burnished Calfskin Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Leather' } },
      { title: 'Plain-Toe Derby Dress Shoe', price: 180, material: 'Full-Grain Vegetable-Tanned Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Leather' } },
      { title: 'Tassel Suede Dress Loafer', price: 178, material: 'Velvet-Finish Calf Suede', gender: 'men', occasions: ['Evening', 'Work & Office'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Suede' } },
      { title: 'Minimalist Square-Toe Loafer', price: 172, material: 'Soft Nappa Leather', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Leather' } },
      { title: 'Crepe-Sole Suede Derby', price: 165, material: 'Water-Resistant Desert Suede', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Low-Top', upperMaterial: 'Suede' } },
      { title: 'Moc-Stitch Apron Loafer', price: 182, material: 'Pull-Up Aniline Leather', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Leather' } },
      { title: 'Slingback Block-Heel Dress Loafer', price: 168, material: 'Supple Smooth Calf Leather', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Penny Loafer', upperMaterial: 'Leather' } },
    ],
    'slip-ons': [
      { title: 'Classic Vulcanized Canvas Slip-On', price: 74, material: '12oz Organic Cotton Canvas', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Canvas' } },
      { title: 'Suede Moc-Toe Mule Slip-On', price: 112, material: 'Brushed Calf Suede', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Suede' } },
      { title: 'Breathable Knit Travel Slip-On', price: 98, material: '3D-Knitted Stretch Mesh', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Mesh / Knit' } },
      { title: 'Minimalist Leather Skate Slip-On', price: 108, material: 'Smooth Full-Grain Leather', gender: 'unisex', occasions: ['Everyday', 'Work & Office'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Leather' } },
      { title: 'Cushioned Recovery Knit Slip-On', price: 92, material: 'Recycled Performance Mesh', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Mesh / Knit' } },
      { title: 'Shearling-Lined Suede Slip-On', price: 118, material: 'Water-Repellent Suede', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Suede' } },
      { title: 'Checkerboard Heritage Slip-On', price: 78, material: 'Heavyweight Printed Canvas', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Canvas' } },
      { title: 'Perforated Leather Resort Slip-On', price: 115, material: 'Breathable Nappa Leather', gender: 'men', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Leather' } },
      { title: 'Collapsible-Heel Travel Slip-On', price: 96, material: 'Washable Ripstop Canvas', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Canvas' } },
      { title: 'Platform Suede Studio Slip-On', price: 110, material: 'Soft Brushed Calf Suede', gender: 'women', occasions: ['Everyday', 'Campus'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Suede' } },
    ],
    boots: [
      { title: 'Weatherproof Leather Chelsea Boot', price: 215, material: 'Full-Grain Waxed Calf Leather', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { cutStyle: 'Chelsea', upperMaterial: 'Leather' } },
      { title: 'Crepe-Sole Suede Desert Boot', price: 175, material: 'Stead English Calf Suede', gender: 'men', occasions: ['Everyday', 'Work & Office'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Suede' } },
      { title: '8-Eyelet Lace-Up Combat Boot', price: 205, material: 'Smooth Goodyear-Welted Leather', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Leather' } },
      { title: 'Lug-Sole Suede Chelsea Boot', price: 195, material: 'Water-Resistant Oiled Suede', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Chelsea', upperMaterial: 'Suede' } },
      { title: 'Moc-Toe Workwear Boot', price: 225, material: 'Heavyweight Oil-Tanned Leather', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Leather' } },
      { title: 'Sleek Dress Chelsea Boot', price: 210, material: 'Polished Box Calfskin Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Chelsea', upperMaterial: 'Leather' } },
      { title: 'Platform Leather Ankle Boot', price: 200, material: 'Supple Full-Grain Leather', gender: 'women', occasions: ['Evening', 'Everyday'], attrs: { cutStyle: 'Chelsea', upperMaterial: 'Leather' } },
      { title: 'All-Weather Commuter Chukka Boot', price: 188, material: 'Hydro-Shield Treated Suede', gender: 'men', occasions: ['Travel', 'Work & Office'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Suede' } },
      { title: 'Canvas & Leather Utility Boot', price: 178, material: 'Ballistic Canvas & Leather Trim', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'High-Top', upperMaterial: 'Canvas' } },
      { title: 'Zip-Side Minimalist Leather Boot', price: 220, material: 'Matte Italian Calfskin', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { cutStyle: 'Chelsea', upperMaterial: 'Leather' } },
    ],
    'sandals-flip-flops': [
      { title: 'Contoured Leather Two-Strap Slide', price: 78, material: 'Vegetable-Tanned Full-Grain Leather', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slide', upperMaterial: 'Leather' } },
      { title: 'Molded Recovery Sport Slide', price: 48, material: 'Dual-Density EVA & Knit Strap', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { cutStyle: 'Slide', upperMaterial: 'Mesh / Knit' } },
      { title: 'Cork-Footbed Suede Buckled Sandal', price: 96, material: 'Soft Brushed Calf Suede', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slide', upperMaterial: 'Suede' } },
      { title: 'Webbing Trail Strap Sandal', price: 82, material: 'Quick-Dry Recycled Canvas Webbing', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Canvas' } },
      { title: 'Minimalist Leather Fisherman Sandal', price: 118, material: 'Supple Nappa Calfskin Leather', gender: 'women', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Leather' } },
      { title: 'Padded Cross-Strap Suede Slide', price: 88, material: 'Plush Water-Repellent Suede', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slide', upperMaterial: 'Suede' } },
      { title: 'Waterproof Poolside Slide', price: 42, material: 'Lightweight Molded Mesh & EVA', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { cutStyle: 'Slide', upperMaterial: 'Mesh / Knit' } },
      { title: 'Platform Leather Buckle Sandal', price: 112, material: 'Smooth Matte Calf Leather', gender: 'women', occasions: ['Everyday', 'Evening'], attrs: { cutStyle: 'Slide', upperMaterial: 'Leather' } },
      { title: 'Woven Canvas Resort Flip-Flop', price: 54, material: 'Soft-Touch Cotton Canvas Strap', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { cutStyle: 'Slide', upperMaterial: 'Canvas' } },
      { title: 'Anatomical Suede Mule Sandal', price: 104, material: 'Oiled Nubuck Suede', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { cutStyle: 'Slip-On', upperMaterial: 'Suede' } },
    ],

    // --- ACCESSORIES (8 subcategories) ---
    watches: [
      { title: 'Minimalist Dress Quartz Watch', price: 135, material: 'Brushed 316L Stainless Steel & Leather', gender: 'unisex', occasions: ['Work & Office', 'Evening'], attrs: { movement: 'Quartz', strapMaterial: 'Leather', caseSize: '38mm–41mm' } },
      { title: 'Automatic Field Mechanical Watch', price: 265, material: 'Bead-Blasted Steel & Nylon NATO', gender: 'men', occasions: ['Everyday', 'Travel'], attrs: { movement: 'Automatic', strapMaterial: 'Nylon', caseSize: '38mm–41mm' } },
      { title: 'Retro Digital Chronograph Watch', price: 85, material: 'Matte Resin Case & Mineral Glass', gender: 'unisex', occasions: ['Everyday', 'Active & Sport'], attrs: { movement: 'Digital', strapMaterial: 'Resin / Rubber', caseSize: '38mm–41mm' } },
      { title: 'Dive-Ready 200M Automatic Watch', price: 320, material: 'Brushed Stainless Steel Bracelet', gender: 'men', occasions: ['Active & Sport', 'Travel'], attrs: { movement: 'Automatic', strapMaterial: 'Stainless Steel', caseSize: '42mm+' } },
      { title: 'Slim Petite Mesh Quartz Watch', price: 145, material: 'Polished Stainless Steel Milanese', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { movement: 'Quartz', strapMaterial: 'Stainless Steel', caseSize: 'Under 38mm' } },
      { title: 'Chronograph Tachymeter Watch', price: 215, material: 'Brushed Steel & Italian Calf Strap', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { movement: 'Quartz', strapMaterial: 'Leather', caseSize: '42mm+' } },
      { title: 'Shock-Resistant Digital Sport Watch', price: 110, material: 'Carbon-Core Guard & Resin Band', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { movement: 'Digital', strapMaterial: 'Resin / Rubber', caseSize: '42mm+' } },
      { title: 'Vintage Sunburst Automatic Watch', price: 295, material: 'Polished Steel & Domed Crystal', gender: 'unisex', occasions: ['Evening', 'Work & Office'], attrs: { movement: 'Automatic', strapMaterial: 'Leather', caseSize: '38mm–41mm' } },
      { title: 'Compact Field Quartz Watch', price: 98, material: 'Matte Alloy Case & Canvas Nylon', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { movement: 'Quartz', strapMaterial: 'Nylon', caseSize: 'Under 38mm' } },
      { title: 'Steel-Link Digital Hybrid Watch', price: 125, material: 'Brushed 316L Stainless Steel', gender: 'unisex', occasions: ['Everyday', 'Work & Office'], attrs: { movement: 'Digital', strapMaterial: 'Stainless Steel', caseSize: 'Under 38mm' } },
    ],
    'wallet-cardholders': [
      { title: 'Slim RFID Leather Bifold Wallet', price: 78, material: 'Eco-Tanned Full-Grain Leather', gender: 'men', occasions: ['Everyday', 'Work & Office'], attrs: { formatMaterial: ['Bifold', 'RFID Blocking'] } },
      { title: 'Quick-Pull Minimalist Cardholder', price: 54, material: 'Vegetable-Tanned Calf Leather', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Cardholder', 'RFID Blocking'] } },
      { title: 'Zip-Around Travel Card Wallet', price: 68, material: 'Water-Resistant Recycled Woven Shell', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Cardholder', 'RFID Blocking'] } },
      { title: 'Classic Folded Note Bifold', price: 72, material: 'Smooth Pebbled Leather', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Ultra-Thin 4-Slot Card Sleeve', price: 46, material: 'Supple Nappa Leather', gender: 'unisex', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Cardholder'] } },
      { title: 'RFID Passport & Card Folio', price: 94, material: 'LWG Gold-Rated Full-Grain Leather', gender: 'unisex', occasions: ['Travel'], attrs: { formatMaterial: ['Bifold', 'RFID Blocking'] } },
      { title: 'Coin-Pocket Heritage Bifold', price: 82, material: 'Waxed Bridle Leather', gender: 'men', occasions: ['Everyday'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Magnetic Snap Cardholder', price: 58, material: 'Recycled Technical Fabric & Leather', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Cardholder', 'RFID Blocking'] } },
      { title: 'Compact Accordion Card Case', price: 64, material: 'Crossgrain Saffiano Leather', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Cardholder'] } },
      { title: 'Weatherproof Zip Bifold Wallet', price: 76, material: 'Coated Ripstop & Sealed Zip', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: { formatMaterial: ['Bifold', 'RFID Blocking'] } },
    ],
    'leather-belts': [
      { title: 'Bridle Leather Dress Belt', price: 68, material: 'Full-Grain Vegetable-Tanned Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Reversible Buckle Leather Belt', price: 76, material: 'Smooth & Pebbled Calf Leather', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Heavyweight Workwear Roller Belt', price: 64, material: '4mm Saddle Bridle Leather', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Slim Gold-Buckle Waist Belt', price: 62, material: 'Supple Italian Calfskin', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Braided Suede Casual Belt', price: 70, material: 'Woven Italian Calf Suede', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Matte Black Minimalist Pin Belt', price: 66, material: 'Full-Grain Matte Cowhide', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Double-Prong Heritage Leather Belt', price: 74, material: 'Oil-Tanned Heavy Leather', gender: 'men', occasions: ['Everyday'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Sculpted Silver-Buckle Leather Belt', price: 68, material: 'Smooth Box Calfskin', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Sterling Silver'] } },
      { title: 'Stitched Edge Suiting Belt', price: 72, material: 'Burnished Dress Calf Leather', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Soft Nappa Knotted Obi Belt', price: 78, material: '100% Soft Nappa Leather', gender: 'women', occasions: ['Evening', 'Work & Office'], attrs: { formatMaterial: ['Bifold'] } },
    ],
    eyewear: [
      { title: 'Polarized Acetate Wayfarer', price: 145, material: 'Bio-Acetate & Polarized G-15 Lens', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Titanium Round Optical Frame', price: 162, material: 'Ultralight Japanese Titanium', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Polarized Metal Aviator', price: 158, material: 'Brushed Alloy & Polarized Crystal Lens', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Browline Heritage Sunglasses', price: 152, material: 'Tortoise Acetate & Metal Rim', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Geometric Square Polarized Shades', price: 148, material: 'Hand-Polished Cellulose Acetate', gender: 'women', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Lightweight Matte Sport Polarized', price: 138, material: 'Impact-Resistant Nylon & Polarized Lens', gender: 'unisex', occasions: ['Active & Sport', 'Travel'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Keyhole Bridge Round Sunglasses', price: 142, material: 'Recycled Acetate & UV400 Polarized', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Slim Rectangular Editorial Shades', price: 140, material: 'Mazzucchelli Acetate & Polarized Lens', gender: 'women', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Clip-On Polarized Optical Set', price: 168, material: 'Acetate Frame & Magnetic Polarized Clip', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { formatMaterial: ['Polarized'] } },
      { title: 'Navigator Double-Bridge Sunglasses', price: 155, material: 'Stainless Wire & Polarized Glass Lens', gender: 'men', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Polarized'] } },
    ],
    ties: [
      { title: 'Pure Mulberry Silk Twill Tie', price: 68, material: '100% 36oz Mulberry Silk', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Grenadine Textured Silk Tie', price: 78, material: '100% Italian Grenadine Silk', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Square-End Knit Silk Tie', price: 64, material: '100% Heavy Knitted Silk', gender: 'men', occasions: ['Work & Office', 'Everyday'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Repp-Stripe Heritage Silk Tie', price: 72, material: '100% Woven Jacquard Silk', gender: 'men', occasions: ['Work & Office'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Brushed Wool-Silk Winter Tie', price: 70, material: '60% Virgin Wool / 40% Silk', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Satin Evening Bow Tie', price: 62, material: '100% Pure Duchess Silk Satin', gender: 'men', occasions: ['Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Slim Matte Silk-Linen Tie', price: 66, material: '55% Silk / 45% Irish Linen', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Micro-Dot Jacquard Silk Tie', price: 74, material: '100% Woven Como Silk', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Tonal Herringbone Silk Tie', price: 72, material: '100% Self-Tipped Silk', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Bifold'] } },
      { title: 'Unlined 7-Fold Artisanal Tie', price: 88, material: '100% Heavyweight Printed Silk', gender: 'men', occasions: ['Evening', 'Work & Office'], attrs: { formatMaterial: ['Bifold'] } },
    ],
    'hat-caps': [
      { title: '6-Panel Washed Twill Baseball Cap', price: 38, material: '100% Garment-Washed Cotton Twill', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Baseball Cap'] } },
      { title: 'Ribbed Merino Watchman Beanie', price: 42, material: '100% Extra-Fine Merino Wool', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Water-Repellent Nylon Runner Cap', price: 40, material: 'Quick-Dry Recycled Ripstop', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { formatMaterial: ['Baseball Cap'] } },
      { title: 'Fisherman Cuffed Cotton Beanie', price: 36, material: '100% Organic Ribbed Cotton', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Structured Wool Flannel Cap', price: 48, material: '80% Wool Flannel / 20% Nylon', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Baseball Cap'] } },
      { title: 'Corduroy 5-Panel Camp Cap', price: 42, material: '100% Fine-Wale Cotton Corduroy', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { formatMaterial: ['Baseball Cap'] } },
      { title: 'Cashmere-Blend Soft Beanie', price: 58, material: '70% Merino / 30% Cashmere', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Unstructured Linen Dad Cap', price: 40, material: '100% Breathable European Linen', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Baseball Cap'] } },
      { title: 'Heavy-Gauge Waffle Knit Beanie', price: 38, material: '100% Recycled Wool Blend', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Perforated Tech Training Cap', price: 38, material: 'Laser-Perforated Technical Twill', gender: 'unisex', occasions: ['Active & Sport'], attrs: { formatMaterial: ['Baseball Cap'] } },
    ],
    jewelry: [
      { title: 'Sculpted Dome Hoop Earrings', price: 88, material: '18k Gold Vermeil over Sterling Silver', gender: 'women', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Minimalist Sterling Signet Ring', price: 95, material: '100% Recycled 925 Sterling Silver', gender: 'unisex', occasions: ['Everyday', 'Work & Office'], attrs: { formatMaterial: ['Sterling Silver'] } },
      { title: 'Fine Box-Chain Pendant Necklace', price: 112, material: '18k Gold Vermeil (2.5 Micron)', gender: 'women', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Brushed Sterling Cuff Bracelet', price: 108, material: 'Solid 925 Sterling Silver', gender: 'unisex', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Sterling Silver'] } },
      { title: 'Braided Croissant Vermeil Ring', price: 84, material: '18k Gold Vermeil over Recycled Silver', gender: 'women', occasions: ['Everyday', 'Work & Office'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Heavy Curb-Link Silver Chain', price: 128, material: 'Oxidized 925 Sterling Silver', gender: 'men', occasions: ['Everyday', 'Evening'], attrs: { formatMaterial: ['Sterling Silver'] } },
      { title: 'Huggie Everyday Vermeil Hoops', price: 72, material: '18k Gold Vermeil', gender: 'women', occasions: ['Everyday', 'Work & Office'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Stackable Slim Silver Band Set', price: 78, material: 'Polished 925 Sterling Silver', gender: 'unisex', occasions: ['Everyday'], attrs: { formatMaterial: ['Sterling Silver'] } },
      { title: 'Herringbone Flat Chain Necklace', price: 118, material: '18k Gold Vermeil', gender: 'women', occasions: ['Evening', 'Work & Office'], attrs: { formatMaterial: ['Gold Vermeil'] } },
      { title: 'Architectural Bar Tie & Collar Pin', price: 82, material: 'Brushed 925 Sterling Silver', gender: 'men', occasions: ['Work & Office', 'Evening'], attrs: { formatMaterial: ['Sterling Silver'] } },
    ],
    scarves: [
      { title: 'Brushed Cashmere-Wool Scarf', price: 95, material: '70% Virgin Wool / 30% Cashmere', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Oversized Lambswool Blanket Scarf', price: 78, material: '100% Scottish Lambswool', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Ribbed Merino Knit Scarf', price: 72, material: '100% Extra-Fine Merino Wool', gender: 'unisex', occasions: ['Everyday', 'Work & Office'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Tartan Heritage Fringe Scarf', price: 68, material: '100% Brushed Pure Wool', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Lightweight Modal-Linen Summer Scarf', price: 58, material: '60% Modal / 40% European Linen', gender: 'women', occasions: ['Travel', 'Work & Office'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Quilted Puffer Packable Scarf', price: 64, material: 'Recycled Ripstop & Down-Free Fill', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Double-Faced Silk-Wool Evening Scarf', price: 105, material: '50% Mulberry Silk / 50% Merino', gender: 'men', occasions: ['Evening', 'Work & Office'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Chunky Fisherman Ribbed Scarf', price: 74, material: '100% Organic Cotton-Wool Blend', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Tonal Jacquard Logo Wool Scarf', price: 82, material: '100% Combed Virgin Wool', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
      { title: 'Compact Packable Cashmere Neckwarmer', price: 88, material: '100% Grade-A Recycled Cashmere', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { formatMaterial: ['Beanie'] } },
    ],

    // --- BAGS (5 subcategories) ---
    backpacks: [
      { title: '22L Commuter Workpack', price: 145, material: 'Recycled Baida Ripstop Nylon', gender: 'unisex', occasions: ['Work & Office', 'Campus'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '18L Slim Everyday Backpack', price: 120, material: 'Water-Resistant Recycled Woven Canvas', gender: 'unisex', occasions: ['Everyday', 'Campus'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant'] } },
      { title: '28L Transit Clamshell Pack', price: 185, material: '400D Weatherproof Recycled Nylon', gender: 'unisex', occasions: ['Travel', 'Work & Office'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '36L Expandable Travel Backpack', price: 225, material: '600D Ballistic Recycled Shell', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through', 'Shoulder Strap'] } },
      { title: '20L Roll-Top Weatherproof Pack', price: 155, material: 'Matte TPU-Coated Ripstop', gender: 'unisex', occasions: ['Everyday', 'Active & Sport'], attrs: { capacitySize: ['20L–30L', '13"–14" Laptop'], carryFeature: ['Water-Resistant'] } },
      { title: '24L Convertible Totepack', price: 165, material: 'Dura-Weave Recycled Poly', gender: 'unisex', occasions: ['Work & Office', 'Everyday'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Briefcase Handle', 'Shoulder Strap'] } },
      { title: '16L Compact Campus Daypack', price: 98, material: '100% Recycled 600D EcoSystem Fabric', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant'] } },
      { title: '26L Modular Tech Backpack', price: 198, material: 'Weatherproof Versa Shell Canvas', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '22L Heritage Duck Canvas Pack', price: 132, material: '12oz Water-Repellent Duck Canvas', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant'] } },
      { title: '35L Adventure Gear Pack', price: 215, material: 'Abrasion-Resistant Ripstop Nylon', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
    ],
    'laptop-bags': [
      { title: '16" Commuter Tech Briefcase', price: 158, material: 'Water-Resistant Recycled Woven Shell', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { capacitySize: ['Under 20L', '15"–16" Laptop'], carryFeature: ['Briefcase Handle', 'Luggage Pass-Through', 'Shoulder Strap'] } },
      { title: '14" Slim Leather-Trim Work Tote', price: 168, material: 'Recycled Twill & Eco-Tanned Leather', gender: 'women', occasions: ['Work & Office'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Briefcase Handle', 'Shoulder Strap'] } },
      { title: '16" Weatherproof Messenger Bag', price: 175, material: '400D Weatherproof Recycled Nylon', gender: 'unisex', occasions: ['Work & Office', 'Campus'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '14" Padded Zip Laptop Folio', price: 88, material: 'Quilted Water-Repellent Ripstop', gender: 'unisex', occasions: ['Work & Office', 'Campus'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant', 'Briefcase Handle'] } },
      { title: '16" 3-Way Convertible Briefpack', price: 195, material: 'Ballistic Recycled Nylon', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Briefcase Handle', 'Luggage Pass-Through'] } },
      { title: '14" Structured Studio Work Bag', price: 152, material: 'Matte Coated Canvas & Microfibre', gender: 'unisex', occasions: ['Work & Office'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Briefcase Handle', 'Shoulder Strap'] } },
      { title: '16" Executive Travel Laptop Bag', price: 185, material: 'Full-Grain Trim & Ballistic Twill', gender: 'men', occasions: ['Work & Office', 'Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Luggage Pass-Through', 'Briefcase Handle', 'Shoulder Strap'] } },
      { title: '14" Ultralight Commuter Messenger', price: 128, material: 'Featherweight Crinkle Nylon', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '16" Modular Tech Satchel', price: 165, material: 'Weatherproof Versa Shell', gender: 'unisex', occasions: ['Work & Office', 'Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '14" Everyday Zip Work Tote', price: 142, material: '100% Recycled Heavyweight Canvas', gender: 'women', occasions: ['Work & Office', 'Everyday'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Luggage Pass-Through', 'Shoulder Strap'] } },
    ],
    'crossbody-bags': [
      { title: '6L Venture Everyday Sling', price: 98, material: 'Water-Resistant Baida Ripstop', gender: 'unisex', occasions: ['Everyday', 'Travel'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '3L Lite Compact Crossbody', price: 74, material: 'Featherweight Recycled Diamond Ripstop', gender: 'unisex', occasions: ['Everyday', 'Active & Sport'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '9L Camera & Tech Sling', price: 135, material: '400D Weatherproof Recycled Shell', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: 'Minimalist Leather Saddle Crossbody', price: 148, material: 'Eco-Tanned Smooth Calf Leather', gender: 'women', occasions: ['Everyday', 'Evening'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Shoulder Strap'] } },
      { title: '4L Urban Utility Waist Pack', price: 68, material: '12oz Water-Repellent Duck Canvas', gender: 'unisex', occasions: ['Campus', 'Everyday'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '7L Transit Zip Crossbody', price: 108, material: 'Recycled Woven Technical Poly', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '2L Passport & Phone Sacoche', price: 62, material: 'Ultralight Coated Ripstop', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '10L Courier Flap Crossbody', price: 124, material: 'Ballistic Recycled Nylon', gender: 'unisex', occasions: ['Campus', 'Work & Office'], attrs: { capacitySize: ['Under 20L', '13"–14" Laptop'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '5L Crescent Soft-Shell Sling', price: 86, material: 'Soft-Touch Recycled Nylon', gender: 'women', occasions: ['Everyday', 'Travel'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Shoulder Strap'] } },
      { title: '8L Weather-Sealed Field Crossbody', price: 118, material: 'TPU-Laminated Canvas', gender: 'men', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['Under 20L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
    ],
    'travel-bags': [
      { title: '38L Carry-On Transit Pack', price: 235, material: '600D Weatherproof Recycled Nylon', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through', 'Shoulder Strap'] } },
      { title: '45L Expandable Cabin Roller', price: 285, material: 'Matte Polycarbonate & Recycled Lining', gender: 'unisex', occasions: ['Travel', 'Work & Office'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '30L Weekender Overnighter', price: 195, material: 'Water-Repellent Ballistic Twill', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Luggage Pass-Through', 'Shoulder Strap', 'Briefcase Handle'] } },
      { title: '40L Convertible Travel Garment Bag', price: 245, material: 'Crease-Guard Recycled Canvas', gender: 'unisex', occasions: ['Travel', 'Work & Office'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Briefcase Handle', 'Shoulder Strap'] } },
      { title: '25L Under-Seat Personal Item Bag', price: 155, material: 'Lightweight Baida Ripstop', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['20L–30L', '13"–14" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '50L Expedition Weatherproof Hauler', price: 255, material: '900D TPU-Coated Ripstop', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: { capacitySize: ['35L+'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '32L Modular Camera Travel Pack', price: 260, material: '400D Weatherproof Versa Shell', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['20L–30L', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '28L Lightweight Packable Carry-On', price: 148, material: 'Featherweight Recycled Nylon', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['20L–30L'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
      { title: '36L Leather-Trimmed Cabin Holdall', price: 240, material: 'Waxed Twill & Eco-Tanned Leather', gender: 'unisex', occasions: ['Travel', 'Work & Office'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Briefcase Handle', 'Shoulder Strap'] } },
      { title: '42L Soft-Shell Split-Case Pack', price: 220, material: 'Abrasion-Resistant Recycled Poly', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through'] } },
    ],
    'duffel-bags': [
      { title: '35L Classic Weekender Duffel', price: 165, material: 'Water-Resistant Recycled Woven Canvas', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['35L+'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '25L Gym & Studio Barrel Duffel', price: 118, material: 'Breathable Matte Recycled Nylon', gender: 'unisex', occasions: ['Active & Sport', 'Everyday'], attrs: { capacitySize: ['20L–30L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '45L Weatherproof Expedition Duffel', price: 205, material: '600D TPU-Coated Ballistic Shell', gender: 'unisex', occasions: ['Travel', 'Active & Sport'], attrs: { capacitySize: ['35L+'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '30L Shoe-Compartment Sport Duffel', price: 132, material: 'Ripstop Recycled Polyester', gender: 'unisex', occasions: ['Active & Sport', 'Travel'], attrs: { capacitySize: ['20L–30L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '40L Convertible Duffelpack', price: 195, material: '400D Weatherproof Nylon Canvas', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through', 'Shoulder Strap'] } },
      { title: '28L Heavy Duck Canvas Holdall', price: 148, material: '12oz Water-Repellent Duck Canvas', gender: 'unisex', occasions: ['Travel', 'Campus'], attrs: { capacitySize: ['20L–30L'], carryFeature: ['Briefcase Handle', 'Shoulder Strap'] } },
      { title: '38L Leather-Base Cabin Duffel', price: 215, material: 'Heavy Cotton Twill & Calf Leather', gender: 'men', occasions: ['Travel', 'Work & Office'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Briefcase Handle', 'Luggage Pass-Through', 'Shoulder Strap'] } },
      { title: '22L Compact Everyday Overnighter', price: 125, material: 'Featherweight Crinkle Nylon', gender: 'women', occasions: ['Travel', 'Active & Sport'], attrs: { capacitySize: ['20L–30L'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '50L Long-Haul Gear Duffel', price: 218, material: '900D Recycled Ballistic Shell', gender: 'unisex', occasions: ['Travel'], attrs: { capacitySize: ['35L+'], carryFeature: ['Water-Resistant', 'Shoulder Strap'] } },
      { title: '35L Wide-Mouth Transit Duffel', price: 172, material: 'Recycled Baida Ripstop', gender: 'unisex', occasions: ['Travel', 'Everyday'], attrs: { capacitySize: ['35L+', '15"–16" Laptop'], carryFeature: ['Water-Resistant', 'Luggage Pass-Through', 'Shoulder Strap'] } },
    ],
  };

  /* ---------- Deterministic String Hash ---------- */
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function roundPrice(raw) {
    // Clean retail price endings (.00 or .90)
    const rounded = Math.max(14, Math.round(raw));
    return rounded % 2 === 0 ? rounded : Number((rounded - 0.1).toFixed(2));
  }

  /* ==========================================================
     4. GENERATE 10 UNIQUE ITEMS PER (SUBCATEGORY, BRAND)
     ========================================================== */
  function buildGeneratedCatalog() {
    const generated = [];

    // Preserve hand-crafted UNIQLO shirts from data/featured-products.js
    const featured = window.FEATURED_PRODUCTS || [];
    const featuredPairs = new Set(featured.map(item => `${item.subcategory}::${item.brand}`));

    Object.entries(SUBCATEGORY_MATRIX).forEach(([subcategory, config]) => {
      const { category, brands } = config;
      const templates = TEMPLATES[subcategory];
      if (!templates || templates.length < 10) return;

      brands.forEach((brand, bIdx) => {
        // Skip pair if already provided by hand-crafted featured-products.js
        if (featuredPairs.has(`${subcategory}::${brand}`)) return;

        const profile = BRAND_PROFILES[brand];
        if (!profile) return;

        for (let i = 0; i < 10; i++) {
          const tpl = templates[i];
          const seed = hashStr(`${subcategory}|${brand}|${i}`);
          const prefix = profile.prefixes[(i + bIdx) % profile.prefixes.length];

          // Avoid duplicate words between prefix and template title
          const cleanPrefix = tpl.title.toLowerCase().includes(prefix.toLowerCase()) ? '' : `${prefix} `;
          const name = `${cleanPrefix}${tpl.title}`;

          // Brand-tier realistic price with deterministic subtle variance
          const variance = 0.92 + ((seed % 17) / 100);
          const price = roundPrice(tpl.price * profile.priceMult * variance);

          // 2 to 4 colorways selected deterministically from the brand's palettes
          const palette = profile.palettes[(i + bIdx) % profile.palettes.length];
          const variantCount = Math.min(palette.length, 2 + (seed % 3)); // 2, 3, or 4
          const variants = palette.slice(0, variantCount);

          // Rotate subcategory slug cleanly for compact deterministic IDs
          const subCode = subcategory.split('-').map(w => w.slice(0, 3)).join('');
          const id = `${profile.code}-${subCode}-${String(i + 1).padStart(2, '0')}`;

          const subLabel = subcategory.replace(/-/g, ' ');
          const tagline = `${brand}'s ${name.toLowerCase()} in ${tpl.material.toLowerCase()} — tailored for effortless ${tpl.occasions[0].toLowerCase()} rotation.`;

          generated.push(buildProduct({
            id,
            brand,
            name,
            price,
            gender: tpl.gender,
            category,
            subcategory,
            style: profile.style,
            occasions: tpl.occasions,
            material: tpl.material,
            variants,
            attributes: tpl.attrs,
            tagline,
          }));
        }
      });
    });

    return generated;
  }

  window.SUBCATEGORY_MATRIX = SUBCATEGORY_MATRIX;
  window.GENERATED_PRODUCTS = buildGeneratedCatalog();
})();
