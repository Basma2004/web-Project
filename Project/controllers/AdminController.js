// controllers/AdminController.js
const Admin = require('../models/Admin'); 
const Report = require('../models/Report'); 

// 1. إضافة كتاب
exports.addBook = async (req, res) => {
    try {
        const newBook = await Admin.addBookToDB(req.body);
        res.status(201).json({ message: 'Book added successfully', book: newBook });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// 2. تعديل كتاب
exports.editBook = async (req, res) => {
    try {
        const updatedBook = await Admin.editBookInDB(req.params.bookID, req.body);
        res.status(200).json({ message: 'Book updated successfully', book: updatedBook });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// 3. حذف كتاب
exports.deleteBook = async (req, res) => {
    try {
        await Admin.deleteBookFromDB(req.params.bookID);
        res.status(200).json({ message: 'Book deleted successfully' });
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

// 4. حذف مستخدم (إدارة المستخدمين)
exports.deleteUser = async (req, res) => {
    try {
        await Admin.deleteUserFromDB(req.params.userID);
        res.status(200).json({ message: 'User and associated records deleted successfully' });
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

// 5. توليد التقارير
exports.generateReports = async (req, res) => {
    try {
        const report = await Report.generateReport(req.query.type || 'Summary'); 
        res.status(200).json({ message: 'Report generated successfully', report });
    } catch (error) { 
        res.status(500).json({ message: 'Failed to generate report' }); 
    }
};

// 6. طباعة التقارير
exports.printReport = async (req, res) => {
    try {
        const printStatus = await Report.printReport(req.body.report);
        res.status(200).json({ message: 'Report print request sent.', status: printStatus });
    } catch (error) { 
        res.status(500).json({ message: 'Failed to send print request' }); 
    }
};