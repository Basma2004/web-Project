// controllers/MemberController.js
const Member = require('../models/Member');

// 1. عرض سجل الغرامات (خاص بالعضو)
exports.viewFineRecord = async (req, res) => {
    try {
        // نفترض أن العضو يرى سجلاته فقط
        const fines = await Member.viewFineRecord(req.params.memberID); 
        res.status(200).json({ message: 'Fine records retrieved successfully', fines });
    } catch (error) { 
        res.status(500).json({ message: 'Failed to retrieve records' }); 
    }
};

// 2. دفع غرامة
exports.payFine = async (req, res) => {
    try {
        const payment = await Member.payFine(req.params.memberID, req.body.fineID);
        res.status(200).json({ message: 'Fine paid successfully', payment });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};

// 3. حجز كتاب
exports.reserveBook = async (req, res) => {
    try {
        const reservation = await Member.reserveBook(req.body.memberID, req.body.bookID);
        res.status(201).json({ message: 'Book reserved successfully', reservation });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};

// 4. إلغاء حجز
exports.cancelReservation = async (req, res) => {
    try {
        await Member.cancelReservation(req.body.memberID, req.params.reservationID);
        res.status(200).json({ message: 'Reservation cancelled successfully' });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};