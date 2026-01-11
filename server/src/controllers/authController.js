const userModel = require('../models/userModel');

const signup = (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    const userExists = userModel.findByEmail(email);
    if (userExists) {
        return res.status(400).json({ error: 'User already exists' });
    }
    const newUser = userModel.create({ email, password, name }); // In real app, hash password!
    const token = 'mock-jwt-token-' + newUser.id;
    res.json({
        message: 'User registered successfully',
        token,
        user: { id: newUser.id, name: newUser.name, email: newUser.email }
    });
};

const login = (req, res) => {
    const { email, password } = req.body;
    const user = userModel.findByCredentials(email, password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({
        token: 'mock-jwt-token-' + user.id,
        user: { id: user.id, name: user.name, email: user.email }
    });
};

module.exports = { signup, login };
