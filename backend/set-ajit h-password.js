const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const db = new sqlite3.Database('./marketingexp.db');

console.log('Setting password for ajith to 123456...\n');

const password = '123456';
const hashedPassword = bcrypt.hashSync(password, 10);

db.run("UPDATE users SET password = ? WHERE username = 'ajith'", [hashedPassword], function (err) {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log('✅ Password updated successfully!');
        console.log('   Username: ajith');
        console.log('   New Password: 123456');
        console.log(`   Rows affected: ${this.changes}`);
    }
    db.close();
});
