const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// Request logging middleware
app.use((req, res, next) => {
    console.log(`📩 ${req.method} ${req.url}`);
    console.log(`   Origin: ${req.headers.origin}`);
    next();
});

// Middleware
// Manual CORS to ensure it works
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    next();
});

// Handle Preflight manually
app.options('*', (req, res) => {
    res.sendStatus(200);
});

app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Database
require('./database');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/reports', require('./routes/reports'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'MarketingExp API is running' });
});

// Debug DB Route
app.get('/api/test-db', async (req, res) => {
    try {
        const { createClient } = require('@libsql/client');
        const client = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN
        });
        const result = await client.execute('SELECT 1');
        res.json({ status: 'OK', data: result });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', error: error.message, stack: error.stack });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
