// models/Report.js
const sql = require('mssql');
const poolPromise = require('../db');  // <-- تغيير هنا: poolPromise بدل connectDB

// 1. توليد تقرير شامل (generateReport)
exports.generateReport = async (reportType = 'Summary') => {
    try {
        const pool = await poolPromise;
        const request = pool.request();

        let reportData = {};

        if (reportType === 'Summary') {
            const result = await request.query(`
                SELECT 
                    (SELECT COUNT(*) FROM Books) AS totalBooks,
                    (SELECT COUNT(*) FROM Members) AS totalMembers,
                    (SELECT COUNT(*) FROM Reservations WHERE status = 'Active') AS activeLoans,
                    (SELECT ISNULL(SUM(amount), 0) FROM Fines WHERE status = 'Unpaid') AS totalUnpaidFines
            `);

            reportData = { 
                type: 'Summary', 
                data: result.recordset[0] 
            };

        } else if (reportType === 'OverdueBooks') {
            const overdueResult = await request.query(`
                SELECT 
                    U.name AS memberName,
                    B.title AS bookTitle,
                    R.dueDate,
                    DATEDIFF(day, R.dueDate, GETDATE()) AS overdueDays
                FROM Reservations R
                JOIN Books B ON R.bookID = B.bookID
                JOIN Members M ON R.memberID = M.memberID
                JOIN Users U ON M.userID = U.userID
                WHERE R.status = 'Active' 
                  AND R.dueDate < GETDATE()
                ORDER BY overdueDays DESC
            `);

            reportData = { 
                type: 'OverdueBooks', 
                data: overdueResult.recordset 
            };
        }
        // لو عايز تضيف تقارير تانية زي MostBorrowed أو LowStock، أضف هنا

        return reportData;

    } catch (error) {
        console.error('Report generation error:', error);
        throw new Error('Failed to generate report: ' + error.message);
    }
};

// 2. طباعة التقرير (printReport) - حاليًا وهمي، بس جاهز للتوسع
exports.printReport = async (reportData) => {
    // منطق وهمي: هنا ممكن تربطه بـ pdf generator زي pdfkit أو puppeteer أو خدمة خارجية
    console.log(`[PRINT SERVICE] Preparing to print report: ${reportData.type}`);
    console.log('Report Data:', reportData.data);

    return { 
        success: true, 
        message: `Report "${reportData.type}" sent for printing successfully.` 
    };
};