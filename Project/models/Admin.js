// models/Admin.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB

// ----------------------------------------------------
// 1. إضافة كتاب جديد (addBookToDB)
// ----------------------------------------------------
exports.addBookToDB = async (bookData) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();

        request.input('title', sql.NVarChar, bookData.title);
        request.input('author', sql.NVarChar, bookData.author);
        request.input('publisher', sql.NVarChar, bookData.publisher);
        request.input('category', sql.NVarChar, bookData.category);

        const result = await request.query(
            `INSERT INTO Books (title, author, publisher, category, status) 
             OUTPUT INSERTED.* 
             VALUES (@title, @author, @publisher, @category, 'Available')`
        );

        return result.recordset[0];
    } catch (error) {
        throw new Error('Failed to add book: ' + error.message);
    }
};

// ----------------------------------------------------
// 2. تعديل كتاب موجود (editBookInDB)
// ----------------------------------------------------
exports.editBookInDB = async (bookID, bookData) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();

        request.input('bookID', sql.Int, bookID);

        let queryParts = [];

        if (bookData.title) { queryParts.push('title = @title'); request.input('title', sql.NVarChar, bookData.title); }
        if (bookData.author) { queryParts.push('author = @author'); request.input('author', sql.NVarChar, bookData.author); }
        if (bookData.publisher) { queryParts.push('publisher = @publisher'); request.input('publisher', sql.NVarChar, bookData.publisher); }
        if (bookData.category) { queryParts.push('category = @category'); request.input('category', sql.NVarChar, bookData.category); }
        if (bookData.status) { queryParts.push('status = @status'); request.input('status', sql.NVarChar, bookData.status); }

        if (queryParts.length === 0) {
            throw new Error('No valid fields provided for update.');
        }

        const updateQuery = `UPDATE Books SET ${queryParts.join(', ')} 
                             OUTPUT INSERTED.* 
                             WHERE bookID = @bookID`;

        const result = await request.query(updateQuery);

        if (result.rowsAffected[0] === 0) {
            throw new Error('Book not found or nothing changed.');
        }

        return result.recordset[0];

    } catch (error) {
        throw new Error(error.message || 'Failed to edit book details');
    }
};

// ----------------------------------------------------
// 3. حذف كتاب (deleteBookFromDB)
// ----------------------------------------------------
exports.deleteBookFromDB = async (bookID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const request = new sql.Request(transaction);
        request.input('bookID', sql.Int, bookID);

        // حذف السجلات المرتبطة أولاً
        await request.query(`DELETE FROM Reservations WHERE bookID = @bookID`);

        // حذف الكتاب
        const result = await request.query(`DELETE FROM Books WHERE bookID = @bookID`);

        if (result.rowsAffected[0] === 0) {
            throw new Error('Book not found.');
        }

        await transaction.commit();
        return true;

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to delete book');
    }
};

// ----------------------------------------------------
// 4. حذف مستخدم (deleteUserFromDB)
// ----------------------------------------------------
exports.deleteUserFromDB = async (userID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const request = new sql.Request(transaction);
        request.input('userID', sql.Int, userID);

        // جلب الدور
        const roleResult = await request.query(`SELECT role FROM Users WHERE userID = @userID`);
        const role = roleResult.recordset[0]?.role;

        if (!role) {
            throw new Error('User not found.');
        }

        // إذا كان Member، نحذف البيانات المرتبطة
        if (role === 'Member') {
            const memberResult = await request.query(`SELECT memberID FROM Members WHERE userID = @userID`);
            const memberID = memberResult.recordset[0]?.memberID;

            if (memberID) {
                request.input('memberID', sql.Int, memberID);

                await request.query(`DELETE FROM Fines WHERE memberID = @memberID`);
                await request.query(`DELETE FROM Reservations WHERE memberID = @memberID`);
                await request.query(`DELETE FROM Members WHERE userID = @userID`);
            }
        }
        // (يمكن إضافة Librarian أو Admin لاحقًا)

        // حذف المستخدم الرئيسي
        const userDeleteResult = await request.query(`DELETE FROM Users WHERE userID = @userID`);

        if (userDeleteResult.rowsAffected[0] === 0) {
            throw new Error('User not found (or already deleted).');
        }

        await transaction.commit();
        return true;

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to delete user and associated records');
    }
};