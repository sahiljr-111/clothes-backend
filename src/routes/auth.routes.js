const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validator');
const auth = require('../middleware/auth');
const {
    register,
    verifyOtp,
    login,
    resendOtp,
    forgotPassword,
    resetPassword,
    getProfile
} = require('../controllers/auth.controller');

// Validation rules
const registerValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('firstName').notEmpty().withMessage('First name is required')
];

const loginValidation = [
    body('identifier').notEmpty().withMessage('Email or mobile is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const otpValidation = [
    body('identifier').notEmpty().withMessage('Identifier is required'),
    body('identifierType').isIn(['email', 'mobile']).withMessage('Invalid identifier type'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    body('purpose').isIn(['registration', 'login', 'password_reset']).withMessage('Invalid purpose')
];

// Routes
router.post('/register', registerValidation, validate, register);
router.post('/verify-otp', otpValidation, validate, verifyOtp);
router.post('/login', loginValidation, validate, login);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/profile', auth, getProfile);

module.exports = router;
