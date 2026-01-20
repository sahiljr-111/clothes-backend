const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
    addAddress,
    updateAddress,
    deleteAddress,
    getMyAddresses,
    setDefaultAddress
} = require('../controllers/address.controller');

router.post('/', auth, addAddress);
router.put('/:id', auth, updateAddress);
router.delete('/:id', auth, deleteAddress);
router.get('/', auth, getMyAddresses);
router.put('/:id/set-default', auth, setDefaultAddress);

module.exports = router;
