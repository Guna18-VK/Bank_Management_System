const jwt = require('jsonwebtoken');
const db = require('../config/db');

const login = async (req, res) => {
    const { id, password } = req.body;
    
    // Check hardcoded admin credentials
    if (id === 'admin' && password === 'admin123') {
        const token = jwt.sign(
            { role: 'admin' },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '3h' }
        );
        res.json({ message: 'Admin login successful', token });
    } else {
        res.status(401).json({ error: 'Invalid admin credentials' });
    }
};

const getUsers = async (req, res) => {
    try {
        // Fetch all users and their account balances
        const query = `
            SELECT u.id, u.name, u.email, u.created_at, IFNULL(a.balance, 0) as balance 
            FROM users u 
            LEFT JOIN accounts a ON u.id = a.user_id
            ORDER BY u.id DESC
        `;
        const [users] = await db.execute(query);
        res.json({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal server error while fetching users' });
    }
};

module.exports = { login, getUsers };
