const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const { v4: uuidv4 } = require('uuid');

// Helper function to calculate cart totals
const calculateCartTotals = (items) => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);
    const totalDiscount = items.reduce((sum, item) => sum + ((item.mrp - item.sellingPrice) * item.quantity), 0);

    return { totalItems, subtotal, totalDiscount };
};

// @desc    Add to cart
// @route   POST /api/cart/add
// @access  Public
exports.addToCart = async (req, res, next) => {
    try {
        const { variantId, quantity = 1 } = req.body;
        const userId = req.user?._id;
        const sessionId = req.body.sessionId || uuidv4();

        // Get variant details
        const variant = await ProductVariant.findById(variantId);
        if (!variant) {
            return res.status(404).json({
                success: false,
                message: 'Product variant not found'
            });
        }

        // Check stock
        if (variant.stockQuantity < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        // Get product details
        const product = await Product.findById(variant.productId);

        // Find or create cart
        let cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart) {
            cart = new Cart({
                userId,
                sessionId: userId ? undefined : sessionId,
                items: [],
                expiresAt: userId ? undefined : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days for guest
            });
        }

        // Check if item already in cart
        const existingItemIndex = cart.items.findIndex(
            item => item.variantId.toString() === variantId
        );

        if (existingItemIndex > -1) {
            // Update quantity
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            cart.items.push({
                productId: product._id,
                variantId: variant._id,
                sku: variant.sku,
                productName: product.name,
                colorName: variant.colorName,
                sizeName: variant.sizeName,
                quantity,
                mrp: variant.mrp || product.baseMrp,
                sellingPrice: variant.sellingPrice || product.baseSellingPrice,
                discount: variant.discount || product.baseDiscount,
                imageUrl: product.images[0]?.url
            });
        }

        // Calculate totals
        const totals = calculateCartTotals(cart.items);
        cart.totalItems = totals.totalItems;
        cart.subtotal = totals.subtotal;
        cart.totalDiscount = totals.totalDiscount;

        await cart.save();

        res.json({
            success: true,
            message: 'Item added to cart',
            data: cart,
            sessionId: userId ? undefined : sessionId
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
// @access  Public
exports.updateCartItem = async (req, res, next) => {
    try {
        const { variantId, quantity } = req.body;
        const userId = req.user?._id;
        const sessionId = req.body.sessionId;

        const cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        const itemIndex = cart.items.findIndex(
            item => item.variantId.toString() === variantId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Item not found in cart'
            });
        }

        // Check stock
        const variant = await ProductVariant.findById(variantId);
        if (variant.stockQuantity < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock'
            });
        }

        cart.items[itemIndex].quantity = quantity;

        // Calculate totals
        const totals = calculateCartTotals(cart.items);
        cart.totalItems = totals.totalItems;
        cart.subtotal = totals.subtotal;
        cart.totalDiscount = totals.totalDiscount;

        await cart.save();

        res.json({
            success: true,
            message: 'Cart updated',
            data: cart
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove from cart
// @route   DELETE /api/cart/remove/:variantId
// @access  Public
exports.removeFromCart = async (req, res, next) => {
    try {
        const { variantId } = req.params;
        const userId = req.user?._id;
        const sessionId = req.body.sessionId || req.query.sessionId;

        const cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        cart.items = cart.items.filter(
            item => item.variantId.toString() !== variantId
        );

        // Calculate totals
        const totals = calculateCartTotals(cart.items);
        cart.totalItems = totals.totalItems;
        cart.subtotal = totals.subtotal;
        cart.totalDiscount = totals.totalDiscount;

        await cart.save();

        res.json({
            success: true,
            message: 'Item removed from cart',
            data: cart
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get cart
// @route   GET /api/cart
// @access  Public
exports.getCart = async (req, res, next) => {
    try {
        const userId = req.user?._id;
        const sessionId = req.query.sessionId;

        const cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart) {
            return res.json({
                success: true,
                data: {
                    items: [],
                    totalItems: 0,
                    subtotal: 0,
                    totalDiscount: 0
                }
            });
        }

        res.json({
            success: true,
            data: cart
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Public
exports.clearCart = async (req, res, next) => {
    try {
        const userId = req.user?._id;
        const sessionId = req.body.sessionId || req.query.sessionId;

        const cart = await Cart.findOne(
            userId ? { userId } : { sessionId }
        );

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        cart.items = [];
        cart.totalItems = 0;
        cart.subtotal = 0;
        cart.totalDiscount = 0;

        await cart.save();

        res.json({
            success: true,
            message: 'Cart cleared'
        });
    } catch (error) {
        next(error);
    }
};
