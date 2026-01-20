const mongoose = require('mongoose');

const attributeValueSchema = new mongoose.Schema({
    attributeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Attribute',
        required: true
    },
    value: {
        type: String,
        required: [true, 'Attribute value is required'],
        trim: true
    },
    slug: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    hexCode: {
        type: String,
        trim: true
    },
    imageUrl: String,
    displayOrder: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
attributeValueSchema.index({ attributeId: 1 });
attributeValueSchema.index({ attributeId: 1, isActive: 1 });
attributeValueSchema.index({ slug: 1 });

module.exports = mongoose.model('AttributeValue', attributeValueSchema);
