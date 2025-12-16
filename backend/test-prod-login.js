async function testLogin() {
    console.log('🧪 Debugging HTML Response...');
    const baseUrl = 'https://marketingexp.onrender.com/api/auth/login';

    try {
        const response = await fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'sakscode'
            })
        });

        const text = await response.text();
        console.log('Response Status:', response.status);
        console.log('Response Body Preview:', text.substring(0, 500));

    } catch (error) {
        console.error('❌ Network Error:', error.message);
    }
}

testLogin();
