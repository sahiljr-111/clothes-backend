const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    getAllOrders,
    updateInventory,
    getInventoryLogs,
    getDashboardStats
} = require('../controllers/admin.controller');

router.get('/orders', auth, admin, getAllOrders);
router.put('/inventory', auth, admin, updateInventory);
router.get('/inventory-logs', auth, admin, getInventoryLogs);
router.get('/dashboard', auth, admin, getDashboardStats);

module.exports = router;
