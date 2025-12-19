// models/Member.js
const Fine = require('./Fine'); 
const Book = require('./Book');
const Reservation = require('./Reservation'); 
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB

// 1. عرض سجل الغرامات (كل الغرامات للعضو)
exports.viewFineRecord = async (memberID) => {
    return await Fine.getFineRecords(memberID);
};

// 2. دفع غرامة (payFine)
exports.payFine = async (memberID, fineID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // 1. تحديث حالة الغرامة إلى Paid
        const updatedFine = await Fine.updateFineStatusToPaid(fineID, memberID, transaction);

        // 2. تسجيل الدفع في جدول Payments
        const paymentRequest = new sql.Request(transaction);
        paymentRequest.input('fineID', sql.Int, fineID);
        paymentRequest.input('memberID', sql.Int, memberID);

        await paymentRequest.query`
            INSERT INTO Payments (memberID, fineID, paymentDate)
            VALUES (@memberID, @fineID, GETDATE())
        `;

        await transaction.commit();
        return {
            fine: updatedFine,
            message: 'Fine paid and payment recorded successfully'
        };

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to process payment');
    }
};

// 3. حجز كتاب (reserveBook)
exports.reserveBook = async (memberID, bookID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const bookStatusCheck = await Book.checkAvailability(bookID);

        if (!bookStatusCheck.exists) {
            throw new Error('Book does not exist');
        }
        if (bookStatusCheck.status !== 'Available') {
            throw new Error(`Book is currently ${bookStatusCheck.status}. Cannot reserve.`);
        }

        // 1. تحديث حالة الكتاب إلى Reserved
        await Book.updateStatus(bookID, 'Reserved', transaction);

        // 2. إنشاء سجل حجز (dueDate = null لأنه حجز مش إعارة)
        const reservation = await Reservation.createReservation(
            memberID, 
            bookID, 
            'Reserved', 
            null, 
            transaction
        );

        await transaction.commit();
        return reservation;

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to reserve book');
    }
};

// 4. إلغاء الحجز (cancelReservation)
exports.cancelReservation = async (memberID, reservationID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // تحديث حالة الحجز أولاً وجلب بياناته
        const reservationRecord = await Reservation.updateReservationStatus(
            reservationID, 
            'Cancelled', 
            transaction
        );

        // التحقق من صحة الحجز والعضو
        if (!reservationRecord) {
            throw new Error('Reservation not found.');
        }
        if (reservationRecord.memberID !== memberID) {
            throw new Error('You can only cancel your own reservations.');
        }

        // إرجاع حالة الكتاب إلى Available
        await Book.updateStatus(reservationRecord.bookID, 'Available', transaction);

        await transaction.commit();
        return true;

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to cancel reservation');
    }
};