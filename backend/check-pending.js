const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('Checking pending expenses in database...\n');

db.all("SELECT id, userId, category, amount, status, expenseDate FROM expenses WHERE status = 'Pending' ORDER BY expenseDate DESC", (err, rows) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log(`Found ${rows.length} pending expenses:\n`);
        rows.forEach(row => {
            console.log(`ID: ${row.id}, User: ${row.userId}, Category: ${row.category}, Amount: ₹${row.amount}, Date: ${row.expenseDate}`);
        });
    }
    db.close();
});
