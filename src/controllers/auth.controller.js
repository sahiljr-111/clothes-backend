const User = require('../models/User');
const { generateOtp, verifyOtp } = require('../utils/generateOtp');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { email, mobile, password, firstName, lastName } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, ...(mobile ? [{ mobile }] : [])]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email or mobile'
            });
        }

        // Create user (not verified yet)
        const user = await User.create({
            email,
            mobile,
            password,
            firstName,
            lastName
        });

        // Generate OTP
        const otp = await generateOtp(email, 'email', 'registration');

        // Send OTP via email
        await sendEmail(
            email,
            'Verify Your Email - OTP',
            `Your OTP for registration is: ${otp}. Valid for 10 minutes.`
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully. Please verify your email with OTP.',
            data: {
                userId: user._id,
                email: user.email
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res, next) => {
    try {
        const { identifier, identifierType, otp, purpose } = req.body;

        // Verify OTP
        const isValid = await verifyOtp(identifier, identifierType, otp, purpose);

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Update user verification status
        const updateField = identifierType === 'email' ? 'isEmailVerified' : 'isMobileVerified';
        const findField = identifierType === 'email' ? 'email' : 'mobile';

        const user = await User.findOneAndUpdate(
            { [findField]: identifier },
            { [updateField]: true },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate JWT token
        const token = generateToken(user._id, user.role);

        res.json({
            success: true,
            message: 'OTP verified successfully',
            data: {
                user,
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { identifier, password } = req.body; // identifier can be email or mobile

        // Find user by email or mobile
        const user = await User.findOne({
            $or: [{ email: identifier }, { mobile: identifier }]
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (user.status !== 'active') {
            return res.status(401).json({
                success: false,
                message: 'Account is inactive or blocked'
            });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Generate token
        const token = generateToken(user._id, user.role);

        // Remove password from response
        user.password = undefined;

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user,
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
// @access  Public
exports.resendOtp = async (req, res, next) => {
    try {
        const { identifier, identifierType, purpose } = req.body;

        // Generate new OTP
        const otp = await generateOtp(identifier, identifierType, purpose);

        // Send OTP
        if (identifierType === 'email') {
            await sendEmail(
                identifier,
                'Your OTP Code',
                `Your OTP is: ${otp}. Valid for 10 minutes.`
            );
        } else {
            // SMS sending logic here (mock for now)
            console.log(`SMS OTP to ${identifier}: ${otp}`);
        }

        res.json({
            success: true,
            message: 'OTP sent successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        // Check if user exists
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found with this email'
            });
        }

        // Generate OTP
        const otp = await generateOtp(email, 'email', 'password_reset');

        // Send OTP
        await sendEmail(
            email,
            'Password Reset OTP',
            `Your OTP for password reset is: ${otp}. Valid for 10 minutes.`
        );

        res.json({
            success: true,
            message: 'Password reset OTP sent to your email'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
    try {
        const { email, otp, newPassword } = req.body;

        // Verify OTP
        const isValid = await verifyOtp(email, 'email', otp, 'password_reset');

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Update password
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.password = newPassword;
        await user.save();

        res.json({
            success: true,
            message: 'Password reset successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
    try {
        res.json({
            success: true,
            data: req.user
        });
    } catch (error) {
        next(error);
    }
};
