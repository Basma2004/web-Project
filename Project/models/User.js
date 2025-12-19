// models/User.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB
const bcrypt = require('bcryptjs');

// 1. عرض الملف الشخصي (viewProfile)
exports.viewProfile = async (userID) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();
        request.input('userID', sql.Int, userID);

        const userResult = await request.query(`
            SELECT userID, name, email, role, createdAt 
            FROM Users 
            WHERE userID = @userID
        `);

        const user = userResult.recordset[0];
        if (!user) {
            throw new Error('User not found');
        }

        // استرجاع البيانات الفرعية (مثال: memberID لو عضو)
        let specificInfo = {};
        if (user.role === 'Member') {
            const memberRequest = pool.request(); // request جديد عشان مش في transaction
            memberRequest.input('userID', sql.Int, userID);

            const memberResult = await memberRequest.query(`
                SELECT memberID 
                FROM Members 
                WHERE userID = @userID
            `);

            specificInfo.memberID = memberResult.recordset[0]?.memberID || null;
        }
        // لو عايز تضيف LibrarianID أو AdminID لاحقًا، أضف هنا

        return { ...user, ...specificInfo };

    } catch (error) {
        throw new Error(error.message || 'Failed to view profile');
    }
};

// 2. تحديث الملف الشخصي (updateProfile)
exports.updateProfile = async (userID, updates) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const request = new sql.Request(transaction);
        request.input('userID', sql.Int, userID);

        let queryParts = [];

        if (updates.name) {
            queryParts.push('name = @name');
            request.input('name', sql.NVarChar, updates.name);
        }

        if (updates.email) {
            queryParts.push('email = @email');
            request.input('email', sql.NVarChar, updates.email);
        }

        if (updates.password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(updates.password, salt);
            queryParts.push('password = @password');
            request.input('password', sql.NVarChar, hashedPassword);
        }

        if (queryParts.length === 0) {
            throw new Error('No valid fields provided for update.');
        }

        const updateQuery = `
            UPDATE Users 
            SET ${queryParts.join(', ')} 
            OUTPUT INSERTED.userID, INSERTED.name, INSERTED.email, INSERTED.role, INSERTED.createdAt
            WHERE userID = @userID
        `;

        const result = await request.query(updateQuery);

        if (result.rowsAffected[0] === 0) {
            throw new Error('User not found or nothing changed.');
        }

        await transaction.commit();

        const updatedUser = result.recordset[0];
        return updatedUser; // مفيش password أصلاً في الـ OUTPUT

    } catch (error) {
        if (transaction) await transaction.rollback();

        // كشف خطأ الإيميل المكرر
        if (error.message.includes('UNIQUE') || 
            error.message.includes('Violation of UNIQUE KEY') || 
            error.number === 2627 || error.number === 2601) {
            throw new Error('Email already exists');
        }

        throw new Error(error.message || 'Failed to update profile');
    }
};