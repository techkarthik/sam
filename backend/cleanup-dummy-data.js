const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('🗑️  Removing all dummy data from expenses and attendance...\n');

// Delete all expenses
db.run("DELETE FROM expenses", function (err) {
    if (err) {
        console.error('❌ Error deleting expenses:', err);
    } else {
        console.log(`✅ Deleted ${this.changes} expense records`);
    }

    // Delete all attendance records
    db.run("DELETE FROM attendance", function (err2) {
        if (err2) {
            console.error('❌ Error deleting attendance:', err2);
        } else {
            console.log(`✅ Deleted ${this.changes} attendance records`);
        }

        // Reset auto-increment counters
        db.run("DELETE FROM sqlite_sequence WHERE name='expenses'", function (err3) {
            if (err3) {
                console.error('❌ Error resetting expenses counter:', err3);
            } else {
                console.log('✅ Reset expenses ID counter');
            }

            db.run("DELETE FROM sqlite_sequence WHERE name='attendance'", function (err4) {
                if (err4) {
                    console.error('❌ Error resetting attendance counter:', err4);
                } else {
                    console.log('✅ Reset attendance ID counter');
                }

                // Verify cleanup
                console.log('\n📊 Verification:');

                db.get("SELECT COUNT(*) as count FROM expenses", (err5, result) => {
                    console.log(`   Expenses remaining: ${result ? result.count : 'error'}`);

                    db.get("SELECT COUNT(*) as count FROM attendance", (err6, result2) => {
                        console.log(`   Attendance remaining: ${result2 ? result2.count : 'error'}`);

                        db.get("SELECT COUNT(*) as count FROM users", (err7, result3) => {
                            console.log(`   Users remaining: ${result3 ? result3.count : 'error'}`);

                            console.log('\n✨ Database cleanup complete!');
                            console.log('   All dummy expenses and attendance data removed.');
                            console.log('   User accounts are preserved.');
                            console.log('   Ready for fresh data!\n');

                            db.close();
                        });
                    });
                });
            });
        });
    });
});
