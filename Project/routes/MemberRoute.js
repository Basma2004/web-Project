// routes/MemberRoute.js
const express = require('express');
const router = express.Router();
const memberController = require('../controllers/MemberController');

// الغرامات
router.get('/:memberID/fines', memberController.viewFineRecord);
router.post('/:memberID/payfine', memberController.payFine); 

// الحجوزات
router.post('/reserve', memberController.reserveBook);
router.delete('/cancelreserve/:reservationID', memberController.cancelReservation);

module.exports = router;