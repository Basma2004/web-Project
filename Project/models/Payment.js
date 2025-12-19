// models/Payment.js   (أو في أي مكان حاطط فيه الكلاس ده)
const poolPromise = require('../db');  // نفس المسار اللي في باقي الموديلز
const sql = require('mssql');

class Payment {
    static async pay(fineID, memberID) {
        try {
            const pool = await poolPromise;
            const request = pool.request();

            request.input('fineID', sql.Int, fineID);
            request.input('memberID', sql.Int, memberID);

            await request.query`
                INSERT INTO Payments (memberID, fineID, paymentDate)
                VALUES (@memberID, @fineID, GETDATE())
            `;

            // اختياري: نرجع تأكيد الدفع
            return { success: true, message: 'Payment recorded successfully' };

        } catch (error) {
            throw new Error('Failed to record payment: ' + error.message);
        }
    }
}

module.exports = Payment;