const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Configuration
const OUTPUT_DIR = path.join(__dirname, 'seed_data');
const PRODUCT_COUNT = 80;

if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR);
}

// Helpers
// ObjectId is a 24-character hex string
const generateId = () => crypto.randomBytes(12).toString('hex');
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const timestamp = new Date().toISOString();

// --- 1. Brands ---
// Hardcoded IDs for consistency
const brands = [
    { _id: '65a100000000000000000001', name: 'Zara', slug: 'zara', logoUrl: 'https://cdn.worldvectorlogo.com/logos/zara.svg' },
    { _id: '65a100000000000000000002', name: 'H&M', slug: 'h-and-m', logoUrl: 'https://cdn.worldvectorlogo.com/logos/h-m.svg' },
    { _id: '65a100000000000000000003', name: 'Urbanic', slug: 'urbanic', logoUrl: 'https://cdn.worldvectorlogo.com/logos/urbanic.svg' },
    { _id: '65a100000000000000000004', name: 'Vero Moda', slug: 'vero-moda', logoUrl: 'https://cdn.worldvectorlogo.com/logos/vero-moda.svg' },
    { _id: '65a100000000000000000005', name: 'Mango', slug: 'mango', logoUrl: 'https://cdn.worldvectorlogo.com/logos/mango.svg' },
    { _id: '65a100000000000000000006', name: 'Forever 21', slug: 'forever-21', logoUrl: 'https://cdn.worldvectorlogo.com/logos/forever-21.svg' },
    { _id: '65a100000000000000000007', name: 'Biba', slug: 'biba', logoUrl: 'https://cdn.worldvectorlogo.com/logos/biba.svg' },
    { _id: '65a100000000000000000008', name: 'FabIndia', slug: 'fabindia', logoUrl: 'https://cdn.worldvectorlogo.com/logos/fabindia.svg' },
].map(b => ({ ...b, isActive: true, createdAt: timestamp, updatedAt: timestamp }));

// --- 2. Categories ---
const categoryList = [
    { name: 'Western Wear', slug: 'western-wear', children: ['Dresses', 'Tops', 'Jeans', 'Jackets', 'Skirts'] },
    { name: 'Ethnic Wear', slug: 'ethnic-wear', children: ['Kurtas', 'Sarees', 'Lehengas', 'Ethnic Sets'] },
    { name: 'Footwear', slug: 'footwear', children: ['Heels', 'Sneakers', 'Flats', 'Boots'] },
    { name: 'Accessories', slug: 'accessories', children: ['Bags', 'Jewelry', 'Scarves'] }
];

let categories = [];
let categoryMap = {}; // To easily find subcategories

categoryList.forEach((cat, index) => {
    const parentId = `65a20000000000000000000${index + 1}`;
    // Parent
    categories.push({
        _id: { "$oid": parentId }, // Using Extended JSON format for better compatibility with some import tools, but standard string ID is usually fine. Let's stick to string ID for simplicity unless user requested EJSON.
        // Actually, for Mongoose/Node script seeding, strings are best. For Compass import, strings are converted to ObjectIds if selected.
        // Let's use simple strings for _id to be safe and widespread compatible.
        _id: parentId,
        name: cat.name,
        slug: cat.slug,
        level: 0,
        path: `/${cat.slug}`,
        parentId: null,
        isActive: true,
        createdAt: timestamp, updatedAt: timestamp
    });

    // Children
    cat.children.forEach((childName, childIndex) => {
        const childId = `65a2${index}0000000000000000${childIndex}`;
        const childSlug = slugify(childName);
        const childCat = {
            _id: childId,
            name: childName,
            slug: childSlug,
            level: 1,
            path: `/${cat.slug}/${childSlug}`,
            parentId: parentId,
            isActive: true,
            createdAt: timestamp, updatedAt: timestamp
        };
        categories.push(childCat);

        // Add to map for product generation
        if (!categoryMap[cat.name]) categoryMap[cat.name] = [];
        categoryMap[cat.name].push(childCat);
    });
});

// --- 3. Attributes & Values ---
const colorAttrId = '65a300000000000000000001';
const sizeAttrId = '65a300000000000000000002';

const attributes = [
    { _id: colorAttrId, name: 'Color', slug: 'color', type: 'single', isFilterable: true, displayOrder: 1 },
    { _id: sizeAttrId, name: 'Size', slug: 'size', type: 'single', isFilterable: true, displayOrder: 2 },
].map(a => ({ ...a, createdAt: timestamp, updatedAt: timestamp }));

const colors = [
    { name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Red', hex: '#FF0000' },
    { name: 'Blue', hex: '#0000FF' }, { name: 'Green', hex: '#008000' }, { name: 'Yellow', hex: '#FFFF00' },
    { name: 'Pink', hex: '#FFC0CB' }, { name: 'Beige', hex: '#F5F5DC' }
];
const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

let attributeValues = [];
let colorValues = [];
let sizeValues = [];

colors.forEach((c, i) => {
    const id = `65a40000000000000000000${i}`;
    const val = {
        _id: id,
        attributeId: colorAttrId,
        value: c.name,
        meta: c.hex,
        isActive: true,
        displayOrder: i,
        createdAt: timestamp, updatedAt: timestamp
    };
    attributeValues.push(val);
    colorValues.push(val);
});

sizes.forEach((s, i) => {
    const id = `65a50000000000000000000${i}`;
    const val = {
        _id: id,
        attributeId: sizeAttrId,
        value: s,
        isActive: true,
        displayOrder: i,
        createdAt: timestamp, updatedAt: timestamp
    };
    attributeValues.push(val);
    sizeValues.push(val);
});

// --- 4. Products & Variants ---
const adjectives = ['Elegant', 'Casual', 'Floral', 'Striped', 'Oversized', 'Slim Fit', 'Summer', 'Winter', 'Party', 'Office'];
const materials = ['Cotton', 'Silk', 'Denim', 'Polyester', 'Linen', 'Velvet'];

let products = [];
let productVariants = [];

for (let i = 0; i < PRODUCT_COUNT; i++) {
    const brand = randomItem(brands);

    // Determine category and type
    const mainCatKey = randomItem(Object.keys(categoryMap));
    const subCat = randomItem(categoryMap[mainCatKey]);

    const adj = randomItem(adjectives);
    const material = randomItem(materials);
    const productName = `${adj} ${material} ${subCat.name}`;
    const productSlug = slugify(`${productName}-${i}`); // Unique slug
    const pid = generateId();

    const baseMrp = randomInt(1500, 8000);
    const discountPct = randomInt(10, 60);
    const baseSellingPrice = Math.floor(baseMrp * ((100 - discountPct) / 100));

    // Images 
    // Using widely available placeholders that work
    const i1 = randomInt(1, 1000);
    const i2 = randomInt(1, 1000);

    // Product
    products.push({
        _id: pid,
        name: productName,
        slug: productSlug,
        shortDescription: `Beautiful ${productName.toLowerCase()} perfect for any occasion.`,
        longDescription: `Elevate your wardrobe with this stunning ${productName}. Crafted from premium ${material.toLowerCase()}, it offers both style and comfort. Featuring a ${adj.toLowerCase()} design, this piece is a must-have for the fashion-forward woman.`,
        brandId: brand._id,
        categoryId: subCat.parentId, // Parent ID
        subcategoryId: subCat._id,   // Subcat ID
        styleType: mainCatKey === 'Ethnic Wear' ? 'indian' : 'western',
        baseMrp,
        baseSellingPrice,
        baseDiscount: discountPct,
        isCodAvailable: true,
        isReturnable: true,
        returnDays: 7,
        images: [
            { url: `https://picsum.photos/seed/${i1}/800/1000`, altText: productName, isPrimary: true, displayOrder: 1 },
            { url: `https://picsum.photos/seed/${i2}/800/1000`, altText: `${productName} Back`, isPrimary: false, displayOrder: 2 }
        ],
        status: 'active',
        attributes: [
            // Embedded attributes for quick access
            { attributeId: colorAttrId, attributeName: 'Color', valueId: colorValues[0]._id, value: 'Multicolor' }
        ],
        createdAt: timestamp, updatedAt: timestamp
    });

    // Generate 3-5 variants per product (different sizes, 1-2 colors)
    const selectedColors = [randomItem(colorValues), randomItem(colorValues)].slice(0, randomInt(1, 2));
    const selectedSizes = sizeValues.slice(0, randomInt(3, 5));

    selectedColors.forEach(color => {
        selectedSizes.forEach(size => {
            const vid = generateId();
            productVariants.push({
                _id: vid,
                productId: pid,
                sku: `${productSlug}-${color.value}-${size.value}`.toUpperCase(),
                colorId: color._id,
                colorName: color.value,
                colorHex: color.meta,
                sizeId: size._id,
                sizeName: size.value,
                mrp: baseMrp,
                sellingPrice: baseSellingPrice, // Could vary, but keeping simple
                stockQuantity: randomInt(0, 50),
                isActive: true,
                createdAt: timestamp, updatedAt: timestamp
            });
        });
    });
}

// Write Files
const writeJson = (filename, data) => {
    // Custom replacer to ensure we just write normal JSON strings
    fs.writeFileSync(path.join(OUTPUT_DIR, filename), JSON.stringify(data, null, 2));
};

writeJson('brands.json', brands);
writeJson('categories.json', categories);
writeJson('attributes.json', attributes);
writeJson('attribute_values.json', attributeValues);
writeJson('products.json', products);
writeJson('product_variants.json', productVariants);

console.log(`✅ Generated ${products.length} products and ${productVariants.length} variants in ${OUTPUT_DIR}`);
