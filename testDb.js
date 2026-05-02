const db = require('./backend/config/db');

async function test() {
    try {
        const [users] = await db.execute('SELECT id FROM users');
        console.log('Users:', users);
        
        const [result] = await db.execute(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            ['Test', 'test@test.com', 'pwd']
        );
        console.log('Result:', result);
    } catch (err) {
        console.error('Test error:', err);
    }
}
test();
