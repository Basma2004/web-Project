// controllers/BookController.js
const Book = require('../models/Book'); 

// 1. البحث عن الكتب (للجميع)
exports.getBooks = async (req, res) => { 
    try {
        const books = await Book.searchBooks(req.query.search);
        res.status(200).json({ message: 'Books retrieved successfully', books }); 
    } catch (error) { 
        res.status(500).json({ message: 'Failed to retrieve books' }); 
    }
};

// 2. التحقق من توفر كتاب
exports.checkAvailability = async (req, res) => { 
    try {
        const status = await Book.checkAvailability(req.params.bookID);
        res.status(200).json({ message: 'Book status retrieved', status }); 
    } catch (error) { 
        res.status(500).json({ message: 'Failed to check availability' }); 
    }
};