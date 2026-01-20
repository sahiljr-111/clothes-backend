const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
    variantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProductVariant',
        required: true
    },
    sku: {
        type: String,
        required: true
    },
    changeType: {
        type: String,
        enum: ['restock', 'sale', 'return', 'adjustment', 'damage'],
        required: true
    },
    quantityBefore: {
        type: Number,
        required: true
    },
    quantityChanged: {
        type: Number,
        required: true
    },
    quantityAfter: {
        type: Number,
        required: true
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    reason: String,
    performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes
inventoryLogSchema.index({ variantId: 1 });
inventoryLogSchema.index({ sku: 1 });
inventoryLogSchema.index({ orderId: 1 });
inventoryLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
