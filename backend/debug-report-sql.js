

async function checkReports() {
    try {
        // Authenticate as Admin to get token (or just assume we can use a known token/bypass if possible?)
        // Since we can't easily get a token without login flow, let's verify the backend logic by mocking the route logic locally?
        // No, let's just use the `verifyToken` middleware bypass or similar, or just log in.

        // Let's modify the previous `test-reports-api.js` or create a new one that calls the backend DB logic directly to simulate the API 
        // because making HTTP requests requires a valid JWT token which is hard to generate from a script without full auth flow.
        // ACTUALLY, I can just query the DB with the EXACT SAME SQL as the route.

        const sqlite3 = require('sqlite3').verbose();
        const db = new sqlite3.Database('./marketingexp.db');

        const userId = 7; // Dhanasekar
        const startDate = '2025-12-01';
        const endDate = '2025-12-31';

        console.log(`Checking DB for User ${userId} between ${startDate} and ${endDate}...\n`);

        const query = `SELECT 
                    COUNT(*) as totalExpenses,
                    SUM(amount) as totalAmount
                 FROM expenses 
                 WHERE userId = ? AND expenseDate >= ? AND expenseDate <= ?`;

        db.get(query, [userId, startDate, endDate], (err, row) => {
            if (err) console.error(err);
            console.log('SQL Result:', row);
        });

        // Also check the daily filter
        const today = '2025-12-16';
        console.log(`\nChecking DB for User ${userId} for Date ${today}...\n`);
        db.get(query, [userId, today, today], (err, row) => {
            if (err) console.error(err);
            console.log('SQL Result (Daily):', row);
        });

    } catch (error) {
        console.error(error);
    }
}

checkReports();
