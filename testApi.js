const express = require('express');
const cors = require('cors');
// require('dotenv').config();

const authRoutes = require('./backend/routes/authRoutes');
const accountRoutes = require('./backend/routes/accountRoutes');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);

app.use((err, req, res, next) => {
    console.error('Express Error:', err);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(3002, async () => {
    console.log('Test server running on 3002');
    try {
        const response = await fetch('http://localhost:3002/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Bob', email: 'bob@example.com', password: 'pwd' })
        });
        const text = await response.text();
        console.log('HTTP Response:', text);
    } catch (e) {
        console.error('Fetch error:', e);
    }
    process.exit(0);
});
