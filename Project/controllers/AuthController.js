const AuthModel = require('../models/Auth');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'YOUR_SUPER_SECURE_SECRET_KEY';

exports.register = async (req, res) => {
  try {
    const user = await AuthModel.registerUser(req.body);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { authenticated, user, message } = await AuthModel.authenticateUser(req.body.email, req.body.password);
    if (!authenticated) return res.status(401).json({ message });

    const token = jwt.sign({ userID: user.userID, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({ message: 'Login successful', token, user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
