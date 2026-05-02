const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../../database/bank.sqlite');
const schemaPath = path.resolve(__dirname, '../../database/schema_sqlite.sql');

// Initialize database
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err);
    } else {
        // Use WAL mode for better concurrency
        db.exec('PRAGMA journal_mode = WAL;', (err) => {
            if (err) console.error('Error setting WAL mode', err);
        });

        // Execute schema to ensure tables exist
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            db.exec(schema, (err) => {
                if (err) console.error('Error creating schema', err);
                else console.log('SQLite database schema initialized');
            });
        }
    }
});

// Create a wrapper to mimic mysql2/promise API behavior
const execute = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        // SQLite doesn't understand "FOR UPDATE", so strip it
        const cleanSql = sql.replace(/FOR UPDATE/ig, '').trim();
        
        if (cleanSql.toUpperCase().startsWith('SELECT')) {
            db.all(cleanSql, params, (err, rows) => {
                if (err) reject(err);
                else resolve([rows, []]); // Mimic [rows, fields] returned by mysql2
            });
        } else {
            db.run(cleanSql, params, function(err) {
                if (err) reject(err);
                else resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
            });
        }
    });
};

module.exports = {
    execute,
    getConnection: async () => {
        return {
            execute,
            beginTransaction: () => execute('BEGIN IMMEDIATE TRANSACTION'),
            commit: () => execute('COMMIT'),
            rollback: () => execute('ROLLBACK'),
            release: () => {} // no pool release needed for sqlite
        };
    }
};
