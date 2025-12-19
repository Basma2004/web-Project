const bcrypt = require('bcryptjs');

const users = [
  { email: 'admin@smartlibrary.com', password: '1234' },
  { email: 'ahmed@member.com', password: '1234' },
  { email: 'sara@member.com', password: '1234' },
];

(async () => {
  const sql = require('mssql');
  const pool = await sql.connect({
    server: 'DESKTOP-3O73EFE',
    database: 'SmartLibrary',
    user: 'sa',
    password: 'Password123',
    options: { encrypt: false, trustServerCertificate: true }
  });

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.request()
      .input('email', sql.NVarChar, u.email)
      .input('hash', sql.NVarChar, hash)
      .query('UPDATE Users SET password = @hash WHERE email = @email');
    console.log(`Updated password for ${u.email}`);
  }

  console.log('✅ All users updated!');
  process.exit();
})();
