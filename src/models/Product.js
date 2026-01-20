const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    shortDescription: {
        type: String,
        maxlength: 200
    },
    longDescription: String,
    brandId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand'
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    subcategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    },
    styleType: {
        type: String,
        enum: ['indian', 'western', 'fusion']
    },

    // Embedded attributes for quick filtering
    attributes: [{
        attributeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Attribute'
        },
        attributeName: String,
        valueId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'AttributeValue'
        },
        value: String
    }],

    // Specifications
    topStyle: String,
    bottomStyle: String,
    sleeveType: String,
    neckType: String,
    length: String,
    pattern: String,
    workType: String,
    fitType: String,

    // Base pricing
    baseMrp: {
        type: Number,
        required: true
    },
    baseSellingPrice: {
        type: Number,
        required: true
    },
    baseDiscount: {
        type: Number,
        default: 0
    },

    // Flags
    isCodAvailable: {
        type: Boolean,
        default: true
    },
    isReturnable: {
        type: Boolean,
        default: true
    },
    returnDays: {
        type: Number,
        default: 7
    },

    // Media
    images: [{
        url: String,
        altText: String,
        displayOrder: Number,
        isPrimary: Boolean
    }],

    // SEO
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive', 'draft', 'out_of_stock'],
        default: 'draft'
    },

    publishedAt: Date
}, {
    timestamps: true
});

// Indexes
productSchema.index({ slug: 1 });
productSchema.index({ brandId: 1 });
productSchema.index({ categoryId: 1 });
productSchema.index({ status: 1 });
productSchema.index({ styleType: 1 });
productSchema.index({ 'attributes.valueId': 1 });
productSchema.index({ name: 'text', shortDescription: 'text', longDescription: 'text' });

module.exports = mongoose.model('Product', productSchema);
