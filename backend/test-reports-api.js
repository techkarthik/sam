const axios = require('axios');

async function testReportsAPI() {
    console.log('Testing Reports API...\n');

    // You'll need to login first to get a token
    // For now, let's just test without auth to see the error

    try {
        const today = new Date().toISOString().split('T')[0];
        console.log(`Testing with today's date: ${today}\n`);

        // Test summary endpoint
        console.log('1. Testing /api/reports/expenses/summary');
        const summaryUrl = `http://localhost:5000/api/reports/expenses/summary?startDate=${today}&endDate=${today}`;
        console.log(`   URL: ${summaryUrl}`);

        const response = await axios.get(summaryUrl);
        console.log('   ✅ Success!');
        console.log('   Response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        if (error.response) {
            console.log('   ❌ Error Response:', error.response.status, error.response.data);
        } else {
            console.log('   ❌ Error:', error.message);
        }
    }
}

testReportsAPI();
