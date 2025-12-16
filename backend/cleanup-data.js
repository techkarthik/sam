const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('🧹 Starting data cleanup...');

db.serialize(() => {
    // Clear Expenses
    db.run("DELETE FROM expenses", function (err) {
        if (err) {
            console.error("❌ Error clearing expenses:", err.message);
        } else {
            console.log(`✅ cleared ${this.changes} expense records.`);
        }
    });

    // Clear Attendance
    db.run("DELETE FROM attendance", function (err) {
        if (err) {
            console.error("❌ Error clearing attendance:", err.message);
        } else {
            console.log(`✅ cleared ${this.changes} attendance records.`);
        }
    });

    // Clear Activity Logs (optional but good for clean slate)
    db.run("DELETE FROM activity_logs", function (err) {
        if (err) {
            console.error("❌ Error clearing activity_logs:", err.message);
        } else {
            console.log(`✅ cleared ${this.changes} activity logs.`);
        }
    });
});

db.close((err) => {
    if (err) {
        console.error("❌ Error closing database:", err.message);
    } else {
        console.log('🏁 Database connection closed. Cleanup complete.');
    }
});
