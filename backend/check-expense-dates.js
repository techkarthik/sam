const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('Checking all expenses with dates...\n');

db.all("SELECT id, userId, category, amount, status, expenseDate FROM expenses ORDER BY expenseDate DESC LIMIT 20", (err, expenses) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log(`Found ${expenses.length} expenses:\n`);
        expenses.forEach(exp => {
            console.log(`ID: ${exp.id}, Date: ${exp.expenseDate}, Category: ${exp.category}, Amount: ₹${exp.amount}, Status: ${exp.status}`);
        });

        console.log('\n--- Date Analysis ---');
        const dates = expenses.map(e => e.expenseDate);
        const uniqueDates = [...new Set(dates)];
        console.log('Unique dates:', uniqueDates);
    }
    db.close();
});
