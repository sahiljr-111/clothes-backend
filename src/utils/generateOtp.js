const Otp = require('../models/Otp');

const generateOtp = async (identifier, identifierType, purpose) => {
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Calculate expiry time
    const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Save OTP to database
    await Otp.create({
        identifier,
        identifierType,
        otp,
        purpose,
        expiresAt
    });

    return otp;
};

const verifyOtp = async (identifier, identifierType, otp, purpose) => {
    const otpRecord = await Otp.findOne({
        identifier,
        identifierType,
        otp,
        purpose,
        isUsed: false,
        expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
        return false;
    }

    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();

    return true;
};

module.exports = { generateOtp, verifyOtp };
