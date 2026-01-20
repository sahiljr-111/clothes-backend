const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    createAttribute,
    createAttributeValue,
    getAllAttributes,
    getAttributeById
} = require('../controllers/attribute.controller');

router.post('/', auth, admin, createAttribute);
router.post('/:id/values', auth, admin, createAttributeValue);
router.get('/', getAllAttributes);
router.get('/:id', getAttributeById);

module.exports = router;
