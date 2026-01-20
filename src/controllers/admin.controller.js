const Order = require('../models/Order');
const ProductVariant = require('../models/ProductVariant');
const InventoryLog = require('../models/InventoryLog');
const User = require('../models/User');

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const filter = {};
        if (status) filter.status = status;

        const skip = (page - 1) * limit;

        const orders = await Order.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await Order.countDocuments(filter);

        res.json({
            success: true,
            count: orders.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            data: orders
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update inventory (Admin)
// @route   PUT /api/admin/inventory
// @access  Private/Admin
exports.updateInventory = async (req, res, next) => {
    try {
        const { variantId, quantity, reason } = req.body;

        const variant = await ProductVariant.findById(variantId);

        if (!variant) {
            return res.status(404).json({
                success: false,
                message: 'Variant not found'
            });
        }

        const quantityBefore = variant.stockQuantity;
        variant.stockQuantity = quantity;
        await variant.save();

        // Log inventory change
        await InventoryLog.create({
            variantId: variant._id,
            sku: variant.sku,
            changeType: 'adjustment',
            quantityBefore,
            quantityChanged: quantity - quantityBefore,
            quantityAfter: quantity,
            reason,
            performedBy: req.user._id
        });

        res.json({
            success: true,
            message: 'Inventory updated successfully',
            data: variant
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get inventory logs (Admin)
// @route   GET /api/admin/inventory-logs
// @access  Private/Admin
exports.getInventoryLogs = async (req, res, next) => {
    try {
        const { variantId, page = 1, limit = 50 } = req.query;

        const filter = {};
        if (variantId) filter.variantId = variantId;

        const skip = (page - 1) * limit;

        const logs = await InventoryLog.find(filter)
            .populate('variantId', 'sku productId')
            .populate('performedBy', 'email firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await InventoryLog.countDocuments(filter);

        res.json({
            success: true,
            count: logs.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            data: logs
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get dashboard statistics (Admin)
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
    try {
        // Total orders
        const totalOrders = await Order.countDocuments();

        // Orders by status
        const ordersByStatus = await Order.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Total revenue (delivered orders)
        const revenueData = await Order.aggregate([
            {
                $match: { status: 'delivered' }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        // Total users
        const totalUsers = await User.countDocuments({ role: 'customer' });

        // Low stock products
        const lowStockProducts = await ProductVariant.find({
            $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] },
            isActive: true
        }).populate('productId', 'name');

        // Recent orders
        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select('orderNumber customerName totalAmount status createdAt');

        res.json({
            success: true,
            data: {
                totalOrders,
                ordersByStatus,
                revenue: revenueData[0] || { totalRevenue: 0, totalOrders: 0 },
                totalUsers,
                lowStockCount: lowStockProducts.length,
                lowStockProducts,
                recentOrders
            }
        });
    } catch (error) {
        next(error);
    }
};
