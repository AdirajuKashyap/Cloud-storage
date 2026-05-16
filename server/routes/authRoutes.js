const express = require('express');
const passport = require('passport');
const {
    googleAuthCallback,
    getMe,
    logout,
    updateProfile,
    register,
    login,
    searchUsers
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.post('/register', register);
router.post('/login', login);
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/login', session: false }), googleAuthCallback);
router.get('/me', protect, getMe);
router.get('/search', protect, searchUsers);
router.patch('/update-profile', protect, updateProfile);
router.post('/logout', logout);

module.exports = router;