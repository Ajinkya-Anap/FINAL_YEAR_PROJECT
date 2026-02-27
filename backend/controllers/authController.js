const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, username, email, dob, mobileNo, gender, password, role } = req.body;

    // Check if user exists
    const userExists = await User.findOne({
        $or: [{ email }, { username }]
    });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Generate OTP (in real prod, send this via email/sms)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiry 10 mins from now
    const otpExpires = new Date(Date.now() + 10 * 60000);

    // Create user
    const user = await User.create({
        name,
        username,
        email,
        dob,
        mobileNo,
        gender,
        password,
        role: role || 'Voter',
        otp,
        otpExpires,
        isVerified: false
    });

    if (user) {
        // Send pseudo OTP response for frontend testing
        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            message: 'User registered. Please verify OTP.',
            development_otp: otp // REMOVE THIS IN PRODUCTION
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: 'User not found' });
    }

    // Check OTP and Expiry
    if (user.otp === otp && new Date(user.otpExpires) > new Date()) {
        user.isVerified = true;
        user.otp = undefined; // Clear OTP
        user.otpExpires = undefined;
        await user.save();

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid or expired OTP' });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isVerified) {
        return res.status(401).json({ message: 'Please verify your account first. Use forgot password to get a new OTP.' });
    }

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// @desc    Get user profile/check auth
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

module.exports = {
    registerUser,
    verifyOTP,
    loginUser,
    getUserProfile,
};
