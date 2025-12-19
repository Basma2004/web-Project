const poolPromise = require('./db');

async function checkDatabase() {
    try {
        const pool = await poolPromise;
        console.log('🎉🎉 Successfully connected to the SmartLibrary database!');

        // Get current database name
        const dbNameResult = await pool.request().query('SELECT DB_NAME() AS name');
        console.log('Connected to database:', dbNameResult.recordset[0].name);

        // List all tables
        const tablesResult = await pool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
            ORDER BY TABLE_NAME
        `);
        console.log(`Tables in the database (${tablesResult.recordset.length}):`);
        tablesResult.recordset.forEach(table => {
            console.log('   → ' + table.TABLE_NAME);
        });

        // Optional test: count number of books if the table exists
        try {
            const booksCountResult = await pool.request().query('SELECT COUNT(*) AS count FROM Books');
            console.log('Number of books in the Books table:', booksCountResult.recordset[0].count);
        } catch (err) {
            console.log('The Books table does not exist or is empty.');
        }

    } catch (err) {
        console.error('❌ Error connecting to the database or executing queries:', err.message);
        console.error('Full error details:', err);
    }
}

// Run the check
checkDatabase();
