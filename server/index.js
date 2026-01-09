import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { initializeDatabase, getDb } from './database.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../dist')));

// Initialize Database
initializeDatabase().then(() => {
    console.log('Database initialized');
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
}).catch(err => {
    console.error('Failed to initialize database', err);
});

// --- Auth Routes ---
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const db = getDb();

    const admin = await db.get('SELECT * FROM admins WHERE username = ?', username);
    if (!admin) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // In a real app, sign a JWT here. For prototype, we return a simple mock token.
    res.json({ token: 'mock-admin-token-123', username: admin.username });
});

app.put('/api/admin/profile', async (req, res) => {
    const { currentUsername, newUsername, newPassword } = req.body;
    const db = getDb();

    try {
        const admin = await db.get('SELECT * FROM admins WHERE username = ?', currentUsername);
        if (!admin) {
            return res.status(404).json({ error: 'User not found' });
        }

        const hash = await bcrypt.hash(newPassword, 10);
        await db.run('UPDATE admins SET username = ?, password_hash = ? WHERE username = ?', newUsername, hash, currentUsername);

        res.json({ success: true, username: newUsername });
    } catch (error) {
        console.error('Failed to update profile', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// --- Post/Suggestion Routes ---
app.get('/api/posts', async (req, res) => {
    // In real app, verify token middleware here
    const db = getDb();

    // Get all posts
    const posts = await db.all('SELECT * FROM posts ORDER BY created_at DESC');

    // Attach unread count (messages from user that admin hasn't read)
    // and last_updated timestamp (latest message time)
    const results = await Promise.all(posts.map(async (post) => {
        const unreadCount = await db.get(
            `SELECT COUNT(*) as count FROM messages WHERE post_id = ? AND sender_type = 'user' AND is_read = 0`,
            post.id
        );

        const lastMessage = await db.get(
            `SELECT created_at FROM messages WHERE post_id = ? ORDER BY created_at DESC LIMIT 1`,
            post.id
        );

        return {
            ...post,
            unreadCount: unreadCount.count,
            last_updated: lastMessage ? lastMessage.created_at : post.created_at
        };
    }));

    // Sort by last_updated desc so active threads bump to top
    results.sort((a, b) => new Date(b.last_updated) - new Date(a.last_updated));

    res.json(results);
});

app.post('/api/posts', async (req, res) => {
    const { category, subject, content } = req.body;
    const id = uuidv4();
    const db = getDb();

    try {
        await db.run('BEGIN TRANSACTION');

        const now = new Date().toISOString();

        // Create the post
        await db.run(
            'INSERT INTO posts (id, category, subject, content, created_at) VALUES (?, ?, ?, ?, ?)',
            id, category, subject, content, now
        );

        // Also save content as the first message from the user
        await db.run(
            'INSERT INTO messages (post_id, sender_type, content, is_read, created_at) VALUES (?, ?, ?, ?, ?)',
            id, 'user', content, 0, now
        );

        await db.run('COMMIT');
        res.json({ id });
    } catch (error) {
        await db.run('ROLLBACK');
        console.error('Failed to create post:', error);
        res.status(500).json({ error: 'Failed to create post' });
    }
});

app.patch('/api/posts/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const db = getDb();

    await db.run('UPDATE posts SET status = ? WHERE id = ?', status, id);
    await db.run('UPDATE posts SET status = ? WHERE id = ?', status, id);
    res.json({ success: true });
});

app.post('/api/posts/history', async (req, res) => {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.json([]);
    }

    const db = getDb();
    const placeholders = ids.map(() => '?').join(',');

    // Fetch posts
    const posts = await db.all(
        `SELECT * FROM posts WHERE id IN (${placeholders}) ORDER BY created_at DESC`,
        ...ids
    );

    // Fetch unread count for each post (messages from admin that are unread by user?? 
    // Wait, currently 'is_read' in messages table doesn't distinguish WHO read it unless we inferred from sender_type.
    // If sender_type='admin', is_read=0 means USER hasn't read it.
    // If sender_type='user', is_read=0 means ADMIN hasn't read it.

    const results = await Promise.all(posts.map(async (post) => {
        const unreadCount = await db.get(
            `SELECT COUNT(*) as count FROM messages WHERE post_id = ? AND sender_type = 'admin' AND is_read = 0`,
            post.id
        );
        return {
            ...post,
            unreadCount: unreadCount.count
        };
    }));

    res.json(results);
});

// --- Message Routes ---
app.get('/api/posts/:id/messages', async (req, res) => {
    const { id } = req.params;
    const db = getDb();
    // Verify post exists
    const post = await db.get('SELECT * FROM posts WHERE id = ?', id);
    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }

    const messages = await db.all('SELECT * FROM messages WHERE post_id = ? ORDER BY created_at ASC', id);

    // Mark as read based on viewer
    // If viewer is 'admin', mark 'user' messages as read
    // If viewer is 'user', mark 'admin' messages as read
    const viewer = req.query.viewer;
    if (viewer === 'admin') {
        await db.run(`UPDATE messages SET is_read = 1 WHERE post_id = ? AND sender_type = 'user'`, id);
    } else if (viewer === 'user') {
        await db.run(`UPDATE messages SET is_read = 1 WHERE post_id = ? AND sender_type = 'admin'`, id);
    }

    res.json({ post, messages });
});

app.post('/api/posts/:id/messages', async (req, res) => {
    const { id } = req.params;
    const { sender_type, content } = req.body;
    const db = getDb();

    await db.run(
        'INSERT INTO messages (post_id, sender_type, content, created_at) VALUES (?, ?, ?, ?)',
        id, sender_type, content, new Date().toISOString()
    );

    // If admin replies, update status to 'replied' if it was 'unread'
    if (sender_type === 'admin') {
        const post = await db.get('SELECT status FROM posts WHERE id = ?', id);
        if (post && post.status === 'unread') {
            await db.run('UPDATE posts SET status = ? WHERE id = ?', 'replied', id);
        }
    }

    const newMessage = await db.get('SELECT * FROM messages WHERE id = (SELECT last_insert_rowid())');
    res.json(newMessage);
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
});
