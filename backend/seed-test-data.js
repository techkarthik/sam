const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'marketingexp.db');
const db = new sqlite3.Database(dbPath);

console.log('🌱 Seeding test expense data...\n');

// Get today's date and calculate past dates
const today = new Date();
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const threeDaysAgo = new Date(today);
threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
const oneWeekAgo = new Date(today);
oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
const twoWeeksAgo = new Date(today);
twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

const formatDate = (date) => date.toISOString().split('T')[0];

// Sample expenses data
const expenses = [
    // Today's expenses
    { userId: 2, category: 'Petrol', amount: 1500, description: 'Client visit - Site A', status: 'Pending', expenseDate: formatDate(today) },
    { userId: 3, category: 'Food', amount: 450, description: 'Business lunch with client', status: 'Pending', expenseDate: formatDate(today) },
    { userId: 2, category: 'Transport', amount: 300, description: 'Uber to office', status: 'Pending', expenseDate: formatDate(today) },

    // Yesterday's expenses
    { userId: 2, category: 'Petrol', amount: 1200, description: 'Field work - Zone B', status: 'Approved', approvedBy: 1, expenseDate: formatDate(yesterday) },
    { userId: 3, category: 'Food', amount: 350, description: 'Team dinner', status: 'Approved', approvedBy: 1, expenseDate: formatDate(yesterday) },
    { userId: 2, category: 'Accommodation', amount: 3500, description: 'Hotel stay - conference', status: 'Rejected', approvedBy: 1, expenseDate: formatDate(yesterday) },

    // 3 days ago
    { userId: 3, category: 'Petrol', amount: 800, description: 'Daily commute', status: 'Approved', approvedBy: 1, expenseDate: formatDate(threeDaysAgo) },
    { userId: 2, category: 'Food', amount: 250, description: 'Breakfast meeting', status: 'Approved', approvedBy: 1, expenseDate: formatDate(threeDaysAgo) },
    { userId: 3, category: 'Other', amount: 500, description: 'Office supplies', status: 'Pending', expenseDate: formatDate(threeDaysAgo) },

    // One week ago
    { userId: 2, category: 'Petrol', amount: 2000, description: 'Long distance client visit', status: 'Approved', approvedBy: 1, expenseDate: formatDate(oneWeekAgo) },
    { userId: 3, category: 'Transport', amount: 600, description: 'Taxi - airport pickup', status: 'Approved', approvedBy: 1, expenseDate: formatDate(oneWeekAgo) },
    { userId: 2, category: 'Food', amount: 800, description: 'Client entertainment', status: 'Approved', approvedBy: 1, expenseDate: formatDate(oneWeekAgo) },

    // Two weeks ago
    { userId: 3, category: 'Petrol', amount: 1100, description: 'Site inspection', status: 'Approved', approvedBy: 1, expenseDate: formatDate(twoWeeksAgo) },
    { userId: 2, category: 'Food', amount: 400, description: 'Business lunch', status: 'Approved', approvedBy: 1, expenseDate: formatDate(twoWeeksAgo) },
    { userId: 3, category: 'Transport', amount: 350, description: 'Metro travel', status: 'Rejected', approvedBy: 1, expenseDate: formatDate(twoWeeksAgo) },
];

// Insert expenses
let completed = 0;
const total = expenses.length;

expenses.forEach((expense, index) => {
    const query = `INSERT INTO expenses 
        (userId, category, amount, description, status, expenseDate, approvedBy, approvedAt, createdAt) 
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`;

    const params = [
        expense.userId,
        expense.category,
        expense.amount,
        expense.description,
        expense.status,
        expense.expenseDate,
        expense.approvedBy || null
    ];

    db.run(query, params, function (err) {
        if (err) {
            console.error(`❌ Error inserting expense ${index + 1}:`, err.message);
        } else {
            completed++;
            console.log(`✅ Added: ${expense.category} - ₹${expense.amount} (${expense.status}) - ${expense.expenseDate}`);
        }

        if (completed === total) {
            console.log(`\n🎉 Successfully added ${completed} test expenses!`);
            console.log('\n📊 Summary:');

            db.get(`SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
                SUM(amount) as totalAmount
                FROM expenses`, (err, summary) => {
                if (summary) {
                    console.log(`   Total Expenses: ${summary.total}`);
                    console.log(`   Pending: ${summary.pending}`);
                    console.log(`   Approved: ${summary.approved}`);
                    console.log(`   Rejected: ${summary.rejected}`);
                    console.log(`   Total Amount: ₹${summary.totalAmount}`);
                }

                console.log('\n✨ Test data seeding complete! Refresh your browser to see the data.\n');
                db.close();
            });
        }
    });
});
