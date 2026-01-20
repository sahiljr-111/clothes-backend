const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    sessionId: {
        type: String,
        trim: true
    },

    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        variantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'ProductVariant',
            required: true
        },
        sku: String,
        productName: String,
        colorName: String,
        sizeName: String,
        quantity: {
            type: Number,
            default: 1,
            min: 1
        },
        mrp: Number,
        sellingPrice: Number,
        discount: Number,
        imageUrl: String,
        addedAt: {
            type: Date,
            default: Date.now
        }
    }],

    // Cart summary
    totalItems: {
        type: Number,
        default: 0
    },
    subtotal: {
        type: Number,
        default: 0
    },
    totalDiscount: {
        type: Number,
        default: 0
    },

    expiresAt: {
        type: Date,
        index: { expires: 0 } // TTL index for guest carts
    }
}, {
    timestamps: true
});

// Indexes
cartSchema.index({ userId: 1 }, { unique: true, sparse: true });
cartSchema.index({ sessionId: 1 }, { unique: true, sparse: true });
cartSchema.index({ updatedAt: -1 });

module.exports = mongoose.model('Cart', cartSchema);
