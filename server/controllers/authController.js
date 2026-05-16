const jwt = require('jsonwebtoken');
const passport = require('passport');
const apiResponse = require('../utils/apiResponse');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) return apiResponse(res, 400, 'User already exists');

        const user = await User.create({ name, email, password });
        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        return apiResponse(res, 201, 'User registered successfully', {
            _id: user._id,
            name: user.name,
            email: user.email
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.matchPassword(password))) {
            return apiResponse(res, 401, 'Invalid email or password');
        }

        const token = generateToken(user._id);
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        return apiResponse(res, 200, 'Logged in successfully', {
            _id: user._id,
            name: user.name,
            email: user.email
        });
    } catch (error) {
        next(error);
    }
};

const googleAuthCallback = (req, res) => {
    const token = generateToken(req.user._id);
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.redirect(`${process.env.FRONTEND_URL}/dashboard?token=${token}`);
};

const getMe = async (req, res) => {
    return apiResponse(res, 200, 'User profile fetched successfully', req.user);
};

const updateProfile = async (req, res, next) => {
    try {
        const { name, avatar } = req.body;
        const User = require('../models/User');
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, avatar },
            { new: true, runValidators: true }
        );
        return apiResponse(res, 200, 'Profile updated successfully', user);
    } catch (error) {
        next(error);
    }
};

const logout = (req, res) => {
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0)
    });
    return apiResponse(res, 200, 'Logged out successfully');
};

const searchUsers = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q) return apiResponse(res, 200, 'Search query empty', []);

        const users = await User.find({
            $or: [
                { email: { $regex: q, $options: 'i' } },
                { name: { $regex: q, $options: 'i' } }
            ],
            _id: { $ne: req.user._id }
        }).limit(5).select('name email avatar');

        return apiResponse(res, 200, 'Users found', users);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    googleAuthCallback,
    getMe,
    updateProfile,
    logout,
    searchUsers
};