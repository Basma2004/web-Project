// routes/UserRoute.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');

// GET /api/user/profile
router.get('/profile', userController.viewProfile); 

// PUT /api/user/profile
router.put('/profile', userController.updateProfile); 

// POST /api/user/logout
router.post('/logout', userController.logout);

module.exports = router;