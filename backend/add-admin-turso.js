const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');
require('dotenv').config();

if (!process.env.TURSO_DATABASE_URL) {
    console.error('❌ TURSO_DATABASE_URL not found');
    process.exit(1);
}

const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

async function addAdmin() {
    console.log('👤 Adding new Admin user...');
    try {
        const username = 'admin';
        const passwordPlain = 'sakscode';
        const fullName = 'Admin User';
        const hashedPassword = await bcrypt.hash(passwordPlain, 10);

        // Check if user exists
        const result = await client.execute({
            sql: "SELECT id FROM users WHERE username = ?",
            args: [username]
        });

        if (result.rows.length > 0) {
            console.log('⚠️ User "admin" already exists. Updating password...');
            await client.execute({
                sql: "UPDATE users SET password = ? WHERE username = ?",
                args: [hashedPassword, username]
            });
            console.log('✅ Password updated successfully!');
        } else {
            await client.execute({
                sql: `INSERT INTO users (username, password, fullName, email, role, department, phone) 
                      VALUES (?, ?, ?, ?, ?, ?, ?)`,
                args: [username, hashedPassword, fullName, 'admin@sakscode.com', 'admin', 'Management', '9999999999']
            });
            console.log('✅ New Admin user created successfully!');
        }

    } catch (error) {
        console.error('❌ Error adding admin:', error);
    }
}

addAdmin();
