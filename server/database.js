import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcryptjs';

let db;

export async function initializeDatabase() {
    db = await open({
        filename: './server/database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password_hash TEXT
    );

    CREATE TABLE IF NOT EXISTS posts (
        id TEXT PRIMARY KEY,
        category TEXT,
        subject TEXT,
        content TEXT,
        status TEXT DEFAULT 'unread',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id TEXT,
        sender_type TEXT,
        content TEXT,
        is_read INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES posts (id)
    );
  `);

    // Create default admin if not exists
    const admin = await db.get('SELECT * FROM admins WHERE username = ?', 'admin');
    if (!admin) {
        const hash = await bcrypt.hash('admin-password', 10);
        await db.run('INSERT INTO admins (username, password_hash) VALUES (?, ?)', 'admin', hash);
        console.log('Default admin created: admin / admin-password');
    }

    return db;
}

export function getDb() {
    if (!db) {
        throw new Error('Database not initialized');
    }
    return db;
}
