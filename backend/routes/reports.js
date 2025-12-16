const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken } = require('./auth');

// Get expense summary
router.get('/expenses/summary', verifyToken, (req, res) => {
    const { userId, startDate, endDate } = req.query;

    console.log('📊 GET /api/reports/expenses/summary called');
    console.log('   Query params:', req.query);
    console.log('   User Role:', req.userRole);
    console.log('   User ID:', req.userId);

    let query = `SELECT 
                    COUNT(*) as totalExpenses,
                    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pendingCount,
                    SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approvedCount,
                    SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejectedCount,
                    SUM(amount) as totalAmount,
                    SUM(CASE WHEN status = 'Approved' THEN amount ELSE 0 END) as approvedAmount,
                    SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END) as pendingAmount
                 FROM expenses WHERE 1=1`;
    const params = [];

    if (req.userRole === 'employee') {
        query += ' AND userId = ?';
        params.push(req.userId);
    } else if (userId) {
        query += ' AND userId = ?';
        params.push(userId);
    }

    if (startDate) {
        query += ' AND expenseDate >= ?';
        params.push(startDate);
    }

    if (endDate) {
        query += ' AND expenseDate <= ?';
        params.push(endDate);
    }

    console.log('   Final Query:', query);
    console.log('   Params:', params);

    db.get(query, params, (err, summary) => {
        if (err) {
            console.error('   ❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('   ✅ Summary result:', summary);
        res.json(summary);
    });
});

// Get expense breakdown by category
router.get('/expenses/by-category', verifyToken, (req, res) => {
    const { userId, startDate, endDate } = req.query;

    console.log('📈 GET /api/reports/expenses/by-category called');
    console.log('   Query params:', req.query);
    console.log('   User Role:', req.userRole);
    console.log('   User ID:', req.userId);

    let query = `SELECT category, COUNT(*) as count, SUM(amount) as total
                 FROM expenses WHERE 1=1`;
    const params = [];

    if (req.userRole === 'employee') {
        query += ' AND userId = ?';
        params.push(req.userId);
    } else if (userId) {
        query += ' AND userId = ?';
        params.push(userId);
    }

    if (startDate) {
        query += ' AND expenseDate >= ?';
        params.push(startDate);
    }

    if (endDate) {
        query += ' AND expenseDate <= ?';
        params.push(endDate);
    }

    query += ' GROUP BY category ORDER BY total DESC';

    console.log('   Final Query:', query);
    console.log('   Params:', params);

    db.all(query, params, (err, breakdown) => {
        if (err) {
            console.error('   ❌ Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        console.log('   ✅ Category breakdown result:', breakdown);
        res.json(breakdown);
    });
});

// Get attendance summary
router.get('/attendance/summary', verifyToken, (req, res) => {
    const { userId, startDate, endDate } = req.query;

    let query = `SELECT 
                    COUNT(*) as totalDays,
                    SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as presentDays,
                    SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absentDays,
                    AVG(totalHours) as avgHours
                 FROM attendance WHERE 1=1`;
    const params = [];

    if (req.userRole === 'employee') {
        query += ' AND userId = ?';
        params.push(req.userId);
    } else if (userId) {
        query += ' AND userId = ?';
        params.push(userId);
    }

    if (startDate) {
        query += ' AND workDate >= ?';
        params.push(startDate);
    }

    if (endDate) {
        query += ' AND workDate <= ?';
        params.push(endDate);
    }

    db.get(query, params, (err, summary) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(summary);
    });
});

// Get employee-wise expense report (admin only)
router.get('/employees/expenses', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { startDate, endDate } = req.query;

    let query = `SELECT 
                    u.id, u.fullName, u.department,
                    COUNT(e.id) as totalExpenses,
                    SUM(e.amount) as totalAmount,
                    SUM(CASE WHEN e.status = 'Approved' THEN e.amount ELSE 0 END) as approvedAmount,
                    SUM(CASE WHEN e.status = 'Pending' THEN e.amount ELSE 0 END) as pendingAmount
                 FROM users u
                 LEFT JOIN expenses e ON u.id = e.userId`;
    const params = [];

    if (startDate || endDate) {
        query += ' AND 1=1';
        if (startDate) {
            query += ' AND e.expenseDate >= ?';
            params.push(startDate);
        }
        if (endDate) {
            query += ' AND e.expenseDate <= ?';
            params.push(endDate);
        }
    }

    query += ' WHERE u.role = "employee" GROUP BY u.id ORDER BY totalAmount DESC';

    db.all(query, params, (err, report) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(report);
    });
});

// Get employee-wise attendance report (admin only)
router.get('/employees/attendance', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { startDate, endDate } = req.query;

    let query = `SELECT 
                    u.id, u.fullName, u.department,
                    COUNT(a.id) as presentDays,
                    ROUND(SUM(a.totalHours), 2) as totalHours
                 FROM users u
                 LEFT JOIN attendance a ON u.id = a.userId`;
    const params = [];

    if (startDate || endDate) {
        query += ' AND 1=1';
        if (startDate) {
            query += ' AND a.workDate >= ?';
            params.push(startDate);
        }
        if (endDate) {
            query += ' AND a.workDate <= ?';
            params.push(endDate);
        }
    }

    query += ' WHERE u.role = "employee" GROUP BY u.id ORDER BY presentDays DESC';

    db.all(query, params, (err, report) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(report);
    });
});

module.exports = router;
