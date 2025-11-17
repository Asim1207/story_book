const express = require('express');
const router = express.Router();
const {
    getRegisterPage,
    registerUser,
    getLoginPage,
    loginUser,
    logoutUser,
    getProfilePage
} = require('../controllers/authViewController');
const { protectView, requireAuth } = require('../middleware/authViewMiddleware');

// Apply the protectView middleware to all routes to make `user` available
router.use(protectView);

// Public routes
router.get('/register', getRegisterPage);
router.post('/register', registerUser);
router.get('/login', getLoginPage);
router.post('/login', loginUser);
router.get('/logout', logoutUser);

// Protected route
router.get('/profile', requireAuth, getProfilePage);

// Add a home route
router.get('/', (req, res) => {
    res.render('home', { user: req.user });
});

module.exports = router;
