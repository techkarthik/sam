const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const { createClient } = require('@libsql/client');
require('dotenv').config();

const dbPath = path.join(__dirname, 'marketingexp.db');

let db;
let client;
let isTurso = false;

if (process.env.TURSO_DATABASE_URL) {
    console.log('🌐 Configuring for Turso Database...');
    isTurso = true;
    try {
        client = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN
        });

        // Test Connection
        (async () => {
            try {
                await client.execute('SELECT 1');
                console.log('✅ Turso DB Connected Successfully!');
            } catch (e) {
                console.error('❌ Turso DB Connection Failed:', e);
            }
        })();
    } catch (configError) {
        console.error('❌ Turso Configuration Error (Check Env Vars):', configError.message);
        isTurso = false; // Fallback or fail gracefully
    }
} else {
    db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
            console.error('❌ Database connection error:', err.message);
        } else {
            console.log('✅ Connected to local SQLite database');
        }
    });
}

// Database Wrapper to support both SQLite3 and Turso
const dbWrapper = {
    serialize: (cb) => {
        if (isTurso) {
            if (cb) cb();
        } else {
            db.serialize(cb);
        }
    },
    run: function (sql, params, cb) {
        if (typeof params === 'function') {
            cb = params;
            params = [];
        }
        params = params || [];

        if (isTurso) {
            client.execute({ sql, args: params })
                .then(rs => {
                    if (cb) {
                        // Mimic sqlite3 'this' context for lastID and changes
                        const context = {
                            lastID: Number(rs.lastInsertRowid),
                            changes: rs.rowsAffected
                        };
                        cb.call(context, null);
                    }
                })
                .catch(err => {
                    console.error('Turso Error (run):', err);
                    if (cb) cb(err);
                });
        } else {
            db.run(sql, params, cb);
        }
    },
    get: function (sql, params, cb) {
        if (typeof params === 'function') {
            cb = params;
            params = [];
        }
        params = params || [];

        if (isTurso) {
            client.execute({ sql, args: params })
                .then(rs => {
                    const row = rs.rows.length > 0 ? rs.rows[0] : undefined;
                    if (cb) cb(null, row);
                })
                .catch(err => {
                    console.error('Turso Error (get):', err);
                    if (cb) cb(err);
                });
        } else {
            db.get(sql, params, cb);
        }
    },
    all: function (sql, params, cb) {
        if (typeof params === 'function') {
            cb = params;
            params = [];
        }
        params = params || [];

        if (isTurso) {
            client.execute({ sql, args: params })
                .then(rs => {
                    if (cb) cb(null, rs.rows);
                })
                .catch(err => {
                    console.error('Turso Error (all):', err);
                    if (cb) cb(err);
                });
        } else {
            db.all(sql, params, cb);
        }
    },
    // Mock prepare for Turso (simplified for seeding)
    prepare: function (sql) {
        if (isTurso) {
            return {
                run: function (...args) {
                    // Extract params (last arg might be callback, but prepare.run usually just takes params)
                    // seedInitialData uses: stmt.run(u.u, u.p...) -> no callback passed there
                    // but we should support it just in case
                    const params = args;
                    // Note: Turso prepare/execute flow is better, but here we just execute
                    client.execute({ sql, args: params })
                        .catch(err => console.error('Turso Prepare/Run Error:', err));
                },
                finalize: function (cb) {
                    if (cb) cb();
                }
            };
        } else {
            return db.prepare(sql);
        }
    },
    close: (cb) => {
        if (isTurso) {
            // client doesn't need explicit close usually or client.close()
            if (cb) cb();
        } else {
            db.close(cb);
        }
    }
};

// Initialize schema
function initializeDatabase() {
    dbWrapper.serialize(() => {
        // Users table
        dbWrapper.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            fullName TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'employee')),
            department TEXT,
            phone TEXT,
            isActive INTEGER DEFAULT 1,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Expenses table
        dbWrapper.run(`CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            category TEXT NOT NULL CHECK(category IN ('Petrol', 'Food', 'Transport', 'Accommodation', 'Other')),
            amount REAL NOT NULL,
            description TEXT,
            receiptPath TEXT,
            expenseDate DATE NOT NULL,
            status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Approved', 'Rejected')),
            adminComment TEXT,
            approvedBy INTEGER,
            approvedAt DATETIME,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(userId) REFERENCES users(id),
            FOREIGN KEY(approvedBy) REFERENCES users(id)
        )`);

        // Attendance table
        dbWrapper.run(`CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            checkInTime DATETIME,
            checkOutTime DATETIME,
            checkInLocation TEXT,
            checkOutLocation TEXT,
            workDate DATE NOT NULL,
            totalHours REAL,
            status TEXT DEFAULT 'Present' CHECK(status IN ('Present', 'Absent', 'Half Day', 'Leave')),
            notes TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(userId) REFERENCES users(id)
        )`);

        // Activity logs table for auditing
        dbWrapper.run(`CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            action TEXT NOT NULL,
            entityType TEXT,
            entityId INTEGER,
            details TEXT,
            ipAddress TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(userId) REFERENCES users(id)
        )`);

        // Create uploads directory
        const uploadsDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir);
            console.log('📁 Created uploads directory');
        }

        // Seed initial data
        seedInitialData();
    });
}

function seedInitialData() {
    dbWrapper.get("SELECT COUNT(*) as count FROM users", async (err, row) => {
        if (err) {
            console.error('Error checking users:', err);
            return;
        }

        if (row && row.count === 0) {
            console.log('🌱 Seeding initial data...');

            const hashedPassword = await bcrypt.hash('admin123', 10);
            const employeePassword = await bcrypt.hash('emp123', 10);

            const users = [
                {
                    username: 'admin',
                    password: hashedPassword,
                    fullName: 'Admin User',
                    email: 'admin@sakscode.com',
                    role: 'admin',
                    department: 'Management',
                    phone: '+91 9876543210'
                },
                {
                    username: 'john.doe',
                    password: employeePassword,
                    fullName: 'John Doe',
                    email: 'john.doe@sakscode.com',
                    role: 'employee',
                    department: 'Marketing',
                    phone: '+91 9876543211'
                },
                {
                    username: 'jane.smith',
                    password: employeePassword,
                    fullName: 'Jane Smith',
                    email: 'jane.smith@sakscode.com',
                    role: 'employee',
                    department: 'Marketing',
                    phone: '+91 9876543212'
                }
            ];

            const stmt = dbWrapper.prepare(`INSERT INTO users (username, password, fullName, email, role, department, phone) 
                                     VALUES (?, ?, ?, ?, ?, ?, ?)`);

            for (const user of users) {
                stmt.run(user.username, user.password, user.fullName, user.email, user.role, user.department, user.phone);
            }

            stmt.finalize(() => {
                console.log('✅ Initial users created:');
                console.log('   Admin: admin / admin123');
                console.log('   Employee: john.doe / emp123');
                console.log('   Employee: jane.smith / emp123');
            });
        }
    });
}

// Start initialization
initializeDatabase();

module.exports = dbWrapper;
