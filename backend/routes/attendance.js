const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken } = require('./auth');
const { getISTDate, getISTDateTimeString } = require('../utils/datetime');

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

// Get today's attendance status (MUST be before /:id route)
router.get('/today', verifyToken, (req, res) => {
    const today = getISTDate();
    const currentDateTime = getISTDateTimeString();

    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, record) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            res.json(record || { status: 'not_checked_in' });
        });
});

// Check-in
router.post('/checkin', verifyToken, (req, res) => {
    const { location } = req.body;
    const today = getISTDate();
    const currentDateTime = getISTDateTimeString();

    // Check if already checked in today
    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (existing) {
                return res.status(400).json({ error: 'Already checked in today' });
            }

            // Create new attendance record
            db.run(
                `INSERT INTO attendance (userId, workDate, checkInTime, checkInLocation, status) 
                 VALUES (?, ?, ?, ?, 'Present')`,
                [req.userId, today, currentDateTime, location || 'Unknown'],
                function (err) {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to check in' });
                    }

                    // Log activity
                    db.run('INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                        [req.userId, 'CHECK_IN', `Checked in at ${location || 'Unknown location'}`]);

                    res.json({ message: 'Checked in successfully', id: this.lastID });
                });
        });
});

// Check-out
router.post('/checkout', verifyToken, (req, res) => {
    const { location } = req.body;
    const today = getISTDate();
    const currentDateTime = getISTDateTimeString();

    db.get('SELECT * FROM attendance WHERE userId = ? AND workDate = ?',
        [req.userId, today],
        (err, record) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            if (!record) {
                return res.status(400).json({ error: 'No check-in record found for today' });
            }

            if (record.checkOutTime) {
                return res.status(400).json({ error: 'Already checked out today' });
            }

            // Calculate total hours
            const checkIn = new Date(record.checkInTime);
            const checkOut = new Date(currentDateTime);
            const totalHours = ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2);

            db.run(
                `UPDATE attendance 
                 SET checkOutTime = ?, checkOutLocation = ?, totalHours = ? 
                 WHERE id = ?`,
                [currentDateTime, location || 'Unknown', totalHours, record.id],
                (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Failed to check out' });
                    }

                    // Log activity
                    db.run('INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)',
                        [req.userId, 'CHECK_OUT', `Checked out at ${location || 'Unknown location'}. Total hours: ${totalHours}`]);

                    res.json({ message: 'Checked out successfully', totalHours });
                });
        });
});

// Update attendance record (admin only) - MUST be after specific routes
router.patch('/:id', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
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
            [req.userId, 'ATTENDANCE_UPDATED', `Admin updated attendance record ID ${id}`]
        );

        res.json({
            message: 'Attendance updated successfully',
            totalHours: totalHours
        });
    });
});

// Delete attendance record (admin only)
router.delete('/:id', verifyToken, (req, res) => {
    if (req.userRole !== 'admin') {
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
            [req.userId, 'ATTENDANCE_DELETED', `Admin deleted attendance record ID ${id}`]
        );

        res.json({ message: 'Attendance deleted successfully' });
    });
});

module.exports = router;




