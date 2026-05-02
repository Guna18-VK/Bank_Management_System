const db = require('../config/db');

const createAccount = async (req, res) => {
    try {
        const userId = req.user.userId;

        // Check if user already has an account
        const [accounts] = await db.execute('SELECT id FROM accounts WHERE user_id = ?', [userId]);
        if (accounts.length > 0) {
            return res.status(400).json({ error: 'User already has an account' });
        }

        const [result] = await db.execute('INSERT INTO accounts (user_id, balance) VALUES (?, 0)', [userId]);
        
        res.status(201).json({ message: 'Account created successfully', accountId: result.insertId });
    } catch (error) {
        console.error('Create account error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deposit = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const userId = req.user.userId;
        const { amount } = req.body;

        if (amount <= 0 || isNaN(amount)) return res.status(400).json({ error: 'Invalid amount' });

        await connection.beginTransaction();

        const [accounts] = await connection.execute('SELECT id, balance FROM accounts WHERE user_id = ? FOR UPDATE', [userId]);
        if (accounts.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Account not found. Please create an account first.' });
        }

        const account = accounts[0];
        
        // Update balance
        await connection.execute('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, account.id]);
        
        // Record transaction
        await connection.execute('INSERT INTO transactions (account_id, type, amount) VALUES (?, ?, ?)', [account.id, 'deposit', amount]);

        await connection.commit();
        res.json({ message: 'Deposit successful', newBalance: parseFloat(account.balance) + parseFloat(amount) });
    } catch (error) {
        await connection.rollback();
        console.error('Deposit error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        connection.release();
    }
};

const withdraw = async (req, res) => {
    const connection = await db.getConnection();
    try {
        const userId = req.user.userId;
        const { amount } = req.body;

        if (amount <= 0 || isNaN(amount)) return res.status(400).json({ error: 'Invalid amount' });

        await connection.beginTransaction();

        const [accounts] = await connection.execute('SELECT id, balance FROM accounts WHERE user_id = ? FOR UPDATE', [userId]);
        if (accounts.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Account not found. Please create an account first.' });
        }

        const account = accounts[0];

        if (account.balance < amount) {
            await connection.rollback();
            return res.status(400).json({ error: 'Insufficient balance' });
        }

        // Update balance
        await connection.execute('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, account.id]);

        // Record transaction
        await connection.execute('INSERT INTO transactions (account_id, type, amount) VALUES (?, ?, ?)', [account.id, 'withdrawal', amount]);

        await connection.commit();
        res.json({ message: 'Withdrawal successful', newBalance: parseFloat(account.balance) - parseFloat(amount) });
    } catch (error) {
        await connection.rollback();
        console.error('Withdrawal error:', error);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        connection.release();
    }
};

const getBalance = async (req, res) => {
    try {
        const userId = req.user.userId;
        const [accounts] = await db.execute('SELECT balance FROM accounts WHERE user_id = ?', [userId]);
        
        if (accounts.length === 0) {
            return res.status(404).json({ error: 'Account not found' });
        }

        res.json({ balance: accounts[0].balance });
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getHistory = async (req, res) => {
    try {
        const userId = req.user.userId;
        
        const [accounts] = await db.execute('SELECT id FROM accounts WHERE user_id = ?', [userId]);
        if (accounts.length === 0) {
            return res.status(404).json({ error: 'Account not found' });
        }

        const [transactions] = await db.execute(
            'SELECT type, amount, date FROM transactions WHERE account_id = ? ORDER BY date DESC',
            [accounts[0].id]
        );

        res.json({ transactions });
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createAccount, deposit, withdraw, getBalance, getHistory };
