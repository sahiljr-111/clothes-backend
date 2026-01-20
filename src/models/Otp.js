const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    identifier: {
        type: String,
        required: true,
        trim: true
    },
    identifierType: {
        type: String,
        enum: ['email', 'mobile'],
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        enum: ['registration', 'login', 'password_reset'],
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 } // TTL index - auto delete when expired
    },
    isUsed: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Compound index for faster lookups
otpSchema.index({ identifier: 1, identifierType: 1, isUsed: 1 });

module.exports = mongoose.model('Otp', otpSchema);
