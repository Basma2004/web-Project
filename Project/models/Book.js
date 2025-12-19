// models/Book.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise

// 1. البحث عن الكتب (searchBooks)
exports.searchBooks = async (searchTerm = '') => {
    try {
        const pool = await poolPromise;
        const request = pool.request();

        let query = 'SELECT bookID, title, author, publisher, category, status FROM Books';
        
        if (searchTerm) {
            query += ' WHERE title LIKE @searchTerm OR author LIKE @searchTerm OR category LIKE @searchTerm';
            request.input('searchTerm', sql.NVarChar, `%${searchTerm}%`);
        }

        const result = await request.query(query);
        return result.recordset;

    } catch (error) {
        throw new Error('Failed to retrieve book list: ' + error.message);
    }
};

// 2. التحقق من التوفر (checkAvailability)
exports.checkAvailability = async (bookID) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();
        request.input('bookID', sql.Int, bookID);

        const result = await request.query(`
            SELECT status 
            FROM Books 
            WHERE bookID = @bookID
        `);

        const book = result.recordset[0];
        if (!book) {
            return { exists: false, status: null, isAvailable: false };
        }

        return { 
            exists: true, 
            status: book.status,
            isAvailable: book.status === 'Available' 
        };

    } catch (error) {
        throw new Error('Database operation failed during availability check: ' + error.message);
    }
};

// 3. تحديث الحالة (updateStatus) - مع دعم transaction اختياري
exports.updateStatus = async (bookID, newStatus, transaction = null) => {
    try {
        let request;

        if (transaction) {
            // لو فيه transaction جاية من بره (مثل في عملية الإعارة أو الإرجاع)
            request = new sql.Request(transaction);
        } else {
            // لو مفيش، نستخدم pool عادي
            const pool = await poolPromise;
            request = pool.request();
        }

        request.input('bookID', sql.Int, bookID);
        request.input('newStatus', sql.NVarChar, newStatus);

        const result = await request.query(`
            UPDATE Books 
            SET status = @newStatus 
            OUTPUT INSERTED.* 
            WHERE bookID = @bookID
        `);

        if (result.rowsAffected[0] === 0) {
            throw new Error('Book not found or status update failed.');
        }

        return result.recordset[0];

    } catch (error) {
        throw new Error('Failed to update book status: ' + error.message);
    }
};