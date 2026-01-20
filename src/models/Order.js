const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },

    // Customer info
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    guestEmail: String,
    guestMobile: String,
    customerName: String,

    // Order items (embedded)
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        },
        variantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'ProductVariant'
        },
        sku: String,
        productName: String,
        colorName: String,
        sizeName: String,
        quantity: Number,
        mrp: Number,
        sellingPrice: Number,
        discount: Number,
        subtotal: Number,
        imageUrl: String
    }],

    // Pricing
    itemsTotal: {
        type: Number,
        required: true
    },
    totalDiscount: {
        type: Number,
        default: 0
    },
    deliveryCharges: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },

    // Payment
    paymentMethod: {
        type: String,
        enum: ['cod'],
        default: 'cod'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    isCodConfirmed: {
        type: Boolean,
        default: false
    },

    // Delivery address (snapshot)
    shippingAddress: {
        fullName: String,
        mobile: String,
        alternativeMobile: String,
        addressLine1: String,
        addressLine2: String,
        landmark: String,
        city: String,
        state: String,
        pincode: String,
        country: String
    },

    // Order status
    status: {
        type: String,
        enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
        default: 'placed'
    },
    statusHistory: [{
        status: String,
        timestamp: {
            type: Date,
            default: Date.now
        },
        note: String,
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }],

    // Tracking
    trackingNumber: String,
    courierPartner: String,
    estimatedDeliveryDate: Date,
    actualDeliveryDate: Date,

    // Cancellation/Return
    cancellationReason: String,
    cancelledAt: Date,
    returnReason: String,
    returnedAt: Date,
    refundAmount: Number,
    refundStatus: {
        type: String,
        enum: ['pending', 'processed', 'completed']
    },

    // Notes
    customerNotes: String,
    adminNotes: String
}, {
    timestamps: true
});

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ userId: 1 });
orderSchema.index({ guestEmail: 1 });
orderSchema.index({ guestMobile: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'shippingAddress.pincode': 1 });

module.exports = mongoose.model('Order', orderSchema);
