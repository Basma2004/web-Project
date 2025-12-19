// models/Reservation.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- هنا التغيير اللي كنا مستنيينه

// 1. إنشاء حجز جديد (Create Reservation)
exports.createReservation = async (memberID, bookID, status, dueDate, transaction) => {
    try {
        const request = new sql.Request(transaction);
        request.input('memberID', sql.Int, memberID);
        request.input('bookID', sql.Int, bookID);
        request.input('reservationDate', sql.Date, new Date());
        request.input('dueDate', sql.Date, dueDate);
        request.input('status', sql.NVarChar, status); 

        const result = await request.query(
            `INSERT INTO Reservations (memberID, bookID, reservationDate, dueDate, status) 
             OUTPUT INSERTED.*
             VALUES (@memberID, @bookID, @reservationDate, @dueDate, @status)`
        );

        return result.recordset[0];
    } catch (error) {
        throw new Error('فشل في إنشاء الحجز: ' + error.message);
    }
};

// 2. تحديث حالة الحجز إلى "Returned" أو "Cancelled"
exports.updateReservationStatus = async (reservationID, newStatus, transaction) => {
    try {
        const request = new sql.Request(transaction);
        request.input('reservationID', sql.Int, reservationID);
        request.input('newStatus', sql.NVarChar, newStatus);
        
        const result = await request.query(
            `UPDATE Reservations SET status = @newStatus 
             OUTPUT INSERTED.*
             WHERE reservationID = @reservationID 
             AND status NOT IN ('Returned', 'Cancelled')`
        );

        if (result.rowsAffected[0] === 0) {
            throw new Error('الحجز غير موجود أو تم إغلاقه بالفعل.');
        }
        return result.recordset[0];
    } catch (error) {
        throw new Error('فشل في تحديث حالة الحجز: ' + error.message);
    }
};

// 3. البحث عن حجز نشط (Find Active Reservation)
exports.findActiveReservation = async (bookID, memberID) => {
    try {
        const pool = await poolPromise;
        const request = pool.request();
        
        request.input('memberID', sql.Int, memberID);
        request.input('bookID', sql.Int, bookID);
        
        const result = await request.query(
            `SELECT reservationID, dueDate, bookID, memberID
             FROM Reservations 
             WHERE bookID = @bookID 
               AND memberID = @memberID 
               AND status IN ('Active', 'Reserved')`
        );
        
        return result.recordset[0] || null;  // نرجع null لو مفيش حجز
    } catch (error) {
        throw new Error('خطأ في جلب بيانات الحجز: ' + error.message);
    }
};