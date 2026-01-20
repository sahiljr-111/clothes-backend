const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    searchProducts
} = require('../controllers/product.controller');

router.post('/', auth, admin, createProduct);
router.put('/:id', auth, admin, updateProduct);
router.delete('/:id', auth, admin, deleteProduct);
router.get('/search', searchProducts);
router.get('/', getAllProducts);
router.get('/:id', getProductById);

module.exports = router;
