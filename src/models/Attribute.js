const mongoose = require('mongoose');

const attributeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Attribute name is required'],
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['single', 'multiple'],
        default: 'single'
    },
    displayOrder: {
        type: Number,
        default: 0
    },
    isFilterable: {
        type: Boolean,
        default: true
    },
    isRequired: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Indexes
attributeSchema.index({ slug: 1 });
attributeSchema.index({ isFilterable: 1 });

module.exports = mongoose.model('Attribute', attributeSchema);
