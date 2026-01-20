const express = require('express');
const router = express.Router();
const {
    addToCart,
    updateCartItem,
    removeFromCart,
    getCart,
    clearCart
} = require('../controllers/cart.controller');

// Optional auth middleware - works for both guest and logged-in users
const optionalAuth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (token) {
        const jwt = require('jsonwebtoken');
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const User = require('../models/User');
            User.findById(decoded.userId).then(user => {
                if (user) req.user = user;
                next();
            }).catch(() => next());
        } catch (error) {
            next();
        }
    } else {
        next();
    }
};

router.post('/add', optionalAuth, addToCart);
router.put('/update', optionalAuth, updateCartItem);
router.delete('/remove/:variantId', optionalAuth, removeFromCart);
router.get('/', optionalAuth, getCart);
router.delete('/clear', optionalAuth, clearCart);

module.exports = router;
