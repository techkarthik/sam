async function testLogin() {
    console.log('🧪 Testing Login on Production URL...');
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

        if (response.headers.get("content-type")?.includes("application/json")) {
            const data = await response.json();
            if (response.ok) {
                console.log('✅ Login Successful!');
                console.log('User:', data.user);
            } else {
                console.error('❌ Login Failed (API Logic):', data);
            }
        } else {
            const text = await response.text();
            console.error('❌ Login Failed (Non-JSON response):', response.status, text.substring(0, 200));
        }


    } catch (error) {
        console.error('❌ Network/Script Error:', error.message);
    }
}

testLogin();
