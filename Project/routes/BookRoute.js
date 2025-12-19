const express = require('express');
const router = express.Router();
const sql = require('mssql');

const dbConfig = {
    server: 'DESKTOP-3O73EFE',
    database: 'SmartLibrary',
    user: 'sa',
    password: 'Password123',
    options: { encrypt: false, trustServerCertificate: true }
};

// GET /api/books
router.get('/', async (req, res) => {
    try {
        const pool = await sql.connect(dbConfig);
        const result = await pool.request().query('SELECT * FROM Books');
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
