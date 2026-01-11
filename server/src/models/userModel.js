const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../../users.json');
let users = [];

const loadUsers = () => {
    if (fs.existsSync(DB_FILE)) {
        try {
            users = JSON.parse(fs.readFileSync(DB_FILE));
            console.log(`📦 Loaded ${users.length} users from database.`);
        } catch (e) {
            console.error("Failed to load users DB:", e);
        }
    }
};

const saveUsers = () => {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
};

// Initial Load
loadUsers();

const findAll = () => users;

const findById = (id) => users.find(u => u.id == id);

const findByEmail = (email) => users.find(u => u.email === email);

const findByCredentials = (email, password) => users.find(u => u.email === email && u.password === password);

const create = (user) => {
    const newUser = { id: Date.now(), ...user };
    users.push(newUser);
    saveUsers();
    return newUser;
};

module.exports = {
    findAll,
    findById,
    findByEmail,
    findByCredentials,
    create
};
