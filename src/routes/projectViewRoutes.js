const express = require('express');
const router = express.Router();
const { getDashboardPage, getProjectPage } = require('../controllers/projectViewController');
const { requireAuth } = require('../middleware/authViewMiddleware');

// All routes in this file are protected
router.use(requireAuth);

router.get('/dashboard', getDashboardPage);
router.get('/projects/:id', getProjectPage);

module.exports = router;
