const userModel = require('../models/userModel');

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Format: "Bearer <token>"
    // For this mock, we just check if a token exists and starts with "mock-jwt-token-"
    // In real app: jwt.verify(token, secret)
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    if (!token.startsWith('mock-jwt-token-')) {
        return res.status(403).json({ error: 'Invalid token.' });
    }

    // Extract user ID from mock token
    const userId = token.split('mock-jwt-token-')[1]; // This is weak but ok for mock
    const user = userModel.findById(userId);

    if (!user) return res.status(403).json({ error: 'User not found.' });

    req.user = user;
    next();
};

module.exports = { authenticateToken };
