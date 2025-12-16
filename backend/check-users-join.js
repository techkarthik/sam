const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('Checking users in database...\n');

db.all("SELECT id, username, fullName, role FROM users", (err, users) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log(`Found ${users.length} users:\n`);
        users.forEach(user => {
            console.log(`ID: ${user.id}, Username: ${user.username}, Name: ${user.fullName}, Role: ${user.role}`);
        });

        // Now check which pending expenses reference these users
        console.log('\n---\nChecking which pending expenses have valid users:\n');

        db.all(`SELECT e.id, e.userId, u.fullName, e.category, e.amount 
                FROM expenses e 
                LEFT JOIN users u ON e.userId = u.id 
                WHERE e.status = 'Pending'`, (err2, expenses) => {
            if (err2) {
                console.error('Error:', err2);
            } else {
                console.log(`Found ${expenses.length} expenses with LEFT JOIN:\n`);
                expenses.forEach(exp => {
                    console.log(`ID: ${exp.id}, UserID: ${exp.userId}, User: ${exp.fullName || 'NULL'}, Category: ${exp.category}, Amount: ₹${exp.amount}`);
                });
            }
            db.close();
        });
    }
});
