// models/Fine.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB

// 1. إنشاء غرامة جديدة (createFine) - مع transaction مطلوب
exports.createFine = async (memberID, amount, transaction) => {
    try {
        const fineRequest = new sql.Request(transaction);
        fineRequest.input('memberID', sql.Int, memberID);
        fineRequest.input('amount', sql.Float, amount);
        fineRequest.input('fineDate', sql.Date, new Date()); 
        fineRequest.input('status', sql.NVarChar, 'Unpaid');

        const fineResult = await fineRequest.query(
            `INSERT INTO Fines (memberID, amount, fineDate, status) 
             OUTPUT INSERTED.* 
             VALUES (@memberID, @amount, @fineDate, @status)`
        );

        return fineResult.recordset[0];
    } catch (error) {
        throw new Error('Failed to create fine: ' + error.message);
    }
};

// 2. تحديث حالة الغرامة إلى مدفوعة (updateFineStatusToPaid) - مع transaction مطلوب
exports.updateFineStatusToPaid = async (fineID, memberID, transaction) => {
    try {
        const fineRequest = new sql.Request(transaction);
        fineRequest.input('fineID', sql.Int, fineID);
        fineRequest.input('memberID', sql.Int, memberID);

        const result = await fineRequest.query(
            `UPDATE Fines 
             SET status = 'Paid', paymentDate = GETDATE() 
             OUTPUT INSERTED.*
             WHERE fineID = @fineID AND memberID = @memberID AND status = 'Unpaid'`
        );
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Fine not found, already paid, or member mismatch.');
        }

        return result.recordset[0];
    } catch (error) {
        throw new Error('Failed to update fine status: ' + error.message);
    }
};

// 3. استرجاع سجلات الغرامات (getFineRecords)
exports.getFineRecords = async (memberID, status = null) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();
        
        request.input('memberID', sql.Int, memberID);
        let query = `
            SELECT fineID, amount, fineDate, status, paymentDate 
            FROM Fines 
            WHERE memberID = @memberID
        `;
        
        if (status) {
            query += ` AND status = @status`;
            request.input('status', sql.NVarChar, status);
        }
        
        query += ` ORDER BY fineDate DESC`;
        
        const result = await request.query(query);
        return result.recordset;

    } catch (error) {
        throw new Error('Failed to retrieve fine records: ' + error.message);
    }
};