const sql = require('mssql');

const config = {
    server: 'DESKTOP-3O73EFE',
    database: 'SmartLibrary',
    user: 'sa',
    password: 'Password123',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    port: 1433
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ Connected successfully to SmartLibrary!');
        return pool;
    })
    .catch(err => {
        console.error('❌ Database Connection Failed:', err.message);
    });

module.exports = poolPromise;

