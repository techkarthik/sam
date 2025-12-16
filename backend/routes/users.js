const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken } = require('./auth');
const bcrypt = require('bcryptjs');

// Get all users (admin only)
router.get('/', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    db.all(`SELECT id, username, fullName, email, role, department, phone, isActive, createdAt 
            FROM users ORDER BY createdAt DESC`, (err, users) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(users);
    });
});

// Get user by ID
router.get('/:id', verifyToken, (req, res) => {
    const { id } = req.params;

    // Admin can view any user, employees can only view themselves
    if (req.userRole !== 'admin' && req.userId !== parseInt(id)) {
        return res.status(403).json({ error: 'Access denied' });
    }

    db.get('SELECT id, username, fullName, email, phone, department, role, isActive FROM users WHERE id = ?',
        [id],
        (err, user) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json(user);
        });
});

// Create new user (admin only)
router.post('/', verifyToken, async (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { username, password, fullName, email, phone, department, role } = req.body;

    // Validation
    if (!username || !password || !fullName || !email || !department) {
        return res.status(400).json({ error: 'All required fields must be provided' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    try {
        // Check if username already exists
        const existingUser = await new Promise((resolve, reject) => {
            db.get('SELECT id FROM users WHERE username = ?', [username], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });

        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        db.run(
            `INSERT INTO users (username, password, fullName, email, phone, department, role, isActive) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
            [username, hashedPassword, fullName, email, phone || '', department, role || 'employee'],
            function (err) {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                // Log activity
                db.run(
                    'INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                    [req.userId, 'USER_CREATED', `Admin created new user: ${username}`]
                );

                res.status(201).json({
                    message: 'User created successfully',
                    userId: this.lastID
                });
            }
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update user status (admin only)
router.patch('/:id/status', verifyToken, async (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { isActive } = req.body;

    db.run(
        'UPDATE users SET isActive = ? WHERE id = ?',
        [isActive ? 1 : 0, req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'User status updated successfully' });
        }
    );
});

// Update user password (admin only)
router.patch('/:id/password', verifyToken, async (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.run(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, req.params.id],
            function (err) {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                // Log activity
                db.run(
                    'INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                    [req.userId, 'PASSWORD_RESET', `Admin reset password for user ID ${req.params.id}`]
                );

                res.json({ message: 'Password updated successfully' });
            }
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete user (admin only)
router.delete('/:id', verifyToken, async (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    // Prevent deleting yourself
    if (req.userId === parseInt(req.params.id)) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    db.run(
        'DELETE FROM users WHERE id = ?',
        [req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Log activity
            db.run(
                'INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                [req.userId, 'USER_DELETED', `Admin deleted user ID ${req.params.id}`]
            );

            res.json({ message: 'User deleted successfully' });
        }
    );
});

module.exports = router;

