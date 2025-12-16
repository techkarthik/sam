const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../database');
const { verifyToken } = require('./auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'receipt-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
});

// Get expenses (filtered by role)
router.get('/', verifyToken, (req, res) => {
    const { status, userId, startDate, endDate } = req.query;

    console.log('📥 GET /api/expenses called');
    console.log('   Query params:', req.query);
    console.log('   User Role:', req.userRole);
    console.log('   User ID:', req.userId);

    let query = `SELECT e.*, u.fullName as employeeName, u.department,
                 a.fullName as approverName
                 FROM expenses e
                 JOIN users u ON e.userId = u.id
                 LEFT JOIN users a ON e.approvedBy = a.id
                 WHERE 1=1`;
    const params = [];

    // Employees can only see their own expenses
    if (req.userRole === 'employee') {
        query += ' AND e.userId = ?';
        params.push(req.userId);
    } else if (userId) {
        // Admin can filter by userId
        query += ' AND e.userId = ?';
        params.push(userId);
    }

    if (status) {
        query += ' AND e.status = ?';
        params.push(status);
    }

    if (startDate) {
        query += ' AND e.expenseDate >= ?';
        params.push(startDate);
    }

    if (endDate) {
        query += ' AND e.expenseDate <= ?';
        params.push(endDate);
    }

    query += ' ORDER BY e.createdAt DESC';

    console.log('   Final Query:', query);
    console.log('   Params:', params);

    db.all(query, params, (err, expenses) => {
        if (err) {
            console.error('❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('   ✅ Returning', expenses.length, 'expenses');
        res.json(expenses);
    });
});

// Get expense by ID
router.get('/:id', verifyToken, (req, res) => {
    const { id } = req.params;

    db.get(`SELECT e.*, u.fullName as employeeName, u.department, u.email,
            a.fullName as approverName
            FROM expenses e
            JOIN users u ON e.userId = u.id
            LEFT JOIN users a ON e.approvedBy = a.id
            WHERE e.id = ?`, [id], (err, expense) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        // Employees can only view their own expenses
        if (req.userRole === 'employee' && expense.userId !== req.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        res.json(expense);
    });
});

// Create new expense
router.post('/', verifyToken, upload.single('receipt'), (req, res) => {
    const { category, amount, description, expenseDate } = req.body;
    const receiptPath = req.file ? `/uploads/${req.file.filename}` : null;

    if (!category || !amount || !expenseDate) {
        return res.status(400).json({ error: 'Category, amount, and expense date are required' });
    }

    db.run(`INSERT INTO expenses (userId, category, amount, description, receiptPath, expenseDate)
            VALUES (?, ?, ?, ?, ?, ?)`,
        [req.userId, category, amount, description, receiptPath, expenseDate],
        function (err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            // Log activity
            db.run('INSERT INTO activity_logs (userId, action, entityType, entityId, details) VALUES (?, ?, ?, ?, ?)',
                [req.userId, 'CREATE_EXPENSE', 'expense', this.lastID, `Created expense: ${category} - ₹${amount}`]);

            res.status(201).json({
                id: this.lastID,
                message: 'Expense created successfully'
            });
        });
});

// Update expense status (admin only)
router.patch('/:id/status', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    const { status, adminComment } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    db.run(`UPDATE expenses 
            SET status = ?, adminComment = ?, approvedBy = ?, approvedAt = CURRENT_TIMESTAMP, updatedAt = CURRENT_TIMESTAMP
            WHERE id = ?`,
        [status, adminComment, req.userId, id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            // Log activity
            db.run('INSERT INTO activity_logs (userId, action, entityType, entityId, details) VALUES (?, ?, ?, ?, ?)',
                [req.userId, 'UPDATE_EXPENSE_STATUS', 'expense', id, `Changed status to ${status}`]);

            res.json({ message: 'Expense status updated', changes: this.changes });
        });
});

// Delete expense (own expenses only, or admin)
router.delete('/:id', verifyToken, (req, res) => {
    const { id } = req.params;

    // Check ownership
    db.get('SELECT userId FROM expenses WHERE id = ?', [id], (err, expense) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        if (req.userRole !== 'admin' && expense.userId !== req.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        db.run('DELETE FROM expenses WHERE id = ?', [id], function (err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json({ message: 'Expense deleted', changes: this.changes });
        });
    });
});

module.exports = router;
