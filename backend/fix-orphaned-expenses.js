const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('🔧 Fixing orphaned expenses by updating user IDs...\n');

// Update expenses with userId 2 to userId 4 (ajith)
db.run("UPDATE expenses SET userId = 4 WHERE userId = 2", function (err) {
    if (err) {
        console.error('Error updating userId 2:', err);
    } else {
        console.log(`✅ Updated ${this.changes} expenses: userId 2 → 4 (ajith)`);
    }

    // Update expenses with userId 3 to userId 5 (krishna)
    db.run("UPDATE expenses SET userId = 5 WHERE userId = 3", function (err2) {
        if (err2) {
            console.error('Error updating userId 3:', err2);
        } else {
            console.log(`✅ Updated ${this.changes} expenses: userId 3 → 5 (krishna)`);
        }

        // Verify the fix
        console.log('\n📊 Verifying pending expenses now have valid users:\n');
        db.all(`SELECT e.id, e.userId, u.fullName, e.category, e.amount 
                FROM expenses e 
                JOIN users u ON e.userId = u.id 
                WHERE e.status = 'Pending'
                ORDER BY e.id`, (err3, expenses) => {
            if (err3) {
                console.error('Error:', err3);
            } else {
                console.log(`Found ${expenses.length} pending expenses with INNER JOIN:\n`);
                expenses.forEach(exp => {
                    console.log(`✓ ID: ${exp.id}, User: ${exp.fullName}, Category: ${exp.category}, Amount: ₹${exp.amount}`);
                });
                console.log('\n✨ Fix complete! Refresh your browser to see all pending expenses.\n');
            }
            db.close();
        });
    });
});
