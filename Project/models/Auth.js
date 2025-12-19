const sql = require('mssql');
const bcrypt = require('bcryptjs');
const poolPromise = require('../db');
const SALT_ROUNDS = 10;

exports.registerUser = async ({ fullName, email, password, role }) => {
  try {
    const pool = await poolPromise;
    const request = pool.request();

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    request.input('fullName', sql.NVarChar, fullName);
    request.input('email', sql.NVarChar, email);
    request.input('password', sql.NVarChar, hashedPassword);
    request.input('role', sql.NVarChar, role);

    const result = await request.query(`
      INSERT INTO Users (name, email, password, role)
      OUTPUT INSERTED.*
      VALUES (@fullName, @email, @password, @role)
    `);

    return result.recordset[0];
  } catch (err) {
    throw new Error('Registration failed: ' + err.message);
  }
};

exports.authenticateUser = async (email, password) => {
  try {
    const pool = await poolPromise;
    const request = pool.request();
    request.input('email', sql.NVarChar, email);

    const result = await request.query(`
      SELECT * FROM Users WHERE email = @email
    `);

    const user = result.recordset[0];
    if (!user) return { authenticated: false, message: 'User not found' };

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return { authenticated: false, message: 'Incorrect password' };

    return { authenticated: true, user, message: 'Login successful' };
  } catch (err) {
    throw new Error('Authentication failed: ' + err.message);
  }
};
