const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken } = require('./auth');

// Get attendance records
router.get('/', verifyToken, (req, res) => {
    const { userId, startDate, endDate } = req.query;

    let query = `SELECT a.*, u.fullName as employeeName, u.department
                 FROM attendance a
                 JOIN users u ON a.userId = u.id
                 WHERE 1=1`;
    const params = [];

    // Employees can only see their own attendance
    if (req.userRole === 'employee') {
        query += ' AND a.userId = ?';
        params.push(req.userId);
    } else if (userId) {
        query += ' AND a.userId = ?';
        params.push(userId);
    }

    if (startDate) {
        query += ' AND a.workDate >= ?';
        params.push(startDate);
    }

    if (endDate) {
        query += ' AND a.workDate <= ?';
        params.push(endDate);
    }

    query += ' ORDER BY a.workDate DESC, a.checkInTime DESC';

    db.all(query, params, (err, records) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(records);
    });
});

// Check-in
router.post('/checkin', verifyToken, (req, res) => {
    const { location } = req.body;
    const today = new Date().toISOString().split('T')[0];

    // Check if already checked in today
    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing && existing.checkInTime) {
                return res.status(400).json({ error: 'Already checked in today' });
            }

            if (existing) {
                // Update existing record
                db.run(`UPDATE attendance 
                        SET checkInTime = CURRENT_TIMESTAMP, checkInLocation = ?, updatedAt = CURRENT_TIMESTAMP
                        WHERE id = ?`,
                    [location, existing.id],
                    function (err) {
                        if (err) {
                            return res.status(500).json({ error: 'Database error' });
                        }
                        res.json({ message: 'Checked in successfully', id: existing.id });
                    });
            } else {
                // Create new record
                db.run(`INSERT INTO attendance (userId, checkInTime, checkInLocation, workDate)
                        VALUES (?, CURRENT_TIMESTAMP, ?, ?)`,
                    [req.userId, location, today],
                    function (err) {
                        if (err) {
                            return res.status(500).json({ error: 'Database error' });
                        }

                        // Log activity
                        db.run('INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                            [req.userId, 'CHECK_IN', `Checked in at ${location || 'Unknown location'}`]);

                        res.status(201).json({ message: 'Checked in successfully', id: this.lastID });
                    });
            }
        });
});

// Check-out
router.post('/checkout', verifyToken, (req, res) => {
    const { location } = req.body;
    const today = new Date().toISOString().split('T')[0];

    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, record) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (!record || !record.checkInTime) {
                return res.status(400).json({ error: 'Please check in first' });
            }

            if (record.checkOutTime) {
                return res.status(400).json({ error: 'Already checked out today' });
            }

            // Calculate total hours
            const checkIn = new Date(record.checkInTime);
            const checkOut = new Date();
            const totalHours = ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2);

            db.run(`UPDATE attendance 
                    SET checkOutTime = CURRENT_TIMESTAMP, checkOutLocation = ?, totalHours = ?, updatedAt = CURRENT_TIMESTAMP
                    WHERE id = ?`,
                [location, totalHours, record.id],
                function (err) {
                    if (err) {
                        return res.status(500).json({ error: 'Database error' });
                    }

                    // Log activity
                    db.run('INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                        [req.userId, 'CHECK_OUT', `Checked out at ${location || 'Unknown location'}. Total hours: ${totalHours}`]);

                    res.json({ message: 'Checked out successfully', totalHours });
                });
        });
});

// Get today's attendance status
router.get('/today', verifyToken, (req, res) => {
    const today = new Date().toISOString().split('T')[0];

    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, record) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(record || { status: 'not_checked_in' });
        });
});

// Update attendance record (admin only)
router.patch('/:id', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { checkInTime, checkOutTime } = req.body;
    const { id } = req.params;

    // Validate times
    if (!checkInTime) {
        return res.status(400).json({ error: 'Check-in time is required' });
    }

    // Calculate total hours if both times are provided
    let totalHours = null;
    if (checkInTime && checkOutTime) {
        const checkIn = new Date(checkInTime);
        const checkOut = new Date(checkOutTime);

        if (checkOut <= checkIn) {
            return res.status(400).json({ error: 'Check-out time must be after check-in time' });
        }

        totalHours = ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2);
    }

    const updateQuery = checkOutTime
        ? 'UPDATE attendance SET checkInTime = ?, checkOutTime = ?, totalHours = ? WHERE id = ?'
        : 'UPDATE attendance SET checkInTime = ?, checkOutTime = NULL, totalHours = NULL WHERE id = ?';

    const params = checkOutTime
        ? [checkInTime, checkOutTime, totalHours, id]
        : [checkInTime, id];

    db.run(updateQuery, params, function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Attendance record not found' });
        }

        // Log activity
        db.run(
            'INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
            [req.user.id, 'ATTENDANCE_UPDATED', `Admin updated attendance record ID ${id}`]
        );

        res.json({
            message: 'Attendance updated successfully',
            totalHours: totalHours
        });
    });
});

// Delete attendance record (admin only)
router.delete('/:id', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;

    db.run('DELETE FROM attendance WHERE id = ?', [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Attendance record not found' });
        }

        // Log activity
        db.run(
            'INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
            [req.user.id, 'ATTENDANCE_DELETED', `Admin deleted attendance record ID ${id}`]
        );

        res.json({ message: 'Attendance deleted successfully' });
    });
});

module.exports = router;
