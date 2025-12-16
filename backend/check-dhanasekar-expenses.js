const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('Checking dhanasekar\'s expenses...\n');

db.all("SELECT * FROM expenses WHERE userId = 7", (err, expenses) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log(`Found ${expenses.length} expenses for user ID 7 (dhanasekar):\n`);
        expenses.forEach(exp => {
            console.log(`ID: ${exp.id}`);
            console.log(`Category: ${exp.category}`);
            console.log(`Amount: ₹${exp.amount}`);
            console.log(`Status: ${exp.status}`);
            console.log(`Expense Date: ${exp.expenseDate}`);
            console.log(`Created At: ${exp.createdAt}`);
            console.log(`Description: ${exp.description}`);
            console.log('---');
        });
    }
    db.close();
});
