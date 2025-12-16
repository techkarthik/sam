const { createClient } = require('@libsql/client');
require('dotenv').config();

if (!process.env.TURSO_DATABASE_URL) {
    console.error('❌ TURSO_DATABASE_URL not found');
    process.exit(1);
}

const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

async function setupTables() {
    console.log('🏗️ Creating tables in Turso...');

    try {
        await client.execute(`CREATE TABLE IF NOT EXISTS users (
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
        console.log('✅ Created users table');

        await client.execute(`CREATE TABLE IF NOT EXISTS expenses (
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
        console.log('✅ Created expenses table');

        await client.execute(`CREATE TABLE IF NOT EXISTS attendance (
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
        console.log('✅ Created attendance table');

        await client.execute(`CREATE TABLE IF NOT EXISTS activity_logs (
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
        console.log('✅ Created activity_logs table');

    } catch (error) {
        console.error('❌ Error creating tables:', error);
    }
}

setupTables();
