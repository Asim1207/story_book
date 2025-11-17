const { User } = require('../models');
const jwt = require('jsonwebtoken');

// Desc:    Render the registration page
const getRegisterPage = (req, res) => {
    res.render('register', { user: req.user });
};

// Desc:    Handle user registration from form
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const user = await User.create({ name, email, password });
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
        res.redirect('/dashboard');
    } catch (error) {
        res.render('register', { error: 'Could not create account. User may already exist.', user: null });
    }
};

// Desc:    Render the login page
const getLoginPage = (req, res) => {
    res.render('login', { user: req.user });
};

// Desc:    Handle user login from form
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ where: { email } });
        if (user && (await user.matchPassword(password))) {
            const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
            res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
            res.redirect('/dashboard');
        } else {
            res.render('login', { error: 'Invalid email or password.', user: null });
        }
    } catch (error) {
        res.render('login', { error: 'An error occurred.', user: null });
    }
};

// Desc:    Handle user logout
const logoutUser = (req, res) => {
    res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
    res.redirect('/');
};

// Desc:    Render the profile page
const getProfilePage = (req, res) => {
    if (!req.user) {
        return res.redirect('/login');
    }
    res.render('profile', { user: req.user });
};


module.exports = { getRegisterPage, registerUser, getLoginPage, loginUser, logoutUser, getProfilePage };
