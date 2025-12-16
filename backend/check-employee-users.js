const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./marketingexp.db');

console.log('Checking users and passwords...\n');

db.all("SELECT id, username, fullName, role FROM users WHERE role = 'employee'", (err, users) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log(`Found ${users.length} employee users:\n`);
        users.forEach(user => {
            console.log(`ID: ${user.id}, Username: ${user.username}, Name: ${user.fullName}`);
        });
        console.log('\nNote: Try password "emp123" or "1234" for employees');
    }
    db.close();
});
