// routes/AdminRoute.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/AdminController');

// إدارة الكتب
router.post('/books', adminController.addBook);
router.put('/books/:bookID', adminController.editBook);
router.delete('/books/:bookID', adminController.deleteBook);

// إدارة المستخدمين
router.delete('/users/:userID', adminController.deleteUser);

// التقارير
router.get('/reports', adminController.generateReports);
router.post('/reports/print', adminController.printReport); 

module.exports = router;