// controllers/UserController.js
const User = require('../models/User');

// ملاحظة: req.user يتم جلبه من middleware (JWT)
// 1. عرض الملف الشخصي
exports.viewProfile = async (req, res) => {
    const userID = req.user.userID; 
    try {
        const user = await User.viewProfile(userID);
        res.status(200).json({ message: 'Profile retrieved successfully', user });
    } catch (error) { 
        res.status(404).json({ message: error.message }); 
    }
};

// 2. تحديث الملف الشخصي
exports.updateProfile = async (req, res) => {
    const userID = req.user.userID; 
    const updates = req.body; 
    try {
        const updatedUser = await User.updateProfile(userID, updates);
        res.status(200).json({ message: 'Profile updated successfully', user: updatedUser });
    } catch (error) { 
        res.status(400).json({ message: error.message }); 
    }
};

// 3. تسجيل الخروج
exports.logout = async (req, res) => {
    // تسجيل الخروج في أنظمة JWT هو إخبار العميل بحذف التوكن
    res.status(200).json({ message: 'Logged out successfully' });
};