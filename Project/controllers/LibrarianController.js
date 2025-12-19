// controllers/LibrarianController.js
const Librarian = require('../models/Librarian');

// 1. إعارة كتاب
exports.issueBook = async (req, res) => {
    try {
        const record = await Librarian.issueBook(req.body.bookID, req.body.memberID);
        res.status(201).json({ message: 'Book issued successfully', record });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};

// 2. إرجاع كتاب
exports.returnBook = async (req, res) => {
    try {
        const result = await Librarian.returnBook(req.body.bookID, req.body.memberID);
        const message = result.fine ? 'Book returned, fine incurred.' : 'Book returned successfully.';
        res.status(200).json({ message, fineDetails: result.fine });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};

// 3. تتبع الغرامات غير المدفوعة لعضو
exports.trackFine = async (req, res) => {
    try {
        const fines = await Librarian.trackFine(req.params.memberID);
        res.status(200).json({ message: 'Outstanding fines retrieved successfully', fines });
    } catch (error) { 
        res.status(500).json({ message: 'Failed to track fines' }); 
    }
};

// 4. إرسال تذكير
exports.sendReminder = async (req, res) => {
    // يمكن هنا إضافة منطق إرسال إيميل
    res.status(200).json({ message: `Reminder sent to member ID: ${req.params.memberID}` });
};