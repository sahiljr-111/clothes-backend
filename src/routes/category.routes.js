const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    createCategory,
    updateCategory,
    deleteCategory,
    getAllCategories,
    getCategoryById
} = require('../controllers/category.controller');

router.post('/', auth, admin, createCategory);
router.put('/:id', auth, admin, updateCategory);
router.delete('/:id', auth, admin, deleteCategory);
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

module.exports = router;
