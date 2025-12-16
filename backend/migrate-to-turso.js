const sqlite3 = require('sqlite3').verbose();
const { createClient } = require('@libsql/client');
const path = require('path');
require('dotenv').config();

if (!process.env.TURSO_DATABASE_URL) {
    console.error('❌ TURSO_DATABASE_URL not found in .env');
    console.error('Please add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to your backend/.env file.');
    process.exit(1);
}

const turso = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

const localDbPath = path.join(__dirname, 'marketingexp.db');
const localDb = new sqlite3.Database(localDbPath);

const tables = ['users', 'expenses', 'attendance', 'activity_logs'];

async function migrate() {
    console.log('🚀 Starting migration to Turso...');

    for (const table of tables) {
        console.log(`\n📦 Migrating table: ${table}`);

        // Optional: clear Turso table first?
        // await turso.execute(`DELETE FROM ${table}`);

        await new Promise((resolve, reject) => {
            localDb.all(`SELECT * FROM ${table}`, async (err, rows) => {
                if (err) {
                    console.error(`❌ Error reading local ${table}:`, err.message);
                    return resolve(); // Skip table
                }

                console.log(`   - Found ${rows.length} rows locally`);

                if (rows.length === 0) return resolve();

                // Get columns from first row
                const keys = Object.keys(rows[0]);
                const placeHolders = keys.map(() => '?').join(',');
                const sql = `INSERT OR IGNORE INTO ${table} (${keys.join(',')}) VALUES (${placeHolders})`;

                let successCount = 0;
                for (const row of rows) {
                    try {
                        // Ensure date fields are strings or compatible
                        const values = Object.values(row);
                        await turso.execute({
                            sql,
                            args: values
                        });
                        successCount++;
                    } catch (e) {
                        console.error(`   ❌ Failed to insert row ID ${row.id || '?'}:`, e.message);
                    }
                }
                console.log(`   ✅ Successfully migrated ${successCount} rows.`);
                resolve();
            });
        });
    }

    console.log('\n🎉 Migration Complete!');
    process.exit(0);
}

migrate();
