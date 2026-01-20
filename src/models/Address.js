const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    guestEmail: {
        type: String,
        trim: true
    },
    guestMobile: {
        type: String,
        trim: true
    },
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true
    },
    mobile: {
        type: String,
        required: [true, 'Mobile number is required'],
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit mobile number']
    },
    alternativeMobile: {
        type: String,
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit mobile number']
    },
    addressLine1: {
        type: String,
        required: [true, 'Address line 1 is required']
    },
    addressLine2: String,
    landmark: String,
    city: {
        type: String,
        required: [true, 'City is required']
    },
    state: {
        type: String,
        required: [true, 'State is required']
    },
    pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit pincode']
    },
    country: {
        type: String,
        default: 'India'
    },
    addressType: {
        type: String,
        enum: ['home', 'work', 'other'],
        default: 'home'
    },
    isDefault: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes
addressSchema.index({ userId: 1 });
addressSchema.index({ guestEmail: 1 });
addressSchema.index({ userId: 1, isDefault: 1 });

module.exports = mongoose.model('Address', addressSchema);
