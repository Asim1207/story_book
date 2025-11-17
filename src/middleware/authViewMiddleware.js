const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protectView = async (req, res, next) => {
    let token;
    if (req.cookies.token) {
        try {
            // Verify token
            const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
            // Get user from the token
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            req.user = null;
        }
    } else {
        req.user = null;
    }
    next();
};

const requireAuth = (req, res, next) => {
    if (req.user) {
        next();
    } else {
        res.redirect('/login');
    }
};

module.exports = { protectView, requireAuth };
