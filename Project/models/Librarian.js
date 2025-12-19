// models/Librarian.js
const Book = require('./Book'); 
const Fine = require('./Fine'); 
const Reservation = require('./Reservation'); 
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB

// 1. إعارة كتاب (issueBook)
exports.issueBook = async (bookID, memberID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // التحقق من توفر الكتاب (مش محتاج transaction هنا)
        const bookStatusCheck = await Book.checkAvailability(bookID);
        if (!bookStatusCheck.exists || !bookStatusCheck.isAvailable) {
            throw new Error('Book is unavailable or does not exist');
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14); // 14 يوم إعارة

        // 1. تحديث حالة الكتاب إلى Issued
        await Book.updateStatus(bookID, 'Issued', transaction);

        // 2. إنشاء سجل إعارة
        const reservationRecord = await Reservation.createReservation(
            memberID, 
            bookID, 
            'Active', 
            dueDate, 
            transaction
        );

        await transaction.commit();
        return reservationRecord;

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to issue book');
    }
};

// 2. إرجاع كتاب (returnBook)
exports.returnBook = async (bookID, memberID) => {
    let transaction;
    try {
        const pool = await poolPromise;
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        // البحث عن الحجز النشط
        const reservation = await Reservation.findActiveReservation(bookID, memberID);
        if (!reservation) {
            throw new Error('Active loan or reservation not found for this member/book.');
        }

        let fineDetails = null;
        const today = new Date();
        const dueDate = new Date(reservation.dueDate);

        // حساب الغرامة إذا تأخر
        if (today > dueDate) {
            const diffTime = Math.abs(today - dueDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const fineAmount = diffDays * 1.0; // 1 جنيه لكل يوم تأخير (غيرها لو عايز)

            fineDetails = await Fine.createFine(memberID, fineAmount, transaction);
        }

        // 1. إرجاع حالة الكتاب إلى Available
        await Book.updateStatus(bookID, 'Available', transaction);

        // 2. تحديث حالة الحجز إلى Returned
        await Reservation.updateReservationStatus(reservation.reservationID, 'Returned', transaction);

        await transaction.commit();
        return { fine: fineDetails };

    } catch (error) {
        if (transaction) await transaction.rollback();
        throw new Error(error.message || 'Failed to return book');
    }
};

// 3. تتبع الغرامات غير المدفوعة لعضو معين
exports.trackFine = async (memberID) => {
    return await Fine.getFineRecords(memberID, 'Unpaid');
};