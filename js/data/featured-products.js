/* ==========================================================================
   VERNON — Hand-Crafted Featured Products (10 Signature UNIQLO Shirts)
   File: js/data/featured-products.js
   Loads on: index.html, catalog.html, product.html, brands.html
   Reads:    window.ProductFactory.buildProduct
   Provides: window.FEATURED_PRODUCTS (merged first into window.PRODUCTS)
   ========================================================================== */
(() => {
  'use strict';

  const { buildProduct } = window.ProductFactory;

  /* --- 1. Signature UNIQLO Shirt Lineup --- */
  // These 10 hand-curated shirts take priority over generated items in catalog-builder.js.

  const FEATURED_PRODUCTS = [
    buildProduct({
      id: 'uni-sh-01', brand: 'UNIQLO', name: 'Oxford Oversized Shirt', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Everyday', 'Campus'],
      material: '100% Heavyweight Oxford Cotton',
      photo: 'photo-1589310243389-96a5483213a8',
      variants: [
        { colorName: 'Sky Blue', photo: 'photo-1589310243389-96a5483213a8' },
        { colorName: 'Chalk',    photo: 'photo-1602810316498-ab67cf68c8e1' },
        { colorName: 'Navy',     photo: 'photo-1602810320073-1230c46d89d4' },
      ],
      attributes: { collar: 'Button-Down', sleeve: 'Long Sleeve', fabric: 'Oxford' },
      tagline: 'Relaxed dropped-shoulder Oxford cloth cut for effortless layering from desk to campus.',
    }),
    buildProduct({
      id: 'uni-sh-02', brand: 'UNIQLO', name: 'Oxford Slim Shirt - Striped', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Smart Casual',
      occasions: ['Work & Office'],
      material: '100% Combed Oxford Cotton',
      photo: 'photo-1598032895397-b9472444bf93',
      variants: [
        { colorName: 'White',    photo: 'photo-1598032895397-b9472444bf93' },
        { colorName: 'Sky Blue', photo: 'photo-1604695573706-53170668f6a6' },
        { colorName: 'Navy',     photo: 'photo-1602810318383-e386cc2a3ccf' },
      ],
      attributes: { collar: 'Button-Down', sleeve: 'Long Sleeve', fabric: 'Oxford' },
      tagline: 'Clean-striped slim Oxford tailoring with a structured roll collar that holds its shape.',
    }),
    buildProduct({
      id: 'uni-sh-03', brand: 'UNIQLO', name: 'Premium Linen Shirt', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Travel', 'Everyday'],
      material: '100% European Flax Linen',
      photo: 'photo-1621072156002-e2fccdc0b176',
      variants: [
        { colorName: 'White',     photo: 'photo-1621072156002-e2fccdc0b176' },
        { colorName: 'Sand',      photo: 'photo-1603252109303-2751441dd157' },
        { colorName: 'Everglade', photo: 'photo-1589310243389-96a5483213a8' },
      ],
      attributes: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Linen' },
      tagline: 'Airy long-staple European linen washed for a cool drape in warm weather and transit.',
    }),
    buildProduct({
      id: 'uni-sh-04', brand: 'UNIQLO', name: 'Cotton Linen Short Sleeve Shirt', price: 39.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Travel'],
      material: '55% Linen / 45% Cotton Blend',
      photo: 'photo-1596755094514-f87e34085b2c',
      variants: [
        { colorName: 'Chambray', photo: 'photo-1596755094514-f87e34085b2c' },
        { colorName: 'Ivory',    photo: 'photo-1621072156002-e2fccdc0b176' },
        { colorName: 'Olive',    photo: 'photo-1586363104862-3a5e2ab60d99' },
      ],
      attributes: { collar: 'Mandarin', sleeve: 'Short Sleeve', fabric: 'Linen' },
      tagline: 'Breathable cotton-linen weave with a clean stand collar made for pack-light escapes.',
    }),
    buildProduct({
      id: 'uni-sh-05', brand: 'UNIQLO', name: 'Flannel Shirt - Ombre Check', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Campus'],
      material: '100% Double-Brushed Cotton Flannel',
      photo: 'photo-1607345366928-199ea26cfe3e',
      variants: [
        { colorName: 'Multi',     photo: 'photo-1607345366928-199ea26cfe3e' },
        { colorName: 'Charcoal',  photo: 'photo-1563630423918-b58f07336ac9' },
        { colorName: 'Everglade', photo: 'photo-1602810318383-e386cc2a3ccf' },
      ],
      attributes: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Flannel' },
      tagline: 'Double-brushed cotton flannel with soft gradient checks for effortless open overshirt wear.',
    }),
    buildProduct({
      id: 'uni-sh-06', brand: 'UNIQLO', name: 'Flannel Shirt - Tartan Check', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Everyday'],
      material: '100% Brushed Twill Flannel',
      photo: 'photo-1563630423918-b58f07336ac9',
      variants: [
        { colorName: 'Navy',     photo: 'photo-1563630423918-b58f07336ac9' },
        { colorName: 'Burgundy', photo: 'photo-1602810318383-e386cc2a3ccf' },
        { colorName: 'Multi',    photo: 'photo-1607345366928-199ea26cfe3e' },
      ],
      attributes: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Flannel' },
      tagline: 'Heritage tartan brushed on both sides for instant warmth without unnecessary bulk.',
    }),
    buildProduct({
      id: 'uni-sh-07', brand: 'UNIQLO', name: 'Broadcloth Button-Down Shirt', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Smart Casual',
      occasions: ['Work & Office'],
      material: '100% Extra-Fine Supima Broadcloth',
      photo: 'photo-1604695573706-53170668f6a6',
      variants: [
        { colorName: 'Sky Blue', photo: 'photo-1604695573706-53170668f6a6' },
        { colorName: 'White',    photo: 'photo-1602810316498-ab67cf68c8e1' },
        { colorName: 'Slate',    photo: 'photo-1588359348347-9bc6cbbb689e' },
      ],
      attributes: { collar: 'Button-Down', sleeve: 'Long Sleeve', fabric: 'Broadcloth' },
      tagline: 'Silky extra-fine cotton broadcloth cut clean enough for client meetings and weekend dinners.',
    }),
    buildProduct({
      id: 'uni-sh-08', brand: 'UNIQLO', name: 'Super Non-Iron Slim Shirt - Regular Collar', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Dress',
      occasions: ['Work & Office', 'Evening'],
      material: '100% Non-Iron Twill Broadcloth',
      photo: 'photo-1598033129183-c4f50c736f10',
      variants: [
        { colorName: 'White',    photo: 'photo-1598033129183-c4f50c736f10' },
        { colorName: 'Sky Blue', photo: 'photo-1620012253295-c15cc3e65df4' },
        { colorName: 'Navy',     photo: 'photo-1602810320073-1230c46d89d4' },
      ],
      attributes: { collar: 'Regular', sleeve: 'Long Sleeve', fabric: 'Broadcloth' },
      tagline: 'Wrinkle-resistant dress shirting engineered to stay crisp straight off the hanger.',
    }),
    buildProduct({
      id: 'uni-sh-09', brand: 'UNIQLO', name: 'Super Non-Iron Slim Shirt - Spread Collar', price: 49.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Dress',
      occasions: ['Evening'],
      material: '100% Non-Iron Fine Broadcloth',
      photo: 'photo-1620012253295-c15cc3e65df4',
      variants: [
        { colorName: 'Blue',  photo: 'photo-1620012253295-c15cc3e65df4' },
        { colorName: 'White', photo: 'photo-1598033129183-c4f50c736f10' },
        { colorName: 'Slate', photo: 'photo-1602810319428-019690571b5b' },
      ],
      attributes: { collar: 'Spread', sleeve: 'Long Sleeve', fabric: 'Broadcloth' },
      tagline: 'Wide spread collar framed cleanly for silk ties or sharp open-collar evening wear.',
    }),
    buildProduct({
      id: 'uni-sh-10', brand: 'UNIQLO', name: 'Rugger Shirt', price: 29.90,
      gender: 'men', category: 'clothing', subcategory: 'shirts', style: 'Casual',
      occasions: ['Campus', 'Active & Sport'],
      material: 'Heavyweight Piqué-Oxford Cotton',
      photo: 'photo-1586363104862-3a5e2ab60d99',
      variants: [
        { colorName: 'Multi',     photo: 'photo-1586363104862-3a5e2ab60d99' },
        { colorName: 'Everglade', photo: 'photo-1472099645785-5658abf4ff4e' },
        { colorName: 'Navy',      photo: 'photo-1589310243389-96a5483213a8' },
      ],
      attributes: { collar: 'Regular', sleeve: 'Short Sleeve', fabric: 'Oxford' },
      tagline: 'Athletic heritage rugger collar in sturdy cotton jersey built for movement and campus days.',
    }),
  ];

  window.FEATURED_PRODUCTS = FEATURED_PRODUCTS;
})();
