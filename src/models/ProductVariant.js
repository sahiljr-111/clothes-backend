const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    sku: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    // Color
    colorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AttributeValue'
    },
    colorName: String,
    colorHex: String,

    // Size
    sizeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AttributeValue'
    },
    sizeName: String,

    // Pricing (can override product base price)
    mrp: Number,
    sellingPrice: Number,
    discount: Number,

    // Inventory
    stockQuantity: {
        type: Number,
        default: 0,
        min: 0
    },
    lowStockThreshold: {
        type: Number,
        default: 5
    },

    // Variant-specific images
    images: [{
        url: String,
        altText: String,
        displayOrder: Number
    }],

    // Weight for shipping
    weight: Number,

    // Status
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
productVariantSchema.index({ sku: 1 });
productVariantSchema.index({ productId: 1 });
productVariantSchema.index({ productId: 1, colorId: 1, sizeId: 1 }, { unique: true });
productVariantSchema.index({ stockQuantity: 1 });
productVariantSchema.index({ isActive: 1 });

module.exports = mongoose.model('ProductVariant', productVariantSchema);
