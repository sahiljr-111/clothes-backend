const Address = require('../models/Address');

// @desc    Add address
// @route   POST /api/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
    try {
        const address = await Address.create({
            ...req.body,
            userId: req.user._id
        });

        // If this is the first address or isDefault is true, set as default
        if (req.body.isDefault) {
            await Address.updateMany(
                { userId: req.user._id, _id: { $ne: address._id } },
                { isDefault: false }
            );
        }

        res.status(201).json({
            success: true,
            message: 'Address added successfully',
            data: address
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update address
// @route   PUT /api/addresses/:id
// @access  Private
exports.updateAddress = async (req, res, next) => {
    try {
        let address = await Address.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        address = await Address.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        // If setting as default, unset other defaults
        if (req.body.isDefault) {
            await Address.updateMany(
                { userId: req.user._id, _id: { $ne: address._id } },
                { isDefault: false }
            );
        }

        res.json({
            success: true,
            message: 'Address updated successfully',
            data: address
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete address
// @route   DELETE /api/addresses/:id
// @access  Private
exports.deleteAddress = async (req, res, next) => {
    try {
        const address = await Address.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        res.json({
            success: true,
            message: 'Address deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user addresses
// @route   GET /api/addresses
// @access  Private
exports.getMyAddresses = async (req, res, next) => {
    try {
        const addresses = await Address.find({ userId: req.user._id })
            .sort({ isDefault: -1, createdAt: -1 });

        res.json({
            success: true,
            count: addresses.length,
            data: addresses
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Set default address
// @route   PUT /api/addresses/:id/set-default
// @access  Private
exports.setDefaultAddress = async (req, res, next) => {
    try {
        const address = await Address.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: 'Address not found'
            });
        }

        // Unset all defaults
        await Address.updateMany(
            { userId: req.user._id },
            { isDefault: false }
        );

        // Set this as default
        address.isDefault = true;
        await address.save();

        res.json({
            success: true,
            message: 'Default address updated',
            data: address
        });
    } catch (error) {
        next(error);
    }
};
