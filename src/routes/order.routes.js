const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    returnOrder,
    updateOrderStatus
} = require('../controllers/order.controller');

// Optional auth for order creation (guest checkout)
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

router.post('/', optionalAuth, createOrder);
router.get('/my-orders', auth, getMyOrders);
router.get('/:id', optionalAuth, getOrderById);
router.post('/:id/cancel', auth, cancelOrder);
router.post('/:id/return', auth, returnOrder);
router.put('/:id/status', auth, admin, updateOrderStatus);

module.exports = router;
