const Attribute = require('../models/Attribute');
const AttributeValue = require('../models/AttributeValue');

// @desc    Create attribute
// @route   POST /api/attributes
// @access  Private/Admin
exports.createAttribute = async (req, res, next) => {
    try {
        const attribute = await Attribute.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Attribute created successfully',
            data: attribute
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create attribute value
// @route   POST /api/attributes/:id/values
// @access  Private/Admin
exports.createAttributeValue = async (req, res, next) => {
    try {
        const attributeValue = await AttributeValue.create({
            ...req.body,
            attributeId: req.params.id
        });

        res.status(201).json({
            success: true,
            message: 'Attribute value created successfully',
            data: attributeValue
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all attributes with values
// @route   GET /api/attributes
// @access  Public
exports.getAllAttributes = async (req, res, next) => {
    try {
        const attributes = await Attribute.find().sort({ displayOrder: 1 });

        // Get values for each attribute
        const attributesWithValues = await Promise.all(
            attributes.map(async (attr) => {
                const values = await AttributeValue.find({
                    attributeId: attr._id,
                    isActive: true
                }).sort({ displayOrder: 1 });

                return {
                    ...attr.toObject(),
                    values
                };
            })
        );

        res.json({
            success: true,
            count: attributesWithValues.length,
            data: attributesWithValues
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get attribute by ID
// @route   GET /api/attributes/:id
// @access  Public
exports.getAttributeById = async (req, res, next) => {
    try {
        const attribute = await Attribute.findById(req.params.id);

        if (!attribute) {
            return res.status(404).json({
                success: false,
                message: 'Attribute not found'
            });
        }

        const values = await AttributeValue.find({
            attributeId: attribute._id,
            isActive: true
        }).sort({ displayOrder: 1 });

        res.json({
            success: true,
            data: {
                ...attribute.toObject(),
                values
            }
        });
    } catch (error) {
        next(error);
    }
};
