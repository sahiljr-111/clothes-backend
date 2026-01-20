const Order = require('../models/Order');
const Cart = require('../models/Cart');
const ProductVariant = require('../models/ProductVariant');
const InventoryLog = require('../models/InventoryLog');

// Generate unique order number
const generateOrderNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `ORD-${year}-${random}`;
};

// @desc    Create order (COD)
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res, next) => {
    try {
        const { shippingAddress, customerNotes, sessionId } = req.body;
        const userId = req.user?._id;

        // Get cart
        const cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        // Check stock for all items
        for (const item of cart.items) {
            const variant = await ProductVariant.findById(item.variantId);
            if (!variant || variant.stockQuantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.productName}`
                });
            }
        }

        // Calculate delivery charges (can be based on pincode, weight, etc.)
        const deliveryCharges = 0; // Free delivery for now

        // Create order
        const order = await Order.create({
            orderNumber: generateOrderNumber(),
            userId,
            guestEmail: shippingAddress.email || req.body.guestEmail,
            guestMobile: shippingAddress.mobile,
            customerName: shippingAddress.fullName,
            items: cart.items.map(item => ({
                productId: item.productId,
                variantId: item.variantId,
                sku: item.sku,
                productName: item.productName,
                colorName: item.colorName,
                sizeName: item.sizeName,
                quantity: item.quantity,
                mrp: item.mrp,
                sellingPrice: item.sellingPrice,
                discount: item.discount,
                subtotal: item.sellingPrice * item.quantity,
                imageUrl: item.imageUrl
            })),
            itemsTotal: cart.subtotal,
            totalDiscount: cart.totalDiscount,
            deliveryCharges,
            totalAmount: cart.subtotal + deliveryCharges,
            paymentMethod: 'cod',
            shippingAddress,
            customerNotes,
            statusHistory: [{
                status: 'placed',
                timestamp: new Date(),
                note: 'Order placed successfully'
            }]
        });

        // Update inventory
        for (const item of cart.items) {
            const variant = await ProductVariant.findById(item.variantId);
            const quantityBefore = variant.stockQuantity;
            variant.stockQuantity -= item.quantity;
            await variant.save();

            // Log inventory change
            await InventoryLog.create({
                variantId: variant._id,
                sku: variant.sku,
                changeType: 'sale',
                quantityBefore,
                quantityChanged: -item.quantity,
                quantityAfter: variant.stockQuantity,
                orderId: order._id,
                reason: 'Order placed'
            });
        }

        // Clear cart
        cart.items = [];
        cart.totalItems = 0;
        cart.subtotal = 0;
        cart.totalDiscount = 0;
        await cart.save();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ userId: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public (with validation)
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check authorization (user can only see their own orders)
        if (req.user) {
            if (order.userId && order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to view this order'
                });
            }
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel order
// @route   POST /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
    try {
        const { cancellationReason } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check authorization
        if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Check if order can be cancelled
        if (['delivered', 'cancelled', 'returned'].includes(order.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel order with status: ${order.status}`
            });
        }

        // Update order status
        order.status = 'cancelled';
        order.cancellationReason = cancellationReason;
        order.cancelledAt = new Date();
        order.statusHistory.push({
            status: 'cancelled',
            timestamp: new Date(),
            note: cancellationReason,
            updatedBy: req.user._id
        });

        await order.save();

        // Restore inventory
        for (const item of order.items) {
            const variant = await ProductVariant.findById(item.variantId);
            if (variant) {
                const quantityBefore = variant.stockQuantity;
                variant.stockQuantity += item.quantity;
                await variant.save();

                await InventoryLog.create({
                    variantId: variant._id,
                    sku: variant.sku,
                    changeType: 'return',
                    quantityBefore,
                    quantityChanged: item.quantity,
                    quantityAfter: variant.stockQuantity,
                    orderId: order._id,
                    reason: 'Order cancelled',
                    performedBy: req.user._id
                });
            }
        }

        res.json({
            success: true,
            message: 'Order cancelled successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Return order
// @route   POST /api/orders/:id/return
// @access  Private
exports.returnOrder = async (req, res, next) => {
    try {
        const { returnReason } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check authorization
        if (order.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Check if order can be returned
        if (order.status !== 'delivered') {
            return res.status(400).json({
                success: false,
                message: 'Only delivered orders can be returned'
            });
        }

        // Update order status
        order.status = 'returned';
        order.returnReason = returnReason;
        order.returnedAt = new Date();
        order.refundStatus = 'pending';
        order.statusHistory.push({
            status: 'returned',
            timestamp: new Date(),
            note: returnReason,
            updatedBy: req.user._id
        });

        await order.save();

        res.json({
            success: true,
            message: 'Return request submitted successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status, note, trackingNumber, courierPartner } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        order.status = status;
        if (trackingNumber) order.trackingNumber = trackingNumber;
        if (courierPartner) order.courierPartner = courierPartner;

        if (status === 'delivered') {
            order.actualDeliveryDate = new Date();
            order.paymentStatus = 'paid';
            order.isCodConfirmed = true;
        }

        order.statusHistory.push({
            status,
            timestamp: new Date(),
            note,
            updatedBy: req.user._id
        });

        await order.save();

        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: order
        });
    } catch (error) {
        next(error);
    }
};
