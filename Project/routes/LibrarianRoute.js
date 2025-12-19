// routes/LibrarianRoute.js
const express = require('express');
const router = express.Router();
const librarianController = require('../controllers/LibrarianController');

// العمليات الأساسية
router.post('/issue', librarianController.issueBook);
router.post('/return', librarianController.returnBook); 

// الغرامات والتذكيرات
router.get('/fines/:memberID', librarianController.trackFine);
router.post('/reminders/:memberID', librarianController.sendReminder);

module.exports = router;