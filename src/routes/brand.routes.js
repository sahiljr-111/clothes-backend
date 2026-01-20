const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    createBrand,
    updateBrand,
    deleteBrand,
    getAllBrands
} = require('../controllers/brand.controller');

router.post('/', auth, admin, createBrand);
router.put('/:id', auth, admin, updateBrand);
router.delete('/:id', auth, admin, deleteBrand);
router.get('/', getAllBrands);

module.exports = router;
